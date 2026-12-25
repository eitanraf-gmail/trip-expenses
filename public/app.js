const CATEGORIES = ["טיסות", "לינה", "אוכל", "מסעדה", "תחבורה", "אטרקציות", "קניות", "חבילה", "אחר"];
const SUBCATEGORIES = {
  "טיסות": ["כרטיס", "מושבים", "מזוודה", "ביטוח"],
  "לינה": ["מלון", "דירה"],
  "אוכל": ["סופר", "מאפייה"],
  "מסעדה": ["ארוחה", "קפה", "בר"],
  "תחבורה": ["מונית/Bolt", "רכבת", "תחבורה ציבורית", "השכרת רכב"],
  "אטרקציות": ["כניסה", "סיור"],
  "קניות": ["מתנות", "ביגוד"],
  "חבילה": ["טיסה+מלון", "טיסה+רכב", "אחר"],
  "אחר": [],
}; // same as functions/_lib.js
const LEGS = ["הלוך", "חזור", "הלוך-חזור"]; // flights only
const SYM = { PLN: "zł", ILS: "₪", EUR: "€", USD: "$" };
const $ = (s) => document.querySelector(s);
const pln = (g, cur = "PLN") => (g / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + SYM[cur];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let ME, USERS, EXPENSES = [], POT = null, POTS = [], INFO = null, PREVIEW = false;
const state = { kind: "expense", currency: "PLN", payer: null, split: "half", category: "אוכל", sub: "", leg: "", status: "paid", method: "card" };
const STATUS_LABEL = { paid: "שולם", unpaid: "לא שולם", due: "צריך לשלם" };
// Base categories + ones the users created (under "אחר"), "אחר" last.
function allCategories() {
  const base = CATEGORIES.filter((c) => c !== "אחר");
  const custom = [...new Set(EXPENSES.filter((e) => e.kind !== "transfer").map((e) => e.category))]
    .filter((c) => c && !CATEGORIES.includes(c) && c !== "החזר");
  return [...base, ...custom, "אחר"];
}
function renderCategories() {
  $("#category").innerHTML = allCategories().map((c) => `<button type="button" data-category="${esc(c)}" class="${c === state.category ? "on" : ""}">${esc(c)}</button>`).join("");
  $("#bookingList").innerHTML = [...new Set(EXPENSES.map((e) => e.booking).filter(Boolean))].map((b) => `<option value="${esc(b)}">`).join("");
}
function renderSubs() {
  $("#newCatWrap").classList.toggle("hidden", state.category !== "אחר");
  $("#statusHint").hidden = state.status === "paid";
  const subs = SUBCATEGORIES[state.category] || [];
  if (!subs.includes(state.sub)) state.sub = "";
  const box = $("#sub");
  box.classList.toggle("hidden", !subs.length);
  box.innerHTML = subs.map((s) => `<button type="button" data-sub="${esc(s)}" class="${s === state.sub ? "on" : ""}">${esc(s)}</button>`).join("");
  const flight = state.category === "טיסות";
  if (!flight) state.leg = "";
  const lb = $("#leg");
  lb.classList.toggle("hidden", !flight);
  lb.innerHTML = flight ? LEGS.map((l) => `<button type="button" data-leg="${l}" class="${l === state.leg ? "on" : ""}">${l}</button>`).join("") : "";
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
  if (!res.ok) throw new Error(data.error === "waiting_for_partner" ? "תצוגה מקדימה — אפשר לשמור רק אחרי שהשותף/ה מצטרף/ת" : data.error || res.statusText);
  return data;
}
const P = (path) => `/api/pots/${POT.id}${path}`;
const nameOf = (k) => USERS.find((u) => u.key === k)?.name ?? k;
const other = (k) => USERS.find((u) => u.key !== k).key;

// ---------- tabs ----------
document.querySelectorAll(".tabs button").forEach((b) =>
  b.addEventListener("click", () => showTab(b.dataset.tab))
);
function showTab(t) {
  // 4 main tabs; "עלות" and "קבלות" are views of the list, "בקרה" opens from the header
  const main = { cost: "list", receipts: "list" }[t] || t;
  document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === main));
  document.querySelectorAll(".subnav button").forEach((b) => b.classList.toggle("on", b.dataset.sub === t));
  $("#banner").classList.toggle("hidden", t !== "add");
  document.querySelectorAll(".tab").forEach((s) => s.classList.toggle("active", s.id === "tab-" + t));
  if (t === "daily") renderDaily();
  if (t === "close") renderClose();
  if (t === "cost") renderCost();
  if (t === "log") { renderLog(); renderVersion(); }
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
  $("#payerLegend").textContent = tr ? "מי העביר/ה לשני" : "מי שילם";
  updateCustomLabel();
}

function updateCustomLabel() {
  $("#customWrap").classList.toggle("hidden", state.split !== "custom");
  const each = state.split === "each";
  $("#eachWrap").classList.toggle("hidden", !each);
  if (state.payer) $("#eachLabel").textContent = `כמה שילם/ה ${nameOf(other(state.payer))} לעצמו/ה`;
  $("#amountLabel").textContent = (state.kind === "transfer" ? "סכום ההחזר" : each ? `כמה שילם/ה ${nameOf(state.payer)} לעצמו/ה` : "סכום") + " (" + SYM[state.currency] + ")";
  $("#customLabel").textContent = `אחוז של ${nameOf(USERS[0].key)}`;
}

function shareA() {
  const A = USERS[0].key;
  switch (state.split) {
    case "half": return 50;
    case "payer":
    case "each": return state.payer === A ? 100 : 0;
    case "other": return state.payer === A ? 0 : 100;
    default: return Math.max(0, Math.min(100, parseInt($("[name=custom]").value || "50", 10)));
  }
}

function splitFromExpense(e) {
  const A = USERS[0].key;
  if (e.share_a === 50) return "half";
  if ((e.payer === A && e.share_a === 100) || (e.payer !== A && e.share_a === 0)) return "payer";
  if ((e.payer === A && e.share_a === 0) || (e.payer !== A && e.share_a === 100)) return "other";
  return "custom";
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
  try { if (POT) localStorage.removeItem(draftKey()); } catch {}
  $("#draftBar")?.classList.add("hidden");
  clearReceipt();
  const n = now();
  f.date.value = n.date;
  f.time.value = n.time;
  state.payer = ME.key;
  state.split = "half";
  state.kind = "expense";
  state.currency = "PLN";
  state.method = localStorage.getItem("method_" + ME.key) || "card";
  state.sub = "";
  state.leg = "";
  state.status = "paid";
  setSeg($("#status"), "status", "paid");
  renderSubs();
  setSeg($("#kind"), "kind", "expense");
  setSeg($("#currency"), "currency", "PLN");
  setSeg($("#payer"), "payer", state.payer);
  setSeg($("#split"), "split", "half");
  setSeg($("#method"), "method", state.method);
  updateCustomLabel();
  updateKind();
  $("#submitBtn").textContent = "שמירה";
  $("#cancelEdit").classList.add("hidden");
  if ($("#more")) $("#more").open = false;
  setTimeout(moreSum);
}

function editExpense(e) {
  const f = $("#form");
  f.id.value = e.id;
  clearReceipt(); // an existing receipt stays attached on the server (COALESCE)
  f.amount.value = (e.amount_grosz / 100).toFixed(2);
  f.place.value = e.place;
  showPlaceMap();
  f.description.value = e.description;
  f.date.value = e.date;
  f.use_date.value = e.use_date || "";
  f.time.value = e.time;
  state.payer = e.payer;
  state.split = splitFromExpense(e);
  state.category = e.category;
  state.sub = e.sub || "";
  state.leg = e.leg || "";
  state.status = e.status || "paid";
  f.booking.value = e.booking || "";
  setSeg($("#status"), "status", state.status);
  $("#more").open = state.status !== "paid" || !!(e.booking || e.use_date || e.description);
  setTimeout(moreSum);
  state.method = e.method;
  state.kind = e.kind;
  state.currency = e.currency;
  f.custom.value = e.share_a;
  setSeg($("#kind"), "kind", e.kind);
  setSeg($("#currency"), "currency", e.currency);
  setSeg($("#payer"), "payer", state.payer);
  setSeg($("#split"), "split", state.split);
  setSeg($("#method"), "method", state.method);
  setSeg($("#category"), "category", state.category);
  renderSubs();
  updateCustomLabel();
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
    share_a: shareA(),
    category: state.category === "אחר" && $("#form").newcat.value.trim() ? $("#form").newcat.value.trim() : state.category,
    status: state.status,
    booking: $("#form").booking.value,
    sub: state.sub,
    leg: state.leg,
    method: state.method,
    place: f.place.value,
    description: f.description.value,
    date: f.date.value,
    use_date: f.use_date.value,
    time: f.time.value,
  };
  const btn = $("#submitBtn");
  if (!f.id.value && !notDup(body)) return;
  btn.disabled = true;
  try {
    if (f.id.value) await api(P("/expenses/" + f.id.value), { method: "PUT", body });
    else if (state.split === "each" && state.kind === "expense") {
      // two personal expenses: each one paid for themselves
      const o = other(state.payer);
      const second = { ...body, payer: o, share_a: o === USERS[0].key ? 100 : 0, amount: f.amount2.value,
        method: localStorage.getItem("method_" + o) || body.method };
      if (!(Number(String(f.amount2.value).replace(",", ".")) > 0)) throw new Error(`חסר הסכום של ${nameOf(o)}`);
      await api(P("/expenses"), { method: "POST", body });
      await api(P("/expenses"), { method: "POST", body: second });
    } else await api(P("/expenses"), { method: "POST", body });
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
function owesLine(ledger, cur) {
  const [A, B] = USERS;
  const net = ledger[A.key].net;
  if (net === 0) return null;
  const [cred, debt] = net > 0 ? [A, B] : [B, A];
  return `${esc(debt.name)} חייב/ת ל${esc(cred.name)} <b>${pln(Math.abs(net), cur)}</b>`;
}
function renderBanner(b) {
  const [A, B] = USERS;
  const lines = ["PLN", "EUR", "USD", "ILS"].filter((c) => b.balances[c]).map((c) => {
    const t = owesLine(b.balances[c], c);
    if (!t) return null;
    const net = b.balances[c][A.key].net;
    const debtor = net > 0 ? B.key : A.key;
    return `${t} <button type="button" class="settle-btn" data-settle="${c}" data-from="${esc(debtor)}" data-amount="${Math.abs(net)}">סגרנו את החוב</button>`;
  }).filter(Boolean);
  $("#banner").innerHTML = `
    <div class="bal">${lines.length ? lines.join("<br>") : "מאוזן"}</div>
    <div class="sub">סה"כ: ${pln(b.totals.PLN || 0)} · שילמו — ${esc(A.name)}: ${pln(b.balances.PLN[A.key].paid)} · ${esc(B.name)}: ${pln(b.balances.PLN[B.key].paid)}${b.totals.EUR ? ` · ביורו: ${pln(b.totals.EUR, "EUR")}` : ""}${b.totals.USD ? ` · בדולר: ${pln(b.totals.USD, "USD")}` : ""}${b.totals.ILS ? ` · לפני הטיול: ${pln(b.totals.ILS, "ILS")}` : ""}</div>
    ${b.pending && Object.keys(b.pending).length ? `<div class="sub">⏳ עוד לא שולם: ${Object.entries(b.pending).map(([c, v]) => pln(v, c)).join(" · ")}</div>` : ""}`;
}

// "We settled the debt": open the add tab with a ready transfer (debtor -> creditor, exact amount).
$("#banner").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-settle]");
  if (!b) return;
  resetForm();
  state.kind = "transfer";
  state.currency = b.dataset.settle;
  state.payer = b.dataset.from;
  setSeg($("#kind"), "kind", "transfer");
  setSeg($("#currency"), "currency", state.currency);
  setSeg($("#payer"), "payer", state.payer);
  $("#form").amount.value = (Number(b.dataset.amount) / 100).toFixed(2);
  $("#form").description.value = "סגירת חוב";
  updateKind();
  showTab("add");
  window.scrollTo(0, 0);
});

// ---------- list ----------
function renderList() {
  if (!EXPENSES.length) return ($("#items").innerHTML = '<p class="hint">אין עדיין הוצאות.</p>');
  let html = "", lastDate = "";
  for (const e of EXPENSES) {
    if (e.date !== lastDate) { html += `<h3>${e.date}</h3>`; lastDate = e.date; }
    if (e.kind === "transfer") {
      html += `<div class="item transfer" data-id="${e.id}">
        <div class="l1">↔ <b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))} החזיר/ה ל${esc(nameOf(other(e.payer)))}${e.booking ? " · 📦 " + esc(e.booking) : ""}</div>
        <div class="l2">${esc(e.time)} ${placeHtml(e)} ${e.description ? "— " + esc(e.description) : ""}</div>
        <div class="btns"><button data-act="edit">עריכה</button><button data-act="del">מחיקה</button></div>
      </div>`;
      continue;
    }
    const split = { half: "חצי-חצי", payer: "אישי", other: "כולו של " + nameOf(other(e.payer)), custom: `${nameOf(USERS[0].key)} ${e.share_a}%` }[splitFromExpense(e)];
    html += `<div class="item" data-id="${e.id}">
      <div class="l1">${e.receipt_key ? `<a class="rcpt" target="_blank" rel="noopener" href="${P("/receipts/" + encodeURIComponent(e.receipt_key))}" aria-label="קבלה">🧾</a> ` : ""}<b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))} · ${esc(e.category)}${e.sub ? " · " + esc(e.sub) : ""}${e.leg ? " · " + esc(e.leg) : ""}${e.use_date && e.use_date !== e.date ? " · לשימוש " + esc(fmtD(e.use_date)) : ""} ${e.method === "cash" ? "· מזומן" : ""}${e.status && e.status !== "paid" ? ` <span class="badge">⏳ ${STATUS_LABEL[e.status]}</span>` : ""}</div>
      ${e.booking ? `<div class="l2">📦 ${esc(e.booking)}</div>` : ""}
      <div class="l2">${esc(e.time)} ${placeHtml(e)} ${e.description ? "— " + esc(e.description) : ""} · <i>${esc(split)}</i></div>
      <div class="btns"><button data-act="edit">עריכה</button><button data-act="del">מחיקה</button></div>
    </div>`;
  }
  $("#items").innerHTML = html;
  markDups();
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
  const [A, B] = USERS;
  const ds = (days || window.__days || []).filter((x) => x.date === date);
  let html = `<div class="card"><h3>${esc(dayLabel(date))} · ${date}</h3>`;
  if (!list.length) html += '<div class="sub">אין רשומות ביום הזה.</div>';
  else {
    for (const d of ds) html += `<table><tr><th></th><th>שילם</th><th>החלק שלו</th></tr>
      ${[A, B].map((u) => `<tr><td>${esc(u.name)}</td><td>${pln(d.day[u.key].paid, d.currency)}</td><td>${pln(d.day[u.key].consumed, d.currency)}</td></tr>`).join("")}</table>`;
    html += list.map((e) => `<div class="item"><div class="l1">${esc(e.time || "--:--")} · ${e.receipt_key ? `<a class="rcpt" target="_blank" rel="noopener" href="${P("/receipts/" + encodeURIComponent(e.receipt_key))}">🧾</a> ` : ""}<b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))}${e.kind === "transfer" ? " → " + esc(nameOf(other(e.payer))) + " (החזר)" : ""}</div>
      <div class="l2">${esc(e.category)}${e.sub ? " · " + esc(e.sub) : ""}${e.leg ? " · " + esc(e.leg) : ""} ${placeHtml(e)} ${e.description ? "— " + esc(e.description) : ""}</div></div>`).join("");
  }
  const planned = EXPENSES.filter((e) => e.use_date === date && e.date !== date);
  if (planned.length) html += `<h3>בשימוש היום (שולם מראש)</h3>` + planned.map((e) => `<div class="item"><div class="l1"><b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(e.category)}${e.sub ? " · " + esc(e.sub) : ""}${e.leg ? " · " + esc(e.leg) : ""}</div>
      <div class="l2">שולם ${esc(fmtD(e.date))} ע"י ${esc(nameOf(e.payer))} ${placeHtml(e)} ${e.description ? "— " + esc(e.description) : ""}</div></div>`).join("");
  $("#dayView").innerHTML = html + "</div>";
}

async function renderDaily() {
  const { days } = await api(P("/summary"));
  window.__days = days;
  if (!$("#dayPick").value) $("#dayPick").value = now().date;
  renderDayView(days);
  if (!days.length) return ($("#days").innerHTML = '<p class="hint">אין עדיין הוצאות.</p>');
  const [A, B] = USERS;
  $("#days").innerHTML = days.slice().reverse().map((d) => {
    const c = d.currency;
    const net = d.cumulative[A.key].net;
    const cum = net === 0 ? "מאוזן" : `${esc(nameOf(net > 0 ? B.key : A.key))} חייב/ת ${pln(Math.abs(net), c)}`;
    return `<div class="card">
      <h3>${d.date} · ${pln(d.total, c)} (${d.count})${c === "ILS" ? " · לפני הטיול" : c === "EUR" ? " · יורו" : c === "USD" ? " · דולר" : ""}</h3>
      <table><tr><th></th><th>שילם</th><th>החלק שלו</th><th>הפרש</th></tr>
      ${[A, B].map((u) => `<tr><td>${esc(u.name)}</td><td>${pln(d.day[u.key].paid, c)}</td><td>${pln(d.day[u.key].consumed, c)}</td><td>${pln(d.day[u.key].net, c)}</td></tr>`).join("")}
      </table>
      <div class="sub">יתרה מצטברת: ${cum}</div>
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
    .map((e) => `<option value="${e.id}">${esc(fmtD(e.date))} · ${pln(e.amount_grosz, e.currency)} · ${e.kind === "transfer" ? "החזר" : esc(e.category)}${e.description ? " · " + esc(e.description.slice(0, 30)) : ""}</option>`).join("");
  const looseHtml = loose.length ? `<h3>קבצים שלא שויכו לרשומה (${loose.length})</h3>
    <div class="sub">הועלו אבל לא נשמרו עם רשומה, או שהרשומה נמחקה. אפשר לשייך כאן.</div>` + loose.map((f) => {
      const url = P("/receipts/" + encodeURIComponent(f.key));
      const pdf = /\.pdf$/i.test(f.key);
      return `<div class="item rc-item">
        <div class="l1">${pdf ? "📄 PDF" : "🧾 תמונה"} · הועלה ${esc(fmtD(String(f.uploaded).slice(0, 10)))} · ${Math.max(1, Math.round(f.size / 1024))} KB</div>
        ${pdf ? pdfBtns(url) : `<a href="${url}" target="_blank" rel="noopener"><img class="rc-thumb" loading="lazy" src="${url}" alt="קבלה"></a>`}
        ${targets ? `<div class="rc-actions"><select data-attach-for="${esc(f.key)}"><option value="">בחר רשומה…</option>${targets}</select><button type="button" data-attach="${esc(f.key)}">שיוך</button></div>` : ""}
        <div class="rc-actions"><button type="button" class="primary" data-newfrom="${esc(f.key)}">➕ רשומה חדשה עם הקבלה</button></div>
        <div class="rc-actions"><button type="button" class="danger" data-rmfile="${esc(f.key)}">מחיקת הקובץ</button></div>
      </div>`;
    }).join("") : "";
  if (!rows.length && !loose.length) { $("#receipts").innerHTML = '<div class="sub">אין עדיין קבלות. מצרפים קבלה בלשונית הוספה.</div>'; return; }
  $("#receipts").innerHTML = looseHtml + (rows.length ? `<h3>משויכות לרשומות (${rows.length})</h3>` : "") + rows.map((e) => {
    const url = P("/receipts/" + encodeURIComponent(e.receipt_key));
    const pdf = /\.pdf$/i.test(e.receipt_key);
    const what = e.kind === "transfer" ? "החזר" : esc(e.category) + (e.sub ? " · " + esc(e.sub) : "");
    return `<div class="item rc-item">
      <div class="l1">${pdf ? "📄" : "🧾"} <b>${pln(e.amount_grosz, e.currency)}</b> · ${what} · ${esc(nameOf(e.payer))}${e.booking ? " · 📦 " + esc(e.booking) : ""}</div>
      <div class="l2">${esc(fmtD(e.date))}${e.place ? " · " + placeHtml(e) : ""}${e.description ? " — " + esc(e.description) : ""}</div>
      ${pdf
        ? pdfBtns(url)
        : `<a href="${url}" target="_blank" rel="noopener"><img class="rc-thumb" loading="lazy" src="${url}" alt="קבלה"></a>`}
      <div class="rc-actions"><button type="button" data-redit="${e.id}">✏️ עריכה</button></div>
    </div>`;
  }).join("");
}
// edit a record straight from its receipt
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-redit]");
  if (!b) return;
  const e = EXPENSES.find((x) => x.id === Number(b.dataset.redit));
  if (e) editExpense(e);
});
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
function bookingsAndPending() {
  const rows = EXPENSES.filter((e) => e.kind !== "transfer");
  const transfers = EXPENSES.filter((e) => e.kind === "transfer" && e.booking);
  const line = (e) => `<tr><td>${esc(e.category)}${e.sub ? " · " + esc(e.sub) : ""}${e.leg ? " · " + esc(e.leg) : ""}${e.status && e.status !== "paid" ? " ⏳" : ""}</td><td>${pln(e.amount_grosz, e.currency)}</td></tr>`;
  const sum = (list) => Object.entries(list.reduce((t, e) => ((t[e.currency] = (t[e.currency] || 0) + e.amount_grosz), t), {})).map(([c, v]) => pln(v, c)).join(" + ");
  let html = "";
  const pend = rows.filter((e) => e.status && e.status !== "paid");
  if (pend.length) html += `<div class="card"><h3>⏳ ממתין לתשלום — ${sum(pend)}</h3><table>${pend.map((e) => `<tr><td>${esc(STATUS_LABEL[e.status])} · ${esc(e.category)}${e.sub ? " · " + esc(e.sub) : ""} ${e.booking ? "📦 " + esc(e.booking) : ""}</td><td>${pln(e.amount_grosz, e.currency)}</td></tr>`).join("")}</table>
    <div class="sub">לא נכנס ליתרה ולעלות עד שמסמנים "שולם".</div></div>`;
  const names = [...new Set([...rows, ...transfers].map((e) => e.booking).filter(Boolean))];
  for (const n of names) {
    const list = rows.filter((e) => e.booking === n);
    const tr = transfers.filter((e) => e.booking === n);
    html += `<div class="card"><h3>📦 ${esc(n)}${list.length ? " — " + sum(list) : ""}</h3>${list.length ? `<table>${list.map(line).join("")}</table>` : ""}
      ${tr.length ? `<div class="sub">החזרים בינינו (לא נספרים בעלות):</div><table>${tr.map((e) => `<tr><td>↔ ${esc(fmtD(e.date))} · ${esc(nameOf(e.payer))} העביר/ה ל${esc(nameOf(other(e.payer)))}</td><td>${pln(e.amount_grosz, e.currency)}</td></tr>`).join("")}</table>` : ""}</div>`;
  }
  return html;
}
async function renderCost() {
  const { report } = await api(P("/report"));
  $("#cost").innerHTML = USERS.map((u) => {
    const r = report[u.key];
    const blocks = Object.entries(r).map(([cur, c]) => `
      <div class="bal">${pln(c.total, cur)}</div>
      <div class="sub">מתוכם אישי (100% שלו): ${pln(c.personal, cur)}</div>
      <table>${Object.entries(c.byCategory).sort((a, b) => b[1] - a[1])
        .map(([cat, v]) => `<tr><td>${esc(cat)}</td><td>${pln(v, cur)}</td></tr>` +
          Object.entries((c.bySub || {})[cat] || {}).sort((a, b) => b[1] - a[1])
            .map(([s, sv]) => `<tr class="subrow"><td>↳ ${esc(s)}</td><td>${pln(sv, cur)}</td></tr>`).join("")).join("")}</table>`).join("<hr>");
    return `<div class="card"><h3>${esc(u.name)}</h3>${blocks || '<div class="sub">אין עדיין</div>'}</div>`;
  }).join("") + bookingsAndPending();
}

// ---------- close (ILS settlement) ----------
async function renderClose() {
  const b = await api(P("/balance"));
  const [A] = USERS;
  $("#rates").innerHTML = `
    <label><span>שער מוסכם: ₪ לזלוטי אחד</span>
      <input name="rate" inputmode="decimal" placeholder="למשל 0.92" value="${esc(b.rate ?? "")}"></label>
    <label><span>שער מוסכם: ₪ ליורו אחד (רק אם היו הוצאות ביורו)</span>
      <input name="rate_eur" inputmode="decimal" placeholder="למשל 3.9" value="${esc(b.rate_eur ?? "")}"></label>
    <label><span>שער מוסכם: ₪ לדולר אחד (רק אם היו הוצאות בדולר)</span>
      <input name="rate_usd" inputmode="decimal" placeholder="למשל 3.6" value="${esc(b.rate_usd ?? "")}"></label>
    <button class="primary" type="submit">חישוב</button>`;
  const s = b.settlement;
  const parts = `<div class="sub">יתרת זלוטי: ${owesLine(b.balances.PLN, "PLN") || "מאוזן"}<br>${b.balances.EUR ? `יתרת יורו: ${owesLine(b.balances.EUR, "EUR") || "מאוזן"}<br>` : ""}${b.balances.USD ? `יתרת דולר: ${owesLine(b.balances.USD, "USD") || "מאוזן"}<br>` : ""}יתרת שקלים: ${owesLine(b.balances.ILS, "ILS") || "מאוזן"}</div>`;
  $("#settle").innerHTML = s
    ? (s.ils === 0 ? '<div class="bal">מאוזן — אין העברה</div>' : `<div class="bal">${esc(nameOf(s.from))} מעביר/ה ל${esc(nameOf(s.to))} <b>₪${s.ils.toLocaleString("he-IL")}</b></div>`) + parts
    : '<div class="sub">הזינו שער (ליורו/דולר — רק אם יש בהם יתרה) כדי לראות סכום סופי בשקלים.</div>' + parts;
}
$("#rates").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const body = Object.fromEntries(new FormData(ev.target));
  try { await api(P("/settings"), { method: "PUT", body }); await renderClose(); }
  catch (e) { alert(e.message); }
});

// ---------- receipt photo / screenshot ----------
// ---------- map link, draft, receipt kept on the server ----------
// The place links to Google Maps: with the address read from the receipt the search is exact.
const mapUrl = (e) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(
  String(e.place).includes(" · ") ? e.place.replace(" · ", ", ") : e.place + " Polska");
function placeHtml(e) {
  if (!e.place) return "";
  return `<a class="maplink" target="_blank" rel="noopener" href="${mapUrl(e)}">📍 ${esc(e.place.split(" · ")[0])}</a>`;
}
function showPlaceMap() {
  const p = $("#form").place.value.trim();
  $("#placeMap").innerHTML = p
    ? `<a class="maplink" target="_blank" rel="noopener" href="${mapUrl({ place: p })}">📍 פתיחה במפה ↗</a>${p.includes(" · ") ? " · לפי הכתובת שבקבלה" : ""}`
    : "📍 בסריקת קבלה המקום והכתובת ימולאו כאן";
}
$("#form").place.addEventListener("input", showPlaceMap);

// Put a receipt already stored on the server into the add form, and read it again
async function useReceipt(key) {
  showTab("add");
  const f = $("#form"), st = $("#scanStatus"), url = P("/receipts/" + encodeURIComponent(key)), pdf = /\.pdf$/i.test(key);
  f.receipt_key.value = key;
  /* buttons stay visible: a new photo replaces the attached one */
  $("#receiptPreview").classList.remove("hidden");
  $("#receiptPreview img").classList.toggle("hidden", pdf);
  if (!pdf) $("#receiptPreview img").src = url;
  $("#pdfName").innerHTML = `<a target="_blank" rel="noopener" href="${url}">${pdf ? "📄 PDF" : "🧾 פתיחת הקובץ"}</a>`;
  $("#pdfName").classList.remove("hidden");
  st.textContent = "קורא את הקבלה…";
  try {
    const r = await api(P("/receipts/scan"), { method: "POST", body: { key } });
    if (r.scan) { fillFromScan(r.scan); st.textContent = "מולא מהקבלה ✓ — בדקו את הסכום ושמרו"; }
    else st.textContent = "הקבלה צורפה. לא הצלחתי לקרוא אותה — מלאו ידנית";
  } catch { st.textContent = "הקבלה צורפה ✓"; }
  saveDraft();
}
document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-newfrom]"); if (b) { resetForm(); useReceipt(b.dataset.newfrom); } });

// Draft: what is typed in the add form stays on the phone until saved or cleared
const draftKey = () => "draft_" + (POT ? POT.id : "");
function saveDraft() {
  const f = $("#form");
  if (!POT || f.id.value) return;
  const d = { amount: f.amount.value, place: f.place.value, description: f.description.value, date: f.date.value, time: f.time.value,
    receipt_key: f.receipt_key.value, kind: state.kind, currency: state.currency, category: state.category, sub: state.sub, at: Date.now() };
  const empty = !d.amount && !d.place && !d.description && !d.receipt_key;
  try { empty ? localStorage.removeItem(draftKey()) : localStorage.setItem(draftKey(), JSON.stringify(d)); } catch {}
}
function restoreDraft() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(draftKey()) || "null"); } catch {}
  if (!d || Date.now() - d.at > 7 * 864e5) return;
  const f = $("#form");
  for (const k of ["amount", "place", "description", "date", "time"]) if (d[k]) f[k].value = d[k];
  if (d.kind) { state.kind = d.kind; setSeg($("#kind"), "kind", d.kind); }
  if (d.currency) { state.currency = d.currency; setSeg($("#currency"), "currency", d.currency); }
  if (d.category) { state.category = d.category; setSeg($("#category"), "category", d.category); state.sub = d.sub || ""; renderSubs(); }
  if (d.receipt_key) {
    const url = P("/receipts/" + encodeURIComponent(d.receipt_key)), pdf = /\.pdf$/i.test(d.receipt_key);
    f.receipt_key.value = d.receipt_key;
    /* buttons stay visible: a new photo replaces the attached one */
    $("#receiptPreview").classList.remove("hidden");
    $("#receiptPreview img").classList.toggle("hidden", pdf);
    if (!pdf) $("#receiptPreview img").src = url;
  }
  updateKind(); showPlaceMap();
  const when = new Date(d.at), bar = $("#draftBar");
  bar.innerHTML = `📝 טיוטה מ-${when.getDate()}.${when.getMonth() + 1} שלא נשמרה <button type="button" id="draftNew">טופס חדש</button>`;
  bar.classList.remove("hidden");
  $("#draftNew").addEventListener("click", () => { resetForm(); flash("טופס חדש ✓ (קבלה שצורפה נשארת בלשונית הקבלות)"); });
  if (typeof showPicked === "function") showPicked();
}
["input", "click", "change"].forEach((ev) => $("#form").addEventListener(ev, () => setTimeout(saveDraft, 50)));

function clearReceipt() {
  $("#form").receipt_key.value = "";
  $("#receiptFile").value = "";
  $("#receiptPreview").classList.add("hidden");
  $("#receiptBtn").classList.remove("hidden");
  saveDraft();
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

for (const id of ["#receiptCam", "#receiptGal", "#receiptFile"]) $(id).addEventListener("change", (ev) => { const f = ev.target.files[0]; ev.target.value = ""; if (f) onReceipt(f); });
// ---------- duplicate check ----------
// fingerprint of the original file: the same photo/PDF uploaded again is recognised by the server
async function fileHash(file) {
  try { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()))].map((b) => b.toString(16).padStart(2, "0")).join(""); }
  catch { return ""; }
}
const recLine = (x) => [x.date ? x.date.split("-").reverse().join(".") : "", x.place || "", pln(x.amount_grosz, x.currency)].filter(Boolean).join(" · ");
// before saving a new record: the same receipt on another record, or the same day + amount + currency
function notDup(body) {
  const gg = Math.round(Number(String(body.amount || "").replace(",", ".")) * 100) || 0;
  const same = (body.receipt_key && EXPENSES.find((x) => x.receipt_key === body.receipt_key)) ||
    (gg && body.kind !== "transfer" && EXPENSES.find((x) => x.kind !== "transfer" && x.date === body.date && x.amount_grosz === gg && x.currency === body.currency));
  if (!same) return true;
  const why = same.receipt_key && same.receipt_key === body.receipt_key ? "הקבלה הזאת כבר שייכת לרשומה" : "כבר יש רשומה עם אותו תאריך ואותו סכום";
  return confirm(`⚠️ אפשרות לכפילות: ${why}:\n${recLine(same)}\n\nלשמור בכל זאת?`);
}

// on a computer: paste an image (Ctrl+V, e.g. "Copy image" in Google Photos) or drag a file onto the form
const pickedFile = (list) => [...(list || [])].find((f) => /^image\//.test(f.type) || /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name));
document.addEventListener("paste", (ev) => {
  if (!$("#form") || $("#form").closest(".tab")?.classList.contains("active") === false) return;
  const f = pickedFile(ev.clipboardData?.files);
  if (f) { ev.preventDefault(); onReceipt(f); }
});
for (const t of ["dragover", "drop"]) document.addEventListener(t, (ev) => {
  if (!ev.dataTransfer?.types?.includes("Files")) return;
  ev.preventDefault();
  if (t === "drop") { const f = pickedFile(ev.dataTransfer.files); if (f) onReceipt(f); }
});
async function onReceipt(file) {
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (isPdf && file.size > 8 * 1024 * 1024) return flash("PDF גדול מדי (עד 8MB)", true);
  const blob = isPdf ? new Blob([file], { type: "application/pdf" }) : await shrink(file);
  if (!blob) return flash("פורמט תמונה לא נתמך", true);
  /* buttons stay visible: a new photo replaces the attached one */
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
    headers["x-file-hash"] = await fileHash(file);
    const q = "";
    let res = await fetch(P("/receipts") + q, { method: "POST", headers, body: blob });
    if (res.status === 409) {
      const dd = (await res.json()).duplicate || {};
      if (!dd.record) { // uploaded before and not on any record yet: use that file, no second copy
        flash("הקבלה הזאת כבר הועלתה — משתמש בה");
        return useReceipt(dd.key);
      }
      if (!confirm(`⚠️ הקבלה הזאת כבר הועלתה ושייכת לרשומה:\n${recLine(dd.record)}\n\nלהעלות אותה שוב?`)) { clearReceipt(); st.textContent = ""; return; }
      res = await fetch(P("/receipts") + (q ? q + "&" : "?") + "force=1", { method: "POST", headers, body: blob });
    }
    const r = await res.json();
    if (!res.ok) throw new Error(r.error || res.statusText);
    $("#form").receipt_key.value = r.key;
    saveDraft(); // the photo is on the server now: keep it with the draft even if the app is closed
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
}

function fillFromScan(s) {
  const f = $("#form");
  if (s.amount) f.amount.value = s.amount.toFixed(2);
  if (s.currency) { state.currency = s.currency; setSeg($("#currency"), "currency", s.currency); }
  if (s.date) f.date.value = s.date;
  if (s.use_date && s.use_date !== s.date) f.use_date.value = s.use_date;
  if (s.time) f.time.value = s.time;
  // name + the address printed on the receipt → the map link finds the exact shop
  if (s.place || s.address) f.place.value = [s.place, s.address].filter(Boolean).join(" · ").slice(0, 100);
  showPlaceMap();
  if (s.description) f.description.value = s.description;
  if (s.category) { state.category = s.category; setSeg($("#category"), "category", s.category); state.sub = s.sub || ""; state.leg = s.leg || ""; renderSubs(); }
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
  $("#exportLink").href = P("/export");
}
$("#newPotBtn").addEventListener("click", () => gateCreatePot());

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
  used: "הלינק הזה כבר נוצל. בקש/י לינק חדש.",
  expired: "פג תוקף הלינק (48 שעות). בקש/י לינק חדש.",
  full: "הקופה הזו כבר מלאה.",
};

async function gateInvite(token) {
  const inv = await api("/api/invites/" + encodeURIComponent(token));
  if (inv.status === "joined") return finishInvite(inv.pot.id);
  if (inv.status !== "ok") return showGate(`<div class="card"><h2>לא ניתן להצטרף</h2><p>${esc(INVITE_ERR[inv.status] || inv.status)}</p></div>`);
  showGate(`<form class="card" autocomplete="on">
    <h2>${esc(inv.inviter)} הזמין/ה אותך לקופה המשותפת "${esc(inv.pot.name)}"</h2>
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
    <p class="hint">למשל: פולין 2026. אחרי היצירה תקבל/י לינק הזמנה לשותף/ה.</p>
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

async function gateInvitePartner() {
  const isOwner = POT.role === "owner";
  if (!isOwner) return showGate(`<div class="card"><h2>${esc(POT.name)}</h2><p>מחכים שהשותף/ה יצטרף/ו.</p></div>`);
  const { invites } = await api(P("/invites"));
  const link = invites[0] ? `${location.origin}/?invite=${invites[0].token}` : null;
  const msg = (url) => `היי, הזמנתי אותך לקופה המשותפת "${POT.name}":\n${url}\nנכנסים עם הג'ימייל שלך, מקבלים קוד במייל, ומזינים שם.`;
  showGate(`<div class="card">
    <h2>${esc(POT.name)}: הזמנת שותף/ה</h2>
    <p class="hint">הלינק חד-פעמי ותקף ל-48 שעות. מי שפותח/ת אותו נרשם/ת בעצמו/ה — לא צריך להקליד את המייל שלו/ה.</p>
    ${link ? `
      <div class="copyrow"><code id="invUrl">${esc(link)}</code></div>
      <button type="button" class="primary" id="copyInv">העתקת הודעה עם הלינק</button>
      <a class="button wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg(link))}">שליחה בוואטסאפ</a>
      <button type="button" id="newInv">לינק חדש (מבטל את הקודם)</button>
      <button type="button" id="recheck">בדיקה אם הצטרף/ה</button>
      <button type="button" id="preview">כניסה לקופה — אפשר כבר לרשום</button>`
    : `<button type="button" class="primary" id="newInv">יצירת לינק הזמנה</button>`}
    <div class="msg"></div></div>`);
  $("#newInv").addEventListener("click", async () => {
    try { await api(P("/invites"), { method: "POST" }); gateInvitePartner(); } catch (e) { gateError(e); }
  });
  $("#recheck")?.addEventListener("click", () => boot());
  $("#preview")?.addEventListener("click", () => { PREVIEW = true; boot(); });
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
  seg($("#status"), "status", "status", renderSubs);
  seg($("#payer"), "payer", "payer", updateCustomLabel);
  seg($("#split"), "split", "split", updateCustomLabel);
  seg($("#category"), "category", "category", () => { state.sub = ""; state.leg = ""; renderSubs(); });
  $("#leg").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-leg]");
    if (!b) return;
    state.leg = state.leg === b.dataset.leg ? "" : b.dataset.leg;
    renderSubs();
  });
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
  $("#privLink")?.classList.toggle("hidden", !INFO.isAdmin); // the admin's private pot lives in the group app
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
  if (USERS.length < 2 && !PREVIEW) return gateInvitePartner();
  if (USERS.length < 2) USERS = [...USERS, { key: "pending", name: "שותף/ה (ממתין/ה)", role: "member" }];

  gate.classList.add("hidden");
  $("#app").classList.remove("hidden");
  wireOnce();
  $("#payer").innerHTML = USERS.map((u) => `<button type="button" data-payer="${u.key}">${esc(u.name)}</button>`).join("");
  const draft = (() => { try { return localStorage.getItem(draftKey()); } catch { return null; } })();
  resetForm();
  if (draft) { try { localStorage.setItem(draftKey(), draft); } catch {} }
  renderMembers();
  setDayBtn();
  showTab("add");
  await refresh();
  restoreDraft();
  if (USERS.some((u) => u.key === "pending")) {
    $("#banner").insertAdjacentHTML("afterbegin", `<div class="next">השותף/ה עוד לא הצטרף/ה. מה שנרשם על "שותף/ה (ממתין/ה)" יעבור אליו/ה אוטומטית בהצטרפות. <a href="#" id="backInv">ללינק ההזמנה</a></div>`);
    $("#backInv").addEventListener("click", (e) => { e.preventDefault(); PREVIEW = false; $("#app").classList.add("hidden"); gate.classList.remove("hidden"); boot(); });
  }
}
boot();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

document.addEventListener("click", (ev) => { const b = ev.target.closest(".subnav [data-sub]"); if (b) showTab(b.dataset.sub); });
$("#ctlBtn").addEventListener("click", () => showTab("log"));
// "עוד פרטים" stays closed; its title shows what is set
function moreSum() {
  const f = $("#form"), el = $("#moreSum");
  if (!el) return;
  const st = { paid: "", unpaid: "לא שולם", due: "צריך לשלם" }[state.status] || "";
  el.textContent = [st, f.booking.value && "הזמנה: " + f.booking.value, f.use_date.value && "שימוש"].filter(Boolean).join(" · ");
}
["input", "click", "change"].forEach((ev) => $("#form").addEventListener(ev, () => setTimeout(moreSum)));

// computer: a click anywhere on a date/time field opens the calendar (not only on the small icon)
document.addEventListener("click", (ev) => {
  const el = ev.target.closest?.('input[type="date"], input[type="time"]');
  if (el && typeof el.showPicker === "function") { try { el.showPicker(); } catch {} }
});

// ---------- scan of existing records for possible duplicates (list tab) ----------
// same day + amount + currency, or the same receipt file on two records; parts of one split bill are not counted
const notDupKey = () => "notdup_" + (POT ? POT.id : "");
const notDupSet = () => { try { return new Set(JSON.parse(localStorage.getItem(notDupKey()) || "[]")); } catch { return new Set(); } };
const pairKey = (a, b) => [a, b].sort((x, y) => x - y).join("-");
let DUPS_ONLY = false;
function findDups() {
  const ok = notDupSet(), out = new Map(), groups = new Map();
  const add = (k, e) => { if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); };
  for (const e of EXPENSES) {
    if (e.kind === "transfer") continue;
    add(`d|${e.date}|${e.amount_grosz}|${e.currency}`, e);
    if (e.receipt_key) add(`r|${e.receipt_key}`, e);
  }
  for (const [k, list] of groups) for (const a of list) for (const b of list) {
    if (a.id >= b.id || ok.has(pairKey(a.id, b.id))) continue;
    const bill = /חלק מחשבון/.test(a.description || "") && /חלק מחשבון/.test(b.description || "");
    if (bill && k[0] === "d") continue;
    const why = k[0] === "r" ? "אותה קבלה" : "אותו תאריך וסכום";
    for (const [x, y] of [[a, b], [b, a]]) { if (!out.has(x.id)) out.set(x.id, []); if (!out.get(x.id).some((o) => o.e.id === y.id)) out.get(x.id).push({ e: y, why }); }
  }
  return out;
}
function markDups() {
  const dups = findDups(), box = $("#items");
  let sum = $("#dupSum");
  if (!sum) { sum = document.createElement("div"); sum.id = "dupSum"; box.before(sum); }
  sum.className = dups.size ? "dupsum" : "hidden";
  sum.innerHTML = dups.size ? `⚠️ נמצאו ${dups.size} רשומות שאולי כפולות <button type="button" id="dupOnly">${DUPS_ONLY ? "הצג הכל" : "הצג רק אותן"}</button>` : "";
  if (!dups.size) DUPS_ONLY = false;
  box.querySelectorAll(".item[data-id]").forEach((el) => {
    const d = dups.get(Number(el.dataset.id));
    el.classList.toggle("hidden", DUPS_ONLY && !d);
    if (!d) return;
    el.classList.add("maybedup");
    const line = document.createElement("div");
    line.className = "l2 dupline";
    line.innerHTML = d.map((o) => `⚠️ כפילות אפשרית (${o.why}) עם: ${esc(recLine(o.e))} <button type="button" class="mini" data-notdup="${pairKey(Number(el.dataset.id), o.e.id)}">לא כפילות</button>`).join("<br>");
    el.querySelector(".l1")?.after(line);
  });
  if (DUPS_ONLY) box.querySelectorAll("h3").forEach((h) => { let n = h.nextElementSibling, any = false; while (n && n.tagName !== "H3") { if (n.classList.contains("item") && !n.classList.contains("hidden")) any = true; n = n.nextElementSibling; } h.classList.toggle("hidden", !any); });
}
document.addEventListener("click", (ev) => {
  if (ev.target.id === "dupOnly") { DUPS_ONLY = !DUPS_ONLY; renderList(); return; }
  const b = ev.target.closest?.("[data-notdup]");
  if (!b) return;
  const s = notDupSet(); s.add(b.dataset.notdup);
  try { localStorage.setItem(notDupKey(), JSON.stringify([...s])); } catch {}
  renderList(); flash("סומן: לא כפילות");
});

// ---------- live duplicate hint in the form (before saving) ----------
// shown under the amount as soon as a receipt is read or the amount/date are typed
function sameRecord(b) {
  const gg = Math.round(Number(String(b.amount || "").replace(",", ".")) * 100) || 0;
  return (b.receipt_key && EXPENSES.find((x) => x.receipt_key === b.receipt_key && String(x.id) !== String(b.id))) ||
    (gg && b.kind === "expense" && EXPENSES.find((x) => x.kind !== "transfer" && String(x.id) !== String(b.id) && x.date === b.date && x.amount_grosz === gg && x.currency === b.currency)) || null;
}
function liveDup() {
  const f = $("#form"), box = $("#dupLive");
  if (!f || !box) return;
  const b = { id: f.id.value, amount: f.amount.value, date: f.date.value, currency: state.currency, receipt_key: f.receipt_key.value, kind: state.kind };
  const same = sameRecord(b);
  box.classList.toggle("hidden", !same);
  box.innerHTML = same ? `⚠️ ייתכן שזו כפילות — ${same.receipt_key && same.receipt_key === b.receipt_key ? "הקבלה הזאת כבר שייכת לרשומה" : "כבר יש רשומה עם אותו תאריך וסכום"}:<br><b>${esc(recLine(same))}</b>` : "";
}
["input", "change", "click"].forEach((ev) => $("#form").addEventListener(ev, () => setTimeout(liveDup, 60)));
{ const orig = fillFromScan; fillFromScan = function (...a) { const r = orig.apply(this, a); setTimeout(liveDup, 60); return r; }; }
{ const orig = useReceipt; useReceipt = async function (...a) { const r = await orig.apply(this, a); liveDup(); return r; }; }
{ const orig = resetForm; resetForm = function (...a) { const r = orig.apply(this, a); liveDup(); return r; }; }
