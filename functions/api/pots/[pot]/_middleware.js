// Authorization for /api/pots/:pot/* — caller must be a member (or the read-only Make service token).
import { json } from "../../../_lib.js";
import { potMembers } from "../../../_store.js";

export async function onRequest(context) {
  const { env, data, params, request } = context;
  const potId = Number(params.pot);
  if (!Number.isInteger(potId)) return json({ error: "not found" }, 404);
  const pot = await env.DB.prepare("SELECT id, name, created_by FROM pots WHERE id = ?").bind(potId).first();
  if (!pot) return json({ error: "not found" }, 404);

  const members = await potMembers(env, potId);
  const mine = data.me && members.find((m) => m.key === String(data.me.id));
  if (!mine && !data.service) return json({ error: "אין לך גישה לקופה הזו" }, 403);

  data.pot = pot;
  data.users = members;
  data.role = mine ? mine.role : "service";
  data.user = mine ? { key: mine.key, name: mine.name } : { key: "service", name: "Make" };

  // Everything except invites needs both partners (the balance is between two people)
  const path = new URL(request.url).pathname;
  if (members.length < 2 && !path.endsWith("/invites")) return json({ error: "waiting_for_partner" }, 409);
  return context.next();
}
