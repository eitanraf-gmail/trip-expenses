// D1 access helpers.
import { toGrosz, isCur, SUBCATEGORIES, KITTY, NOBODY } from "./_lib.js";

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
  await ensureSchema(env);
  const { results } = await env.DB.prepare(
    `SELECT p.id, p.name, m.role FROM members m JOIN pots p ON p.id = m.pot_id
     WHERE m.user_id = ? AND p.deleted = 0 ORDER BY p.id DESC`
  ).bind(userId).all();
  for (const p of results) {
    p.members = await potMembers(env, p.id);
    // the trip this pot belongs to (pots are grouped by trip): name, country code, dates
    const s = await getSettings(env, p.id);
    p.trip = s.trip || ""; p.country = s.country || ""; p.dates = s.dates || "";
  }
  return results;
}

// Schema upgrades that need no manual SQL: run once per worker instance, idempotent.
let schemaOk = false;
export async function ensureSchema(env) {
  if (schemaOk) return;
  const { results } = await env.DB.prepare("PRAGMA table_info(expenses)").all();
  for (const col of ["sub", "leg", "use_date", "booking", "parts", "to_user", "pays", "geo"]) {
    if (results.some((c) => c.name === col)) continue;
    try { await env.DB.prepare(`ALTER TABLE expenses ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`).run(); }
    catch (e) { if (!/duplicate column/i.test(String(e))) throw e; }
  }
  if (!results.some((c) => c.name === "status")) {
    try { await env.DB.prepare("ALTER TABLE expenses ADD COLUMN status TEXT NOT NULL DEFAULT 'paid'").run(); }
    catch (e) { if (!/duplicate column/i.test(String(e))) throw e; }
  }
  // pots: soft delete (admin) — hidden from everyone, data kept, can be restored
  const pcols = (await env.DB.prepare("PRAGMA table_info(pots)").all()).results;
  if (!pcols.some((c) => c.name === "deleted")) {
    try { await env.DB.prepare("ALTER TABLE pots ADD COLUMN deleted INTEGER NOT NULL DEFAULT 0").run(); }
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

// Documentation-only records (status "doc") count nowhere and are seen only by whoever recorded them:
// pass viewer (user key) to include that user's own; without viewer (balance, reports, export) they are left out.
export async function listExpenses(env, potId, viewer = null) {
  const { results } = await env.DB.prepare(
    `SELECT * FROM expenses WHERE pot_id = ? AND deleted = 0 AND (status != 'doc' OR created_by = ?) ORDER BY date DESC, time DESC, id DESC`
  ).bind(potId, viewer ?? "").all();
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
  const keys = [...users.map((u) => u.key), KITTY]; // the shared kitty may pay, receive deposits and pay out
  const amount = toGrosz(body.amount);
  if (amount == null) return [null, "סכום לא תקין"];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.date || "")) return [null, "תאריך לא תקין"];
  const kind = body.kind === "transfer" ? "transfer" : "expense";
  let parts = "", to_user = "", pays = "", payer = String(body.payer ?? "");
  let method = METHODS.includes(body.method) ? body.method : "card";
  if (kind === "transfer") {
    if (!keys.includes(payer)) return [null, "משלם לא תקין"];
    to_user = String(body.to_user || "");
    if (!keys.includes(to_user) || to_user === payer) return [null, "למי הועבר — לא תקין"];
  } else {
    // who paid: several payers and/or an unassigned rest (pays), or one payer
    if (Array.isArray(body.pays)) {
      const list = [];
      for (const p of body.pays) {
        const g = toGrosz(p?.amount);
        if (g == null) continue;
        const u = String(p.u ?? "");
        if (!keys.includes(u)) return [null, "משלם לא תקין"];
        list.push({ u, g, m: p.method === "cash" ? "cash" : "card" });
      }
      if (list.reduce((s, p) => s + p.g, 0) > amount) return [null, "סכום התשלומים גדול מסכום ההוצאה"];
      payer = list[0]?.u ?? NOBODY;
      if (list[0]) method = list[0].m;
      // exactly one payer for the whole amount = an ordinary expense
      pays = list.length === 1 && list[0].g === amount ? "" : JSON.stringify(list);
    } else if (payer !== NOBODY && !keys.includes(payer)) return [null, "משלם לא תקין"];
    if (body.status === "doc") pays = "";
    // who the expense is on: chosen members; everyone (or nobody chosen) = empty
    const members = users.map((u) => u.key);
    const sel = [...new Set((Array.isArray(body.parts) ? body.parts : String(body.parts || "").split(",")).map(String))].filter((k) => members.includes(k));
    parts = sel.length && sel.length < members.length ? sel.join(",") : "";
  }
  // No per-entry split: an expense is only a record of who paid. Balancing divides the total equally.
  const currency = isCur(body.currency) ? body.currency : "PLN";
  // A category outside the list is a user-made one (typed under "אחר"); it becomes a button in the UI.
  const custom = String(body.category || "").trim().replace(/\s+/g, " ").slice(0, 30);
  const category = kind === "transfer" ? "החזר" : CATEGORIES.includes(custom) ? custom : custom.length >= 2 && custom !== "החזר" ? custom : "אחר";
  const sub = kind !== "transfer" && (SUBCATEGORIES[category] || []).includes(body.sub) ? body.sub : "";
  const description = String(body.description || "").slice(0, 200);
  const place = String(body.place || "").slice(0, 100);
  // exact location (phone GPS) "lat,lng" — anything else is dropped
  const gm = String(body.geo || "").match(/^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/);
  const geo = gm && Math.abs(+gm[1]) <= 90 && Math.abs(+gm[2]) <= 180 ? `${(+gm[1]).toFixed(6)},${(+gm[2]).toFixed(6)}` : "";
  const time = /^\d{2}:\d{2}$/.test(body.time || "") ? body.time : "";
  const rk = String(body.receipt_key || "");
  const receipt_key = rk && rk.startsWith(`p${potId}_`) && /^[\w.-]+$/.test(rk) ? rk : null;
  return [{ receipt_key, kind, currency, date: body.date, time, place, geo, payer, to_user, parts, pays, amount_grosz: amount,
    share_a: 0, category, sub, leg: "", use_date: "", status: kind === "expense" && body.status === "doc" ? "doc" : "paid", booking: "", method, description }, null];
}

export function newToken() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
