import { json, CURRENCIES } from "../../_lib.js";
import { cleanName } from "../../_store.js";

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
  const curs = [...new Set(String(body.currencies || "").split(",").map((x) => x.trim().toUpperCase()).filter((c) => CURRENCIES.includes(c)))];
  if (curs.length)
    await env.DB.prepare("INSERT INTO pot_settings (pot_id, key, value) VALUES (?, 'currencies', ?)").bind(pot.id, curs.join(",")).run();
  return json({ pot }, 201);
}
