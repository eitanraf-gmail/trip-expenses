import { json } from "../_lib.js";
import { cleanName, logEvent } from "../_store.js";

// Create or rename my user (display name). Email comes from the verified login, never from the client.
export async function onRequestPut({ request, env, data }) {
  if (!data.email) return json({ error: "unauthorized" }, 401);
  const name = cleanName((await request.json()).name);
  if (!name) return json({ error: "שם קצר מדי" }, 400);
  const me = await env.DB.prepare(
    `INSERT INTO users (email, name) VALUES (?, ?)
     ON CONFLICT(email) DO UPDATE SET name = excluded.name RETURNING id, email, name`
  ).bind(data.email, name).first();
  // A rename shows in every pot I belong to
  const { results } = await env.DB.prepare("SELECT pot_id FROM members WHERE user_id = ?").bind(me.id).all();
  for (const r of results) await logEvent(env, { potId: r.pot_id, user: { key: String(me.id), name }, action: "שינוי שם", ok: true, detail: name });
  return json({ me });
}
