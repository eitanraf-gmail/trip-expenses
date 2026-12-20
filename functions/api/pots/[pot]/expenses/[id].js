import { json } from "../../../../_lib.js";
import { validate } from "../../../../_store.js";

// Only the member who recorded the entry, or the pot's owner (admin), may change, delete or restore it.
async function guard(env, data, id) {
  const row = await env.DB.prepare("SELECT created_by, status FROM expenses WHERE id=? AND pot_id=?").bind(id, data.pot.id).first();
  if (!row || (row.status === "doc" && row.created_by !== data.user.key)) return json({ error: "not found" }, 404);
  if (row.created_by !== data.user.key && data.role !== "owner" && data.role !== "editor" && !data.isAdmin)
    return json({ error: "רק מי שרשם את הפעולה (או המנהל) יכול לשנות או למחוק אותה" }, 403);
  return null;
}

export async function onRequestPut({ request, env, data, params }) {
  if (data.service) return json({ error: "read only" }, 403);
  const denied = await guard(env, data, params.id);
  if (denied) return denied;
  const [row, err] = validate(await request.json(), data.users, data.pot.id);
  if (err) return json({ error: err }, 400);
  const res = await env.DB.prepare(
    `UPDATE expenses SET receipt_key=COALESCE(?, receipt_key), kind=?, currency=?, date=?, time=?, place=?, payer=?, amount_grosz=?, share_a=?, category=?, sub=?, leg=?, use_date=?, status=?, booking=?, method=?, parts=?, to_user=?, pays=?, geo=?,
       description=?, updated_by=?, updated_at=datetime('now')
     WHERE id=? AND pot_id=? AND deleted=0 RETURNING *`
  ).bind(row.receipt_key, row.kind, row.currency, row.date, row.time, row.place, row.payer, row.amount_grosz, row.share_a, row.category, row.sub, row.leg, row.use_date, row.status, row.booking,
    row.method, row.parts, row.to_user, row.pays, row.geo, row.description, data.user.key, params.id, data.pot.id).first();
  if (!res) return json({ error: "not found" }, 404);
  return json({ expense: res });
}

// Soft delete: the row stays for audit
export async function onRequestDelete({ env, data, params }) {
  if (data.service) return json({ error: "read only" }, 403);
  const denied = await guard(env, data, params.id);
  if (denied) return denied;
  const res = await env.DB.prepare(
    `UPDATE expenses SET deleted=1, updated_by=?, updated_at=datetime('now') WHERE id=? AND pot_id=? AND deleted=0 RETURNING *`
  ).bind(data.user.key, params.id, data.pot.id).first();
  if (!res) return json({ error: "not found" }, 404);
  return json({ ok: true, expense: res }); // the full row goes to the activity log
}

// Restore a deleted record (PATCH {restore:true}); logged like any change
export async function onRequestPatch({ request, env, data, params }) {
  if (data.service) return json({ error: "read only" }, 403);
  const body = await request.json().catch(() => ({}));
  if (!body.restore) return json({ error: "bad request" }, 400);
  const denied = await guard(env, data, params.id);
  if (denied) return denied;
  const res = await env.DB.prepare(
    `UPDATE expenses SET deleted=0, updated_by=?, updated_at=datetime('now') WHERE id=? AND pot_id=? AND deleted=1 RETURNING *`
  ).bind(data.user.key, params.id, data.pot.id).first();
  if (!res) return json({ error: "not found" }, 404);
  return json({ expense: res });
}
