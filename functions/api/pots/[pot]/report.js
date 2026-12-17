// What the trip cost each of us (shared share + personal), by currency and category.
import { json, costReport } from "../../../_lib.js";
import { listExpenses } from "../../../_store.js";

export async function onRequestGet({ env, data }) {
  return json({ report: costReport(await listExpenses(env, data.pot.id), data.users) });
}
