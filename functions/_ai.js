// Receipt reading with Cloudflare Workers AI. Binding: AI.
// Images: vision model (env.AI_MODEL). PDFs: AI.toMarkdown → text model (env.AI_TEXT_MODEL).
import { parseScan } from "./_lib.js";

const DEFAULT_MODEL = "@cf/meta/llama-3.2-11b-vision-instruct";
const DEFAULT_TEXT_MODEL = "@cf/meta/llama-3.1-8b-instruct";

const PROMPT = `You read a photo or screenshot of a receipt, bill or payment confirmation (often Polish).
Return ONLY a JSON object, no other text:
{"amount": number (the TOTAL paid: "SUMA", "Razem", "Do zapłaty", "Total"),
 "currency": "PLN" or "ILS" or "EUR" or other ISO code,
 "date": "YYYY-MM-DD" or null,
 "time": "HH:MM" or null,
 "place": shop/restaurant name or null,
 "category": one of ["טיסות","לינה","אוכל","מסעדה","תחבורה","אטרקציות","קניות","אחר"],
 "sub": optional sub-type, one of: טיסות→[כרטיס,מושבים,מזוודה,ביטוח] לינה→[מלון,דירה] אוכל→[סופר,מאפייה] מסעדה→[ארוחה,קפה,בר] תחבורה→[מונית/Bolt,רכבת,תחבורה ציבורית,השכרת רכב] אטרקציות→[כניסה,סיור] קניות→[מתנות,ביגוד], or null,
 "use_date": "YYYY-MM-DD" when the service is used (flight date, hotel check-in, event date) if different from the payment date, else null,
 "leg": for flights only: "הלוך" (outbound), "חזור" (return), "הלוך-חזור" (both) or null,
 "description": up to 6 words in Hebrew describing what was bought}
Supermarket/Żabka = אוכל. Restaurant/café/bar = מסעדה. Taxi/Uber/Bolt/train/bus/tram = תחבורה.
Booking confirmation (flight/hotel): amount = total price charged; date = booking/payment date; use_date = flight or check-in date; place = airline or hotel name.`;
const TEXT_PROMPT = PROMPT.replace("You read a photo or screenshot of", "You read the text (converted from a PDF) of");

async function run(env, model, bytes) {
  return env.AI.run(model, {
    messages: [{ role: "user", content: PROMPT }],
    image: [...bytes],
    max_tokens: 300,
  });
}

// PDF: convert to text with Workers AI toMarkdown, then ask a text model for the same JSON.
export async function scanPdf(env, bytes) {
  if (!env.AI || typeof env.AI.toMarkdown !== "function") return { error: "AI not configured" };
  let text;
  try {
    const out = await env.AI.toMarkdown([{ name: "receipt.pdf", blob: new Blob([bytes], { type: "application/pdf" }) }]);
    const doc = Array.isArray(out) ? out[0] : out;
    text = String(doc?.data || "").trim();
  } catch (e) { return { error: "pdf: " + String(e?.message || e) }; }
  if (!text) return { error: "pdf has no text (scanned image?)" };
  const model = env.AI_TEXT_MODEL || DEFAULT_TEXT_MODEL;
  let res;
  try {
    res = await env.AI.run(model, {
      messages: [{ role: "system", content: TEXT_PROMPT }, { role: "user", content: text.slice(0, 12000) }],
      max_tokens: 300,
    });
  } catch (e) { return { error: String(e?.message || e) }; }
  const answer = res?.response ?? (typeof res === "string" ? res : JSON.stringify(res));
  const scan = parseScan(answer);
  return scan ? { scan } : { error: "could not read pdf", raw: String(answer).slice(0, 300) };
}

export async function scanReceipt(env, bytes) {
  if (!env.AI) return { error: "AI not configured" };
  const model = env.AI_MODEL || DEFAULT_MODEL;
  let res;
  try {
    res = await run(env, model, bytes);
  } catch (e) {
    // Meta models need a one-time license acceptance per account
    if (/agree/i.test(String(e?.message))) {
      await env.AI.run(model, { prompt: "agree" }).catch(() => {});
      try { res = await run(env, model, bytes); } catch (e2) { return { error: String(e2?.message || e2) }; }
    } else return { error: String(e?.message || e) };
  }
  const text = res?.response ?? res?.result?.response ?? (typeof res === "string" ? res : JSON.stringify(res));
  const scan = parseScan(text);
  return scan ? { scan } : { error: "could not read receipt", raw: String(text).slice(0, 300) };
}
