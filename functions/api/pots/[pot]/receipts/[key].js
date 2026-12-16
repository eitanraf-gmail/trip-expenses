// Show a receipt image — only to members of the pot it belongs to.
import { json } from "../../../../_lib.js";

export async function onRequestGet({ env, data, params }) {
  const key = String(params.key);
  if (!key.startsWith(`p${data.pot.id}_`) || !/^[\w.-]+$/.test(key)) return json({ error: "not found" }, 404);
  const obj = env.RECEIPTS && (await env.RECEIPTS.get(key));
  if (!obj) return json({ error: "not found" }, 404);
  return new Response(obj.body, {
    headers: {
      "content-type": obj.httpMetadata?.contentType || "image/jpeg",
      "content-disposition": `inline; filename="${key}"`,
      "x-content-type-options": "nosniff",
      "cache-control": "private, max-age=86400",
    },
  });
}
