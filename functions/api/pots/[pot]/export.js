// CSV export (opens in Google Sheets / Excel). UTF-8 BOM so Hebrew shows correctly in Excel.
import { listExpenses } from "../../../_store.js";

export async function onRequestGet({ request, env, data }) {
  const names = Object.fromEntries(data.users.map((u) => [u.key, u.name]));
  const [A, B] = data.users;
  const rows = [["id", "תאריך", "שעה", "מקום", "סוג", "שילם / נתן", "מטבע", "סכום", `חלק ${A.name} %`, `חלק ${B.name} %`, "קטגוריה", "אמצעי", "תיאור", "תת-סוג", "כיוון", "תאריך שימוש", "סטטוס", "הזמנה"]];
  for (const e of (await listExpenses(env, data.pot.id)).reverse()) {
    rows.push([e.id, e.date, e.time, e.place, e.kind === "transfer" ? "החזר" : "הוצאה", names[e.payer], e.currency, (e.amount_grosz / 100).toFixed(2), e.share_a, 100 - e.share_a,
      e.category, e.method === "cash" ? "מזומן" : "כרטיס", e.description, e.sub || "", e.leg || "", e.use_date || "", { paid: "שולם", unpaid: "לא שולם", due: "צריך לשלם" }[e.status || "paid"], e.booking || ""]);
  }
  // ?format=json -> for Make: full snapshot to replace the Google Sheet every night
  if (new URL(request.url).searchParams.get("format") === "json") {
    const [header, ...data] = rows;
    return Response.json({
      count: data.length,
      generated_at: new Date().toISOString(),
      header,
      rows: data, // array of arrays
      records: data.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]]))), // array of objects
    });
  }
  const csv = "\ufeff" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="trip-expenses.csv"' },
  });
}
