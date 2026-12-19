// CSV export (opens in Google Sheets / Excel). UTF-8 BOM so Hebrew shows correctly in Excel.
import { listExpenses } from "../../../_store.js";
import { payments } from "../../../_lib.js";

export async function onRequestGet({ request, env, data }) {
  const names = Object.fromEntries(data.users.map((u) => [u.key, u.name]));
  names.kitty = "קופה משותפת";
  const rows = [["id", "תאריך תשלום", "שעה", "מקום", "סוג", "שילם / העביר", "קיבל/ה (בהחזר)", "מטבע", "סכום", "משתתפים", "קטגוריה", "תת-סוג", "אמצעי", "תיאור", "נרשם ב (UTC)", "נרשם ע\"י"]];
  for (const e of (await listExpenses(env, data.pot.id)).reverse()) {
    const parts = String(e.parts || "").split(",").filter(Boolean).map((k) => names[k] || k).join(", ");
    const ps = e.kind === "transfer" ? [] : payments(e);
    const left = e.kind === "transfer" ? 0 : e.amount_grosz - ps.reduce((s, p) => s + p.g, 0);
    const who = e.kind === "transfer" ? names[e.payer] : ps.map((p) => `${names[p.u] || p.u} ${(p.g / 100).toFixed(2)}`).join(", ") + (left > 0 ? `${ps.length ? ", " : ""}לא משויך ${(left / 100).toFixed(2)}` : "");
    const how = e.kind === "transfer" ? (e.method === "cash" ? "מזומן" : "כרטיס") : [...new Set(ps.map((p) => (p.m === "cash" ? "מזומן" : "כרטיס")))].join("+");
    rows.push([e.id, e.date, e.time, e.place, e.kind !== "transfer" ? "הוצאה" : e.to_user === "kitty" ? "הפקדה לקופה" : e.payer === "kitty" ? "החזר מהקופה" : "העברה", who, e.kind === "transfer" ? names[e.to_user] || "" : "", e.currency,
      (e.amount_grosz / 100).toFixed(2), e.kind === "transfer" ? "" : parts || "כולם", e.category, e.sub || "", how, e.description, e.created_at || "", names[e.created_by] || ""]);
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
