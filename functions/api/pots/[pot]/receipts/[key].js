// Show a receipt image — only to members of the pot it belongs to.
import { json } from "../../../../_lib.js";

export async function onRequestGet({ env, data, params }) {
  const key = String(params.key);
  if (!key.startsWith(`p${data.pot.id}_`) || !/^[\w.-]+$/.test(key)) return json({ error: "not found" }, 404);
  const obj = env.RECEIPTS && (await env.RECEIPTS.get(key));
  if (!obj) return json({ error: "not found" }, 404);
  return new Response(obj.body, {
    headers: {
      "content-type": obj.httpMetadata?.contentType || "image/jpeg",
      "content-disposition": `inline; filename="${key}"`,
      "x-content-type-options": "nosniff",
      "cache-control": "private, max-age=86400",
    },
  });
}

// Delete a stored file — only one that no live record points to (leftovers from failed attempts).
export async function onRequestDelete({ env, data, params }) {
  if (data.service) return json({ error: "read only" }, 403);
  const key = String(params.key);
  if (!key.startsWith(`p${data.pot.id}_`) || !/^[\w.-]+$/.test(key)) return json({ error: "not found" }, 404);
  const used = await env.DB.prepare("SELECT id FROM expenses WHERE pot_id = ? AND deleted = 0 AND receipt_key = ?").bind(data.pot.id, key).first();
  if (used) return json({ error: `הקובץ משויך לרשומה #${used.id} — אי אפשר למחוק` }, 409);
  if (!env.RECEIPTS || !(await env.RECEIPTS.head(key))) return json({ error: "הקובץ לא נמצא" }, 404);
  await env.RECEIPTS.delete(key);
  return json({ ok: true, deleted: key });
}
