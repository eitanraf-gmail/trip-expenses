// Shared logic (pure, tested): money math, balances, daily summary, personal cost report.
// GROUP version: up to 6 people. Amounts are integer minor units (grosz / agorot).
// Each currency is a separate ledger; they meet only at closing, with one agreed rate per currency.
//
// Row kinds:
//   expense  - payer paid amount; split equally among `parts` (comma-separated member keys; empty = everyone)
//   transfer - payer gave amount to `to_user`; moves balances only, NOT a cost.
//
// Shared cash kitty: a virtual account with key KITTY (not a member, takes no share).
//   deposit  = transfer member -> KITTY      (counts for the member like a payment)
//   expense paid from the kitty = payer KITTY (shared equally by all members, like any expense)
//   payout   = transfer KITTY -> member      (returning leftover cash)
// KITTY's net = spent - deposits + payouts = minus the cash that should still be in it, so the
// usual "who pays whom" turns leftover cash into "KITTY -> member" transfers.

// Every currency the app knows (code -> symbol). Each pot picks its own (pot setting "currencies").
export const SYM = {
  PLN: "zł",
  ILS: "₪",
  EUR: "€",
  USD: "$",
  GBP: "£",
  CHF: "CHF",
  CZK: "Kč",
  HUF: "Ft",
  RON: "lei",
  BGN: "лв",
  TRY: "₺",
  GEL: "₾",
  AED: "AED",
  THB: "฿",
  JPY: "¥",
  CAD: "C$",
  AUD: "A$",
  EGP: "E£",
  JOD: "JD",
  SEK: "SEK",
  NOK: "NOK",
  DKK: "DKK",
  ISK: "ISK",
  RSD: "RSD",
  ALL: "ALL",
  MKD: "MKD",
  BAM: "KM",
  MDL: "MDL",
  UAH: "₴",
  AMD: "֏",
  AZN: "₼",
  INR: "₹",
  NPR: "NPR",
  LKR: "LKR",
  VND: "₫",
  KHR: "KHR",
  LAK: "₭",
  IDR: "Rp",
  MYR: "RM",
  SGD: "S$",
  PHP: "₱",
  CNY: "CN¥",
  HKD: "HK$",
  KRW: "₩",
  TWD: "NT$",
  MNT: "₮",
  UZS: "UZS",
  NZD: "NZ$",
  MXN: "MX$",
  BRL: "R$",
  ARS: "AR$",
  CLP: "CL$",
  COP: "CO$",
  PEN: "S/",
  CRC: "₡",
  CUP: "CUP",
  DOP: "RD$",
  ZAR: "R",
  MAD: "MAD",
  TND: "DT",
  KES: "KSh",
  TZS: "TSh",
  ETB: "Br",
  MUR: "MUR",
  SCR: "SCR",
  MVR: "MVR",
  SAR: "SAR",
  QAR: "QAR",
  BHD: "BHD",
  OMR: "OMR",
};
export const CURRENCIES = Object.keys(SYM);
// any ISO 4217 code is accepted (a pot can be in any country); SYM above is only for short symbols
export const isCur = (c) => /^[A-Z]{3}$/.test(String(c || ""));
export const DEFAULT_POT_CURRENCIES = ["PLN", "ILS", "EUR", "USD"]; // pots made before per-pot currencies
// settings key of the agreed ILS rate for a currency (old keys kept: rate / rate_eur / rate_usd)
export const rateKey = (c) => (c === "PLN" ? "rate" : "rate_" + c.toLowerCase());
export const KITTY = "kitty";
export const KITTY_NAME = "קופה משותפת";

// Payment status. Only "paid" rows move money (the group app records paid expenses only).
export const STATUSES = ["paid"];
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
  r[KITTY] = { paid: 0, consumed: 0, sent: 0, received: 0, net: 0 };
  return r;
}

// Who an expense is ON (shares its cost): `parts` = comma list of member keys; empty = all current members.
// Keys of people no longer in the pot are dropped; if none is left, everyone shares it.
export function participants(e, users) {
  const all = users.map((u) => u.key);
  const sel = String(e.parts || "").split(",").filter((k) => all.includes(k));
  return sel.length ? sel : all;
}

// Who PAID an expense: [{u, g, m}] (member key or KITTY, minor units, cash|card).
// `pays` (JSON) holds several payers and/or a partly unassigned bill; otherwise the single payer.
// payer "none" with no pays = the whole bill is not assigned yet.
export const NOBODY = "none";
export function payments(e) {
  if (e.pays) {
    try {
      const a = JSON.parse(e.pays);
      if (Array.isArray(a)) return a.filter((p) => p && p.u && Number(p.g) > 0).map((p) => ({ u: String(p.u), g: Math.round(Number(p.g)), m: p.m === "cash" ? "cash" : "card" }));
    } catch {}
  }
  if (!e.payer || e.payer === NOBODY) return [];
  return [{ u: String(e.payer), g: Number(e.amount_grosz), m: e.method === "cash" ? "cash" : "card" }];
}
export const assignedOf = (e) => payments(e).reduce((s, p) => s + p.g, 0);

// Each participant's share in minor units. Equal split; leftover grosz go to the first participants,
// so the shares always add up exactly to the amount.
export function shares(e, users, amount = Number(e.amount_grosz)) {
  const ps = participants(e, users);
  const amt = amount;
  const base = Math.floor(amt / ps.length);
  let rest = amt - base * ps.length;
  const out = {};
  for (const k of ps) { out[k] = base + (rest > 0 ? 1 : 0); if (rest > 0) rest--; }
  return out;
}

// Balance of ONE currency.
// paid = expenses the person paid · consumed = their share · sent/received = transfers
// net  = paid - consumed + sent - received  (positive => the group owes this person)
export function balance(rows, users) {
  const r = emptyLedger(users);
  for (const e of rows) {
    if (!isPaid(e)) continue;
    const amt = Number(e.amount_grosz);
    if (e.kind === "transfer") {
      if (!r[e.payer] || !r[e.to_user] || e.to_user === e.payer) continue;
      r[e.payer].sent += amt;
      r[e.to_user].received += amt;
      continue;
    }
    // only the assigned part of a bill counts (paid and shared); the unassigned rest waits until it is assigned
    let got = 0;
    for (const p of payments(e)) { if (!r[p.u]) continue; r[p.u].paid += p.g; got += p.g; }
    if (!got) continue;
    for (const [k, v] of Object.entries(shares(e, users, got))) r[k].consumed += v;
  }
  for (const k of Object.keys(r)) r[k].net = r[k].paid - r[k].consumed + r[k].sent - r[k].received;
  return r;
}

export function balances(rows, users, extra = []) {
  const out = {};
  const curs = new Set([...CURRENCIES, ...extra.filter(isCur), ...rows.map((e) => e.currency).filter(isCur)]);
  for (const c of curs) out[c] = balance(rows.filter((e) => (e.currency || "PLN") === c), users);
  return out;
}

// Fewest transfers that zero a set of nets (minor units, sum 0): largest debtor pays largest creditor.
export function minTransfers(nets) {
  const cred = [], debt = [];
  for (const [k, v] of Object.entries(nets)) {
    if (v > 0) cred.push([k, v]);
    else if (v < 0) debt.push([k, -v]);
  }
  const out = [];
  while (cred.length && debt.length) {
    cred.sort((a, b) => b[1] - a[1]);
    debt.sort((a, b) => b[1] - a[1]);
    const c = cred[0], d = debt[0];
    const x = Math.min(c[1], d[1]);
    out.push({ from: d[0], to: c[0], amount: x });
    c[1] -= x; d[1] -= x;
    if (!c[1]) cred.shift();
    if (!d[1]) debt.shift();
  }
  return out;
}

// Settlement in ILS. rates = { PLN, EUR, USD }: ILS per 1 unit, agreed on closing day.
// Needs a rate only for a currency with a non-zero balance. Returns { nets (agorot), transfers: [{from,to,ils}] } or null.
export function settleILS(bals, users, rates) {
  if (typeof rates !== "object" || rates === null) rates = { PLN: rates };
  const keys = [...users.map((u) => u.key), KITTY];
  const nets = Object.fromEntries(keys.map((k) => [k, bals.ILS ? bals.ILS[k].net : 0]));
  for (const cur of Object.keys(bals)) {
    if (cur === "ILS") continue;
    if (!bals[cur] || keys.every((k) => !bals[cur][k].net)) continue;
    const r = Number(rates[cur]);
    if (!(r > 0)) return null;
    for (const k of keys) nets[k] += bals[cur][k].net * r;
  }
  // Round to agorot, then push the rounding remainder onto the largest balance so the sum is exactly 0.
  for (const k of keys) nets[k] = Math.round(nets[k]);
  const drift = keys.reduce((s, k) => s + nets[k], 0);
  if (drift) {
    const big = keys.slice().sort((a, b) => Math.abs(nets[b]) - Math.abs(nets[a]))[0];
    nets[big] -= drift;
  }
  return { nets, transfers: minTransfers(nets).map((t) => ({ from: t.from, to: t.to, ils: t.amount / 100 })) };
}

// Who should pay next (PLN ledger) so it does not all fall on one person: the one furthest behind,
// once the spread between the most ahead and the most behind passes the threshold.
export function nextPayer(ledger, users, thresholdGrosz) {
  const ks = users.map((u) => u.key);
  if (ks.length < 2) return null;
  const sorted = ks.slice().sort((a, b) => ledger[a].net - ledger[b].net);
  const lo = sorted[0], hi = sorted[sorted.length - 1];
  if (ledger[hi].net - ledger[lo].net < thresholdGrosz) return null;
  return lo;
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

// What the trip cost each person: their share of every expense, by currency and category.
export function costReport(rows, users) {
  const rep = {};
  for (const u of users) rep[u.key] = {};
  for (const e of rows) {
    if (e.kind === "transfer" || !isPaid(e)) continue;
    const cur = e.currency || "PLN";
    const amt = Number(e.amount_grosz);
    for (const [k, v] of Object.entries(shares(e, users))) {
      if (!v) continue;
      const c = (rep[k][cur] ||= { total: 0, personal: 0, byCategory: {} });
      c.total += v;
      if (v === amt) c.personal += v; // only this person
      c.byCategory[e.category] = (c.byCategory[e.category] || 0) + v;
      if (e.sub) {
        const cs = ((c.bySub ||= {})[e.category] ||= {});
        cs[e.sub] = (cs[e.sub] || 0) + v;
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
  "אוכל": ["סופר", "מאפייה"],
  "מסעדה": ["ארוחה", "קפה", "בר"],
  "תחבורה": ["מונית/Bolt", "רכבת", "תחבורה ציבורית", "השכרת רכב"],
  "אטרקציות": ["כניסה", "סיור"],
  "קניות": ["מתנות", "ביגוד"],
  "אחר": [],
};

// ---- receipt scan: turn the model's text answer into safe form fields ----
const SCAN_CATEGORIES = ["אוכל", "מסעדה", "תחבורה", "אטרקציות", "קניות", "אחר"];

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
  else if (/^[A-Z]{3}$/.test(cur)) out.currency = cur;
  if (/^\d{4}-\d{2}-\d{2}$/.test(o.date || "")) out.date = o.date;
  if (/^\d{1,2}:\d{2}/.test(o.time || "")) out.time = String(o.time).slice(0, 5).padStart(5, "0");
  if (o.place) out.place = String(o.place).slice(0, 100);
  if (o.address) out.address = String(o.address).replace(/\s+/g, " ").trim().slice(0, 120);
  if (SCAN_CATEGORIES.includes(o.category)) {
    out.category = o.category;
    if ((SUBCATEGORIES[o.category] || []).includes(o.sub)) out.sub = o.sub;
  }
  if (o.description) out.description = String(o.description).slice(0, 200);
  return Object.keys(out).length ? out : null;
}
