import { json } from "../../../_lib.js";
import { getSettings } from "../../../_store.js";

export async function onRequestGet({ env, data }) {
  return json({ settings: await getSettings(env, data.pot.id) });
}

// rate = ILS per 1 PLN, rate_eur = ILS per 1 EUR, rate_usd = ILS per 1 USD — agreed on closing day (convert the remaining balances).
// An empty field leaves that rate unchanged.
export async function onRequestPut({ request, env, data }) {
  if (data.service) return json({ error: "read only" }, 403);
  const body = await request.json();
  for (const [key, max] of [["rate", 10], ["rate_eur", 20], ["rate_usd", 20]]) {
    const raw = String(body[key] ?? "").trim();
    if (!raw) continue;
    const n = Number(raw.replace(",", "."));
    if (!(n > 0 && n < max)) return json({ error: "שער לא תקין" }, 400);
    await env.DB.prepare(
      "INSERT INTO pot_settings (pot_id, key, value) VALUES (?, ?, ?) ON CONFLICT(pot_id, key) DO UPDATE SET value=excluded.value"
    ).bind(data.pot.id, key, String(n)).run();
  }
  return json({ settings: await getSettings(env, data.pot.id) });
}
