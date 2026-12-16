// Upload a receipt image (raw bytes, already resized on the phone) and try to read it with AI.
import { json } from "../../../../_lib.js";
import { scanReceipt } from "../../../../_ai.js";

const MAX_BYTES = 4 * 1024 * 1024;

export async function onRequestPost({ request, env, data }) {
  if (data.service) return json({ error: "read only" }, 403);
  if (!env.RECEIPTS) return json({ error: "receipt storage not configured" }, 500);
  const type = request.headers.get("content-type") || "";
  if (!/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: "רק תמונה (jpg/png)" }, 415);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (!bytes.length || bytes.length > MAX_BYTES) return json({ error: "תמונה גדולה מדי" }, 413);

  const ext = type.split("/")[1].replace("jpeg", "jpg");
  const key = `p${data.pot.id}_${crypto.randomUUID()}.${ext}`;
  await env.RECEIPTS.put(key, bytes, {
    httpMetadata: { contentType: type },
    customMetadata: { pot: String(data.pot.id), by: data.user.key },
  });

  const wantScan = new URL(request.url).searchParams.get("scan") !== "0";
  const result = wantScan ? await scanReceipt(env, bytes) : {};
  return json({ key, ...result }, 201);
}
