import { json } from "../../../_lib.js";

// Admin: delete the pot (soft). It disappears for every member; records stay in the DB and the
// admin can restore it (PATCH /api/pots). The client asks to type the pot's name first.
export async function onRequestDelete({ request, env, data }) {
  if (!data.isAdmin) return json({ error: "רק מנהל יכול למחוק קופה" }, 403);
  const body = await request.json().catch(() => ({}));
  if (String(body.name || "").trim() !== data.pot.name) return json({ error: "השם לא תואם — הקופה לא נמחקה" }, 400);
  await env.DB.prepare("UPDATE pots SET deleted = 1 WHERE id = ?").bind(data.pot.id).run();
  return json({ deleted: data.pot.name });
}
