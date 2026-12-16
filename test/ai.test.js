import { test } from "node:test";
import assert from "node:assert/strict";
import { scanReceipt, scanPdf } from "../functions/_ai.js";

const good = '{"amount": 40, "currency": "EUR", "category": "טיסות", "sub": "מושבים", "leg": "הלוך"}';

test("scan falls back past a retired model and reports which one answered", async () => {
  const calls = [];
  const env = { AI: {
    async run(model, input) {
      calls.push(model);
      if (calls.length === 1) throw new Error("5028: model was deprecated");
      assert.ok(Array.isArray(input.messages[0].content), "new models get image_url content");
      return { response: good };
    },
  } };
  const r = await scanReceipt(env, new Uint8Array([1, 2, 3]));
  assert.equal(r.scan.amount, 40);
  assert.equal(r.scan.leg, "הלוך");
  assert.equal(calls.length, 2);
  assert.equal(r.model, calls[1]);
});

test("pdf: toMarkdown text goes to a text model; all failures are listed", async () => {
  const env = { AI: {
    async toMarkdown() { return [{ data: "Wizz Air TOTAL 40 EUR" }]; },
    async run() { throw new Error("5028: gone"); },
  } };
  const r = await scanPdf(env, new Uint8Array([37]));
  assert.ok(r.error.includes("5028"));
  const env2 = { AI: { async toMarkdown() { return [{ data: "x" }]; }, async run() { return { response: { amount: 12, currency: "PLN" } }; } } };
  assert.equal((await scanPdf(env2, new Uint8Array([37]))).scan.amount, 12);
});
