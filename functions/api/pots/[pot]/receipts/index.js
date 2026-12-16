// Upload a receipt image (raw bytes, already resized on the phone) or a PDF, and try to read it with AI.
import { json } from "../../../../_lib.js";
import { scanReceipt, scanPdf } from "../../../../_ai.js";

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_PDF_BYTES = 8 * 1024 * 1024;

export async function onRequestPost({ request, env, data }) {
  if (data.service) return json({ error: "read only" }, 403);
  if (!env.RECEIPTS) return json({ error: "receipt storage not configured" }, 500);
  const type = request.headers.get("content-type") || "";
  const isPdf = type === "application/pdf";
  if (!isPdf && !/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: "רק תמונה (jpg/png) או PDF" }, 415);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (!bytes.length || bytes.length > (isPdf ? MAX_PDF_BYTES : MAX_BYTES)) return json({ error: "קובץ גדול מדי" }, 413);
  if (isPdf && new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return json({ error: "קובץ PDF לא תקין" }, 415);

  const ext = isPdf ? "pdf" : type.split("/")[1].replace("jpeg", "jpg");
  const key = `p${data.pot.id}_${crypto.randomUUID()}.${ext}`;
  await env.RECEIPTS.put(key, bytes, {
    httpMetadata: { contentType: type },
    customMetadata: { pot: String(data.pot.id), by: data.user.key },
  });

  const wantScan = new URL(request.url).searchParams.get("scan") !== "0";
  const result = wantScan ? await (isPdf ? scanPdf(env, bytes) : scanReceipt(env, bytes, type)) : {};
  return json({ key, ...result }, 201);
}

// List every file stored for this pot, and whether a live record points to it.
export async function onRequestGet({ env, data }) {
  if (!env.RECEIPTS) return json({ files: [] });
  const files = [];
  let cursor;
  do {
    const page = await env.RECEIPTS.list({ prefix: `p${data.pot.id}_`, cursor, include: ["httpMetadata"] });
    for (const o of page.objects) files.push({ key: o.key, size: o.size, uploaded: o.uploaded, type: o.httpMetadata?.contentType || "" });
    cursor = page.truncated ? page.cursor : null;
  } while (cursor && files.length < 2000);
  const { results } = await env.DB.prepare(
    "SELECT receipt_key FROM expenses WHERE pot_id = ? AND deleted = 0 AND receipt_key IS NOT NULL"
  ).bind(data.pot.id).all();
  const linked = new Set(results.map((r) => r.receipt_key));
  files.sort((a, b) => String(b.uploaded).localeCompare(String(a.uploaded)));
  return json({ files: files.map((f) => ({ ...f, linked: linked.has(f.key) })) });
}
