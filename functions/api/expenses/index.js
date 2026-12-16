import { json } from "../../_lib.js";
import { listExpenses, validate, notifyMake } from "../../_store.js";

export async function onRequestGet({ env }) {
  return json({ expenses: await listExpenses(env) });
}

export async function onRequestPost(context) {
  const { request, env, data } = context;
  if (data.user.key === "service") return json({ error: "read only" }, 403);
  const [row, err] = validate(await request.json(), data.users);
  if (err) return json({ error: err }, 400);
  const res = await env.DB.prepare(
    `INSERT INTO expenses (kind, currency, date, time, place, payer, amount_grosz, share_a, category, method, description, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`
  ).bind(row.kind, row.currency, row.date, row.time, row.place, row.payer, row.amount_grosz, row.share_a, row.category, row.method, row.description, data.user.key).first();
  notifyMake(context, "created", res);
  return json({ expense: res }, 201);
}
