import { json } from "../_lib.js";
import { cleanName } from "../_store.js";

// Create or rename my user (display name). Email comes from the verified login, never from the client.
export async function onRequestPut({ request, env, data }) {
  if (!data.email) return json({ error: "unauthorized" }, 401);
  const name = cleanName((await request.json()).name);
  if (!name) return json({ error: "שם קצר מדי" }, 400);
  const me = await env.DB.prepare(
    `INSERT INTO users (email, name) VALUES (?, ?)
     ON CONFLICT(email) DO UPDATE SET name = excluded.name RETURNING id, email, name`
  ).bind(data.email, name).first();
  return json({ me });
}
