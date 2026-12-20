import { json, isCur } from "../../../_lib.js";
import { getSettings } from "../../../_store.js";

export async function onRequestGet({ env, data }) {
  return json({ settings: await getSettings(env, data.pot.id) });
}

// rate = ILS per 1 PLN, rate_eur = ILS per 1 EUR, rate_usd = ILS per 1 USD — agreed on closing day (convert the remaining balances).
// An empty field leaves that rate unchanged.
export async function onRequestPut({ request, env, data }) {
  if (data.service) return json({ error: "read only" }, 403);
  const body = await request.json();
  // admin: which members see the button to the couple's app (comma list of member keys)
  if (body.pair_users !== undefined) {
    if (!data.isAdmin) return json({ error: "רק מנהל" }, 403);
    const keys = new Set(data.users.map((u) => u.key));
    const v = String(body.pair_users).split(",").map((x) => x.trim()).filter((k) => keys.has(k)).join(",");
    await env.DB.prepare(
      "INSERT INTO pot_settings (pot_id, key, value) VALUES (?, 'pair_users', ?) ON CONFLICT(pot_id, key) DO UPDATE SET value=excluded.value"
    ).bind(data.pot.id, v).run();
    return json({ settings: await getSettings(env, data.pot.id) });
  }
  // owner/admin: the pot's type — "deposits" (only who put how much in) or "full" (deposits + expenses, receipts)
  if (body.mode !== undefined) {
    if (!data.isAdmin && data.role !== "owner") return json({ error: "רק בעל/ת הקופה" }, 403);
    const mode = body.mode === "deposits" ? "deposits" : "full";
    await env.DB.prepare("INSERT INTO pot_settings (pot_id, key, value) VALUES (?, 'mode', ?) ON CONFLICT(pot_id, key) DO UPDATE SET value=excluded.value").bind(data.pot.id, mode).run();
    return json({ settings: await getSettings(env, data.pot.id) });
  }
  // owner/admin: the trip this pot belongs to (name, country code, dates — free text)
  if (body.trip !== undefined) {
    if (!data.isAdmin && data.role !== "owner") return json({ error: "רק בעל/ת הקופה" }, 403);
    const trip = String(body.trip || "").trim().replace(/\s+/g, " ").slice(0, 40);
    if (trip.length < 2) return json({ error: "שם הנסיעה קצר מדי" }, 400);
    const vals = { trip, country: String(body.country || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2), dates: String(body.dates || "").trim().slice(0, 30) };
    for (const [k, v] of Object.entries(vals))
      await env.DB.prepare("INSERT INTO pot_settings (pot_id, key, value) VALUES (?, ?, ?) ON CONFLICT(pot_id, key) DO UPDATE SET value=excluded.value").bind(data.pot.id, k, v).run();
    return json({ settings: await getSettings(env, data.pot.id) });
  }
  // owner/admin: the pot's currencies, in order (the first is the default in the form)
  if (body.currencies !== undefined) {
    if (!data.isAdmin && data.role !== "owner") return json({ error: "רק בעל/ת הקופה" }, 403);
    const v = [...new Set(String(body.currencies).split(",").map((x) => x.trim().toUpperCase()).filter(isCur))];
    if (!v.length) return json({ error: "צריך לבחור לפחות מטבע אחד" }, 400);
    await env.DB.prepare(
      "INSERT INTO pot_settings (pot_id, key, value) VALUES (?, 'currencies', ?) ON CONFLICT(pot_id, key) DO UPDATE SET value=excluded.value"
    ).bind(data.pot.id, v.join(",")).run();
    return json({ settings: await getSettings(env, data.pot.id) });
  }
  // rate = ILS per 1 PLN (old key), rate_<code> = ILS per 1 of any other currency
  for (const key of Object.keys(body).filter((k) => /^rate(_[a-z]{3})?$/.test(k) && k !== "rate_ils")) {
    const max = 100;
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
