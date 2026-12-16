import { test } from "node:test";
import assert from "node:assert/strict";
import { balance, balances, settleILS, nextPayer, daily, costReport, toGrosz } from "../functions/_lib.js";
import { parseScan as parseScan2 } from "../functions/_lib.js";

const users = [{ key: "eitan" }, { key: "orly" }];
const ex = (date, payer, amt, share_a = 50, currency = "PLN") =>
  ({ kind: "expense", date, payer, amount_grosz: Math.round(amt * 100), share_a, currency });
const tr = (date, payer, amt, currency = "ILS") =>
  ({ kind: "transfer", date, payer, amount_grosz: Math.round(amt * 100), share_a: 0, currency });

test("toGrosz", () => {
  assert.equal(toGrosz("12,5"), 1250);
  assert.equal(toGrosz("-3"), null);
  assert.equal(toGrosz("abc"), null);
});

test("50/50: 600 vs 400 => orly owes 100", () => {
  const b = balance([ex("d", "eitan", 600), ex("d", "orly", 400)], users);
  assert.equal(b.eitan.net, 10000);
  assert.equal(b.orly.net, -10000);
});

test("personal and 'for the other'", () => {
  assert.equal(balance([ex("d", "eitan", 50, 100)], users).eitan.net, 0);
  assert.equal(balance([ex("d", "eitan", 50, 0)], users).orly.net, -5000);
});

test("odd grosz do not get lost", () => {
  const b = balance([ex("d", "orly", 0.01)], users);
  assert.equal(b.eitan.consumed + b.orly.consumed, 1);
});

test("flights paid by orly, eitan paid back => ILS ledger is zero, cost still recorded", () => {
  const rows = [ex("2026-11-01", "orly", 2400, 50, "ILS"), tr("2026-11-02", "eitan", 1200)];
  const b = balances(rows, users);
  assert.equal(b.ILS.eitan.net, 0);
  assert.equal(b.ILS.orly.net, 0);
  const rep = costReport(rows, users);
  assert.equal(rep.eitan.ILS.total, 120000);
  assert.equal(rep.orly.ILS.total, 120000);
});

test("currencies are separate ledgers; closing converts PLN with one rate", () => {
  const rows = [ex("d", "orly", 200, 50, "ILS"), ex("d", "eitan", 300)]; // eitan owes 100 ILS, orly owes 150 PLN
  const b = balances(rows, users);
  assert.equal(b.ILS.orly.net, 10000);
  assert.equal(b.PLN.eitan.net, 15000);
  // at 0.9: 150 PLN = 135 ILS, minus 100 ILS => orly pays eitan 35
  assert.deepEqual(settleILS(b, users, 0.9), { from: "orly", to: "eitan", ils: 35 });
  assert.equal(settleILS(b, users, null), null);
});

test("personal cost report", () => {
  const rep = costReport([ex("d", "eitan", 80, 100), ex("d", "orly", 100)], users);
  assert.equal(rep.eitan.PLN.total, 13000);
  assert.equal(rep.eitan.PLN.personal, 8000);
  assert.equal(rep.orly.PLN.total, 5000);
});

test("next payer is the one who is behind", () => {
  const b = balance([ex("d", "orly", 400)], users);
  assert.equal(nextPayer(b, users, 10000), "eitan");
  assert.equal(nextPayer(b, users, 30000), null);
});

test("daily per currency with running balance", () => {
  const d = daily([ex("2026-12-18", "eitan", 100), ex("2026-12-17", "orly", 300), ex("2026-11-01", "orly", 99, 50, "ILS")], users);
  assert.equal(d.length, 2);
  assert.equal(d[0].cumulative.orly.net, 15000);
  assert.equal(d[1].cumulative.orly.net, 10000);
});

import { parseScan } from "../functions/_lib.js";
test("parseScan: typical model output with prose around JSON", () => {
  const t = 'Here is the data:\n{"amount": "48,90", "currency": "PLN", "date": "2026-12-17", "time": "9:05", "place": "Żabka", "category": "אוכל", "description": "מים וחטיפים"}';
  assert.deepEqual(parseScan(t), { amount: 48.9, currency: "PLN", date: "2026-12-17", time: "09:05", place: "Żabka", category: "אוכל", description: "מים וחטיפים" });
});
test("parseScan: junk and unknown values are dropped", () => {
  assert.equal(parseScan("no json"), null);
  assert.deepEqual(parseScan('{"amount": -5, "currency":"GBP", "category":"food", "place":"X"}'), { place: "X" });
  assert.equal(parseScan('{"amount": 12, "currency":"€"}').currency, "EUR");
});

test("settleILS converts PLN and EUR with their own rates", () => {
  const users = [{ key: "eitan", name: "E" }, { key: "orly", name: "O" }];
  const rows = [
    { kind: "expense", payer: "eitan", currency: "PLN", amount_grosz: 10000, share_a: 50 }, // orly owes 50 zł
    { kind: "expense", payer: "orly", currency: "EUR", amount_grosz: 2000, share_a: 50 },   // eitan owes 10 €
  ];
  const b = balances(rows, users);
  assert.equal(settleILS(b, users, { PLN: 0.9 }), null); // EUR balance needs a rate
  // eitan: +50*0.9 - 10*4 = 45 - 40 = +5 → orly pays 5
  assert.deepEqual(settleILS(b, users, { PLN: 0.9, EUR: 4 }), { from: "orly", to: "eitan", ils: 5 });
});

test("costReport breaks a category down by sub-type; scan keeps only a valid sub", () => {
  const users = [{ key: "a", name: "A" }, { key: "b", name: "B" }];
  const rows = [
    { kind: "expense", payer: "a", currency: "EUR", amount_grosz: 4000, share_a: 50, category: "טיסות", sub: "מושבים" },
    { kind: "expense", payer: "a", currency: "EUR", amount_grosz: 2000, share_a: 50, category: "טיסות", sub: "" },
  ];
  const r = costReport(rows, users);
  assert.equal(r.a.EUR.byCategory["טיסות"], 3000);
  assert.deepEqual(r.a.EUR.bySub["טיסות"], { "מושבים": 2000 });
  assert.equal(parseScan2('{"amount":10,"category":"טיסות","sub":"מושבים"}').sub, "מושבים");
  assert.equal(parseScan2('{"amount":10,"category":"טיסות","sub":"קפה"}').sub, undefined);
});

test("unpaid / due rows stay out of balances, daily and cost", async () => {
  const { balances, daily, costReport } = await import("../functions/_lib.js");
  const users = [{ key: "a", name: "A" }, { key: "b", name: "B" }];
  const rows = [
    { kind: "expense", payer: "a", currency: "PLN", amount_grosz: 1000, share_a: 50, date: "2026-12-17", status: "paid", category: "אוכל" },
    { kind: "expense", payer: "a", currency: "PLN", amount_grosz: 9000, share_a: 50, date: "2026-12-17", status: "due", category: "לינה" },
  ];
  assert.equal(balances(rows, users).PLN.a.net, 500);
  assert.equal(daily(rows, users, "PLN")[0].total, 1000);
  assert.equal(costReport(rows, users).a.PLN.total, 500);
});

test("settleILS includes USD with its own rate; parseScan reads $", () => {
  const users = [{ key: "eitan" }, { key: "orly" }];
  const b = balances([
    { kind: "expense", payer: "eitan", currency: "USD", amount_grosz: 10000, share_a: 50 }, // orly owes 50 $
  ], users);
  assert.equal(settleILS(b, users, { PLN: 0.9 }), null);
  assert.deepEqual(settleILS(b, users, { USD: 3.6 }), { from: "orly", to: "eitan", ils: 180 });
  assert.equal(parseScan('{"amount": 80, "currency":"$"}').currency, "USD");
});
