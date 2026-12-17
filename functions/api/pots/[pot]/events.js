// Activity log (control-center tab): latest actions in this pot, success or failure.
import { json } from "../../../_lib.js";

export async function onRequestGet({ request, env, data }) {
  const limit = Math.min(500, Math.max(1, Number(new URL(request.url).searchParams.get("limit")) || 200));
  const { results } = await env.DB.prepare(
    "SELECT id, at, user_key, user_name, action, ok, detail FROM events WHERE pot_id = ? ORDER BY id DESC LIMIT ?"
  ).bind(data.pot.id, limit).all();
  return json({ events: results });
}
