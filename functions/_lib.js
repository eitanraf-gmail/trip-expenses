// Shared logic (pure, tested): money math, balances, daily summary, personal cost report.
// Amounts are integer minor units (grosz / agorot) to avoid float errors.
// Each currency (PLN, ILS) is a separate ledger; they meet only at closing, with one agreed rate.
//
// Row kinds:
//   expense  - payer paid amount; split by share_a (% of users[0]); counts as cost ("consumed")
//   transfer - payer gave amount to the other (e.g. "I paid Orly back for the flights");
//              moves the balance only, it is NOT a cost.

export const CURRENCIES = ["PLN", "ILS", "EUR", "USD"];

// Payment status. Only "paid" rows move money; "unpaid" / "due" are planned costs shown apart.
export const STATUSES = ["paid", "unpaid", "due"];
export const isPaid = (e) => !e.status || e.status === "paid";

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function emptyLedger(users) {
  const r = {};
  for (const u of users) r[u.key] = { paid: 0, consumed: 0, sent: 0, received: 0, net: 0 };
  return r;
}

// Balance of ONE currency.
// paid      = expenses the user paid
// consumed  = the user's share of expenses (their real cost)
// sent/received = transfers between us
// net       = paid - consumed + sent - received  (positive => the other owes this user)
export function balance(rows, users) {
  const [A, B] = users.map((u) => u.key);
  const r = emptyLedger(users);
  for (const e of rows) {
    if (!isPaid(e)) continue;
    const amt = Number(e.amount_grosz);
    const other = e.payer === A ? B : A;
    if (e.kind === "transfer") {
      r[e.payer].sent += amt;
      r[other].received += amt;
      continue;
    }
    r[e.payer].paid += amt;
    const consA = Math.round((amt * Number(e.share_a)) / 100);
    r[A].consumed += consA;
    r[B].consumed += amt - consA;
  }
  for (const k of [A, B]) r[k].net = r[k].paid - r[k].consumed + r[k].sent - r[k].received;
  return r;
}

// Balance per currency: { PLN: ledger, ILS: ledger }
export function balances(rows, users) {
  const out = {};
  for (const c of CURRENCIES) out[c] = balance(rows.filter((e) => (e.currency || "PLN") === c), users);
  return out;
}

// One final transfer in ILS. rates = { PLN, EUR, USD }: ILS per 1 unit, agreed on closing day.
// A plain number means the PLN rate. A rate is needed only for a currency with a non-zero balance.
export function settleILS(bals, users, rates) {
  const [A, B] = users.map((u) => u.key);
  if (typeof rates !== "object" || rates === null) rates = { PLN: rates };
  let netA = bals.ILS[A].net / 100;
  for (const cur of ["PLN", "EUR", "USD"]) {
    const n = bals[cur] ? bals[cur][A].net : 0;
    if (!n) continue;
    const r = Number(rates[cur]);
    if (!(r > 0)) return null;
    netA += (n / 100) * r;
  }
  return {
    from: netA >= 0 ? B : A,
    to: netA >= 0 ? A : B,
    ils: Math.round(Math.abs(netA) * 100) / 100,
  };
}

// Who should pay next (PLN ledger, during the trip) so it does not all fall on one person.
export function nextPayer(ledger, users, thresholdGrosz) {
  const [A, B] = users.map((u) => u.key);
  if (Math.abs(ledger[A].net) < thresholdGrosz) return null;
  return ledger[A].net > 0 ? B : A; // the one who is "behind" pays next
}

// Per-day summary for one currency, with running balance.
export function daily(rows, users, currency = "PLN") {
  rows = rows.filter((e) => (e.currency || "PLN") === currency && isPaid(e));
  const byDay = new Map();
  for (const e of rows) {
    if (!byDay.has(e.date)) byDay.set(e.date, []);
    byDay.get(e.date).push(e);
  }
  const all = [];
  const out = [];
  for (const d of [...byDay.keys()].sort()) {
    const list = byDay.get(d);
    all.push(...list);
    out.push({
      date: d,
      currency,
      count: list.length,
      total: list.filter((e) => e.kind !== "transfer").reduce((s, e) => s + Number(e.amount_grosz), 0),
      day: balance(list, users),
      cumulative: balance(all, users),
    });
  }
  return out;
}

// What the trip cost each of us: share of every expense (shared + personal), by currency and category.
export function costReport(rows, users) {
  const [A, B] = users.map((u) => u.key);
  const rep = {};
  for (const u of users) rep[u.key] = {};
  for (const e of rows) {
    if (e.kind === "transfer" || !isPaid(e)) continue;
    const cur = e.currency || "PLN";
    const amt = Number(e.amount_grosz);
    const consA = Math.round((amt * Number(e.share_a)) / 100);
    for (const [k, v] of [[A, consA], [B, amt - consA]]) {
      if (!v) continue;
      const c = (rep[k][cur] ||= { total: 0, personal: 0, byCategory: {} });
      c.total += v;
      if (v === amt) c.personal += v; // 100% mine
      c.byCategory[e.category] = (c.byCategory[e.category] || 0) + v;
      if (e.sub || e.leg) {
        const bs = (c.bySub ||= {});
        const cs = (bs[e.category] ||= {});
        const sk = [e.sub, e.leg].filter(Boolean).join(" · ");
        cs[sk] = (cs[sk] || 0) + v;
      }
    }
  }
  return rep;
}

export function toGrosz(v) {
  const n = Number(String(v).replace(",", "."));
  if (!Number.isFinite(n) || n <= 0 || n > 1e7) return null;
  return Math.round(n * 100);
}

// Sub-types per category (optional). Shared by the API, the receipt scan and the UI (copy in public/app.js).
export const SUBCATEGORIES = {
  "טיסות": ["כרטיס", "מושבים", "מזוודה", "ביטוח"],
  "לינה": ["מלון", "דירה"],
  "אוכל": ["סופר", "מאפייה"],
  "מסעדה": ["ארוחה", "קפה", "בר"],
  "תחבורה": ["מונית/Bolt", "רכבת", "תחבורה ציבורית", "השכרת רכב"],
  "אטרקציות": ["כניסה", "סיור"],
  "קניות": ["מתנות", "ביגוד"],
  "חבילה": ["טיסה+מלון", "טיסה+רכב", "אחר"],
  "אחר": [],
};

// Flight direction (optional), for טיסות only.
export const LEGS = ["הלוך", "חזור", "הלוך-חזור"];

// ---- receipt scan: turn the model's text answer into safe form fields ----
const SCAN_CATEGORIES = ["טיסות", "לינה", "אוכל", "מסעדה", "תחבורה", "אטרקציות", "קניות", "חבילה", "אחר"];

export function parseScan(text) {
  const m = String(text || "").match(/\{[\s\S]*\}/);
  if (!m) return null;
  let o;
  try { o = JSON.parse(m[0]); } catch { return null; }
  const out = {};
  const rawAmt = String(o.amount ?? o.total ?? "").trim();
  const amt = rawAmt.startsWith("-") ? NaN : Number(rawAmt.replace(/[^\d.,]/g, "").replace(",", "."));
  if (amt > 0 && amt < 1e6) out.amount = Math.round(amt * 100) / 100;
  const cur = String(o.currency || "").toUpperCase();
  if (cur === "PLN" || cur === "ZŁ" || cur === "ZL") out.currency = "PLN";
  else if (cur === "ILS" || cur === "NIS" || cur === "₪") out.currency = "ILS";
  else if (cur === "EUR" || cur === "€" || cur === "EURO") out.currency = "EUR";
  else if (cur === "USD" || cur === "$" || cur === "US$") out.currency = "USD";
  if (/^\d{4}-\d{2}-\d{2}$/.test(o.date || "")) out.date = o.date;
  if (/^\d{1,2}:\d{2}/.test(o.time || "")) out.time = String(o.time).slice(0, 5).padStart(5, "0");
  if (o.place) out.place = String(o.place).slice(0, 100);
  if (o.address) out.address = String(o.address).replace(/\s+/g, " ").trim().slice(0, 120);
  if (SCAN_CATEGORIES.includes(o.category)) {
    out.category = o.category;
    if ((SUBCATEGORIES[o.category] || []).includes(o.sub)) out.sub = o.sub;
    if (o.category === "טיסות" && LEGS.includes(o.leg)) out.leg = o.leg;
    if (/^\d{4}-\d{2}-\d{2}$/.test(o.use_date || "")) out.use_date = o.use_date;
  }
  if (o.description) out.description = String(o.description).slice(0, 200);
  return Object.keys(out).length ? out : null;
}
