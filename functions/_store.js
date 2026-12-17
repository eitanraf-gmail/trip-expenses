// D1 access helpers.
import { toGrosz, CURRENCIES, SUBCATEGORIES } from "./_lib.js";

export const CATEGORIES = ["אוכל", "מסעדה", "תחבורה", "אטרקציות", "קניות", "אחר"];
export const METHODS = ["card", "cash"];
export const MAX_MEMBERS = 6; // group trip
export const INVITE_HOURS = 24 * 7; // one shared link for everyone, valid a week

// Members of a pot as "users" for _lib.js: [{ key: "<user id>", name }], ordered by position.
export async function potMembers(env, potId) {
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.name, m.role, m.position FROM members m JOIN users u ON u.id = m.user_id
     WHERE m.pot_id = ? ORDER BY m.position`
  ).bind(potId).all();
  return results.map((r) => ({ key: String(r.id), name: r.name, role: r.role }));
}

export async function myPots(env, userId) {
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.name, m.role FROM members m JOIN pots p ON p.id = m.pot_id
     WHERE m.user_id = ? ORDER BY p.id DESC`
  ).bind(userId).all();
  for (const p of results) p.members = await potMembers(env, p.id);
  return results;
}

// Schema upgrades that need no manual SQL: run once per worker instance, idempotent.
let schemaOk = false;
export async function ensureSchema(env) {
  if (schemaOk) return;
  const { results } = await env.DB.prepare("PRAGMA table_info(expenses)").all();
  for (const col of ["sub", "leg", "use_date", "booking", "parts", "to_user"]) {
    if (results.some((c) => c.name === col)) continue;
    try { await env.DB.prepare(`ALTER TABLE expenses ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`).run(); }
    catch (e) { if (!/duplicate column/i.test(String(e))) throw e; }
  }
  if (!results.some((c) => c.name === "status")) {
    try { await env.DB.prepare("ALTER TABLE expenses ADD COLUMN status TEXT NOT NULL DEFAULT 'paid'").run(); }
    catch (e) { if (!/duplicate column/i.test(String(e))) throw e; }
  }
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, pot_id INTEGER, at TEXT NOT NULL DEFAULT (datetime('now')),
    user_key TEXT, user_name TEXT, action TEXT NOT NULL, ok INTEGER NOT NULL, detail TEXT NOT NULL DEFAULT '')`).run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_events_pot ON events(pot_id, id)").run();
  schemaOk = true;
}

// Activity log for the control-center tab. Never throws: logging must not break the action itself.
export async function logEvent(env, { potId = null, user = null, action, ok, detail = "" }) {
  try {
    await env.DB.prepare("INSERT INTO events (pot_id, user_key, user_name, action, ok, detail) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(potId, user?.key ?? null, user?.name ?? null, action, ok ? 1 : 0, String(detail).slice(0, 500)).run();
  } catch {}
}

export async function listExpenses(env, potId) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM expenses WHERE pot_id = ? AND deleted = 0 ORDER BY date DESC, time DESC, id DESC"
  ).bind(potId).all();
  return results;
}

export async function getSettings(env, potId) {
  const { results } = await env.DB.prepare("SELECT key, value FROM pot_settings WHERE pot_id = ?").bind(potId).all();
  return Object.fromEntries(results.map((r) => [r.key, r.value]));
}

export function cleanName(v) {
  const n = String(v || "").trim().replace(/\s+/g, " ").slice(0, 40);
  return n.length >= 2 ? n : null;
}

// Validate expense input from the client. Returns [row, error].
// parts: participants of an expense (array or comma list of member keys; empty = everyone).
// to_user: receiver of a transfer.
export function validate(body, users, potId) {
  const keys = users.map((u) => u.key);
  const amount = toGrosz(body.amount);
  if (amount == null) return [null, "סכום לא תקין"];
  if (!keys.includes(String(body.payer))) return [null, "משלם לא תקין"];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.date || "")) return [null, "תאריך לא תקין"];
  const kind = body.kind === "transfer" ? "transfer" : "expense";
  let parts = "", to_user = "";
  if (kind === "transfer") {
    to_user = String(body.to_user || "");
    if (!keys.includes(to_user) || to_user === String(body.payer)) return [null, "למי הועבר — לא תקין"];
  } else {
    const raw = Array.isArray(body.parts) ? body.parts : String(body.parts || "").split(",");
    const want = new Set(raw.map((s) => String(s).trim()).filter(Boolean));
    const list = keys.filter((k) => want.has(k));
    if (want.size && !list.length) return [null, "לא נבחרו משתתפים"];
    // Always store the actual participants, so someone who joins later is not charged for earlier expenses.
    parts = (list.length ? list : keys).join(",");
  }
  const currency = CURRENCIES.includes(body.currency) ? body.currency : "PLN";
  // A category outside the list is a user-made one (typed under "אחר"); it becomes a button in the UI.
  const custom = String(body.category || "").trim().replace(/\s+/g, " ").slice(0, 30);
  const category = kind === "transfer" ? "החזר" : CATEGORIES.includes(custom) ? custom : custom.length >= 2 && custom !== "החזר" ? custom : "אחר";
  const method = METHODS.includes(body.method) ? body.method : "card";
  const sub = kind !== "transfer" && (SUBCATEGORIES[category] || []).includes(body.sub) ? body.sub : "";
  const description = String(body.description || "").slice(0, 200);
  const place = String(body.place || "").slice(0, 100);
  const time = /^\d{2}:\d{2}$/.test(body.time || "") ? body.time : "";
  const rk = String(body.receipt_key || "");
  const receipt_key = rk && rk.startsWith(`p${potId}_`) && /^[\w.-]+$/.test(rk) ? rk : null;
  return [{ receipt_key, kind, currency, date: body.date, time, place, payer: String(body.payer), to_user, parts, amount_grosz: amount,
    share_a: 0, category, sub, leg: "", use_date: "", status: "paid", booking: "", method, description }, null];
}

export function newToken() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
