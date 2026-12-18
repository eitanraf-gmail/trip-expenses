// CSV export (opens in Google Sheets / Excel). UTF-8 BOM so Hebrew shows correctly in Excel.
import { listExpenses } from "../../../_store.js";

export async function onRequestGet({ request, env, data }) {
  const names = Object.fromEntries(data.users.map((u) => [u.key, u.name]));
  names.kitty = "קופה משותפת";
  const rows = [["id", "תאריך תשלום", "שעה", "מקום", "סוג", "שילם / העביר", "קיבל/ה (בהחזר)", "מטבע", "סכום", "משתתפים", "קטגוריה", "תת-סוג", "אמצעי", "תיאור", "נרשם ב (UTC)", "נרשם ע\"י"]];
  for (const e of (await listExpenses(env, data.pot.id)).reverse()) {
    const parts = String(e.parts || "").split(",").filter(Boolean).map((k) => names[k] || k).join(", ");
    rows.push([e.id, e.date, e.time, e.place, e.kind !== "transfer" ? "הוצאה" : e.to_user === "kitty" ? "הפקדה לקופה" : e.payer === "kitty" ? "החזר מהקופה" : "העברה", names[e.payer], e.kind === "transfer" ? names[e.to_user] || "" : "", e.currency,
      (e.amount_grosz / 100).toFixed(2), e.kind === "transfer" ? "" : parts, e.category, e.sub || "", e.method === "cash" ? "מזומן" : "כרטיס", e.description, e.created_at || "", names[e.created_by] || ""]);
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
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="trip-group.csv"' },
  });
}
