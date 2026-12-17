// Invite links for a pot (owner only). One-time, expire after INVITE_HOURS.
import { json } from "../../../_lib.js";
import { MAX_MEMBERS, INVITE_HOURS, newToken } from "../../../_store.js";

export async function onRequestGet({ env, data }) {
  if (data.role !== "owner") return json({ error: "רק בעל הקופה" }, 403);
  const { results } = await env.DB.prepare(
    `SELECT token, created_at, expires_at FROM invites
     WHERE pot_id = ? AND used_by IS NULL AND revoked = 0 AND expires_at > datetime('now') ORDER BY created_at DESC`
  ).bind(data.pot.id).all();
  return json({ invites: results });
}

export async function onRequestPost({ request, env, data }) {
  if (data.role !== "owner") return json({ error: "רק בעל הקופה יכול להזמין" }, 403);
  if (data.users.length >= MAX_MEMBERS) return json({ error: "הקופה כבר מלאה" }, 409);
  // one active link at a time: revoke older ones
  await env.DB.prepare("UPDATE invites SET revoked = 1 WHERE pot_id = ? AND used_by IS NULL").bind(data.pot.id).run();
  const token = newToken();
  const inv = await env.DB.prepare(
    `INSERT INTO invites (token, pot_id, created_by, expires_at)
     VALUES (?, ?, ?, datetime('now', '+${INVITE_HOURS} hours')) RETURNING token, expires_at`
  ).bind(token, data.pot.id, data.user.key).first();
  const origin = new URL(request.url).origin;
  return json({ ...inv, url: `${origin}/?invite=${token}` }, 201);
}
