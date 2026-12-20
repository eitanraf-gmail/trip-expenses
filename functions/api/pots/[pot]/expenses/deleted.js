import { json } from "../../../../_lib.js";

// Deleted records (soft-deleted rows), newest deletion first: who deleted and when
export async function onRequestGet({ env, data }) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM expenses WHERE pot_id = ? AND deleted = 1 AND (status != 'doc' OR created_by = ?) ORDER BY updated_at DESC, id DESC LIMIT 200"
  ).bind(data.pot.id, data.user.key).all();
  return json({ expenses: results });
}
