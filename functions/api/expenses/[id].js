import { json } from "../../_lib.js";
import { validate, notifyMake } from "../../_store.js";

export async function onRequestPut(context) {
  const { request, env, data, params } = context;
  const [row, err] = validate(await request.json(), data.users);
  if (err) return json({ error: err }, 400);
  const res = await env.DB.prepare(
    `UPDATE expenses SET kind=?, currency=?, date=?, time=?, place=?, payer=?, amount_grosz=?, share_a=?, category=?, method=?, description=?,
       updated_by=?, updated_at=datetime('now')
     WHERE id=? AND deleted=0 RETURNING *`
  ).bind(row.kind, row.currency, row.date, row.time, row.place, row.payer, row.amount_grosz, row.share_a, row.category, row.method, row.description, data.user.key, params.id).first();
  if (!res) return json({ error: "not found" }, 404);
  notifyMake(context, "updated", res);
  return json({ expense: res });
}

// Soft delete: the row stays for audit
export async function onRequestDelete(context) {
  const { env, data, params } = context;
  const res = await env.DB.prepare(
    `UPDATE expenses SET deleted=1, updated_by=?, updated_at=datetime('now') WHERE id=? AND deleted=0 RETURNING *`
  ).bind(data.user.key, params.id).first();
  if (!res) return json({ error: "not found" }, 404);
  notifyMake(context, "deleted", res);
  return json({ ok: true });
}
