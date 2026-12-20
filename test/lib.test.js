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

test("odd grosz never get lost: 100 zł among 6 and 0.05 zł among 3", () => {
  const s = shares(ex("a", 100), users);
  assert.equal(sum(s), 10000);
  assert.ok(Math.max(...Object.values(s)) - Math.min(...Object.values(s)) <= 1);
  assert.equal(sum(shares(ex("a", 0.05), users)), 5);
});

test("transfer settles and is not a cost: 120 by a => everyone owes 20; b pays a 20", () => {
  const rows = [ex("a", 120), tr("b", "a", 20)];
  const b = balance(rows, users);
  assert.equal(b.a.net, 8000);
  assert.equal(b.b.net, 0);
  const r = costReport(rows, users);
  assert.equal(r.b.PLN.total, 2000);
});

test("participants: an expense is on the chosen members only; empty = everyone", () => {
  const b = balance([ex("c", 600, "c"), ex("a", 60, "a,b")], users);
  assert.equal(b.c.net, 0);          // 600 on c only, paid by c
  assert.equal(b.a.net, 6000 - 3000); // 60 on a and b
  assert.equal(b.b.net, -3000);
  assert.equal(b.f.net, 0);
  const all = balance([ex("a", 600)], users);
  assert.equal(all.f.net, -10000);
});

test("bill with several payers and an unassigned rest: only the assigned part counts", () => {
  const bill = ex("a", 765, "", "PLN", { pays: JSON.stringify([{ u: "a", g: 12100, m: "card" }, { u: "b", g: 32200, m: "cash" }]) });
  const b = balance([bill], users.slice(0, 3)); // a, b, c share the assigned 443
  assert.equal(b.a.paid, 12100);
  assert.equal(b.b.paid, 32200);
  assert.equal(sum(Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.net]))), 0);
  assert.equal(b.c.consumed + b.a.consumed + b.b.consumed, 44300);
  const none = balance([ex("none", 100)], users);
  assert.equal(none.a.consumed, 0); // nothing assigned yet: no effect
});

test("the sum of all nets is always 0", () => {
  const rows = [ex("a", 333.33), ex("b", 71.07), ex("f", 12.01), tr("c", "a", 10)];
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

test("cost report: equal share per person, by category and sub", () => {
  const r = costReport([ex("a", 60), ex("b", 30, "", "PLN", { category: "קניות", sub: "ביגוד" })], users);
  assert.equal(r.a.PLN.total, 1500);
  assert.equal(r.b.PLN.total, 1500);
  assert.deepEqual(r.b.PLN.bySub["קניות"], { "ביגוד": 500 });
});

test("validate: participants, payments, unassigned bill; transfer needs another member", () => {
  const [row] = validate({ amount: "10", payer: "a", date: "2026-12-17", category: "אוכל", parts: ["c", "zz"] }, users, 1);
  assert.equal(row.parts, "c");
  assert.equal(validate({ amount: "10", payer: "a", date: "2026-12-17", parts: users.map((u) => u.key) }, users, 1)[0].parts, "");
  const [bill] = validate({ amount: "765", date: "2026-12-17", pays: [{ u: "a", amount: "121", method: "card" }, { u: "b", amount: "300", method: "cash" }] }, users, 1);
  assert.equal(bill.payer, "a");
  assert.deepEqual(JSON.parse(bill.pays), [{ u: "a", g: 12100, m: "card" }, { u: "b", g: 30000, m: "cash" }]);
  assert.equal(validate({ amount: "765", date: "2026-12-17", pays: [] }, users, 1)[0].payer, "none");
  assert.ok(validate({ amount: "10", date: "2026-12-17", pays: [{ u: "a", amount: "11" }] }, users, 1)[1]);
  assert.equal(validate({ amount: "10", date: "2026-12-17", pays: [{ u: "a", amount: "10", method: "cash" }] }, users, 1)[0].pays, "");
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

test("shared kitty: deposits count as payment, kitty spending is split equally, leftover is paid back", () => {
  const two = users.slice(0, 2); // a deposited 400, b 200, kitty spent 300 => each consumed 150
  const b = balance([tr("a", "kitty", 400), tr("b", "kitty", 200), ex("kitty", 300)], two);
  assert.equal(b.a.net, 25000);
  assert.equal(b.b.net, 5000);
  assert.equal(b.kitty.net, -30000); // 300 cash should still be in the kitty
  const t = minTransfers(Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.net])));
  assert.deepEqual(t, [{ from: "kitty", to: "a", amount: 25000 }, { from: "kitty", to: "b", amount: 5000 }]);
  // after paying out, everything is balanced
  const after = balance([tr("a", "kitty", 400), tr("b", "kitty", 200), ex("kitty", 300), tr("kitty", "a", 250), tr("kitty", "b", 50)], two);
  assert.deepEqual(Object.values(after).map((v) => v.net), [0, 0, 0]);
});

test("validate: kitty may pay an expense and receive a deposit, but not deposit to itself", () => {
  assert.equal(validate({ amount: "50", payer: "kitty", date: "2026-12-17", kind: "expense", category: "אוכל" }, users, 1)[1], null);
  assert.equal(validate({ amount: "200", payer: "a", to_user: "kitty", date: "2026-12-17", kind: "transfer" }, users, 1)[1], null);
  assert.notEqual(validate({ amount: "5", payer: "kitty", to_user: "kitty", date: "2026-12-17", kind: "transfer" }, users, 1)[1], null);
});

test("documentation-only record: status doc, no pays, counts in no balance", () => {
  const users = [{ key: "1", name: "a" }, { key: "2", name: "b" }];
  const [row, err] = validate({ amount: "99", date: "2026-12-20", payer: "1", status: "doc", pays: [{ u: "1", amount: "99" }] }, users, 1);
  assert.equal(err, null);
  assert.equal(row.status, "doc");
  const r = balance([{ ...row }], users);
  assert.equal(r["1"].paid, 0);
  assert.equal(r["2"].net, 0);
});

test("any currency: its own ledger, and settleILS needs its rate", () => {
  const bals = balances([ex("a", 60, "", "GBP")], users);
  assert.equal(bals.GBP.a.net, 5000);
  assert.equal(settleILS(bals, users, {}), null);
  const s = settleILS(bals, users, { GBP: 4.5 });
  assert.equal(s.nets.a, 22500);
  assert.equal(sum(s.nets), 0);
});

test("any ISO currency (not in the symbol list) gets its own ledger", () => {
  const bals = balances([ex("a", 60, "", "XOF")], users, ["KES"]);
  assert.equal(bals.XOF.a.net, 5000);
  assert.ok(bals.KES);
  assert.equal(settleILS(bals, users, { XOF: 0.006 }).nets.a, 30);
});

test("parseScan keeps the printed address and any ISO currency", () => {
  const s = parseScan('{"amount":"12,50","currency":"czk","place":"Pekárna","address":"Karlova 5,  Praha"}');
  assert.equal(s.currency, "CZK");
  assert.equal(s.address, "Karlova 5, Praha");
});
