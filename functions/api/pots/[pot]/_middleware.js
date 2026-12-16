// Authorization for /api/pots/:pot/* — caller must be a member (or the read-only Make service token).
import { json } from "../../../_lib.js";
import { potMembers, ensureSchema, logEvent } from "../../../_store.js";

export async function onRequest(context) {
  const { env, data, params, request } = context;
  const potId = Number(params.pot);
  if (!Number.isInteger(potId)) return json({ error: "not found" }, 404);
  const pot = await env.DB.prepare("SELECT id, name, created_by FROM pots WHERE id = ?").bind(potId).first();
  if (!pot) return json({ error: "not found" }, 404);

  await ensureSchema(env);
  const members = await potMembers(env, potId);
  const mine = data.me && members.find((m) => m.key === String(data.me.id));
  if (!mine && !data.service) return json({ error: "אין לך גישה לקופה הזו" }, 403);

  data.pot = pot;
  data.users = members;
  data.role = mine ? mine.role : "service";
  data.user = mine ? { key: mine.key, name: mine.name } : { key: "service", name: "Make" };

  // Everything except invites needs both partners (the balance is between two people)
  const path = new URL(request.url).pathname;
  // Before the partner joins: a placeholder partner with key "pending". Expenses can already be recorded;
  // when the invite is accepted, payer "pending" becomes the new member's id (functions/api/invites/[token].js).
  if (members.length < 2 && !path.endsWith("/invites")) {
    data.users = [...members, { key: "pending", name: "שותף/ה (ממתין/ה)", role: "member" }];
  }

  // Log every change, and every Make (service) read, to the activity log.
  const rest = path.split(`/api/pots/${potId}`)[1] || "";
  const action = describe(request.method, rest, data.service);
  if (!action) return context.next();
  let res;
  try {
    res = await context.next();
  } catch (e) {
    await logEvent(env, { potId, user: data.user, action, ok: false, detail: "שגיאת שרת: " + String(e?.message || e) });
    return json({ error: "שגיאת שרת" }, 500);
  }
  let body = {};
  if ((res.headers.get("content-type") || "").includes("json")) body = await res.clone().json().catch(() => ({}));
  const ok = res.ok && !body.error;
  await logEvent(env, { potId, user: data.user, action, ok, detail: detail(rest, res.status, body) });
  return res;
}

const fmt = (e) => e && `${(e.amount_grosz / 100).toFixed(2)} ${e.currency} · ${e.category}${e.sub ? " · " + e.sub : ""}${e.leg ? " · " + e.leg : ""}`;

function describe(method, rest, service) {
  if (method === "GET") {
    if (!service) return null;
    if (rest.startsWith("/summary")) return "Make: סיכום יומי";
    if (rest.startsWith("/export")) return "Make: ייצוא לגיליון";
    return "Make: קריאה";
  }
  if (rest === "/expenses" && method === "POST") return "הוספת רשומה";
  if (rest.startsWith("/expenses/") && method === "PUT") return "עדכון רשומה #" + rest.split("/")[2];
  if (rest.startsWith("/expenses/") && method === "DELETE") return "מחיקת רשומה #" + rest.split("/")[2];
  if (rest === "/receipts/attach") return "שיוך קבלה לרשומה";
  if (rest.startsWith("/receipts/") && method === "DELETE") return "מחיקת קובץ קבלה";
  if (rest.startsWith("/receipts") && method === "POST") return "העלאת קבלה";
  if (rest === "/settings") return "עדכון שער סגירה";
  if (rest === "/invites" && method === "POST") return "יצירת לינק הזמנה";
  return `${method} ${rest}`;
}

function detail(rest, status, b) {
  if (b.error) return `${b.error}${b.raw ? " | " + String(b.raw).slice(0, 150) : ""} (${status})`;
  if (b.expense) return fmt(b.expense);
  if (b.deleted) return b.deleted;
  if (rest.startsWith("/receipts")) return b.scan ? `נקרא אוטומטית: ${b.scan.amount ?? "?"} ${b.scan.currency ?? ""} ${b.scan.place ?? ""}${b.model ? " · " + b.model.split("/").pop() : ""}` : "נשמרה (בלי קריאה)";
  if (b.settings) return Object.entries(b.settings).map(([k, v]) => `${k}=${v}`).join(", ");
  if (b.count != null) return `${b.count} שורות`;
  if (b.day) return `${b.day.date}: ${b.day.count} רשומות`;
  return String(status);
}
