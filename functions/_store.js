// D1 access + optional Make webhook (mirror to Google Sheets).
import { toGrosz, CURRENCIES } from "./_lib.js";

export const CATEGORIES = ["טיסות", "לינה", "אוכל", "מסעדה", "תחבורה", "אטרקציות", "קניות", "אחר"];
export const METHODS = ["card", "cash"];

export async function listExpenses(env) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM expenses WHERE deleted = 0 ORDER BY date DESC, time DESC, id DESC"
  ).all();
  return results;
}

export async function getSettings(env) {
  const { results } = await env.DB.prepare("SELECT key, value FROM settings").all();
  return Object.fromEntries(results.map((r) => [r.key, r.value]));
}

// Validate input from the client. Returns [row, error].
export function validate(body, users) {
  const keys = users.map((u) => u.key);
  const amount = toGrosz(body.amount);
  if (amount == null) return [null, "סכום לא תקין"];
  if (!keys.includes(body.payer)) return [null, "משלם לא תקין"];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.date || "")) return [null, "תאריך לא תקין"];
  const share = body.kind === "transfer" ? 0 : Number(body.share_a);
  if (!Number.isInteger(share) || share < 0 || share > 100) return [null, "חלוקה לא תקינה"];
  const kind = body.kind === "transfer" ? "transfer" : "expense";
  const currency = CURRENCIES.includes(body.currency) ? body.currency : "PLN";
  const category = kind === "transfer" ? "החזר" : CATEGORIES.includes(body.category) ? body.category : "אחר";
  const method = METHODS.includes(body.method) ? body.method : "card";
  const description = String(body.description || "").slice(0, 200);
  const place = String(body.place || "").slice(0, 100);
  const time = /^\d{2}:\d{2}$/.test(body.time || "") ? body.time : "";
  return [{ kind, currency, date: body.date, time, place, payer: body.payer, amount_grosz: amount, share_a: share, category, method, description }, null];
}

export function notifyMake(context, event, row) {
  const url = context.env.MAKE_WEBHOOK_URL;
  if (!url) return;
  context.waitUntil(
    fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ event, by: context.data.user.key, expense: { ...row, amount: row.amount_grosz / 100 } }),
    }).catch(() => {})
  );
}
