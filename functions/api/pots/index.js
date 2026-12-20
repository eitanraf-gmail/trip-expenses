import { json, isCur } from "../../_lib.js";
import { cleanName, ensureSchema } from "../../_store.js";

// Admin: deleted pots (to restore) — GET /api/pots?deleted=1 ; restore — PATCH { id }
export async function onRequestGet({ request, env, data }) {
  if (!data.isAdmin) return json({ error: "רק מנהל" }, 403);
  await ensureSchema(env);
  const { results } = await env.DB.prepare("SELECT id, name FROM pots WHERE deleted = 1 ORDER BY id DESC").all();
  return json({ pots: results });
}
export async function onRequestPatch({ request, env, data }) {
  if (!data.isAdmin) return json({ error: "רק מנהל" }, 403);
  const { id } = await request.json();
  await ensureSchema(env);
  const r = await env.DB.prepare("UPDATE pots SET deleted = 0 WHERE id = ? AND deleted = 1").bind(Number(id)).run();
  return r.meta.changes ? json({ restored: Number(id) }) : json({ error: "not found" }, 404);
}

// Create a pot. Only admins (ADMIN_EMAIL) — the creator becomes owner (position 0).
export async function onRequestPost({ request, env, data }) {
  if (!data.isAdmin) return json({ error: "רק מנהל יכול ליצור קופה" }, 403);
  if (!data.me) return json({ error: "קודם צריך להגדיר שם" }, 400);
  const body = await request.json();
  const name = cleanName(body.name);
  if (!name) return json({ error: "שם קופה קצר מדי" }, 400);
  const pot = await env.DB.prepare("INSERT INTO pots (name, created_by) VALUES (?, ?) RETURNING id, name")
    .bind(name, data.me.id).first();
  await env.DB.prepare("INSERT INTO members (pot_id, user_id, role, position) VALUES (?, ?, 'owner', 0)")
    .bind(pot.id, data.me.id).run();
  // the new trip's currencies (first = default); empty data, members join by invite link
  const curs = [...new Set(String(body.currencies || "").split(",").map((x) => x.trim().toUpperCase()).filter(isCur))];
  if (curs.length)
    await env.DB.prepare("INSERT INTO pot_settings (pot_id, key, value) VALUES (?, 'currencies', ?)").bind(pot.id, curs.join(",")).run();
  await env.DB.prepare("INSERT INTO pot_settings (pot_id, key, value) VALUES (?, 'mode', ?)").bind(pot.id, body.mode === "deposits" ? "deposits" : "full").run();
  const trip = String(body.trip || "").trim().replace(/\s+/g, " ").slice(0, 40);
  if (trip.length >= 2) {
    const vals = { trip, country: String(body.country || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2), dates: String(body.dates || "").trim().slice(0, 30) };
    for (const [k, v] of Object.entries(vals))
      await env.DB.prepare("INSERT INTO pot_settings (pot_id, key, value) VALUES (?, ?, ?)").bind(pot.id, k, v).run();
  }
  return json({ pot }, 201);
}
