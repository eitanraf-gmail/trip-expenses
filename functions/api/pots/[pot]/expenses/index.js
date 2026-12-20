import { json } from "../../../../_lib.js";
import { listExpenses, validate, getSettings } from "../../../../_store.js";

export async function onRequestGet({ env, data }) {
  return json({ expenses: await listExpenses(env, data.pot.id, data.user.key) });
}

export async function onRequestPost({ request, env, data }) {
  if (data.service) return json({ error: "read only" }, 403);
  const [row, err] = validate(await request.json(), data.users, data.pot.id);
  if (err) return json({ error: err }, 400);
  // a deposits-only pot takes deposits (and private documentation), not shared expenses
  if (row.kind === "expense" && row.status !== "doc" && (await getSettings(env, data.pot.id)).mode === "deposits")
    return json({ error: "קופת הפקדות בלבד — אפשר לרשום רק הפקדות" }, 400);
  const res = await env.DB.prepare(
    `INSERT INTO expenses (pot_id, receipt_key, kind, currency, date, time, place, payer, amount_grosz, share_a, category, sub, leg, use_date, status, booking, method, description, created_by, parts, to_user, pays, geo)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`
  ).bind(data.pot.id, row.receipt_key, row.kind, row.currency, row.date, row.time, row.place, row.payer, row.amount_grosz, row.share_a,
    row.category, row.sub, row.leg, row.use_date, row.status, row.booking, row.method, row.description, data.user.key, row.parts, row.to_user, row.pays, row.geo).first();
  return json({ expense: res }, 201);
}
