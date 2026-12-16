import { json } from "../_lib.js";
import { getSettings } from "../_store.js";

export async function onRequestGet({ env }) {
  return json({ settings: await getSettings(env) });
}

// rate = ILS per 1 PLN, agreed on closing day (used only to convert the remaining PLN balance)
export async function onRequestPut({ request, env, data }) {
  if (data.user.key === "service") return json({ error: "read only" }, 403);
  const body = await request.json();
  const n = Number(String(body.rate ?? "").replace(",", "."));
  if (!(n > 0 && n < 10)) return json({ error: "שער לא תקין" }, 400);
  await env.DB.prepare(
    "INSERT INTO settings (key, value) VALUES ('rate', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value"
  ).bind(String(n)).run();
  return json({ settings: await getSettings(env) });
}
