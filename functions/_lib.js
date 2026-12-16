// Shared logic: users, money math, balances, daily summary, personal cost report.
// Amounts are integer minor units (grosz / agorot) to avoid float errors.
// Each currency (PLN, ILS) is a separate ledger; they meet only at closing, with one agreed rate.
//
// Row kinds:
//   expense  - payer paid amount; split by share_a (% of users[0]); counts as cost ("consumed")
//   transfer - payer gave amount to the other (e.g. "I paid Orly back for the flights");
//              moves the balance only, it is NOT a cost.

export const CURRENCIES = ["PLN", "ILS"];

export function getUsers(env) {
  // USERS env var: JSON array of exactly two users, e.g.
  // [{"key":"eitan","name":"איתן","email":"a@gmail.com"},{"key":"orly","name":"אורלי","email":"b@gmail.com"}]
  const users = JSON.parse(env.USERS || "[]");
  if (users.length !== 2) throw new Error("USERS must contain exactly 2 users");
  return users.map((u) => ({ ...u, email: String(u.email).toLowerCase() }));
}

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

// One final transfer in ILS. rate = ILS per 1 PLN, agreed on closing day.
export function settleILS(bals, users, rate) {
  const [A, B] = users.map((u) => u.key);
  const r = Number(rate);
  if (!(r > 0)) return null;
  const netA = bals.ILS[A].net / 100 + (bals.PLN[A].net / 100) * r;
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
  rows = rows.filter((e) => (e.currency || "PLN") === currency);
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
    if (e.kind === "transfer") continue;
    const cur = e.currency || "PLN";
    const amt = Number(e.amount_grosz);
    const consA = Math.round((amt * Number(e.share_a)) / 100);
    for (const [k, v] of [[A, consA], [B, amt - consA]]) {
      if (!v) continue;
      const c = (rep[k][cur] ||= { total: 0, personal: 0, byCategory: {} });
      c.total += v;
      if (v === amt) c.personal += v; // 100% mine
      c.byCategory[e.category] = (c.byCategory[e.category] || 0) + v;
    }
  }
  return rep;
}

export function toGrosz(v) {
  const n = Number(String(v).replace(",", "."));
  if (!Number.isFinite(n) || n <= 0 || n > 1e7) return null;
  return Math.round(n * 100);
}
