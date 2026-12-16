import { json, balances, settleILS, nextPayer, isPaid } from "../../../_lib.js";
import { listExpenses, getSettings } from "../../../_store.js";

export async function onRequestGet({ env, data }) {
  const users = data.users;
  const rows = await listExpenses(env, data.pot.id);
  const settings = await getSettings(env, data.pot.id);
  const bals = balances(rows, users);
  const threshold = Math.round(Number(env.NEXT_PAYER_THRESHOLD_PLN || 100) * 100);
  const totals = {};
  const pending = {}; // not paid yet: planned costs, outside the balance
  for (const e of rows) {
    if (e.kind === "transfer") continue;
    const t = isPaid(e) ? totals : pending;
    t[e.currency] = (t[e.currency] || 0) + e.amount_grosz;
  }
  return json({
    balances: bals,
    totals,
    pending,
    nextPayer: nextPayer(bals.PLN, users, threshold),
    rate: settings.rate ?? null,
    rate_eur: settings.rate_eur ?? null,
    rate_usd: settings.rate_usd ?? null,
    settlement: settleILS(bals, users, { PLN: settings.rate, EUR: settings.rate_eur, USD: settings.rate_usd }),
  });
}
