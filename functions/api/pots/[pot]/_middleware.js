// Authorization for /api/pots/:pot/* — caller must be a member (or the read-only Make service token).
import { json } from "../../../_lib.js";
import { potMembers, ensureSchema } from "../../../_store.js";

export async function onRequest(context) {
  const { env, data, params, request } = context;
  const potId = Number(params.pot);
  if (!Number.isInteger(potId)) return json({ error: "not found" }, 404);
  const pot = await env.DB.prepare("SELECT id, name, created_by FROM pots WHERE id = ?").bind(potId).first();
  if (!pot) return json({ error: "not found" }, 404);

  await ensureSchema(env);
  const members = await potMembers(env, potId);
  const mine = data.me && members.find((m) => m.key === String(data.me.id));
  if (!mine && !data.service) return json({ error: "אין לך גישה לקופה הזו" }, 403);

  data.pot = pot;
  data.users = members;
  data.role = mine ? mine.role : "service";
  data.user = mine ? { key: mine.key, name: mine.name } : { key: "service", name: "Make" };

  // Everything except invites needs both partners (the balance is between two people)
  const path = new URL(request.url).pathname;
  // Before the partner joins: a placeholder partner with key "pending". Expenses can already be recorded;
  // when the invite is accepted, payer "pending" becomes the new member's id (functions/api/invites/[token].js).
  if (members.length < 2 && !path.endsWith("/invites")) {
    data.users = [...members, { key: "pending", name: "שותף/ה (ממתין/ה)", role: "member" }];
  }
  return context.next();
}
