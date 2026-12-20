// Receipt reading with Cloudflare Workers AI. Binding: AI.
// Images: vision model (env.AI_MODEL). PDFs: AI.toMarkdown → text model (env.AI_TEXT_MODEL).
import { parseScan } from "./_lib.js";

// Cloudflare retires models from time to time (error 5028). Each scan tries these in order until one answers;
// env.AI_MODEL / env.AI_TEXT_MODEL, if set, are tried first.
const VISION_MODELS = [
  "@cf/meta/llama-4-scout-17b-16e-instruct",
  "@cf/mistralai/mistral-small-3.1-24b-instruct",
  "@cf/google/gemma-3-12b-it",
  "@cf/meta/llama-3.2-11b-vision-instruct",
];
const TEXT_MODELS = [
  "@cf/meta/llama-4-scout-17b-16e-instruct",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/mistralai/mistral-small-3.1-24b-instruct",
  "@cf/google/gemma-3-12b-it",
  "@cf/qwen/qwen3-30b-a3b-fp8",
];

const PROMPT = `You read a photo or screenshot of a receipt, bill or payment confirmation (often Polish).
Return ONLY a JSON object, no other text:
{"amount": number (the TOTAL paid: "SUMA", "Razem", "Do zapłaty", "Total"),
 "currency": "PLN" or "ILS" or "EUR" or "USD" or other ISO code,
 "date": "YYYY-MM-DD" or null,
 "time": "HH:MM" or null,
 "place": shop/restaurant name or null,
 "address": the shop's street address as printed (street, number, city) or null,
 "category": one of ["טיסות","לינה","אוכל","מסעדה","תחבורה","אטרקציות","קניות","חבילה","אחר"] (חבילה = one price for flight + hotel together),
 "sub": optional sub-type, one of: טיסות→[כרטיס,מושבים,מזוודה,ביטוח] לינה→[מלון,דירה] אוכל→[סופר,מאפייה] מסעדה→[ארוחה,קפה,בר] תחבורה→[מונית/Bolt,רכבת,תחבורה ציבורית,השכרת רכב] אטרקציות→[כניסה,סיור] קניות→[מתנות,ביגוד] חבילה→[טיסה+מלון,טיסה+רכב,אחר], or null,
 "use_date": "YYYY-MM-DD" when the service is used (flight date, hotel check-in, event date) if different from the payment date, else null,
 "leg": for flights only: "הלוך" (outbound), "חזור" (return), "הלוך-חזור" (both) or null,
 "description": up to 6 words in Hebrew describing what was bought}
Supermarket/Żabka = אוכל. Restaurant/café/bar = מסעדה. Taxi/Uber/Bolt/train/bus/tram = תחבורה.
Booking confirmation (flight/hotel): amount = total price charged; date = booking/payment date; use_date = flight or check-in date; place = airline or hotel name.`;
const TEXT_PROMPT = PROMPT.replace("You read a photo or screenshot of", "You read the text (converted from a PDF) of");

const toB64 = (bytes) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

// The answer text, whatever shape the model returns it in.
function answerText(res) {
  if (typeof res === "string") return res;
  const r = res?.response ?? res?.result?.response ?? res?.choices?.[0]?.message?.content;
  if (r == null) return JSON.stringify(res);
  return typeof r === "string" ? r : JSON.stringify(r);
}

// Try models in order; return the first answer that parses. Meta models may need a one-time "agree".
async function firstThatWorks(env, models, makeInput) {
  const errors = [];
  let lastRaw = "";
  for (const model of [...new Set(models.filter(Boolean))]) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const text = answerText(await env.AI.run(model, makeInput(model)));
        const scan = parseScan(text);
        if (scan) return { scan, model };
        lastRaw = text;
        errors.push(`${model.split("/").pop()}: unreadable answer`);
      } catch (e) {
        const msg = String(e?.message || e);
        if (attempt === 0 && /agree/i.test(msg)) { await env.AI.run(model, { prompt: "agree" }).catch(() => {}); continue; }
        errors.push(`${model.split("/").pop()}: ${msg.slice(0, 90)}`);
      }
      break;
    }
  }
  return { error: errors.join(" ; ").slice(0, 400) || "no model", raw: String(lastRaw).slice(0, 300) };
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
  return firstThatWorks(env, [env.AI_TEXT_MODEL, ...TEXT_MODELS], () => ({
    messages: [{ role: "system", content: TEXT_PROMPT }, { role: "user", content: text.slice(0, 12000) }],
    max_tokens: 400,
  }));
}

// Image: vision models. llama-3.2 takes raw bytes; newer models take an image_url content part.
export async function scanReceipt(env, bytes, type = "image/jpeg") {
  if (!env.AI) return { error: "AI not configured" };
  const dataUrl = `data:${type};base64,` + toB64(bytes);
  return firstThatWorks(env, [env.AI_MODEL, ...VISION_MODELS], (model) =>
    /llama-3\.2-11b-vision/.test(model)
      ? { messages: [{ role: "user", content: PROMPT }], image: [...bytes], max_tokens: 400 }
      : {
          messages: [{ role: "user", content: [
            { type: "text", text: PROMPT },
            { type: "image_url", image_url: { url: dataUrl } },
          ] }],
          max_tokens: 400,
        });
}
