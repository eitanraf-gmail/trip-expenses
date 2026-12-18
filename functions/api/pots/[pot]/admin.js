import { json } from "../../../_lib.js";

// Admin-only maintenance from inside the app (instead of the D1 console).
//   { action: "reset", keep: [ids] } — permanently delete every record of this pot except `keep`, and clear its log
//   { action: "purge" }              — permanently delete records that were already soft-deleted
// The middleware writes one log line for this call after it runs, so the reset itself stays documented.
export async function onRequestPost({ env, data, request }) {
  if (!data.isAdmin) return json({ error: "רק המנהל יכול לבצע פעולה זו" }, 403);
  const b = await request.json().catch(() => ({}));
  const pot = data.pot.id;
  if (b.action === "purge") {
    const r = await env.DB.prepare("DELETE FROM expenses WHERE pot_id = ? AND deleted = 1").bind(pot).run();
    return json({ ok: true, deleted: `נמחקו לצמיתות ${r.meta.changes} רשומות שהיו מסומנות כמחוקות` });
  }
  if (b.action === "reset") {
    const keep = [...new Set((Array.isArray(b.keep) ? b.keep : []).map(Number).filter(Number.isInteger))];
    const ph = keep.map(() => "?").join(",");
    const del = env.DB.prepare(`DELETE FROM expenses WHERE pot_id = ?${keep.length ? ` AND id NOT IN (${ph})` : ""}`).bind(pot, ...keep);
    const [r] = await env.DB.batch([del, env.DB.prepare("DELETE FROM events WHERE pot_id = ?").bind(pot)]);
    return json({ ok: true, deleted: `איפוס: נמחקו לצמיתות ${r.meta.changes} רשומות, היומן נוקה. נשמרו: ${keep.length ? keep.map((k) => "#" + k).join(", ") : "אף רשומה"}` });
  }
  return json({ error: "פעולה לא מוכרת" }, 400);
}
