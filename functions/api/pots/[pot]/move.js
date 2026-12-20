// Move an expense (with its receipt) or an unattached receipt file to another pot of mine.
// POST { id, to } — the record is re-created in the target pot as paid by me, shared equally there
//                   (other members' payments do not carry over), and removed from this pot.
// POST { key, to } — an unattached receipt file moves to the target pot.
import { json } from "../../../_lib.js";
import { getSettings } from "../../../_store.js";

async function copyReceipt(env, key, toPot) {
  const obj = await env.RECEIPTS?.get(key);
  if (!obj) return null;
  const ext = key.split(".").pop();
  const nk = `p${toPot}_${crypto.randomUUID()}.${ext}`;
  await env.RECEIPTS.put(nk, await obj.arrayBuffer(), { httpMetadata: obj.httpMetadata, customMetadata: { ...(obj.customMetadata || {}), pot: String(toPot) } });
  return nk;
}

export async function onRequestPost({ request, env, data }) {
  if (data.service || !data.me) return json({ error: "read only" }, 403);
  const body = await request.json().catch(() => ({}));
  const to = Number(body.to);
  if (!Number.isInteger(to) || to === data.pot.id) return json({ error: "קופת יעד לא תקינה" }, 400);
  const target = await env.DB.prepare(
    "SELECT p.id, p.name FROM members m JOIN pots p ON p.id = m.pot_id WHERE m.pot_id = ? AND m.user_id = ? AND p.deleted = 0"
  ).bind(to, data.me.id).first();
  if (!target) return json({ error: "אין לך גישה לקופת היעד" }, 403);

  // an unattached receipt file
  if (body.key) {
    const key = String(body.key);
    if (!key.startsWith(`p${data.pot.id}_`) || !/^[\w.-]+$/.test(key)) return json({ error: "not found" }, 404);
    const used = await env.DB.prepare("SELECT id FROM expenses WHERE pot_id = ? AND deleted = 0 AND receipt_key = ?").bind(data.pot.id, key).first();
    if (used) return json({ error: "הקובץ משויך לרשומה — העבר את הרשומה" }, 409);
    const nk = await copyReceipt(env, key, to);
    if (!nk) return json({ error: "הקובץ לא נמצא" }, 404);
    await env.RECEIPTS.delete(key);
    return json({ done: `קבלה הועברה ל"${target.name}"`, key: nk, to });
  }

  const e = await env.DB.prepare("SELECT * FROM expenses WHERE id = ? AND pot_id = ? AND deleted = 0").bind(Number(body.id), data.pot.id).first();
  if (!e || (e.status === "doc" && e.created_by !== data.user.key)) return json({ error: "not found" }, 404);
  if (e.kind !== "expense") return json({ error: "אפשר להעביר רק הוצאות" }, 400);
  const mine = e.created_by === data.user.key || data.role === "owner" || data.role === "editor" || data.isAdmin;
  if (!mine) return json({ error: "רק מי שרשם את ההוצאה יכול להעביר אותה" }, 403);
  if (e.status !== "doc" && (await getSettings(env, to)).mode === "deposits") return json({ error: "קופת היעד היא הפקדות בלבד" }, 400);

  // the receipt: copied to the target; the original file is removed if no other record here uses it (a split bill shares one)
  let nk = null;
  if (e.receipt_key) {
    nk = await copyReceipt(env, e.receipt_key, to);
    const other = await env.DB.prepare("SELECT id FROM expenses WHERE pot_id = ? AND deleted = 0 AND receipt_key = ? AND id != ?").bind(data.pot.id, e.receipt_key, e.id).first();
    if (nk && !other) await env.RECEIPTS.delete(e.receipt_key);
  }
  const me = String(data.me.id);
  // private documentation moved into a pot of one (my personal pot) becomes an ordinary expense of mine there
  const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM members WHERE pot_id = ?").bind(to).first()).n;
  const status = e.status === "doc" && n < 2 ? "paid" : e.status;
  const moved = await env.DB.prepare(
    `INSERT INTO expenses (pot_id, receipt_key, kind, currency, date, time, place, payer, amount_grosz, share_a, category, sub, leg, use_date, status, booking, method, description, created_by, parts, to_user, pays, geo)
     VALUES (?, ?, 'expense', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', '', '', ?) RETURNING id`
  ).bind(to, nk, e.currency, e.date, e.time, e.place, status === "doc" ? "none" : me, e.amount_grosz, e.share_a, e.category, e.sub, e.leg, e.use_date,
    status, e.booking, e.method, e.description, me, e.geo || "").first();
  await env.DB.prepare("UPDATE expenses SET deleted = 1, updated_by = ?, updated_at = datetime('now') WHERE id = ?").bind(data.user.key, e.id).run();
  return json({ done: `#${e.id} הועברה ל"${target.name}" (#${moved.id})`, id: moved.id, to });
}
