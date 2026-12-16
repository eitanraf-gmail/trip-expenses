// Daily summary: what each of us paid, what each consumed, and the running balance.
// GET /api/summary            -> all days (ILS days = before the trip, PLN days = the trip)
// GET /api/summary?date=today|yesterday|YYYY-MM-DD -> one PLN day + ready-to-send Hebrew text (Make nightly email)
import { json, daily, nextPayer } from "../../../_lib.js";
import { listExpenses } from "../../../_store.js";

const SYM = { PLN: "zł", ILS: "₪", EUR: "€", USD: "$" };
export const fmt = (g, cur = "PLN") =>
  (g / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + SYM[cur];

function dateIn(tz, offsetDays = 0) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date(Date.now() + offsetDays * 86400000));
}

export function summaryText(day, users, next) {
  const [A, B] = users;
  const c = day.currency;
  const lines = [`סיכום יום ${day.date} — ${day.count} רשומות, סה"כ הוצאות ${fmt(day.total, c)}`, ""];
  for (const u of users) {
    const d = day.day[u.key];
    lines.push(`${u.name}: שילם/ה ${fmt(d.paid, c)}, חלקו/ה ${fmt(d.consumed, c)}`);
  }
  lines.push("");
  const netA = day.cumulative[A.key].net;
  if (netA === 0) lines.push("יתרה מצטברת: מאוזן.");
  else {
    const [creditor, debtor] = netA > 0 ? [A, B] : [B, A];
    lines.push(`יתרה מצטברת בזלוטי: ${debtor.name} חייב/ת ל${creditor.name} ${fmt(Math.abs(netA), c)}`);
  }
  if (next) lines.push(`הבא/ה בתור לשלם: ${users.find((u) => u.key === next).name}`);
  return lines.join("\n");
}

export async function onRequestGet({ request, env, data }) {
  const users = data.users;
  const rows = await listExpenses(env, data.pot.id);
  const url = new URL(request.url);
  let date = url.searchParams.get("date");
  if (!date) return json({ days: [...daily(rows, users, "ILS"), ...daily(rows, users, "PLN"), ...daily(rows, users, "EUR"), ...daily(rows, users, "USD")] });

  const days = daily(rows, users, "PLN");
  const tz = env.TIMEZONE || "Europe/Warsaw";
  if (date === "today") date = dateIn(tz);
  if (date === "yesterday") date = dateIn(tz, -1); // nightly run at 00:00 summarizes the day that just ended
  const threshold = Math.round(Number(env.NEXT_PAYER_THRESHOLD_PLN || 100) * 100);
  let day = days.find((d) => d.date === date);
  if (!day) {
    const prev = days.filter((d) => d.date < date).pop();
    const empty = Object.fromEntries(users.map((u) => [u.key, { paid: 0, consumed: 0, sent: 0, received: 0, net: 0 }]));
    day = { date, currency: "PLN", count: 0, total: 0, day: empty, cumulative: prev ? prev.cumulative : empty };
  }
  const next = nextPayer(day.cumulative, users, threshold);
  return json({ day, nextPayer: next, text: summaryText(day, users, next) });
}
