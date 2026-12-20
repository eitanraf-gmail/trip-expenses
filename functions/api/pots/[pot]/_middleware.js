// Authorization for /api/pots/:pot/* — caller must be a member (or the read-only Make service token).
import { json, payments } from "../../../_lib.js";
import { potMembers, ensureSchema, logEvent } from "../../../_store.js";

export async function onRequest(context) {
  const { env, data, params, request } = context;
  const potId = Number(params.pot);
  if (!Number.isInteger(potId)) return json({ error: "not found" }, 404);
  await ensureSchema(env);
  const pot = await env.DB.prepare("SELECT id, name, created_by FROM pots WHERE id = ? AND deleted = 0").bind(potId).first();
  if (!pot) return json({ error: "not found" }, 404);

  const members = await potMembers(env, potId);
  const mine = data.me && members.find((m) => m.key === String(data.me.id));
  if (!mine && !data.service) return json({ error: "אין לך גישה לקופה הזו" }, 403);

  data.pot = pot;
  data.users = members;
  data.role = mine ? mine.role : "service";
  data.user = mine ? { key: mine.key, name: mine.name } : { key: "service", name: "Make" };

  const path = new URL(request.url).pathname;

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
  await logEvent(env, { potId, user: data.user, action, ok, detail: detail(rest, res.status, body, members) });
  return res;
}

// One readable line per record, so a deleted record stays fully documented in the log
function fmt(e, members = []) {
  if (!e) return "";
  if (e.status === "doc") return "📝 תיעוד פרטי"; // documentation-only records stay private to their author
  const nm = (k) => k === "kitty" ? "קופה משותפת" : members.find((m) => m.key === String(k))?.name ?? k;
  const amt = `${(e.amount_grosz / 100).toFixed(2)} ${e.currency}`;
  const head = e.kind === "transfer" ? `העברה ${amt} · ${nm(e.payer)} העביר/ה ל${nm(e.to_user)}`
    : `${amt} · ${e.category}${e.sub ? " · " + e.sub : ""} · ${payLine(e, nm)}`;
  const parts = e.kind === "transfer" || !e.parts ? "" : ` · משתתפים: ${String(e.parts).split(",").map(nm).join(", ")}`;
  return `${head}${parts} · ${e.date}${e.place ? " · " + e.place : ""}${e.description ? " · " + e.description : ""}`;
}

function payLine(e, nm) {
  const ps = payments(e);
  const left = e.amount_grosz - ps.reduce((s, p) => s + p.g, 0);
  const list = ps.map((p) => `${nm(p.u)} ${(p.g / 100).toFixed(2)} ${p.m === "cash" ? "מזומן" : "כרטיס"}`).join(", ");
  return (list ? "שילמו: " + list : "") + (left > 0 ? `${list ? " · " : ""}לא משויך ${(left / 100).toFixed(2)}` : "");
}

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
  if (rest.startsWith("/expenses/") && method === "PATCH") return "שחזור רשומה #" + rest.split("/")[2];
  if (rest === "/receipts/attach") return "שיוך קבלה לרשומה";
  if (rest.startsWith("/receipts/") && method === "DELETE") return "מחיקת קובץ קבלה";
  if (rest.startsWith("/receipts") && method === "POST") return "העלאת קבלה";
  if (rest === "/admin") return "ניהול (מנהל)";
  if (rest === "/settings") return "עדכון שער סגירה";
  if (rest === "/invites" && method === "POST") return "יצירת לינק הזמנה";
  if (rest === "" && method === "DELETE") return "מחיקת הקופה (מנהל)";
  if (rest === "/move") return "העברה לקופה אחרת";
  return `${method} ${rest}`;
}

function detail(rest, status, b, members) {
  if (b.error) return `${b.error}${b.raw ? " | " + String(b.raw).slice(0, 150) : ""} (${status})`;
  if (b.expense) return fmt(b.expense, members);
  if (b.deleted) return b.deleted;
  if (b.done) return b.done;
  if (rest.startsWith("/receipts")) return b.scan ? `נקרא אוטומטית: ${b.scan.amount ?? "?"} ${b.scan.currency ?? ""} ${b.scan.place ?? ""}${b.model ? " · " + b.model.split("/").pop() : ""}` : "נשמרה (בלי קריאה)";
  if (b.settings) return Object.entries(b.settings).map(([k, v]) => `${k}=${v}`).join(", ");
  if (b.count != null) return `${b.count} שורות`;
  if (b.day) return `${b.day.date}: ${b.day.count} רשומות`;
  return String(status);
}
