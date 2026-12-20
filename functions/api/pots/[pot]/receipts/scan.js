// Read again a receipt already stored for this pot (e.g. photographed but the record was never saved).
import { json } from "../../../../_lib.js";
import { scanReceipt, scanPdf } from "../../../../_ai.js";

export async function onRequestPost({ request, env, data }) {
  if (data.service) return json({ error: "read only" }, 403);
  const { key } = await request.json().catch(() => ({}));
  if (!String(key || "").startsWith(`p${data.pot.id}_`)) return json({ error: "not found" }, 404);
  const obj = await env.RECEIPTS?.get(key);
  if (!obj) return json({ error: "not found" }, 404);
  const bytes = new Uint8Array(await obj.arrayBuffer());
  const type = obj.httpMetadata?.contentType || "image/jpeg";
  return json({ key, ...(await (type === "application/pdf" ? scanPdf(env, bytes) : scanReceipt(env, bytes, type))) });
}
