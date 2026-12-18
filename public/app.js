const CATEGORIES = ["אוכל", "מסעדה", "תחבורה", "אטרקציות", "קניות", "אחר"];
const SUBCATEGORIES = {
  "אוכל": ["סופר", "מאפייה"],
  "מסעדה": ["ארוחה", "קפה", "בר"],
  "תחבורה": ["מונית/Bolt", "רכבת", "תחבורה ציבורית", "השכרת רכב"],
  "אטרקציות": ["כניסה", "סיור"],
  "קניות": ["מתנות", "ביגוד"],
  "אחר": [],
}; // same as functions/_lib.js
const SYM = { PLN: "zł", ILS: "₪", EUR: "€", USD: "$" };
const $ = (s) => document.querySelector(s);
const pln = (g, cur = "PLN") => (g / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + SYM[cur];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let ME, USERS, EXPENSES = [], POT = null, POTS = [], INFO = null, PREVIEW = false;
const state = { kind: "expense", currency: "PLN", payer: null, to: null, split: "all", parts: [], category: "אוכל", sub: "", method: "card" };
// Base categories + ones the users created (under "אחר"), "אחר" last.
function allCategories() {
  const base = CATEGORIES.filter((c) => c !== "אחר");
  const custom = [...new Set(EXPENSES.filter((e) => e.kind !== "transfer").map((e) => e.category))]
    .filter((c) => c && !CATEGORIES.includes(c) && c !== "החזר");
  return [...base, ...custom, "אחר"];
}
function renderCategories() {
  $("#category").innerHTML = allCategories().map((c) => `<button type="button" data-category="${esc(c)}" class="${c === state.category ? "on" : ""}">${esc(c)}</button>`).join("");
}
function renderSubs() {
  $("#newCatWrap").classList.toggle("hidden", state.category !== "אחר");
  const subs = SUBCATEGORIES[state.category] || [];
  if (!subs.includes(state.sub)) state.sub = "";
  const box = $("#sub");
  box.classList.toggle("hidden", !subs.length);
  box.innerHTML = subs.map((s) => `<button type="button" data-sub="${esc(s)}" class="${s === state.sub ? "on" : ""}">${esc(s)}</button>`).join("");
}

const DEV_AS = new URLSearchParams(location.search).get("as"); // local dev only (server ignores it in production)
async function api(path, opts = {}) {
  const headers = { "content-type": "application/json" };
  if (DEV_AS) headers["x-dev-as"] = DEV_AS;
  const res = await fetch(path, {
    ...opts,
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}
const P = (path) => `/api/pots/${POT.id}${path}`;
const nameOf = (k) => USERS.find((u) => u.key === k)?.name ?? k;

// ---------- tabs ----------
document.querySelectorAll(".tabs button").forEach((b) =>
  b.addEventListener("click", () => showTab(b.dataset.tab))
);
function showTab(t) {
  document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
  document.querySelectorAll(".tab").forEach((s) => s.classList.toggle("active", s.id === "tab-" + t));
  if (t === "daily") renderDaily();
  if (t === "close") renderClose();
  if (t === "cost") renderCost();
  if (t === "log") { renderLog(); renderDeleted(); renderVersion(); }
  if (t === "receipts") renderReceipts();
}

// ---------- segmented controls ----------
function seg(container, attr, key, onChange) {
  container.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-" + attr + "]");
    if (!b) return;
    state[key] = b.dataset[attr];
    container.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    onChange && onChange();
  });
}
function setSeg(container, attr, value) {
  container.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset[attr] === value));
}

function updateKind() {
  const tr = state.kind === "transfer";
  document.querySelectorAll(".expense-only").forEach((el) => el.classList.toggle("hidden", tr));
  document.querySelectorAll(".transfer-only").forEach((el) => el.classList.toggle("hidden", !tr));
  $("#payerLegend").textContent = tr ? "מי העביר/ה" : "מי שילם";
  if (tr && (!state.to || state.to === state.payer)) state.to = (USERS.find((u) => u.key !== state.payer) || {}).key || null;
  $("#toUser").innerHTML = USERS.filter((u) => u.key !== state.payer).map((u) => `<button type="button" data-to="${esc(u.key)}" class="${u.key === state.to ? "on" : ""}">${esc(u.name)}</button>`).join("");
  updateSplit();
}

// Who shares the expense: everyone (default) / a selection. No personal expenses in this pot.
function partsNow() {
  if (state.split === "some") return USERS.map((u) => u.key).filter((k) => state.parts.includes(k));
  return USERS.map((u) => u.key);
}
function updateSplit() {
  const some = state.split === "some";
  $("#parts").classList.toggle("hidden", !some);
  $("#parts").innerHTML = USERS.map((u) => `<button type="button" data-part="${esc(u.key)}" class="${state.parts.includes(u.key) ? "on" : ""}">${esc(u.name)}</button>`).join("");
  const ps = partsNow();
  const amt = Number(String($("#form").amount.value).replace(",", "."));
  const each = amt > 0 && ps.length ? (amt / ps.length).toLocaleString("he-IL", { maximumFractionDigits: 2 }) + " " + SYM[state.currency] : "";
  $("#splitHint").textContent = ps.length ? `${ps.length} משתתפים${each ? " · " + each + " לכל אחד" : ""}` : "בחרו לפחות משתתף אחד";
  $("#amountLabel").textContent = (state.kind === "transfer" ? "סכום ההעברה" : "סכום") + " (" + SYM[state.currency] + ")";
}
function splitFromExpense(e) {
  const ps = String(e.parts || "").split(",").filter(Boolean);
  if (!ps.length || USERS.every((u) => ps.includes(u.key))) return ["all", USERS.map((u) => u.key)];
  return ["some", ps];
}
function splitLabel(e) {
  const [mode, ps] = splitFromExpense(e);
  if (mode === "all") return "כולם";
  return ps.map(nameOf).join(", ");
}

// ---------- form ----------
function now() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, time: `${p(d.getHours())}:${p(d.getMinutes())}` };
}

function resetForm() {
  const f = $("#form");
  f.reset();
  f.id.value = "";
  clearReceipt();
  const n = now();
  f.date.value = n.date;
  f.time.value = n.time;
  state.payer = ME.key;
  state.split = "all";
  state.parts = USERS.map((u) => u.key);
  state.to = null;
  state.kind = "expense";
  state.currency = "PLN";
  state.method = localStorage.getItem("method_" + ME.key) || "card";
  state.sub = "";
  renderSubs();
  setSeg($("#kind"), "kind", "expense");
  setSeg($("#currency"), "currency", "PLN");
  setSeg($("#payer"), "payer", state.payer);
  setSeg($("#split"), "split", "all");
  setSeg($("#method"), "method", state.method);
  updateKind();
  $("#submitBtn").textContent = "שמירה";
  $("#cancelEdit").classList.add("hidden");
}

function editExpense(e) {
  const f = $("#form");
  f.id.value = e.id;
  clearReceipt(); // an existing receipt stays attached on the server (COALESCE)
  f.amount.value = (e.amount_grosz / 100).toFixed(2);
  f.place.value = e.place;
  f.description.value = e.description;
  f.date.value = e.date;
  f.time.value = e.time;
  state.payer = e.payer;
  state.to = e.to_user || null;
  [state.split, state.parts] = splitFromExpense(e);
  state.category = e.category;
  state.sub = e.sub || "";
  state.method = e.method;
  state.kind = e.kind;
  state.currency = e.currency;
  setSeg($("#kind"), "kind", e.kind);
  setSeg($("#currency"), "currency", e.currency);
  setSeg($("#payer"), "payer", state.payer);
  setSeg($("#split"), "split", state.split);
  setSeg($("#method"), "method", state.method);
  setSeg($("#category"), "category", state.category);
  renderSubs();
  updateKind();
  $("#submitBtn").textContent = "עדכון";
  $("#cancelEdit").classList.remove("hidden");
  showTab("add");
}

$("#cancelEdit").addEventListener("click", resetForm);

$("#form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const body = {
    receipt_key: f.receipt_key.value || null,
    kind: state.kind,
    currency: state.currency,
    amount: f.amount.value,
    payer: state.payer,
    to_user: state.kind === "transfer" ? state.to : "",
    parts: state.kind === "transfer" ? [] : partsNow(),
    category: state.category === "אחר" && $("#form").newcat.value.trim() ? $("#form").newcat.value.trim() : state.category,
    sub: state.sub,
    method: state.method,
    place: f.place.value,
    description: f.description.value,
    date: f.date.value,
    time: f.time.value,
  };
  if (state.kind !== "transfer" && !body.parts.length) return flash("בחרו לפחות משתתף אחד", true);
  const btn = $("#submitBtn");
  btn.disabled = true;
  try {
    if (f.id.value) await api(P("/expenses/" + f.id.value), { method: "PUT", body });
    else await api(P("/expenses"), { method: "POST", body });
    if (state.payer === ME.key) localStorage.setItem("method_" + ME.key, state.method);
    flash("נשמר ✓");
    resetForm();
    await refresh();
  } catch (e) {
    flash("שגיאה: " + e.message, true);
  } finally {
    btn.disabled = false;
  }
});

function flash(t, err) {
  const m = $("#msg");
  m.textContent = t;
  m.classList.toggle("err", !!err);
  setTimeout(() => (m.textContent = ""), 3000);
}

// ---------- banner ----------
// Signed net in one currency: + the group owes this person, − this person owes the group.
const signed = (g, cur) => (g > 0 ? "+" : g < 0 ? "−" : "") + pln(Math.abs(g), cur);
// Who pays whom to even out, per currency: largest debtor pays largest creditor (at most n−1 payments).
function owes(b, curs) {
  const lines = [];
  const li = (from, to, txt) => `<li${from === ME.key || to === ME.key ? ' class="me"' : ""}>${esc(nameOf(from))} ← ${esc(nameOf(to))}: ${txt}</li>`;
  if (b.settlement) { // closing rates set: one short list in shekels
    for (const t of b.settlement.transfers) lines.push(li(t.from, t.to, pln(Math.round(t.ils * 100), "ILS")));
    return lines.length ? `<div class="sub">מי משלם למי (בשקלים, לפי שער הסגירה):</div><ul class="owes">${lines.join("")}</ul>` : "";
  }
  for (const c of curs) {
    const debt = USERS.map((u) => ({ k: u.key, v: -b.balances[c][u.key].net })).filter((x) => x.v > 0).sort((x, y) => y.v - x.v);
    const cred = USERS.map((u) => ({ k: u.key, v: b.balances[c][u.key].net })).filter((x) => x.v > 0).sort((x, y) => y.v - x.v);
    let i = 0, j = 0;
    while (i < debt.length && j < cred.length) {
      const a = Math.min(debt[i].v, cred[j].v);
      if (a > 0) lines.push(li(debt[i].k, cred[j].k, pln(a, c)));
      debt[i].v -= a; cred[j].v -= a;
      if (!debt[i].v) i++;
      if (!cred[j].v) j++;
    }
  }
  return lines.length ? `<div class="sub">מי משלם למי (משלם ← מקבל):</div><ul class="owes">${lines.join("")}</ul>` : "";
}
function renderBanner(b) {
  const curs = ["PLN", "EUR", "USD", "ILS"].filter((c) => USERS.some((u) => b.balances[c][u.key].net || b.balances[c][u.key].paid));
  const mine = curs.map((c) => b.balances[c][ME.key].net ? signed(b.balances[c][ME.key].net, c) : null).filter(Boolean);
  const rows = USERS.map((u) => `<tr${u.key === ME.key ? ' class="me"' : ""}><td>${esc(u.name)}</td>${curs.map((c) => {
    const n = b.balances[c][u.key].net;
    const v = (Math.abs(n) / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `<td class="${n > 0 ? "pos" : n < 0 ? "neg" : ""}">${n > 0 ? "מגיע " + v : n < 0 ? "חייב " + v : "—"}</td>`;
  }).join("")}</tr>`).join("");
  $("#banner").innerHTML = `
    <div class="bal">${b.settlement
      ? (b.settlement.nets[ME.key] ? "את/ה בשקלים (לפי שער הסגירה): " + signed(b.settlement.nets[ME.key], "ILS") : "את/ה מאוזן/ת (בשקלים, לפי שער הסגירה)")
      : mine.length ? "את/ה: " + mine.join(" · ") : "את/ה מאוזן/ת"}</div>
    ${curs.length ? `<table class="nets"><tr><th></th>${curs.map((c) => `<th>${SYM[c]}</th>`).join("")}</tr>${rows}</table>
    ${owes(b, curs)}
    <div class="sub">סה"כ הוצאות: ${curs.map((c) => pln(b.totals[c] || 0, c)).join(" · ")}</div>` : '<div class="sub">אין עדיין הוצאות.</div>'}
    ${b.nextPayer ? `<div class="next">הבא/ה בתור לשלם: <b>${esc(nameOf(b.nextPayer))}</b></div>` : ""}`;
}

// ---------- list ----------
function renderList() {
  if (!EXPENSES.length) return ($("#items").innerHTML = '<p class="hint">אין עדיין הוצאות.</p>');
  let html = "", lastDate = "";
  for (const e of EXPENSES) {
    if (e.date !== lastDate) { html += `<h3>${e.date}</h3>`; lastDate = e.date; }
    if (e.kind === "transfer") {
      html += `<div class="item transfer" data-id="${e.id}">
        <div class="l1">↔ <b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))} העביר/ה ל${esc(nameOf(e.to_user))}</div>
        <div class="l2">${esc(e.time)} ${esc(e.place)} ${e.description ? "— " + esc(e.description) : ""}</div>
        <div class="btns"><button data-act="edit">עריכה</button><button data-act="del">מחיקה</button></div>
      </div>`;
      continue;
    }
    const split = splitLabel(e);
    html += `<div class="item" data-id="${e.id}">
      <div class="l1">${e.receipt_key ? `<a class="rcpt" target="_blank" rel="noopener" href="${P("/receipts/" + encodeURIComponent(e.receipt_key))}" aria-label="קבלה">🧾</a> ` : ""}<b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))} · ${esc(e.category)}${e.sub ? " · " + esc(e.sub) : ""} ${e.method === "cash" ? "· מזומן" : ""}</div>
      <div class="l2">${esc(e.time)} ${esc(e.place)} ${e.description ? "— " + esc(e.description) : ""} · <i>${esc(split)}</i></div>
      <div class="btns"><button data-act="edit">עריכה</button><button data-act="del">מחיקה</button></div>
    </div>`;
  }
  $("#items").innerHTML = html;
}
$("#items").addEventListener("click", async (ev) => {
  const b = ev.target.closest("button[data-act]");
  if (!b) return;
  const id = Number(b.closest(".item").dataset.id);
  const e = EXPENSES.find((x) => x.id === id);
  if (b.dataset.act === "edit") editExpense(e);
  if (b.dataset.act === "del" && confirm(`למחוק ${pln(e.amount_grosz, e.currency)} (${e.category})?`)) {
    await api(P("/expenses/" + id), { method: "DELETE" });
    await refresh();
  }
});

// ---------- daily ----------
// ---------- day view (calendar) ----------
const DAYS_HE = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
function dayLabel(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return `יום ${DAYS_HE[dt.getDay()]} ${d}.${m}`;
}
function setDayBtn() { $("#dayBtn").textContent = dayLabel(now().date) + " · תיעוד לפי יום"; }
$("#dayBtn").addEventListener("click", () => {
  $("#dayPick").value = $("#dayPick").value || now().date;
  showTab("daily");
  try { $("#dayPick").showPicker(); } catch {}
});
$("#dayPick").addEventListener("change", () => renderDayView());

const fmtD = (d) => (d ? d.slice(8, 10) + "." + d.slice(5, 7) : "");
function renderDayView(days) {
  const date = $("#dayPick").value || now().date;
  const list = EXPENSES.filter((e) => e.date === date).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  const ds = (days || window.__days || []).filter((x) => x.date === date);
  let html = `<div class="card"><h3>${esc(dayLabel(date))} · ${date}</h3>`;
  if (!list.length) html += '<div class="sub">אין רשומות ביום הזה.</div>';
  else {
    for (const d of ds) html += `<table><tr><th>${SYM[d.currency]}</th><th>שילם</th><th>החלק שלו</th></tr>
      ${USERS.map((u) => `<tr><td>${esc(u.name)}</td><td>${pln(d.day[u.key].paid, d.currency)}</td><td>${pln(d.day[u.key].consumed, d.currency)}</td></tr>`).join("")}</table>`;
    html += list.map((e) => `<div class="item"><div class="l1">${esc(e.time || "--:--")} · ${e.receipt_key ? `<a class="rcpt" target="_blank" rel="noopener" href="${P("/receipts/" + encodeURIComponent(e.receipt_key))}">🧾</a> ` : ""}<b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))}${e.kind === "transfer" ? " → " + esc(nameOf(e.to_user)) + " (העברה)" : " · " + esc(splitLabel(e))}</div>
      <div class="l2">${esc(e.category)}${e.sub ? " · " + esc(e.sub) : ""} ${esc(e.place)} ${e.description ? "— " + esc(e.description) : ""}</div></div>`).join("");
  }
  $("#dayView").innerHTML = html + "</div>";
}

async function renderDaily() {
  const { days } = await api(P("/summary"));
  window.__days = days;
  if (!$("#dayPick").value) $("#dayPick").value = now().date;
  renderDayView(days);
  if (!days.length) return ($("#days").innerHTML = '<p class="hint">אין עדיין הוצאות.</p>');
  $("#days").innerHTML = days.slice().reverse().map((d) => {
    const c = d.currency;
    return `<div class="card">
      <h3>${d.date} · ${pln(d.total, c)} (${d.count})</h3>
      <table><tr><th></th><th>שילם</th><th>החלק שלו</th><th>יתרה מצטברת</th></tr>
      ${USERS.map((u) => `<tr><td>${esc(u.name)}</td><td>${pln(d.day[u.key].paid, c)}</td><td>${pln(d.day[u.key].consumed, c)}</td><td>${signed(d.cumulative[u.key].net, c)}</td></tr>`).join("")}
      </table>
    </div>`;
  }).join("");
}

// ---------- control center (activity log) ----------
let logFilter = "all";
async function renderLog() {
  let events = [];
  try { ({ events } = await api(P("/events"))); }
  catch (e) { $("#logList").innerHTML = `<div class="ev bad">לא ניתן לטעון את היומן: ${esc(e.message)}</div>`; return; }
  const today = new Date().toISOString().slice(0, 10);
  const t = events.filter((e) => e.at.startsWith(today));
  const okN = t.filter((e) => e.ok).length;
  $("#logStats").innerHTML = `היום: <span class="ok-i">✓ ${okN}</span> · <span class="bad-i">✗ ${t.length - okN}</span> · סה"כ ביומן: ${events.length}`;
  const when = (at) => new Date(at.replace(" ", "T") + "Z").toLocaleString("he-IL", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const list = logFilter === "fail" ? events.filter((e) => !e.ok) : events;
  $("#logList").innerHTML = list.length ? list.map((e) => `<div class="ev${e.ok ? "" : " bad"}">
      <div class="l1">${e.ok ? '<span class="ok-i">✓</span>' : '<span class="bad-i">✗</span>'} <b>${esc(e.action)}</b> · ${esc(e.user_name || "")} · ${when(e.at)}</div>
      ${e.detail ? `<div class="l2">${esc(e.detail)}</div>` : ""}</div>`).join("")
    : '<div class="ev">אין פעולות להצגה.</div>';
}
async function renderDeleted() {
  let rows = [];
  try { ({ expenses: rows } = await api(P("/expenses/deleted"))); }
  catch (e) { $("#deletedList").innerHTML = `<div class="ev bad">לא ניתן לטעון: ${esc(e.message)}</div>`; return; }
  const when = (at) => at ? new Date(at.replace(" ", "T") + "Z").toLocaleString("he-IL", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
  $("#deletedList").innerHTML = rows.length ? rows.map((e) => `<div class="ev" data-id="${e.id}">
      <div class="l1"><b>${pln(e.amount_grosz, e.currency)}</b> · ${e.kind === "transfer" ? `${esc(nameOf(e.payer))} העביר/ה ל${esc(nameOf(e.to_user))}` : `${esc(e.category)} · שילם/ה ${esc(nameOf(e.payer))}`} · ${esc(fmtD(e.date))}${e.place ? " · " + esc(e.place) : ""}</div>
      <div class="l2">נמחק ע"י ${esc(nameOf(e.updated_by))} · ${when(e.updated_at)} <button type="button" data-restore="${e.id}">שחזור</button></div></div>`).join("")
    : '<div class="ev">אין רשומות שנמחקו.</div>';
}
$("#deletedList").addEventListener("click", async (ev) => {
  const b = ev.target.closest("button[data-restore]");
  if (!b || !confirm("לשחזר את הרשומה?")) return;
  b.disabled = true;
  try { await api(P(`/expenses/${b.dataset.restore}`), { method: "PATCH", body: { restore: true } }); await refresh(); renderLog(); renderDeleted(); }
  catch (e) { alert(e.message); b.disabled = false; }
});
async function renderVersion() {
  let v = null;
  try { v = await (await fetch("/version.json", { cache: "no-store" })).json(); } catch {}
  $("#version").textContent = `גרסה: ${v?.version || "?"}${INFO?.commit ? " · " + INFO.commit : ""}`;
}
$("#logFilter").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-f]");
  if (!b) return;
  logFilter = b.dataset.f;
  setSeg($("#logFilter"), "f", logFilter);
  renderLog();
});

// ---------- receipts ----------
async function renderReceipts() {
  const rows = EXPENSES.filter((e) => e.receipt_key)
    .sort((a, b) => (b.date + (b.time || "")).localeCompare(a.date + (a.time || "")));
  let loose = [];
  try { loose = (await api(P("/receipts"))).files.filter((f) => !f.linked); } catch { /* list is optional */ }
  const pdfBtns = (url) => `<div class="rc-actions"><button type="button" data-pdf="${url}">תצוגה</button> <a href="${url}" target="_blank" rel="noopener">פתיחה בלשונית חדשה</a></div><div class="pdf-view hidden"></div>`;
  const targets = EXPENSES.filter((e) => !e.receipt_key)
    .map((e) => `<option value="${e.id}">${esc(fmtD(e.date))} · ${pln(e.amount_grosz, e.currency)} · ${e.kind === "transfer" ? "העברה" : esc(e.category)}${e.description ? " · " + esc(e.description.slice(0, 30)) : ""}</option>`).join("");
  const looseHtml = loose.length ? `<h3>קבצים שלא שויכו לרשומה (${loose.length})</h3>
    <div class="sub">הועלו אבל לא נשמרו עם רשומה, או שהרשומה נמחקה. אפשר לשייך כאן.</div>` + loose.map((f) => {
      const url = P("/receipts/" + encodeURIComponent(f.key));
      const pdf = /\.pdf$/i.test(f.key);
      return `<div class="item rc-item">
        <div class="l1">${pdf ? "📄 PDF" : "🧾 תמונה"} · הועלה ${esc(fmtD(String(f.uploaded).slice(0, 10)))} · ${Math.max(1, Math.round(f.size / 1024))} KB</div>
        ${pdf ? pdfBtns(url) : `<a href="${url}" target="_blank" rel="noopener"><img class="rc-thumb" loading="lazy" src="${url}" alt="קבלה"></a>`}
        ${targets ? `<div class="rc-actions"><select data-attach-for="${esc(f.key)}"><option value="">בחר רשומה…</option>${targets}</select><button type="button" data-attach="${esc(f.key)}">שיוך</button></div>` : ""}
        <div class="rc-actions"><button type="button" class="danger" data-rmfile="${esc(f.key)}">מחיקת הקובץ</button></div>
      </div>`;
    }).join("") : "";
  if (!rows.length && !loose.length) { $("#receipts").innerHTML = '<div class="sub">אין עדיין קבלות. מצרפים קבלה בלשונית הוספה.</div>'; return; }
  $("#receipts").innerHTML = looseHtml + (rows.length ? `<h3>משויכות לרשומות (${rows.length})</h3>` : "") + rows.map((e) => {
    const url = P("/receipts/" + encodeURIComponent(e.receipt_key));
    const pdf = /\.pdf$/i.test(e.receipt_key);
    const what = e.kind === "transfer" ? "העברה" : esc(e.category) + (e.sub ? " · " + esc(e.sub) : "");
    return `<div class="item rc-item">
      <div class="l1">${pdf ? "📄" : "🧾"} <b>${pln(e.amount_grosz, e.currency)}</b> · ${what} · ${esc(nameOf(e.payer))}</div>
      <div class="l2">${esc(fmtD(e.date))}${e.place ? " · " + esc(e.place) : ""}${e.description ? " — " + esc(e.description) : ""}</div>
      ${pdf
        ? pdfBtns(url)
        : `<a href="${url}" target="_blank" rel="noopener"><img class="rc-thumb" loading="lazy" src="${url}" alt="קבלה"></a>`}
    </div>`;
  }).join("");
}
$("#receipts").addEventListener("click", async (ev) => {
  const rm = ev.target.closest("[data-rmfile]");
  if (rm) {
    if (!confirm("למחוק את הקובץ לצמיתות?")) return;
    try { await api(P("/receipts/" + encodeURIComponent(rm.dataset.rmfile)), { method: "DELETE" }); renderReceipts(); }
    catch (e) { alert(e.message); }
    return;
  }
  const a = ev.target.closest("[data-attach]");
  if (a) {
    const id = $(`[data-attach-for="${CSS.escape(a.dataset.attach)}"]`).value;
    if (!id) return alert("בחר רשומה");
    try { await api(P("/receipts/attach"), { method: "POST", body: { key: a.dataset.attach, expense_id: id } }); await refresh(); renderReceipts(); }
    catch (e) { alert(e.message); }
    return;
  }
  const b = ev.target.closest("[data-pdf]");
  if (!b) return;
  const box = b.closest(".rc-item").querySelector(".pdf-view");
  const open = box.classList.toggle("hidden") === false;
  if (open && !box.firstChild) box.innerHTML = `<iframe src="${b.dataset.pdf}" title="PDF"></iframe>`;
  b.textContent = open ? "הסתרה" : "תצוגה";
});

// ---------- cost report ----------
async function renderCost() {
  const { report } = await api(P("/report"));
  $("#cost").innerHTML = USERS.map((u) => {
    const r = report[u.key];
    const blocks = Object.entries(r).map(([cur, c]) => `
      <div class="bal">${pln(c.total, cur)}</div>
      <div class="sub">מתוכם אישי (רק שלו/ה): ${pln(c.personal, cur)}</div>
      <table>${Object.entries(c.byCategory).sort((a, b) => b[1] - a[1])
        .map(([cat, v]) => `<tr><td>${esc(cat)}</td><td>${pln(v, cur)}</td></tr>` +
          Object.entries((c.bySub || {})[cat] || {}).sort((a, b) => b[1] - a[1])
            .map(([s, sv]) => `<tr class="subrow"><td>↳ ${esc(s)}</td><td>${pln(sv, cur)}</td></tr>`).join("")).join("")}</table>`).join("<hr>");
    return `<div class="card"><h3>${esc(u.name)}</h3>${blocks || '<div class="sub">אין עדיין</div>'}</div>`;
  }).join("");
}

// ---------- close (ILS settlement) ----------
async function renderClose() {
  const b = await api(P("/balance"));
  const used = (c) => USERS.some((u) => b.balances[c][u.key].net);
  $("#rates").innerHTML = `
    <label><span>שער מוסכם: ₪ לזלוטי אחד</span>
      <input name="rate" inputmode="decimal" placeholder="למשל 0.92" value="${esc(b.rate ?? "")}"></label>
    ${used("EUR") || b.rate_eur ? `<label><span>שער מוסכם: ₪ ליורו אחד</span>
      <input name="rate_eur" inputmode="decimal" placeholder="למשל 3.9" value="${esc(b.rate_eur ?? "")}"></label>` : ""}
    ${used("USD") || b.rate_usd ? `<label><span>שער מוסכם: ₪ לדולר אחד</span>
      <input name="rate_usd" inputmode="decimal" placeholder="למשל 3.6" value="${esc(b.rate_usd ?? "")}"></label>` : ""}
    <button class="primary" type="submit">חישוב</button>`;
  const s = b.settlement;
  if (!s) return ($("#settle").innerHTML = '<div class="sub">הזינו שער לכל מטבע שיש בו יתרה, כדי לראות את ההעברות בשקלים.</div>');
  const ils = (a) => "₪" + (a / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const nets = `<table>${USERS.map((u) => `<tr><td>${esc(u.name)}</td><td class="${s.nets[u.key] > 0 ? "pos" : s.nets[u.key] < 0 ? "neg" : ""}">${s.nets[u.key] > 0 ? "+" : s.nets[u.key] < 0 ? "−" : ""}${ils(Math.abs(s.nets[u.key]))}</td></tr>`).join("")}</table>`;
  $("#settle").innerHTML = (s.transfers.length
    ? `<h3>${s.transfers.length} העברות סוגרות את הכול</h3>` + s.transfers.map((t) => `<div class="item"><div class="l1">${esc(nameOf(t.from))} ← מעביר/ה ל${esc(nameOf(t.to))} <b>₪${t.ils.toLocaleString("he-IL", { minimumFractionDigits: 2 })}</b>
        <button type="button" class="settle-btn" data-from="${esc(t.from)}" data-to="${esc(t.to)}" data-ils="${t.ils}">בוצע ✓</button></div></div>`).join("")
    : '<div class="bal">מאוזן — אין העברות</div>') + `<div class="sub">יתרה של כל אחד בשקלים:</div>` + nets;
}
// "Done": record the settlement transfer itself (ILS), so the balance goes to zero.
$("#settle").addEventListener("click", async (ev) => {
  const b = ev.target.closest("[data-from]");
  if (!b) return;
  if (!confirm(`לרשום ש${nameOf(b.dataset.from)} העביר/ה ל${nameOf(b.dataset.to)} ₪${b.dataset.ils}?`)) return;
  const n = now();
  try {
    await api(P("/expenses"), { method: "POST", body: { kind: "transfer", currency: "ILS", amount: b.dataset.ils, payer: b.dataset.from, to_user: b.dataset.to, date: n.date, time: n.time, description: "סגירת חשבון" } });
    await refresh(); await renderClose();
  } catch (e) { alert(e.message); }
});
$("#rates").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const body = Object.fromEntries(new FormData(ev.target));
  try { await api(P("/settings"), { method: "PUT", body }); await renderClose(); }
  catch (e) { alert(e.message); }
});

// ---------- receipt photo / screenshot ----------
function clearReceipt() {
  $("#form").receipt_key.value = "";
  $("#receiptFile").value = "";
  $("#receiptPreview").classList.add("hidden");
  $("#receiptBtn").classList.remove("hidden");
}
$("#receiptClear").addEventListener("click", clearReceipt);

// Shrink the photo on the phone before upload (faster on mobile data, cheaper AI)
async function shrink(file) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob(r, "image/jpeg", 0.8));
  } catch {
    return /^image\/(jpeg|png|webp)$/.test(file.type) ? file : null;
  }
}

$("#receiptFile").addEventListener("change", async (ev) => {
  const file = ev.target.files[0];
  if (!file) return;
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (isPdf && file.size > 8 * 1024 * 1024) return flash("PDF גדול מדי (עד 8MB)", true);
  const blob = isPdf ? new Blob([file], { type: "application/pdf" }) : await shrink(file);
  if (!blob) return flash("פורמט תמונה לא נתמך", true);
  $("#receiptBtn").classList.add("hidden");
  $("#receiptPreview").classList.remove("hidden");
  $("#receiptPreview img").classList.toggle("hidden", isPdf);
  $("#pdfName").classList.toggle("hidden", !isPdf);
  if (isPdf) $("#pdfName").textContent = "📄 " + file.name;
  else $("#receiptPreview img").src = URL.createObjectURL(blob);
  const st = $("#scanStatus");
  st.textContent = "מעלה וקורא את הקבלה…";
  try {
    const headers = { "content-type": blob.type || "image/jpeg" };
    if (DEV_AS) headers["x-dev-as"] = DEV_AS;
    const res = await fetch(P("/receipts"), { method: "POST", headers, body: blob });
    const r = await res.json();
    if (!res.ok) throw new Error(r.error || res.statusText);
    $("#form").receipt_key.value = r.key;
    // Let the user open what was stored, before saving the record
    $("#pdfName").innerHTML = `<a target="_blank" rel="noopener" href="${P("/receipts/" + encodeURIComponent(r.key))}">${esc((isPdf ? "📄 " + file.name : "🧾 פתיחת הקובץ שנשמר"))}</a>`;
    $("#pdfName").classList.remove("hidden");
    if (r.scan) {
      fillFromScan(r.scan);
      st.textContent = "מולא מהקבלה ✓ — בדקו את הסכום ושמרו";
    } else st.textContent = "הקבלה נשמרה. לא הצלחתי לקרוא אותה — מלאו ידנית" + (r.error ? ` (פרט טכני: ${String(r.error).slice(0, 160)}${r.raw ? " | " + String(r.raw).slice(0, 120) : ""})` : "");
  } catch (e) {
    st.textContent = "שגיאה בהעלאה: " + e.message;
  }
});

function fillFromScan(s) {
  const f = $("#form");
  if (s.amount) f.amount.value = s.amount.toFixed(2);
  if (s.currency) { state.currency = s.currency; setSeg($("#currency"), "currency", s.currency); }
  if (s.date) f.date.value = s.date;
  if (s.time) f.time.value = s.time;
  if (s.place) f.place.value = s.place;
  if (s.description) f.description.value = s.description;
  if (s.category) { state.category = s.category; setSeg($("#category"), "category", s.category); state.sub = s.sub || ""; renderSubs(); }
  updateKind();
}

// ---------- members (close tab) ----------
// Rename myself (any language). Shown to the partner too.
async function renameMe() {
  const cur = INFO.me ? INFO.me.name : "";
  const name = prompt("השם שלך כפי שיופיע בקופה:", cur);
  if (name == null || !name.trim() || name.trim() === cur) return;
  try { await api("/api/profile", { method: "PUT", body: { name } }); await boot(); flash("השם עודכן ✓"); }
  catch (e) { alert(e.message); }
}
document.addEventListener("click", (e) => { if (e.target.closest("#who, [data-rename]")) renameMe(); });

function renderMembers() {
  $("#members").innerHTML = USERS.map((u) => `<div>${esc(u.name)}${u.role === "owner" ? " · בעל/ת הקופה" : ""}${u.key === ME.key ? " (את/ה)" : ""}</div>`).join("") +
    `<button type="button" class="rename" data-rename>✏️ שינוי השם שלי</button>`;
  $("#newPotBtn").classList.toggle("hidden", !INFO.isAdmin);
  $("#inviteBtn").classList.toggle("hidden", POT.role !== "owner" || USERS.length >= 6);
  $("#exportLink").href = P("/export");
}
$("#newPotBtn").addEventListener("click", () => gateCreatePot());
$("#inviteBtn").addEventListener("click", () => gateInviteMembers());

// ---------- gate screens ----------
const gate = $("#gate");
function showGate(html) {
  $("#app").classList.add("hidden");
  gate.classList.remove("hidden");
  gate.innerHTML = html;
  const first = gate.querySelector("input");
  if (first) first.focus();
}
function gateError(e) {
  const m = gate.querySelector(".msg");
  if (m) { m.textContent = "שגיאה: " + e.message; m.classList.add("err"); }
}
function onGateSubmit(handler) {
  gate.querySelector("form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const btn = gate.querySelector("button[type=submit]");
    btn.disabled = true;
    try { await handler(new FormData(ev.target)); } catch (e) { gateError(e); } finally { btn.disabled = false; }
  });
}

const INVITE_ERR = {
  invalid: "הלינק לא תקין או בוטל. בקש/י לינק חדש.",
  expired: "פג תוקף הלינק (שבוע). בקש/י לינק חדש.",
  full: "הקופה כבר מלאה (6 חברים).",
};

async function gateInvite(token) {
  const inv = await api("/api/invites/" + encodeURIComponent(token));
  if (inv.status === "joined") return finishInvite(inv.pot.id);
  if (inv.status !== "ok") return showGate(`<div class="card"><h2>לא ניתן להצטרף</h2><p>${esc(INVITE_ERR[inv.status] || inv.status)}</p></div>`);
  showGate(`<form class="card" autocomplete="on">
    <h2>${esc(inv.inviter)} הזמין/ה אותך לקופה הקבוצתית "${esc(inv.pot.name)}"</h2>
    <p class="hint">נכנסת עם ${esc(inv.email)}.</p>
    ${inv.me ? `<p>תצטרף/י בשם <b>${esc(inv.me.name)}</b>.</p>` :
      `<label><span>איך לקרוא לך?</span><input name="name" required minlength="2" maxlength="40" autocomplete="given-name"></label>`}
    <button type="submit" class="primary">הצטרפות לקופה</button>
    <div class="msg"></div></form>`);
  onGateSubmit(async (fd) => {
    await api("/api/invites/" + encodeURIComponent(token), { method: "POST", body: { name: fd.get("name") } });
    finishInvite(inv.pot.id);
  });
}
function finishInvite(potId) {
  history.replaceState(null, "", location.pathname + (DEV_AS ? "?as=" + encodeURIComponent(DEV_AS) : ""));
  try { localStorage.setItem("pot", String(potId)); } catch {}
  boot();
}

function gateName() {
  showGate(`<form class="card">
    <h2>ברוך/ה הבא/ה</h2>
    <p class="hint">נכנסת עם ${esc(INFO.email)}. כמנהל/ת, הצעד הראשון הוא שם ואז קופה.</p>
    <label><span>השם שלך</span><input name="name" required minlength="2" maxlength="40"></label>
    <button type="submit" class="primary">המשך</button><div class="msg"></div></form>`);
  onGateSubmit(async (fd) => { await api("/api/profile", { method: "PUT", body: { name: fd.get("name") } }); boot(); });
}

function gateCreatePot() {
  showGate(`<form class="card">
    <h2>קופה חדשה</h2>
    <p class="hint">למשל: קרקוב — קבוצה. אחרי היצירה תקבל/י לינק הזמנה אחד לכל החברים.</p>
    <label><span>שם הקופה</span><input name="name" required minlength="2" maxlength="40"></label>
    <button type="submit" class="primary">יצירה</button>
    ${POTS.length ? '<button type="button" id="gateBack">ביטול</button>' : ""}
    <div class="msg"></div></form>`);
  $("#gateBack")?.addEventListener("click", () => boot());
  onGateSubmit(async (fd) => {
    const { pot } = await api("/api/pots", { method: "POST", body: { name: fd.get("name") } });
    try { localStorage.setItem("pot", String(pot.id)); } catch {}
    boot();
  });
}

function gateNoAccess() {
  showGate(`<div class="card"><h2>אין לך עדיין גישה</h2>
    <p>נכנסת עם <b>${esc(INFO.email)}</b>, אבל המייל הזה לא חבר באף קופה.</p>
    <p class="hint">כדי להצטרף צריך לינק הזמנה מבעל/ת הקופה. אם קיבלת לינק — פתח/י אותו שוב.</p></div>`);
}

async function gateInviteMembers() {
  const isOwner = POT.role === "owner";
  if (!isOwner) return showGate(`<div class="card"><h2>${esc(POT.name)}</h2><p>מחכים שחברים נוספים יצטרפו.</p><button type="button" id="recheck">בדיקה שוב</button></div>`) || $("#recheck").addEventListener("click", () => boot());
  const { invites } = await api(P("/invites"));
  const link = invites[0] ? `${location.origin}/?invite=${invites[0].token}` : null;
  const msg = (url) => `היי, הצטרפו לקופה הקבוצתית "${POT.name}":\n${url}\nנכנסים עם המייל שלכם, מקבלים קוד במייל, ומזינים שם.`;
  showGate(`<div class="card">
    <h2>${esc(POT.name)}: הזמנת חברים</h2>
    <p class="hint">לינק אחד לכל הקבוצה, תקף לשבוע, עד 6 חברים. כל אחד נרשם בעצמו — לא צריך להקליד מיילים. חברים עכשיו: ${USERS.length}/6.</p>
    ${link ? `
      <div class="copyrow"><code id="invUrl">${esc(link)}</code></div>
      <button type="button" class="primary" id="copyInv">העתקת הודעה עם הלינק</button>
      <a class="button wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg(link))}">שליחה בוואטסאפ (לקבוצה)</a>
      <button type="button" id="newInv">לינק חדש (מבטל את הקודם)</button>
      <button type="button" id="recheck">מי הצטרף? (רענון)</button>`
    : `<button type="button" class="primary" id="newInv">יצירת לינק הזמנה</button>`}
    <button type="button" id="enter">כניסה לקופה</button>
    <div class="msg"></div></div>`);
  $("#newInv").addEventListener("click", async () => {
    try { await api(P("/invites"), { method: "POST" }); gateInviteMembers(); } catch (e) { gateError(e); }
  });
  $("#recheck")?.addEventListener("click", () => boot());
  $("#enter").addEventListener("click", () => { PREVIEW = true; boot(); });
  $("#copyInv")?.addEventListener("click", async (ev) => {
    const text = msg(link);
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {}
    ev.target.textContent = ok ? "הועתק ✓ — הדבק/י בוואטסאפ" : "סמנו את הלינק והעתיקו ידנית";
  });
}

// ---------- boot ----------
async function refresh() {
  const [{ expenses }, bal] = await Promise.all([api(P("/expenses")), api(P("/balance"))]);
  EXPENSES = expenses;
  renderCategories();
  renderBanner(bal);
  renderList();
  if (!$("#version").textContent) renderVersion();
}

let wired = false;
function wireOnce() {
  if (wired) return;
  wired = true;
  renderCategories();
  $("#payer").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-payer]");
    if (!b) return;
    state.payer = b.dataset.payer;
    setSeg($("#payer"), "payer", state.payer);
    updateKind();
  });
  seg($("#split"), "split", "split", updateSplit);
  $("#parts").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-part]");
    if (!b) return;
    const k = b.dataset.part;
    state.parts = state.parts.includes(k) ? state.parts.filter((x) => x !== k) : [...state.parts, k];
    updateSplit();
  });
  $("#toUser").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-to]");
    if (!b) return;
    state.to = b.dataset.to;
    setSeg($("#toUser"), "to", state.to);
  });
  $("#form").amount.addEventListener("input", updateSplit);
  seg($("#category"), "category", "category", () => { state.sub = ""; renderSubs(); });
  $("#sub").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-sub]");
    if (!b) return;
    state.sub = state.sub === b.dataset.sub ? "" : b.dataset.sub; // tap again to clear
    renderSubs();
  });
  seg($("#method"), "method", "method");
  seg($("#kind"), "kind", "kind", updateKind);
  seg($("#currency"), "currency", "currency", updateKind);
  $("#potSel").addEventListener("change", (e) => { try { localStorage.setItem("pot", e.target.value); } catch {} boot(); });
}

async function boot() {
  try {
    INFO = await api("/api/me");
  } catch (e) {
    return showGate(`<div class="card"><h2>אין חיבור</h2><p>${esc(e.message)}</p></div>`);
  }
  $("#who").textContent = INFO.me ? INFO.me.name : "";
  const invite = new URLSearchParams(location.search).get("invite");
  if (invite) return gateInvite(invite).catch((e) => showGate(`<div class="card"><p>שגיאה: ${esc(e.message)}</p></div>`));
  if (!INFO.me) return INFO.isAdmin ? gateName() : gateNoAccess();

  POTS = INFO.pots;
  if (!POTS.length) return INFO.isAdmin ? gateCreatePot() : gateNoAccess();
  let saved = null;
  try { saved = localStorage.getItem("pot"); } catch {}
  POT = POTS.find((p) => String(p.id) === saved) || POTS[0];
  $("#potName").textContent = " · " + POT.name;
  const sel = $("#potSel");
  sel.classList.toggle("hidden", POTS.length < 2);
  sel.innerHTML = POTS.map((p) => `<option value="${p.id}" ${p.id === POT.id ? "selected" : ""}>${esc(p.name)}</option>`).join("");

  USERS = POT.members;
  ME = { key: String(INFO.me.id), name: INFO.me.name };
  if (USERS.length < 2 && !PREVIEW) return gateInviteMembers();

  gate.classList.add("hidden");
  $("#app").classList.remove("hidden");
  wireOnce();
  $("#payer").innerHTML = USERS.map((u) => `<button type="button" data-payer="${u.key}">${esc(u.name)}</button>`).join("");
  resetForm();
  renderMembers();
  setDayBtn();
  showTab("add");
  await refresh();
  if (USERS.length < 2) $("#banner").insertAdjacentHTML("afterbegin", `<div class="next">עוד אין חברים נוספים — הוצאות שנרשמות עכשיו מתחלקות רק בין מי שכבר בקופה. <a href="#" id="backInv">להזמנת חברים</a></div>`);
  $("#backInv")?.addEventListener("click", (e) => { e.preventDefault(); gateInviteMembers(); });
}
boot();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
