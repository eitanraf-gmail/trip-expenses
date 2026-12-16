// Public-ish invite endpoints (caller only needs a verified email, not membership).
import { json } from "../../_lib.js";
import { MAX_MEMBERS, cleanName, logEvent } from "../../_store.js";

async function load(env, token) {
  return env.DB.prepare(
    `SELECT i.*, p.name AS pot_name, u.name AS inviter,
            (i.expires_at > datetime('now')) AS fresh,
            (SELECT COUNT(*) FROM members m WHERE m.pot_id = i.pot_id) AS member_count
     FROM invites i JOIN pots p ON p.id = i.pot_id JOIN users u ON u.id = i.created_by
     WHERE i.token = ?`
  ).bind(token).first();
}

function status(inv, me) {
  if (!inv || inv.revoked) return "invalid";
  if (me && inv.used_by === me.id) return "joined";
  if (inv.used_by) return "used";
  if (!inv.fresh) return "expired";
  if (inv.member_count >= MAX_MEMBERS) return "full";
  return "ok";
}

// What is this invite? (shown before joining)
export async function onRequestGet({ env, data, params }) {
  const inv = await load(env, params.token);
  return json({ status: status(inv, data.me), pot: inv && { id: inv.pot_id, name: inv.pot_name }, inviter: inv?.inviter ?? null, me: data.me, email: data.email });
}

// Accept: create my user (if new) and join the pot
export async function onRequestPost({ request, env, data, params }) {
  if (!data.email) return json({ error: "unauthorized" }, 401);
  const inv = await load(env, params.token);
  const st = status(inv, data.me);
  if (st === "joined") return json({ pot: { id: inv.pot_id, name: inv.pot_name } });
  if (st !== "ok") return json({ error: st }, 410);

  let me = data.me;
  if (!me) {
    const name = cleanName((await request.json().catch(() => ({}))).name);
    if (!name) return json({ error: "צריך שם (לפחות 2 תווים)" }, 400);
    me = await env.DB.prepare("INSERT INTO users (email, name) VALUES (?, ?) RETURNING id, email, name").bind(data.email, name).first();
  }
  const already = await env.DB.prepare("SELECT 1 FROM members WHERE pot_id = ? AND user_id = ?").bind(inv.pot_id, me.id).first();
  if (already) return json({ error: "already_member" }, 409);

  // Mark the invite used first (conditional) so two people can't use the same link at once
  const claimed = await env.DB.prepare(
    "UPDATE invites SET used_by = ?, used_at = datetime('now') WHERE token = ? AND used_by IS NULL AND revoked = 0 RETURNING token"
  ).bind(me.id, params.token).first();
  if (!claimed) return json({ error: "used" }, 410);
  await env.DB.prepare(
    "INSERT INTO members (pot_id, user_id, role, position) VALUES (?, ?, 'member', (SELECT COALESCE(MAX(position), -1) + 1 FROM members WHERE pot_id = ?))"
  ).bind(inv.pot_id, me.id, inv.pot_id).run();
  await logEvent(env, { potId: inv.pot_id, user: { key: String(me.id), name: me.name }, action: "הצטרפות לקופה", ok: true, detail: me.name });
  // Records made before joining were kept under the placeholder partner — they are this person's.
  await env.DB.prepare("UPDATE expenses SET payer = ? WHERE pot_id = ? AND payer = 'pending'").bind(String(me.id), inv.pot_id).run();
  return json({ pot: { id: inv.pot_id, name: inv.pot_name }, me }, 201);
}

// Revoke (owner of the pot only)
export async function onRequestDelete({ env, data, params }) {
  const inv = await load(env, params.token);
  if (!inv || !data.me) return json({ error: "not found" }, 404);
  const owner = await env.DB.prepare("SELECT 1 FROM members WHERE pot_id = ? AND user_id = ? AND role = 'owner'").bind(inv.pot_id, data.me.id).first();
  if (!owner) return json({ error: "forbidden" }, 403);
  await env.DB.prepare("UPDATE invites SET revoked = 1 WHERE token = ?").bind(params.token).run();
  return json({ ok: true });
}
