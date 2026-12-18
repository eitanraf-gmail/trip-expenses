import { json } from "../../../_lib.js";
import { cleanName } from "../../../_store.js";

// Admin-only maintenance from inside the app (instead of the D1 console).
//   { action: "reset", keep: [ids] } — permanently delete every record of this pot except `keep`, and clear its log
//   { action: "purge" }              — permanently delete records that were already soft-deleted
//   { action: "rename", user, name } — fix a member's display name
//   { action: "remove", user }       — take a member out of this pot (only if no active record names them as payer/receiver)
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
  if (b.action === "rename" || b.action === "remove") {
    const m = data.users.find((u) => u.key === String(b.user));
    if (!m) return json({ error: "החבר לא נמצא בקופה" }, 404);
    if (b.action === "rename") {
      const name = cleanName(b.name);
      if (!name) return json({ error: "שם קצר מדי" }, 400);
      await env.DB.prepare("UPDATE users SET name = ? WHERE id = ?").bind(name, Number(m.key)).run();
      return json({ ok: true, done: `שם שונה: ${m.name} ← ${name}` });
    }
    if (m.key === data.user.key) return json({ error: "אי אפשר להסיר את עצמך" }, 400);
    const used = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM expenses WHERE pot_id = ? AND deleted = 0 AND (payer = ? OR to_user = ?)"
    ).bind(pot, m.key, m.key).first();
    if (used.n) return json({ error: `ל${m.name} יש ${used.n} רשומות פעילות (שילם/קיבל). מחק או תקן אותן קודם, ואז הסר.` }, 409);
    await env.DB.prepare("DELETE FROM members WHERE pot_id = ? AND user_id = ?").bind(pot, Number(m.key)).run();
    return json({ ok: true, done: `${m.name} הוסר/ה מהקופה` });
  }
  return json({ error: "פעולה לא מוכרת" }, 400);
}
