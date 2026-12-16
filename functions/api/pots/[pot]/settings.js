import { json } from "../../../_lib.js";
import { getSettings } from "../../../_store.js";

export async function onRequestGet({ env, data }) {
  return json({ settings: await getSettings(env, data.pot.id) });
}

// rate = ILS per 1 PLN, agreed on closing day (used only to convert the remaining PLN balance)
export async function onRequestPut({ request, env, data }) {
  if (data.service) return json({ error: "read only" }, 403);
  const body = await request.json();
  const n = Number(String(body.rate ?? "").replace(",", "."));
  if (!(n > 0 && n < 10)) return json({ error: "שער לא תקין" }, 400);
  await env.DB.prepare(
    "INSERT INTO pot_settings (pot_id, key, value) VALUES (?, 'rate', ?) ON CONFLICT(pot_id, key) DO UPDATE SET value=excluded.value"
  ).bind(data.pot.id, String(n)).run();
  return json({ settings: await getSettings(env, data.pot.id) });
}
