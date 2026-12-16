// Receipt reading with Cloudflare Workers AI (vision model). Binding: AI. Model: env.AI_MODEL.
import { parseScan } from "./_lib.js";

const DEFAULT_MODEL = "@cf/meta/llama-3.2-11b-vision-instruct";

const PROMPT = `You read a photo or screenshot of a receipt, bill or payment confirmation (often Polish).
Return ONLY a JSON object, no other text:
{"amount": number (the TOTAL paid: "SUMA", "Razem", "Do zapłaty", "Total"),
 "currency": "PLN" or "ILS" or "EUR" or other ISO code,
 "date": "YYYY-MM-DD" or null,
 "time": "HH:MM" or null,
 "place": shop/restaurant name or null,
 "category": one of ["טיסות","לינה","אוכל","מסעדה","תחבורה","אטרקציות","קניות","אחר"],
 "sub": optional sub-type, one of: טיסות→[כרטיס,מושבים,כבודה,ביטוח] לינה→[מלון,דירה] אוכל→[סופר,מאפייה] מסעדה→[ארוחה,קפה,בר] תחבורה→[מונית/Bolt,רכבת,תחבורה ציבורית,השכרת רכב] אטרקציות→[כניסה,סיור] קניות→[מתנות,ביגוד], or null,
 "description": up to 6 words in Hebrew describing what was bought}
Supermarket/Żabka = אוכל. Restaurant/café/bar = מסעדה. Taxi/Uber/Bolt/train/bus/tram = תחבורה.`;

async function run(env, model, bytes) {
  return env.AI.run(model, {
    messages: [{ role: "user", content: PROMPT }],
    image: [...bytes],
    max_tokens: 300,
  });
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
