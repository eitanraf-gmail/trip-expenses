const CATEGORIES = ["טיסות", "לינה", "אוכל", "מסעדה", "תחבורה", "אטרקציות", "קניות", "אחר"];
const SYM = { PLN: "zł", ILS: "₪" };
const $ = (s) => document.querySelector(s);
const pln = (g, cur = "PLN") => (g / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + SYM[cur];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let ME, USERS, EXPENSES = [];
const state = { kind: "expense", currency: "PLN", payer: null, split: "half", category: "אוכל", method: "card" };

async function api(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: { "content-type": "application/json" },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}
const nameOf = (k) => USERS.find((u) => u.key === k)?.name ?? k;
const other = (k) => USERS.find((u) => u.key !== k).key;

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
  const n = now();
  f.date.value = n.date;
  f.time.value = n.time;
  state.payer = ME.key;
  state.split = "half";
  state.kind = "expense";
  state.currency = "PLN";
  state.method = localStorage.getItem("method_" + ME.key) || "card";
  setSeg($("#kind"), "kind", "expense");
  setSeg($("#currency"), "currency", "PLN");
  setSeg($("#payer"), "payer", state.payer);
  setSeg($("#split"), "split", "half");
  setSeg($("#method"), "method", state.method);
  updateCustomLabel();
  updateKind();
  $("#submitBtn").textContent = "שמירה";
  $("#cancelEdit").classList.add("hidden");
}

function editExpense(e) {
  const f = $("#form");
  f.id.value = e.id;
  f.amount.value = (e.amount_grosz / 100).toFixed(2);
  f.place.value = e.place;
  f.description.value = e.description;
  f.date.value = e.date;
  f.time.value = e.time;
  state.payer = e.payer;
  state.split = splitFromExpense(e);
  state.category = e.category;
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
    kind: state.kind,
    currency: state.currency,
    amount: f.amount.value,
    payer: state.payer,
    share_a: shareA(),
    category: state.category,
    method: state.method,
    place: f.place.value,
    description: f.description.value,
    date: f.date.value,
    time: f.time.value,
  };
  const btn = $("#submitBtn");
  btn.disabled = true;
  try {
    if (f.id.value) await api("/api/expenses/" + f.id.value, { method: "PUT", body });
    else if (state.split === "each" && state.kind === "expense") {
      // two personal expenses: each one paid for themselves
      const o = other(state.payer);
      const second = { ...body, payer: o, share_a: o === USERS[0].key ? 100 : 0, amount: f.amount2.value,
        method: localStorage.getItem("method_" + o) || body.method };
      if (!(Number(String(f.amount2.value).replace(",", ".")) > 0)) throw new Error(`חסר הסכום של ${nameOf(o)}`);
      await api("/api/expenses", { method: "POST", body });
      await api("/api/expenses", { method: "POST", body: second });
    } else await api("/api/expenses", { method: "POST", body });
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
  const pl = owesLine(b.balances.PLN, "PLN");
  const il = owesLine(b.balances.ILS, "ILS");
  const lines = [pl, il].filter(Boolean);
  $("#banner").innerHTML = `
    <div class="bal">${lines.length ? lines.join("<br>") : "מאוזן"}</div>
    <div class="sub">סה"כ הוצאות בטיול: ${pln(b.totals.PLN || 0)} · שילמו — ${esc(A.name)}: ${pln(b.balances.PLN[A.key].paid)} · ${esc(B.name)}: ${pln(b.balances.PLN[B.key].paid)}${b.totals.ILS ? ` · לפני הטיול: ${pln(b.totals.ILS, "ILS")}` : ""}</div>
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
        <div class="l1">↔ <b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))} החזיר/ה ל${esc(nameOf(other(e.payer)))}</div>
        <div class="l2">${esc(e.time)} ${esc(e.place)} ${e.description ? "— " + esc(e.description) : ""}</div>
        <div class="btns"><button data-act="edit">עריכה</button><button data-act="del">מחיקה</button></div>
      </div>`;
      continue;
    }
    const split = { half: "חצי-חצי", payer: "אישי", other: "כולו של " + nameOf(other(e.payer)), custom: `${nameOf(USERS[0].key)} ${e.share_a}%` }[splitFromExpense(e)];
    html += `<div class="item" data-id="${e.id}">
      <div class="l1"><b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))} · ${esc(e.category)} ${e.method === "cash" ? "· מזומן" : ""}</div>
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
    await api("/api/expenses/" + id, { method: "DELETE" });
    await refresh();
  }
});

// ---------- daily ----------
async function renderDaily() {
  const { days } = await api("/api/summary");
  if (!days.length) return ($("#days").innerHTML = '<p class="hint">אין עדיין הוצאות.</p>');
  const [A, B] = USERS;
  $("#days").innerHTML = days.slice().reverse().map((d) => {
    const c = d.currency;
    const net = d.cumulative[A.key].net;
    const cum = net === 0 ? "מאוזן" : `${esc(nameOf(net > 0 ? B.key : A.key))} חייב/ת ${pln(Math.abs(net), c)}`;
    return `<div class="card">
      <h3>${d.date} · ${pln(d.total, c)} (${d.count})${c === "ILS" ? " · לפני הטיול" : ""}</h3>
      <table><tr><th></th><th>שילם</th><th>החלק שלו</th><th>הפרש</th></tr>
      ${[A, B].map((u) => `<tr><td>${esc(u.name)}</td><td>${pln(d.day[u.key].paid, c)}</td><td>${pln(d.day[u.key].consumed, c)}</td><td>${pln(d.day[u.key].net, c)}</td></tr>`).join("")}
      </table>
      <div class="sub">יתרה מצטברת: ${cum}</div>
    </div>`;
  }).join("");
}

// ---------- cost report ----------
async function renderCost() {
  const { report } = await api("/api/report");
  $("#cost").innerHTML = USERS.map((u) => {
    const r = report[u.key];
    const blocks = Object.entries(r).map(([cur, c]) => `
      <div class="bal">${pln(c.total, cur)}</div>
      <div class="sub">מתוכם אישי (100% שלו): ${pln(c.personal, cur)}</div>
      <table>${Object.entries(c.byCategory).sort((a, b) => b[1] - a[1])
        .map(([cat, v]) => `<tr><td>${esc(cat)}</td><td>${pln(v, cur)}</td></tr>`).join("")}</table>`).join("<hr>");
    return `<div class="card"><h3>${esc(u.name)}</h3>${blocks || '<div class="sub">אין עדיין</div>'}</div>`;
  }).join("");
}

// ---------- close (ILS settlement) ----------
async function renderClose() {
  const b = await api("/api/balance");
  const [A] = USERS;
  $("#rates").innerHTML = `
    <label><span>שער מוסכם: ₪ לזלוטי אחד</span>
      <input name="rate" inputmode="decimal" placeholder="למשל 0.92" value="${esc(b.rate ?? "")}"></label>
    <button class="primary" type="submit">חישוב</button>`;
  const s = b.settlement;
  const parts = `<div class="sub">יתרת זלוטי: ${owesLine(b.balances.PLN, "PLN") || "מאוזן"}<br>יתרת שקלים: ${owesLine(b.balances.ILS, "ILS") || "מאוזן"}</div>`;
  $("#settle").innerHTML = s
    ? (s.ils === 0 ? '<div class="bal">מאוזן — אין העברה</div>' : `<div class="bal">${esc(nameOf(s.from))} מעביר/ה ל${esc(nameOf(s.to))} <b>₪${s.ils.toLocaleString("he-IL")}</b></div>`) + parts
    : '<div class="sub">הזינו שער כדי לראות סכום סופי בשקלים.</div>' + parts;
}
$("#rates").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const body = Object.fromEntries(new FormData(ev.target));
  try { await api("/api/settings", { method: "PUT", body }); await renderClose(); }
  catch (e) { alert(e.message); }
});

// ---------- boot ----------
async function refresh() {
  const [{ expenses }, bal] = await Promise.all([api("/api/expenses"), api("/api/balance")]);
  EXPENSES = expenses;
  renderBanner(bal);
  renderList();
}

async function boot() {
  try {
    ({ me: ME, users: USERS } = await api("/api/me"));
  } catch (e) {
    $("#banner").textContent = "אין הרשאה: " + e.message;
    return;
  }
  $("#who").textContent = ME.name;
  $("#payer").innerHTML = USERS.map((u) => `<button type="button" data-payer="${u.key}">${esc(u.name)}</button>`).join("");
  $("#category").innerHTML = CATEGORIES.map((c, i) => `<button type="button" data-category="${c}" class="${i === 0 ? "on" : ""}">${c}</button>`).join("");
  seg($("#payer"), "payer", "payer", updateCustomLabel);
  seg($("#split"), "split", "split", updateCustomLabel);
  seg($("#category"), "category", "category");
  seg($("#method"), "method", "method");
  seg($("#kind"), "kind", "kind", updateKind);
  seg($("#currency"), "currency", "currency", updateKind);
  resetForm();
  await refresh();
}
boot();
