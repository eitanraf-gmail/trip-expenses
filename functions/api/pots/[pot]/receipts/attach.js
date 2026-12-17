// Attach a stored file (already in R2) to an existing record — for files uploaded but never saved with a record.
import { json } from "../../../../_lib.js";

export async function onRequestPost({ request, env, data }) {
  if (data.service) return json({ error: "read only" }, 403);
  const body = await request.json();
  const key = String(body.key || "");
  if (!key.startsWith(`p${data.pot.id}_`) || !/^[\w.-]+$/.test(key)) return json({ error: "קובץ לא תקין" }, 400);
  if (!env.RECEIPTS || !(await env.RECEIPTS.head(key))) return json({ error: "הקובץ לא נמצא" }, 404);
  const res = await env.DB.prepare(
    `UPDATE expenses SET receipt_key=?, updated_by=?, updated_at=datetime('now') WHERE id=? AND pot_id=? AND deleted=0 RETURNING *`
  ).bind(key, data.user.key, Number(body.expense_id), data.pot.id).first();
  if (!res) return json({ error: "הרשומה לא נמצאה" }, 404);
  return json({ expense: res });
}
