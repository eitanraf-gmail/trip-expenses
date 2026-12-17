import { test } from "node:test";
import assert from "node:assert/strict";
import { balance, balances, shares, settleILS, minTransfers, nextPayer, daily, costReport, toGrosz, parseScan } from "../functions/_lib.js";
import { validate } from "../functions/_store.js";

const users = ["a", "b", "c", "d", "e", "f"].map((key) => ({ key, name: key.toUpperCase() }));
const ex = (payer, amt, parts = "", currency = "PLN", extra = {}) =>
  ({ kind: "expense", date: "2026-12-17", payer, amount_grosz: Math.round(amt * 100), parts, currency, category: "אוכל", ...extra });
const tr = (payer, to_user, amt, currency = "PLN") =>
  ({ kind: "transfer", date: "2026-12-17", payer, to_user, amount_grosz: Math.round(amt * 100), currency });
const sum = (o) => Object.values(o).reduce((s, v) => s + v, 0);

test("toGrosz", () => {
  assert.equal(toGrosz("12,5"), 1250);
  assert.equal(toGrosz("-3"), null);
  assert.equal(toGrosz("abc"), null);
});

test("equal split among everyone: 600 zł paid by A => A +500, others -100", () => {
  const b = balance([ex("a", 600)], users);
  assert.equal(b.a.net, 50000);
  for (const k of "bcdef") assert.equal(b[k].net, -10000);
});

test("split among some: dinner for 4 (a,b,c,d), paid by c", () => {
  const b = balance([ex("c", 200, "a,b,c,d")], users);
  assert.equal(b.c.net, 15000);
  assert.equal(b.a.net, -5000);
  assert.equal(b.e.net, 0);
  assert.equal(b.f.net, 0);
});

test("odd grosz never get lost: 100 zł among 6 and 0.05 zł among 3", () => {
  const s = shares(ex("a", 100), users);
  assert.equal(sum(s), 10000);
  assert.ok(Math.max(...Object.values(s)) - Math.min(...Object.values(s)) <= 1);
  assert.equal(sum(shares(ex("a", 0.05, "a,b,c"), users)), 5);
});

test("unknown participant keys are ignored; none left = everyone", () => {
  assert.deepEqual(Object.keys(shares(ex("a", 60, "a,zzz"), users)), ["a"]);
  assert.equal(Object.keys(shares(ex("a", 60, "zzz"), users)).length, 6);
});

test("personal expense (only the payer) changes nobody's balance", () => {
  const b = balance([ex("b", 89, "b")], users);
  for (const k of "abcdef") assert.equal(b[k].net, 0);
});

test("transfer moves the balance to zero and is not a cost", () => {
  const rows = [ex("a", 120, "a,b"), tr("b", "a", 60)];
  const b = balance(rows, users);
  assert.equal(b.a.net, 0);
  assert.equal(b.b.net, 0);
  const r = costReport(rows, users);
  assert.equal(r.b.PLN.total, 6000);
});

test("the sum of all nets is always 0", () => {
  const rows = [ex("a", 333.33), ex("b", 71.07, "b,c,d"), ex("f", 12.01, "a,f"), tr("c", "a", 10)];
  const b = balance(rows, users);
  assert.equal(sum(Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.net]))), 0);
});

test("minTransfers: fewest transfers, everything cleared", () => {
  const nets = { a: 50000, b: -10000, c: -10000, d: -10000, e: -10000, f: -10000 };
  const t = minTransfers(nets);
  assert.equal(t.length, 5);
  assert.ok(t.every((x) => x.to === "a" && x.amount === 10000));
  assert.equal(minTransfers({ a: 3000, b: -3000, c: 2000, d: -2000 }).length, 2);
});

test("settleILS: one rate per currency, transfers zero every balance", () => {
  const bals = balances([ex("a", 600), ex("b", 60, "", "EUR")], users);
  assert.equal(settleILS(bals, users, { PLN: 0.9 }), null); // EUR balance needs a rate
  const s = settleILS(bals, users, { PLN: 0.9, EUR: 4 });
  assert.equal(sum(s.nets), 0);
  // a: +500 zł*0.9 - 10 €*4 = 410 ₪ ; b: -100 zł*0.9 + 50 €*4 = 110 ₪ ; others: -90 - 40 = -130 ₪
  assert.equal(s.nets.a, 41000);
  assert.equal(s.nets.b, 11000);
  assert.equal(s.nets.c, -13000);
  const after = { ...s.nets };
  for (const t of s.transfers) { after[t.from] += Math.round(t.ils * 100); after[t.to] -= Math.round(t.ils * 100); }
  assert.ok(Object.values(after).every((v) => v === 0));
  assert.ok(s.transfers.length <= 5);
});

test("settleILS rounding: nets still sum to exactly 0", () => {
  const bals = balances([ex("a", 100), ex("b", 0.07, "a,b,c")], users);
  const s = settleILS(bals, users, { PLN: 0.9137 });
  assert.equal(sum(s.nets), 0);
});

test("next payer: the one furthest behind, only past the threshold", () => {
  const b = balance([ex("a", 600)], users);
  assert.equal(nextPayer(b, users, 100000), null);
  assert.ok("bcdef".includes(nextPayer(b, users, 10000)));
  const b2 = balance([ex("a", 600), ex("b", 300)], users);
  assert.ok("cdef".includes(nextPayer(b2, users, 10000)));
});

test("daily per currency with running balance", () => {
  const rows = [ex("a", 60), { ...ex("b", 120), date: "2026-12-18" }];
  const d = daily(rows, users);
  assert.equal(d.length, 2);
  assert.equal(d[1].total, 12000);
  assert.equal(d[1].cumulative.a.net, 3000); // +50 -20
});

test("cost report: share per person, personal part, by category and sub", () => {
  const r = costReport([ex("a", 60), ex("b", 30, "b", "PLN", { category: "קניות", sub: "ביגוד" })], users);
  assert.equal(r.a.PLN.total, 1000);
  assert.equal(r.b.PLN.total, 4000);
  assert.equal(r.b.PLN.personal, 3000);
  assert.deepEqual(r.b.PLN.bySub["קניות"], { "ביגוד": 3000 });
});

test("validate: participants stored explicitly; transfer needs another member", () => {
  const [row] = validate({ amount: "10", payer: "a", date: "2026-12-17", category: "אוכל" }, users, 1);
  assert.equal(row.parts, "a,b,c,d,e,f"); // everyone at the time -> later joiners are not charged
  const [row2] = validate({ amount: "10", payer: "a", date: "2026-12-17", parts: ["c", "a", "zz"] }, users, 1);
  assert.equal(row2.parts, "a,c");
  assert.equal(validate({ amount: "10", payer: "a", date: "2026-12-17", parts: ["zz"] }, users, 1)[1], "לא נבחרו משתתפים");
  assert.ok(validate({ kind: "transfer", amount: "10", payer: "a", to_user: "a", date: "2026-12-17" }, users, 1)[1]);
  const [t] = validate({ kind: "transfer", amount: "10", payer: "a", to_user: "b", date: "2026-12-17" }, users, 1);
  assert.equal(t.to_user, "b");
  assert.equal(t.parts, "");
});

test("parseScan: currencies and categories of the group app", () => {
  assert.equal(parseScan('{"amount": 12, "currency":"€"}').currency, "EUR");
  assert.equal(parseScan('{"amount": 80, "currency":"$"}').currency, "USD");
  assert.equal(parseScan('{"amount": 50, "category":"מסעדה", "sub":"קפה"}').sub, "קפה");
  assert.equal(parseScan('{"amount": 50, "category":"טיסות"}').category, undefined); // no flights in the group app
});
