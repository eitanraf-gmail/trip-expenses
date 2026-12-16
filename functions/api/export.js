// CSV export (opens in Google Sheets / Excel). UTF-8 BOM so Hebrew shows correctly in Excel.
import { listExpenses } from "../_store.js";

export async function onRequestGet({ env, data }) {
  const names = Object.fromEntries(data.users.map((u) => [u.key, u.name]));
  const [A, B] = data.users;
  const rows = [["id", "תאריך", "שעה", "מקום", "סוג", "שילם / נתן", "מטבע", "סכום", `חלק ${A.name} %`, `חלק ${B.name} %`, "קטגוריה", "אמצעי", "תיאור"]];
  for (const e of (await listExpenses(env)).reverse()) {
    rows.push([e.id, e.date, e.time, e.place, e.kind === "transfer" ? "החזר" : "הוצאה", names[e.payer], e.currency, (e.amount_grosz / 100).toFixed(2), e.share_a, 100 - e.share_a,
      e.category, e.method === "cash" ? "מזומן" : "כרטיס", e.description]);
  }
  const csv = "﻿" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="trip-expenses.csv"' },
  });
}
