const CATEGORIES = ["אוכל", "מסעדה", "תחבורה", "אטרקציות", "קניות", "אחר"];
const SUBCATEGORIES = {
  "אוכל": ["סופר", "מאפייה"],
  "מסעדה": ["ארוחה", "קפה", "בר"],
  "תחבורה": ["מונית/Bolt", "רכבת", "תחבורה ציבורית", "השכרת רכב"],
  "אטרקציות": ["כניסה", "סיור"],
  "קניות": ["מתנות", "ביגוד"],
  "אחר": [],
}; // same as functions/_lib.js
// every currency the app knows (same list as functions/_lib.js); each pot picks its own
const SYM = {
  PLN: "zł",
  ILS: "₪",
  EUR: "€",
  USD: "$",
  GBP: "£",
  CHF: "CHF",
  CZK: "Kč",
  HUF: "Ft",
  RON: "lei",
  BGN: "лв",
  TRY: "₺",
  GEL: "₾",
  AED: "AED",
  THB: "฿",
  JPY: "¥",
  CAD: "C$",
  AUD: "A$",
  EGP: "E£",
  JOD: "JD",
  SEK: "SEK",
  NOK: "NOK",
  DKK: "DKK",
  ISK: "ISK",
  RSD: "RSD",
  ALL: "ALL",
  MKD: "MKD",
  BAM: "KM",
  MDL: "MDL",
  UAH: "₴",
  AMD: "֏",
  AZN: "₼",
  INR: "₹",
  NPR: "NPR",
  LKR: "LKR",
  VND: "₫",
  KHR: "KHR",
  LAK: "₭",
  IDR: "Rp",
  MYR: "RM",
  SGD: "S$",
  PHP: "₱",
  CNY: "CN¥",
  HKD: "HK$",
  KRW: "₩",
  TWD: "NT$",
  MNT: "₮",
  UZS: "UZS",
  NZD: "NZ$",
  MXN: "MX$",
  BRL: "R$",
  ARS: "AR$",
  CLP: "CL$",
  COP: "CO$",
  PEN: "S/",
  CRC: "₡",
  CUP: "CUP",
  DOP: "RD$",
  ZAR: "R",
  MAD: "MAD",
  TND: "DT",
  KES: "KSh",
  TZS: "TSh",
  ETB: "Br",
  MUR: "MUR",
  SCR: "SCR",
  MVR: "MVR",
  SAR: "SAR",
  QAR: "QAR",
  BHD: "BHD",
  OMR: "OMR",
};
const CUR_NAME = {
  PLN: "זלוטי",
  ILS: "שקל",
  EUR: "יורו",
  USD: "דולר",
  GBP: "ליש\"ט",
  CHF: "פרנק שווייצרי",
  CZK: "קורונה צ'כית",
  HUF: "פורינט",
  RON: "ליי רומני",
  BGN: "לב בולגרי",
  TRY: "לירה טורקית",
  GEL: "לארי גאורגי",
  AED: "דירהם",
  THB: "באט תאילנדי",
  JPY: "ין יפני",
  CAD: "דולר קנדי",
  AUD: "דולר אוסטרלי",
  EGP: "לירה מצרית",
  JOD: "דינר ירדני",
  SEK: "כתר שוודי",
  NOK: "כתר נורווגי",
  DKK: "כתר דני",
  ISK: "כתר איסלנדי",
  RSD: "דינר סרבי",
  ALL: "לק אלבני",
  MKD: "דינר מקדוני",
  BAM: "מארק בוסני",
  MDL: "ליי מולדבי",
  UAH: "הריבניה",
  AMD: "דראם ארמני",
  AZN: "מנאט",
  INR: "רופי הודי",
  NPR: "רופי נפאלי",
  LKR: "רופי סרי לנקי",
  VND: "דונג",
  KHR: "ריאל קמבודי",
  LAK: "קיפ",
  IDR: "רופיה",
  MYR: "רינגיט",
  SGD: "דולר סינגפורי",
  PHP: "פסו פיליפיני",
  CNY: "יואן",
  HKD: "דולר הונג קונג",
  KRW: "וון",
  TWD: "דולר טייוואני",
  MNT: "טוגריק",
  UZS: "סום",
  NZD: "דולר ניו זילנדי",
  MXN: "פסו מקסיקני",
  BRL: "ריאל ברזילאי",
  ARS: "פסו ארגנטינאי",
  CLP: "פסו צ'יליאני",
  COP: "פסו קולומביאני",
  PEN: "סול",
  CRC: "קולון",
  CUP: "פסו קובני",
  DOP: "פסו דומיניקני",
  ZAR: "ראנד",
  MAD: "דירהם מרוקאי",
  TND: "דינר תוניסאי",
  KES: "שילינג קנייתי",
  TZS: "שילינג טנזני",
  ETB: "ביר",
  MUR: "רופי מאוריציוסי",
  SCR: "רופי סיישלי",
  MVR: "רופיה מלדיבית",
  SAR: "ריאל סעודי",
  QAR: "ריאל קטארי",
  BHD: "דינר בחרייני",
  OMR: "ריאל עומאני",
};
// every country (ISO code -> local currency): the trip's country makes its currency the default.
// Names come from the browser in Hebrew; the flag is built from the code.
const COUNTRY_CUR = Object.fromEntries("AD:EUR AE:AED AF:AFN AG:XCD AI:XCD AL:ALL AM:AMD AO:AOA AR:ARS AS:USD AT:EUR AU:AUD AW:AWG AX:EUR AZ:AZN BA:BAM BB:BBD BD:BDT BE:EUR BF:XOF BG:BGN BH:BHD BI:BIF BJ:XOF BL:EUR BM:BMD BN:BND BO:BOB BQ:USD BR:BRL BS:BSD BT:BTN BW:BWP BY:BYN BZ:BZD CA:CAD CC:AUD CD:CDF CF:XAF CG:XAF CH:CHF CI:XOF CK:NZD CL:CLP CM:XAF CN:CNY CO:COP CR:CRC CU:CUP CV:CVE CW:ANG CX:AUD CY:EUR CZ:CZK DE:EUR DJ:DJF DK:DKK DM:XCD DO:DOP DZ:DZD EC:USD EE:EUR EG:EGP EH:MAD ER:ERN ES:EUR ET:ETB FI:EUR FJ:FJD FK:FKP FM:USD FO:DKK FR:EUR GA:XAF GB:GBP GD:XCD GE:GEL GF:EUR GG:GBP GH:GHS GI:GIP GL:DKK GM:GMD GN:GNF GP:EUR GQ:XAF GR:EUR GT:GTQ GU:USD GW:XOF GY:GYD HK:HKD HN:HNL HR:EUR HT:HTG HU:HUF ID:IDR IE:EUR IL:ILS IM:GBP IN:INR IQ:IQD IR:IRR IS:ISK IT:EUR JE:GBP JM:JMD JO:JOD JP:JPY KE:KES KG:KGS KH:KHR KI:AUD KM:KMF KN:XCD KP:KPW KR:KRW KW:KWD KY:KYD KZ:KZT LA:LAK LB:LBP LC:XCD LI:CHF LK:LKR LR:LRD LS:LSL LT:EUR LU:EUR LV:EUR LY:LYD MA:MAD MC:EUR MD:MDL ME:EUR MF:EUR MG:MGA MH:USD MK:MKD ML:XOF MM:MMK MN:MNT MO:MOP MP:USD MQ:EUR MR:MRU MS:XCD MT:EUR MU:MUR MV:MVR MW:MWK MX:MXN MY:MYR MZ:MZN NA:NAD NC:XPF NE:XOF NF:AUD NG:NGN NI:NIO NL:EUR NO:NOK NP:NPR NR:AUD NU:NZD NZ:NZD OM:OMR PA:USD PE:PEN PF:XPF PG:PGK PH:PHP PK:PKR PL:PLN PM:EUR PR:USD PS:ILS PT:EUR PW:USD PY:PYG QA:QAR RE:EUR RO:RON RS:RSD RU:RUB RW:RWF SA:SAR SB:SBD SC:SCR SD:SDG SE:SEK SG:SGD SH:SHP SI:EUR SK:EUR SL:SLE SM:EUR SN:XOF SO:SOS SR:SRD SS:SSP ST:STN SV:USD SX:ANG SY:SYP SZ:SZL TC:USD TD:XAF TG:XOF TH:THB TJ:TJS TL:USD TM:TMT TN:TND TO:TOP TR:TRY TT:TTD TV:AUD TW:TWD TZ:TZS UA:UAH UG:UGX US:USD UY:UYU UZ:UZS VA:EUR VC:XCD VE:VES VG:USD VI:USD VN:VND VU:VUV WF:XPF WS:WST XK:EUR YE:YER YT:EUR ZA:ZAR ZM:ZMW ZW:USD".split(" ").map((x) => x.split(":")));
const DN_REG = (() => { try { return new Intl.DisplayNames(["he"], { type: "region" }); } catch { return null; } })();
const DN_CUR = (() => { try { return new Intl.DisplayNames(["he"], { type: "currency" }); } catch { return null; } })();
const flagFor = (cc) => (/^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((ch) => 0x1f1a5 + ch.charCodeAt(0))) : "");
const countryName = (cc) => { try { return DN_REG?.of(cc) || cc; } catch { return cc; } };
const COUNTRIES = Object.fromEntries(Object.entries(COUNTRY_CUR).map(([k, c]) => [k, [countryName(k), flagFor(k), c]]));
// any ISO currency: short symbol where we have one, otherwise the code; Hebrew name from our list or the browser
const isCur = (c) => /^[A-Z]{3}$/.test(c || "");
const sym = (c) => SYM[c] || c;
const curName = (c) => { if (CUR_NAME[c]) return CUR_NAME[c]; try { return DN_CUR?.of(c) || c; } catch { return c; } };
const ALL_CURS = (() => { try { return [...new Set([...Object.keys(SYM), ...Intl.supportedValuesOf("currency")])]; } catch { return Object.keys(SYM); } })();
// pots made before trips existed all belong to the Poland trip
const tripOf = (p) => p.trip || "פולין";
const flagOf = (p) => (COUNTRIES[p.trip ? p.country : "PL"] || [])[1] || "🧳";
const tripLabel = (p) => `${flagOf(p)} ${tripOf(p)}${p.dates ? " · " + p.dates : ""}`;
// trips, newest first (by their newest pot); each with its pots, the group pot (most members) first
function tripsList() {
  const m = new Map();
  for (const p of POTS) { const t = tripOf(p); if (!m.has(t)) m.set(t, []); m.get(t).push(p); }
  return [...m.entries()].map(([name, pots]) => ({ name, pots: pots.sort((a, b) => b.members.length - a.members.length || b.id - a.id), top: Math.max(...pots.map((p) => p.id)) }))
    .sort((a, b) => b.top - a.top);
}
const CUR_DEFAULT = ["PLN", "ILS", "EUR", "USD"]; // pots made before per-pot currencies
const rateKey = (c) => (c === "PLN" ? "rate" : "rate_" + c.toLowerCase());
const $ = (s) => document.querySelector(s);
const pln = (g, cur = "PLN") => (g / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + sym(cur);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let ME, USERS, EXPENSES = [], POT = null, POTS = [], INFO = null, PREVIEW = false, SETTINGS = {};
// this pot's currencies (first = default in the form), and those plus any that already have records
const potCurs = () => { const l = String(SETTINGS.currencies || "").split(",").filter(isCur); return l.length ? l : CUR_DEFAULT; };
const defCur = () => potCurs()[0];
// pot type: "deposits" = only who put how much into the kitty (no shared expenses); "full" = deposits + expenses + receipts
const depMode = () => SETTINGS.mode === "deposits";
const MODE_NAME = { deposits: "💰 הפקדות בלבד", full: "🧾 הפקדות + מעקב הוצאות וקבלות" };
// the form follows the pot type: deposits-only shows "deposit" and "📝 documentation only (me)", no transfers
function applyMode() {
  const d = depMode();
  $("#kind [data-kind=transfer]").classList.toggle("hidden", d);
  $("#kind [data-kind=expense]").textContent = d ? "📝 תיעוד בלבד (רק אני)" : "הוצאה";
  $("#kind [data-kind=deposit]").textContent = d ? "💰 הפקדה לקופה" : "הפקדה לקופה";
  $("#kind").prepend($(d ? "#kind [data-kind=deposit]" : "#kind [data-kind=expense]"));
}
const allCurs = () => [...new Set([...potCurs(), ...EXPENSES.map((e) => e.currency).filter(isCur)])];
// the currency buttons in the form: the pot's currencies (hidden when there is only one)
function renderCurSeg(extra) {
  const l = [...new Set([...potCurs(), ...(extra ? [extra] : [])])];
  const el = $("#currency");
  el.innerHTML = l.map((c) => `<button type="button" data-currency="${c}" class="${c === state.currency ? "on" : ""}">${curName(c)} ${sym(c)}</button>`).join("") +
    `<select id="curMore" class="curmore"><option value="">עוד…</option>${curOpts(l)}</select>`;
}
// "עוד…": any other currency, for this record only (the pot's list stays as it is)
document.addEventListener("change", (e) => {
  if (e.target.id !== "curMore" || !e.target.value) return;
  state.currency = e.target.value;
  renderCurSeg(state.currency);
  updateKind();
});
const state = { kind: "expense", currency: "PLN", payer: null, to: null, category: "אוכל", sub: "", method: "card", parts: [] };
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
const KITTY = "kitty", NOBODY = "none", EACH = "each", DOC = "doc";
const PAIR_URL = "https://trip-expenses-7cp.pages.dev/"; // the original two-person app (unchanged, separate data and login) // EACH (form only): every participant paid their own share
// equal shares of `total` among keys (the first ones get the leftover grosz)
function equalSplit(total, keys) {
  const base = Math.floor(total / keys.length);
  let rest = total - base * keys.length;
  return keys.map((k) => { const v = base + (rest > 0 ? 1 : 0); if (rest > 0) rest--; return { u: k, g: v }; });
}
const partKeys = () => (state.parts.length ? state.parts : USERS.map((u) => u.key));
// Who paid an expense: [{u, g, m}] — several payers / partly unassigned (pays JSON) or the single payer
// documentation-only record: kept for memory (amount, place, receipt), counts in no balance; only its author sees it
const isDoc = (e) => e.status === "doc";
function paysOf(e) {
  if (isDoc(e)) return [];
  if (e.pays) { try { const a = JSON.parse(e.pays); if (Array.isArray(a)) return a.filter((p) => p && p.u && p.g > 0); } catch {} }
  if (!e.payer || e.payer === NOBODY) return [];
  return [{ u: e.payer, g: e.amount_grosz, m: e.method === "cash" ? "cash" : "card" }];
}
// Cash that should be in the shared kitty (one currency), optionally up to and including a date
function kittyCash(cur, upTo) {
  let v = 0;
  for (const e of EXPENSES) {
    if (e.currency !== cur || (upTo && e.date > upTo)) continue;
    if (e.kind === "transfer") { if (e.to_user === KITTY) v += e.amount_grosz; if (e.payer === KITTY) v -= e.amount_grosz; }
    else for (const p of paysOf(e)) if (p.u === KITTY) v -= p.g;
  }
  return v;
}
const kittyUsed = () => EXPENSES.some((e) => e.to_user === KITTY);
const leftOf = (e) => (e.kind === "transfer" || isDoc(e) ? 0 : e.amount_grosz - paysOf(e).reduce((s, p) => s + p.g, 0));
const whoName = (k) => (k === KITTY ? "💰 קופה" : nameOf(k));
// short: "איתן" / "3 משלמים" / "לא משויך"
function whoPaid(e) {
  if (isDoc(e)) return "📝 תיעוד בלבד";
  const ps = paysOf(e);
  if (!ps.length) return "לא משויך";
  if (isEach(e)) return `כל אחד את חלקו (${ps.length})`;
  return ps.length === 1 && !leftOf(e) ? whoName(ps[0].u) : `${ps.length} משלמים`;
}
// full: "איתן 121.00 zł כרטיס · אורלי 300.00 zł מזומן · לא משויך 344.00 zł" + "על: ..." when not everyone
function payDetail(e) {
  if (e.kind === "transfer") return "";
  const ps = paysOf(e), left = leftOf(e);
  const parts = String(e.parts || "").split(",").filter(Boolean);
  const multi = ps.length > 1 || left > 0;
  return [multi ? ps.map((p) => `${esc(whoName(p.u))} ${pln(p.g, e.currency)} ${p.m === "cash" ? "מזומן" : "כרטיס"}`).join(" · ") + (left > 0 ? `${ps.length ? " · " : ""}<b class="neg">לא משויך ${pln(left, e.currency)}</b>` : "") : "",
    parts.length ? `על: ${parts.map((k) => esc(nameOf(k))).join(", ")}` : ""].filter(Boolean).join("<br>");
}
const nameOf = (k) => k === KITTY ? "קופה משותפת" : USERS.find((u) => u.key === k)?.name ?? k;

// ---------- tabs ----------
document.querySelectorAll(".tabs button").forEach((b) =>
  b.addEventListener("click", () => showTab(b.dataset.tab))
);
function showTab(t) {
  // 4 main tabs; "by category" and "receipts" are views of the list, "בקרה" opens from the header
  const main = { cost: "list", receipts: "list" }[t] || t;
  document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === main));
  document.querySelectorAll(".subnav button").forEach((b) => b.classList.toggle("on", b.dataset.sub === t));
  document.querySelectorAll(".tab").forEach((s) => s.classList.toggle("active", s.id === "tab-" + t));
  $("#banner").classList.toggle("hidden", t !== "add");
  if (t === "daily") renderDaily();
  if (t === "close") renderClose();
  if (t === "cost") renderCost();
  if (t === "log") { renderLog(); renderDeleted(); renderVersion(); renderAdmin(); }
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

// kind: expense | deposit (member -> shared kitty; stored as a transfer to KITTY) | transfer (member -> member)
function updateKind() {
  const tr = state.kind === "transfer", dep = state.kind === "deposit";
  // deposits-only pot: an "expense" is private documentation only — no payer to choose
  const docOnly = depMode() && state.kind === "expense";
  if (docOnly && state.payer !== DOC) { state.payer = DOC; setSeg($("#payer"), "payer", DOC); }
  $("#payerBox").classList.toggle("hidden", docOnly);
  document.querySelectorAll(".expense-only").forEach((el) => el.classList.toggle("hidden", tr || dep));
  document.querySelectorAll(".transfer-only").forEach((el) => el.classList.toggle("hidden", !tr));
  $("#methodWrap").classList.toggle("hidden", tr || multiOn);
  if ((tr || dep) && multiOn) closeMulti();
  // "from the kitty" is a payer only for an expense
  $("#payer").querySelector(`[data-payer="${KITTY}"]`)?.classList.toggle("hidden", tr || dep);
  $("#payer").querySelector(`[data-payer="${EACH}"]`)?.classList.toggle("hidden", tr || dep);
  $("#payer").querySelector(`[data-payer="${DOC}"]`)?.classList.toggle("hidden", tr || dep);
  if ((tr || dep) && (state.payer === KITTY || state.payer === EACH || state.payer === DOC)) { state.payer = ME.key; setSeg($("#payer"), "payer", state.payer); }
  if (state.payer === EACH && multiOn) closeMulti();
  renderParts();
  $("#payerLegend").textContent = tr ? "מי העביר/ה" : dep ? "מי הפקיד/ה לקופה" : "מי שילם";
  if (tr && (!state.to || state.to === state.payer)) state.to = (USERS.find((u) => u.key !== state.payer) || {}).key || null;
  $("#toUser").innerHTML = USERS.filter((u) => u.key !== state.payer).map((u) => `<button type="button" data-to="${esc(u.key)}" class="${u.key === state.to ? "on" : ""}">${esc(u.name)}</button>`).join("");
  updateSplit();
  kittyWarn();
}

function eachNote() {
  if (state.payer !== EACH) return "";
  const total = g($("#form").amount.value), n = partKeys().length;
  return total ? ` · כל אחד שילם ${pln(Math.floor(total / n), state.currency)} ${state.method === "cash" ? "במזומן" : "בכרטיס"}` : " · כל אחד שילם את חלקו";
}
// every participant paid exactly their equal share, same method, nothing unassigned
function isEach(e) {
  const ps = paysOf(e);
  if (ps.length < 2 || leftOf(e)) return false;
  const all = USERS.map((u) => u.key), sel = String(e.parts || "").split(",").filter((k) => all.includes(k)), part = sel.length ? sel : all;
  const exp = equalSplit(e.amount_grosz, part);
  return ps.length === part.length && new Set(ps.map((p) => p.m)).size === 1 && exp.every((x) => ps.some((p) => p.u === x.u && Math.abs(p.g - x.g) <= 1));
}
// Who the expense is on: [] = everyone; otherwise the chosen members
function renderParts() {
  const all = !state.parts.length;
  $("#parts").innerHTML = `<button type="button" data-part="*" class="${all ? "on" : ""}">כולם</button>` +
    USERS.map((u) => `<button type="button" data-part="${esc(u.key)}" class="${!all && state.parts.includes(u.key) ? "on" : ""}">${esc(u.name)}</button>`).join("");
  $("#partsNote").textContent = (all ? `מתחלקת שווה בין כל ${USERS.length} החברים` : `מתחלקת שווה בין ${state.parts.length}: ${state.parts.map(nameOf).join(", ")}`) + eachNote();
}
$("#parts").addEventListener("click", (e) => {
  const b = e.target.closest("[data-part]");
  if (!b) return;
  const k = b.dataset.part;
  if (k === "*") state.parts = [];
  else {
    const cur = state.parts.length ? state.parts : USERS.map((u) => u.key); // from "everyone", a tap takes that person out
    state.parts = cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k];
    if (state.parts.length === USERS.length) state.parts = [];
  }
  renderParts();
});

// No split on entry: an expense only records who paid. Balancing (tab "איזון") divides the total equally.
function updateSplit() {
  $("#amountLabel").textContent = (state.kind === "transfer" ? "סכום ההעברה" : state.kind === "deposit" ? "סכום ההפקדה" : "סכום") + " (" + sym(state.currency) + ")";
}

// ---------- form ----------
function now() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, time: `${p(d.getHours())}:${p(d.getMinutes())}` };
}

// Visible echo of the chosen paid date (some phones show the native date field empty after picking).
function showPicked() {
  const v = $("#form").date.value;
  $("#datePicked").textContent = v ? `נבחר: ${dayLabel(v)}.${v.slice(0, 4)}` : "לא נבחר תאריך";
}
$("#form").date.addEventListener("change", showPicked);
$("#form").date.addEventListener("input", showPicked);

function resetForm() {
  const f = $("#form");
  f.reset();
  f.id.value = "";
  try { if (POT) localStorage.removeItem(draftKey()); } catch {}
  $("#draftBar")?.classList.add("hidden");
  f.geo.value = ""; showGeo();
  clearReceipt();
  const n = now();
  f.date.value = n.date;
  f.time.value = n.time;
  showPicked();
  state.payer = kittyUsed() ? KITTY : ME.key; // a group that works with a shared kitty: expenses come out of it by default
  state.to = null;
  state.kind = depMode() ? "deposit" : "expense";
  state.currency = defCur();
  renderCurSeg();
  state.method = localStorage.getItem("method_" + ME.key) || "card";
  state.sub = "";
  state.parts = [];
  renderParts();
  renderSubs();
  setSeg($("#kind"), "kind", state.kind);
  setSeg($("#currency"), "currency", state.currency);
  setSeg($("#payer"), "payer", state.payer);
  setSeg($("#method"), "method", state.method);
  updateKind();
  $("#submitBtn").textContent = "שמירה";
  $("#cancelEdit").classList.add("hidden");
  closeMulti();
  if ($("#more")) $("#more").open = false;
  setTimeout(moreSum);
}

function editExpense(e) {
  const f = $("#form");
  f.id.value = e.id;
  clearReceipt(); // an existing receipt stays attached on the server (COALESCE)
  f.amount.value = (e.amount_grosz / 100).toFixed(2);
  f.place.value = e.place;
  f.geo.value = e.geo || ""; showGeo();
  f.description.value = e.description;
  f.date.value = e.date;
  f.time.value = e.time;
  showPicked();
  state.payer = e.payer;
  state.to = e.to_user || null;
  state.category = e.category;
  state.sub = e.sub || "";
  state.method = e.method;
  state.kind = e.kind === "transfer" && e.to_user === KITTY ? "deposit" : e.kind;
  state.currency = e.currency;
  renderCurSeg(e.currency);
  setSeg($("#kind"), "kind", state.kind);
  setSeg($("#currency"), "currency", e.currency);
  setSeg($("#payer"), "payer", state.payer);
  setSeg($("#method"), "method", state.method);
  setSeg($("#category"), "category", state.category);
  renderSubs();
  updateKind();
  $("#submitBtn").textContent = "עדכון";
  $("#cancelEdit").classList.remove("hidden");
  state.parts = String(e.parts || "").split(",").filter((k) => USERS.some((u) => u.key === k));
  renderParts();
  closeMulti();
  if (isDoc(e)) { state.payer = DOC; setSeg($("#payer"), "payer", DOC); }
  else if (e.kind === "expense" && isEach(e)) { state.payer = EACH; setSeg($("#payer"), "payer", EACH); renderParts(); }
  else if (e.kind === "expense" && (paysOf(e).length > 1 || leftOf(e) > 0)) openMulti(null, e);
  $("#more").open = !!(state.parts.length || e.description);
  moreSum();
  showTab("add");
}

$("#cancelEdit").addEventListener("click", resetForm);

// Duplicate: same details and receipt as a new record; amount and payer are filled in fresh.
function dupExpense(e) {
  editExpense(e);
  const f = $("#form");
  f.id.value = "";
  f.receipt_key.value = e.receipt_key || "";
  f.amount.value = "";
  state.payer = ME.key;
  setSeg($("#payer"), "payer", state.payer);
  $("#submitBtn").textContent = "שמירה (רשומה חדשה)";
  flash("שוכפל — הזן סכום, משלם ואמצעי תשלום");
  f.amount.focus();
}

// Split one bill among several payers (each with cash/card). On save: one record per payer.
// When editing, the original record becomes the part of its own payer (or the first part).
let multiOn = false;
const multiKeys = () => [...USERS.map((u) => u.key), KITTY];
// Records saved together from one split bill (same day, place, currency, description with "חלק מחשבון")
const BILL_TAG = /\s*·?\s*חלק מחשבון [^·]*$/;
function billParts(e) {
  if (e.kind !== "expense" || !String(e.description || "").includes("חלק מחשבון")) return [e];
  return EXPENSES.filter((x) => x.kind === "expense" && x.date === e.date && x.currency === e.currency && x.place === e.place && x.description === e.description);
}
// A single-payer record that is already counted inside a multi-payer bill (same day, place, payer and amount) = a duplicate
const normPlace = (x) => String(x || "").trim().toLowerCase();
function dupOf(e) {
  if (e.kind !== "expense" || paysOf(e).length !== 1 || leftOf(e)) return null;
  return EXPENSES.find((x) => x.id !== e.id && x.kind === "expense" && x.date === e.date && x.currency === e.currency &&
    normPlace(x.place) === normPlace(e.place) && (paysOf(x).length > 1 || leftOf(x) > 0) &&
    paysOf(x).some((p) => p.u === e.payer && p.g === e.amount_grosz)) || null;
}
let multiExisting = null; // ids of the separate records of an older split bill (merged into one on save)
function openMulti(sibs, rec) {
  multiOn = true;
  multiExisting = null;
  $("#multi").classList.remove("hidden");
  $("#methodWrap").classList.add("hidden"); // each payer has its own cash/card
  $("#multiBtn").textContent = "ביטול (משלם אחד)";
  $("#multiRows").innerHTML = multiKeys().map((k) => `<div class="mrow" data-k="${esc(k)}" data-m=""><span class="mname">${k === KITTY ? "💰 מהקופה" : esc(nameOf(k))}</span>
    <input inputmode="decimal" placeholder="—">
    <div class="seg small"><button type="button" data-m="card">כרטיס</button><button type="button" data-m="cash">מזומן</button></div></div>`).join("");
  const fill = (k, g2, m2) => {
    const r = $("#multiRows").querySelector(`[data-k="${k}"]`);
    if (!r) return;
    const inp = r.querySelector("input");
    inp.value = ((g(inp.value) + g2) / 100).toFixed(2);
    setMRow(r, m2 === "cash" ? "cash" : "card");
    r.dataset.fixed = "1";
  };
  if (rec && rec.pays) {
    // a bill already split among several payers: load it
    for (const p of paysOf(rec)) fill(p.u, p.g, p.m);
  } else if (rec) {
    // a single-payer record: that payer starts as an automatic (cash) share, so tapping more names splits it
    selRow(rec.payer);
  } else if (sibs && sibs.length > 1) {
    // an older bill saved as separate records: load all parts; on save they become one record
    multiExisting = sibs.map((x) => x.id);
    // bill total: from the "חלק מחשבון X" tag (parts may not be recorded yet), at least the sum of the parts
    const sum = sibs.reduce((s2, x) => s2 + x.amount_grosz, 0);
    const m = String(sibs[0].description).match(/חלק מחשבון ([\d,.]+)/);
    const tagged = m ? Math.round(Number(m[1].replace(/,/g, "")) * 100) : 0;
    $("#form").amount.value = (Math.max(sum, tagged) / 100).toFixed(2);
    for (const x of sibs) for (const p of paysOf(x)) fill(p.u, p.g, p.m);
  }
  // loaded cash parts that are equal stay automatic (they follow changes); unequal ones keep their amounts
  const cash = [...$("#multiRows").querySelectorAll('.mrow[data-m="cash"]')];
  const vals = cash.map((r) => g(r.querySelector("input").value));
  if (vals.length && Math.max(...vals) - Math.min(...vals) <= 1) cash.forEach((r) => (r.dataset.fixed = ""));
  recalc();
}
function closeMulti() {
  multiOn = false;
  multiExisting = null;
  $("#multi").classList.add("hidden");
  $("#methodWrap").classList.toggle("hidden", state.kind === "transfer");
  $("#multiBtn").textContent = "שילמו כמה אנשים / עוד לא ידוע מי שילם";
  // back to one payer: the first one still selected (if any)
  const first = $("#multiRows").querySelector('.mrow:not([data-m=""])')?.dataset.k;
  if (first) state.payer = first;
  $("#multiRows").innerHTML = "";
  setSeg($("#payer"), "payer", state.payer);
}
const mrow = (k) => $("#multiRows").querySelector(`.mrow[data-k="${k}"]`);
const selRows = () => [...$("#multiRows").querySelectorAll('.mrow:not([data-m=""])')];
// add a payer to the split: an automatic cash share (equal part of what is left)
function selRow(k) {
  const r = mrow(k);
  if (r && !r.dataset.m) { setMRow(r, "cash"); r.dataset.fixed = ""; }
}
// the payer chips show everyone in the split
function syncChips() {
  if (!multiOn) return;
  const on = new Set(selRows().map((r) => r.dataset.k));
  $("#payer").querySelectorAll("button[data-payer]").forEach((x) => x.classList.toggle("on", on.has(x.dataset.payer)));
}
// row method: "" (did not pay) | card | cash
function setMRow(row, m) {
  row.dataset.m = m;
  row.querySelectorAll("[data-m]").forEach((b) => b.classList.toggle("on", b.dataset.m === m));
  if (!m) { row.querySelector("input").value = ""; row.dataset.fixed = ""; }
}
const g = (v) => Math.round(Number(String(v || "").replace(",", ".")) * 100) || 0;
// Cash rows that were not typed by hand share what is left after card (and hand-typed) amounts, equally
function recalc() {
  if (!multiOn) return;
  const rows = [...$("#multiRows").querySelectorAll(".mrow")];
  const auto = rows.filter((r) => r.dataset.m === "cash" && !r.dataset.fixed);
  const fixedSum = rows.filter((r) => r.dataset.m && !auto.includes(r)).reduce((s2, r) => s2 + g(r.querySelector("input").value), 0);
  const left = g($("#form").amount.value) - fixedSum;
  if (auto.length) {
    const parts = equalSplit(Math.max(0, left), auto.map((r) => r.dataset.k));
    auto.forEach((r, i) => { r.querySelector("input").value = parts[i].g ? (parts[i].g / 100).toFixed(2) : ""; });
  }
  rows.forEach((r) => r.classList.toggle("auto", auto.includes(r)));
  multiSum();
  syncChips();
}
function multiParts() {
  return [...$("#multiRows").querySelectorAll(".mrow")].filter((r) => r.dataset.m)
    .map((r) => ({ payer: r.dataset.k, grosz: g(r.querySelector("input").value), method: r.dataset.m }))
    .filter((p) => p.grosz > 0);
}
function multiSum() {
  if (!multiOn) return;
  const ps = multiParts(), total = g($("#form").amount.value), done = ps.reduce((s2, p) => s2 + p.grosz, 0), left = total - done;
  const sumOf = (m) => ps.filter((p) => p.method === m).reduce((s2, p) => s2 + p.grosz, 0);
  $("#multiSum").innerHTML = `סה"כ ${pln(total, state.currency)} · כרטיס ${pln(sumOf("card"), state.currency)} · מזומן ${pln(sumOf("cash"), state.currency)} · ` +
    (left === 0 ? '<b class="pos">מאוזן ✓</b>' : left > 0 ? `<b class="neg">לא משויך ${pln(left, state.currency)}</b>` : `<b class="neg">עודף ${pln(-left, state.currency)}</b>`);
}
$("#multiBtn").addEventListener("click", () => (multiOn ? closeMulti() : openMulti()));
$("#multiRows").addEventListener("input", (e) => {
  const r = e.target.closest(".mrow");
  if (!r) return;
  if (!r.dataset.m) setMRow(r, "card"); // typing an amount = this person paid (card unless chosen otherwise)
  r.dataset.fixed = e.target.value.trim() ? "1" : ""; // a hand-typed cash amount is kept; cleared = automatic again
  recalc();
});
$("#multiRows").addEventListener("click", (e) => {
  const b = e.target.closest("[data-m]");
  if (!b || b.classList.contains("mrow")) return;
  const r = b.closest(".mrow");
  if (r.dataset.m === b.dataset.m) return;
  setMRow(r, b.dataset.m);
  r.dataset.fixed = b.dataset.m === "card" ? "1" : ""; // card: keeps its amount until typed over; cash: automatic share
  recalc();
});
$("#multiRows").addEventListener("focusin", (e) => e.target.matches("input") && e.target.select());
$("#form").amount.addEventListener("input", recalc);

function kittyWarn() {
  const el = $("#kittyWarn");
  if (!el) return;
  const fromKitty = state.kind === "expense" && !multiOn && state.payer === KITTY;
  const cash = kittyCash(state.currency) + (fromKitty && $("#form").id.value ? (EXPENSES.find((x) => x.id === Number($("#form").id.value))?.amount_grosz || 0) : 0);
  const after = cash - (fromKitty ? g($("#form").amount.value) : 0);
  el.innerHTML = fromKitty ? (after < 0 ? `⚠️ חסר בקופה <b>${pln(-after, state.currency)}</b>` : `בקופה ${pln(cash, state.currency)} · יישאר ${pln(after, state.currency)}`) : "";
}
$("#form").amount.addEventListener("input", kittyWarn);
$("#form").amount.addEventListener("input", () => state.payer === EACH && renderParts());
$("#payer").addEventListener("click", () => setTimeout(() => { if (state.payer === EACH) { if (multiOn) closeMulti(); if (state.method !== "cash") { state.method = "cash"; setSeg($("#method"), "method", "cash"); } } renderParts(); }));
$("#method").addEventListener("click", () => setTimeout(renderParts));
$("#payer").addEventListener("click", () => setTimeout(kittyWarn));

$("#form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  const body = {
    receipt_key: f.receipt_key.value || null,
    kind: state.kind === "deposit" ? "transfer" : state.kind,
    currency: state.currency,
    amount: f.amount.value,
    payer: state.payer,
    to_user: state.kind === "transfer" ? state.to : state.kind === "deposit" ? KITTY : "",
    category: state.category === "אחר" && $("#form").newcat.value.trim() ? $("#form").newcat.value.trim() : state.category,
    sub: state.sub,
    method: state.method,
    place: f.place.value,
    geo: f.geo.value,
    description: f.description.value,
    date: f.date.value,
    time: f.time.value,
    parts: state.kind === "expense" ? state.parts : [],
  };
  if (state.kind === "expense" && !multiOn && state.payer === DOC) { body.status = "doc"; body.payer = ME.key; body.parts = []; }
  if (state.kind === "expense" && !multiOn && state.payer === EACH) {
    const total = g(f.amount.value);
    if (!total) return flash("חסר סכום", true);
    body.pays = equalSplit(total, partKeys()).map((p) => ({ u: p.u, amount: (p.g / 100).toFixed(2), method: state.method }));
  }
  const btn = $("#submitBtn");
  if (!f.id.value && !notDup(body)) return;
  if (multiOn && state.kind === "expense") {
    const parts = multiParts(), total = g(f.amount.value), done = parts.reduce((s2, p) => s2 + p.grosz, 0);
    if (!total) return flash("חסר סכום", true);
    if (done > total) return flash("סכום התשלומים גדול מסכום ההוצאה", true);
    body.pays = parts.map((p) => ({ u: p.payer, amount: (p.grosz / 100).toFixed(2), method: p.method }));
    body.payer = parts[0]?.payer || NOBODY;
    body.description = body.description.replace(BILL_TAG, "").trim();
    const legacy = multiExisting || [];
    // one receipt for the whole bill: a new photo, or the one already on it / on any of its older parts
    const ids = [Number(f.id.value), ...legacy].filter(Boolean);
    body.receipt_key = body.receipt_key || EXPENSES.find((x) => ids.includes(x.id) && x.receipt_key)?.receipt_key || null;
    btn.disabled = true;
    try {
      if (f.id.value) await api(P("/expenses/" + f.id.value), { method: "PUT", body });
      else await api(P("/expenses"), { method: "POST", body });
      // an older bill kept as separate records: merged into this one, the others are deleted (logged, restorable)
      for (const id of legacy) if (id !== Number(f.id.value)) await api(P("/expenses/" + id), { method: "DELETE" });
      flash(done < total ? `נשמר ✓ · לא משויך ${pln(total - done, state.currency)}` : "נשמר ✓");
      resetForm();
    } catch (e) {
      flash("שגיאה: " + e.message, true);
    } finally {
      btn.disabled = false;
      await refresh();
    }
    // separate records already counted inside this bill (e.g. someone's own card part recorded earlier): offer to remove them
    const dups = EXPENSES.filter((x) => { const d = dupOf(x); return d && d.date === body.date && normPlace(d.place) === normPlace(body.place); });
    if (dups.length && confirm(`נמצאו ${dups.length} רשומות נפרדות שכבר כלולות בחשבון הזה (${dups.map((x) => nameOf(x.payer) + " " + pln(x.amount_grosz, x.currency)).join(", ")}) — הן נספרות פעמיים. למחוק אותן?`)) {
      for (const x of dups) await api(P("/expenses/" + x.id), { method: "DELETE" });
      flash("הכפילויות נמחקו ✓ (אפשר לשחזר בלשונית בקרה)");
      await refresh();
    }
    return;
  }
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
// Today's kitty deposits per member: green = deposited (amount), red = not yet / less than the others.
// "Expected" = the largest deposit made today by anyone. Tap a red name to record their deposit.
function depositsToday() {
  if (!kittyUsed()) return "";
  const d = now().date, out = [];
  for (const c of allCurs()) {
    const deps = EXPENSES.filter((e) => e.kind === "transfer" && e.to_user === KITTY && e.currency === c && e.date === d);
    if (!deps.length && c !== defCur()) continue;
    const by = Object.fromEntries(USERS.map((u) => [u.key, 0]));
    for (const e of deps) if (e.payer in by) by[e.payer] += e.amount_grosz;
    const expect = Math.max(0, ...Object.values(by));
    const chips = USERS.map((u) => {
      const v = by[u.key], ok = v > 0 && v >= expect;
      return `<button type="button" class="dchip ${ok ? "ok" : "miss"}" data-dep="${esc(u.key)}" data-cur="${c}" data-amt="${((expect - v) / 100).toFixed(2)}">${ok ? "✓" : "✗"} ${esc(u.name)}${v ? " " + pln(v, c) : ""}${!ok && expect ? ` · חסר ${pln(expect - v, c)}` : ""}</button>`;
    }).join("");
    out.push(`<div class="sub">💰 הפקדות היום${expect ? ` (${pln(expect, c)} לאחד)` : " — עוד אף אחד לא הפקיד"}:</div><div class="dchips">${chips}</div>`);
  }
  return out.join("");
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest(".dchip.miss");
  if (!b) return;
  // open the form as a deposit of that member, with what is missing
  resetForm();
  state.kind = "deposit"; setSeg($("#kind"), "kind", "deposit");
  state.currency = b.dataset.cur; setSeg($("#currency"), "currency", state.currency);
  state.payer = b.dataset.dep; setSeg($("#payer"), "payer", state.payer);
  state.method = "cash"; setSeg($("#method"), "method", "cash");
  if (Number(b.dataset.amt) > 0) $("#form").amount.value = b.dataset.amt;
  updateKind();
  showTab("add");
  $("#form").amount.focus();
});

// Breakdown of one member's numbers (tap a name): what they paid, deposited, transferred, and (withShare) their share
function memberBreakdown(k, curs, withShare) {
  const out = [];
  for (const c of curs) {
    const rows = EXPENSES.filter((e) => e.currency === c).slice().sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
    const L = [];
    let paid = 0, dep = 0, sent = 0, recv = 0, share = 0;
    for (const e of rows) {
      const where = `${esc(fmtD(e.date))} · ${e.kind === "transfer" ? "" : esc(e.category)}${e.place || e.geo ? " · " + placeHtml(e) : ""}`;
      if (e.kind === "transfer") {
        if (e.payer === k && e.to_user === KITTY) { dep += e.amount_grosz; L.push(`<li>${esc(fmtD(e.date))} · הפקדה לקופה · <b>${pln(e.amount_grosz, c)}</b> ${e.method === "cash" ? "מזומן" : "כרטיס"}${recBtns(e)}</li>`); }
        else if (e.payer === k) { sent += e.amount_grosz; L.push(`<li>${esc(fmtD(e.date))} · העביר/ה ל${esc(nameOf(e.to_user))} · <b>${pln(e.amount_grosz, c)}</b>${recBtns(e)}</li>`); }
        else if (e.to_user === k) { recv += e.amount_grosz; L.push(`<li>${esc(fmtD(e.date))} · קיבל/ה מ${esc(whoName(e.payer))} · <b>−${pln(e.amount_grosz, c)}</b>${recBtns(e)}</li>`); }
        continue;
      }
      const ps = paysOf(e), got = ps.reduce((s2, p) => s2 + p.g, 0);
      for (const p of ps) if (p.u === k) {
        paid += p.g;
        L.push(`<li>${where} · שילם/ה <b>${pln(p.g, c)}</b> ${p.m === "cash" ? "מזומן" : "כרטיס"}${ps.length > 1 || leftOf(e) ? ` (מתוך ${pln(e.amount_grosz, c)})` : ""}${dupOf(e) ? ' <b class="neg">⚠️ כפול — כבר בחשבון</b>' : ""}${recBtns(e)}</li>`);
      }
      if (withShare && got) {
        const all = USERS.map((u) => u.key), sel = String(e.parts || "").split(",").filter((x) => all.includes(x)), part = sel.length ? sel : all;
        const i = part.indexOf(k);
        if (i >= 0) { const base = Math.floor(got / part.length), v = base + (i < got - base * part.length ? 1 : 0); share += v; L.push(`<li class="sh">${where} · חלקו/ה <b>${pln(v, c)}</b> (${pln(got, c)} ÷ ${part.length})${recBtns(e)}</li>`); }
      }
    }
    if (!L.length) continue;
    const sums = [paid && `שילם/ה ${pln(paid, c)}`, dep && `הפקיד/ה ${pln(dep, c)}`, sent && `העביר/ה ${pln(sent, c)}`, recv && `קיבל/ה ${pln(recv, c)}`, withShare && `חלקו/ה ${pln(share, c)}`].filter(Boolean).join(" · ");
    out.push(`<div class="mb"><b>${sym(c)}:</b> ${sums}<ul>${L.join("")}</ul></div>`);
  }
  return out.join("") || '<div class="sub">אין רשומות.</div>';
}
// actions on a record from any summary line (member breakdown, categories): go to it in the list, edit, delete
const recBtns = (e) => `<span class="rbtns" data-rid="${e.id}"><button type="button" data-ract="go">לרשומה ›</button>${canEdit(e) ? '<button type="button" data-ract="edit">עריכה</button><button type="button" data-ract="del">מחיקה</button>' : ""}${canEdit(e) && e.kind === "expense" && POTS.length > 1 ? `<button type="button" data-move="${e.id}">↪ לקופה אחרת</button>` : ""}</span>`;
document.addEventListener("click", async (ev) => {
  const b = ev.target.closest("[data-ract]");
  if (!b) return;
  ev.stopPropagation();
  const e = EXPENSES.find((x) => x.id === Number(b.closest("[data-rid]").dataset.rid));
  if (!e) return;
  if (b.dataset.ract === "edit") return editExpense(e);
  if (b.dataset.ract === "go") {
    showTab("list");
    const it = $("#items").querySelector(`.item[data-id="${e.id}"]`);
    if (it) { it.scrollIntoView({ block: "center", behavior: "smooth" }); it.classList.add("flashrow"); setTimeout(() => it.classList.remove("flashrow"), 2500); }
    return;
  }
  if (b.dataset.ract === "del" && confirm(`למחוק ${pln(e.amount_grosz, e.currency)} · ${e.kind === "transfer" ? "העברה" : e.category}${e.place ? " · " + e.place : ""} (${fmtD(e.date)})?`)) {
    await api(P("/expenses/" + e.id), { method: "DELETE" });
    flash("נמחק ✓ (אפשר לשחזר בלשונית בקרה)");
    const open = [...document.querySelectorAll("tr.open[data-mem]")].map((t) => t.closest("table")?.id + "|" + t.dataset.mem);
    await refresh();
    // keep the member's breakdown open, now without the deleted line
    for (const o of open) { const [tid, k] = o.split("|"); const t = document.querySelector(`${tid ? "#" + tid + " " : ""}tr[data-mem="${k}"]`); if (t && !t.classList.contains("open")) t.click(); }
  }
});
function toggleBreakdown(tr, withShare, curs) {
  const next = tr.nextElementSibling;
  if (next?.classList.contains("mdet")) { next.remove(); tr.classList.remove("open"); return; }
  tr.classList.add("open");
  tr.insertAdjacentHTML("afterend", `<tr class="mdet"><td colspan="${tr.children.length}">${memberBreakdown(tr.dataset.mem, curs, withShare)}</td></tr>`);
}
document.addEventListener("click", (ev) => {
  const tr = ev.target.closest("tr[data-mem]");
  if (!tr) return;
  toggleBreakdown(tr, tr.dataset.share === "1", tr.dataset.curs.split(","));
});

// Instead of "who pays next": a quiet line with today's spending (per currency)
function todayLine() {
  const d = now().date, by = {};
  for (const e of EXPENSES) if (e.kind !== "transfer" && e.date === d) by[e.currency] = (by[e.currency] || 0) + e.amount_grosz;
  const parts = Object.entries(by).map(([c, v]) => pln(v, c));
  return parts.length ? `<div class="sub">היום הוצאנו: <b>${parts.join(" · ")}</b></div>` : "";
}
function renderBanner(b) {
  // paid = own payments + deposits to the shared kitty
  const dep = (c, k) => EXPENSES.filter((e) => e.kind === "transfer" && e.currency === c && e.to_user === KITTY && e.payer === k).reduce((s, e) => s + e.amount_grosz, 0);
  const paid = (c, k) => b.balances[c][k].paid + dep(c, k);
  const curs = allCurs().filter((c) => USERS.some((u) => paid(c, u.key)));
  const amt = (v) => v ? (v / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";
  // out of pocket for the group: to the kitty + paid directly (card or own cash). Money paid from the kitty is not anyone's again.
  const one = curs.length === 1;
  const sumOf = (c, f) => USERS.reduce((s2, u) => s2 + f(c, u.key), 0);
  const cells = (c, k) => `<td>${amt(paid(c, k))}</td>`;
  const rows = USERS.map((u) => `<tr class="clk${u.key === ME.key ? " me" : ""}" data-mem="${esc(u.key)}" data-curs="${curs.join(",")}"><td>${esc(u.name)} <span class="hint-i">›</span></td>${curs.map((c) => cells(c, u.key)).join("")}</tr>`).join("");
  const head = one ? `<th>סה"כ מכיסו</th>` : curs.map((c) => `<th>${sym(c)}</th>`).join("");
  const totRow = curs.map((c) => `<td>${amt(sumOf(c, paid))}</td>`).join("");
  const mine = curs.map((c) => paid(c, ME.key) ? pln(paid(c, ME.key), c) : null).filter(Boolean);
  $("#banner").innerHTML = `
    <div class="bal">${mine.length ? "הוצאת מכיסך עד עכשיו: " + mine.join(" · ") : "עוד לא רשמת תשלומים"}</div>
    ${curs.length ? `<div class="sub">כמה כל אחד שם מכיסו (לקופה או ישירות). לחיצה על שם = פירוט.</div><table class="nets"><tr><th></th>${head}</tr>${rows}
      <tr class="tot"><td>סה"כ</td>${totRow}</tr></table>
` : '<div class="sub">אין עדיין תשלומים.</div>'}
    ${allCurs().filter((c) => b.balances[c][KITTY].paid || b.balances[c][KITTY].received).map((c) => { const k = kittyCash(c); return k < 0
      ? `<div class="next">💰 חסר בקופה <b>${pln(-k, c)}</b></div>`
      : `<div class="sub">💰 בקופה: <b>${pln(k, c)}</b></div>`; }).join("")}
`;
}

// ---------- list ----------
// Only who recorded an entry, or the pot owner / admin, may edit or delete it (the server enforces it too).
const canEdit = (e) => e.created_by === ME.key || POT?.role === "owner" || POT?.role === "editor" || INFO?.isAdmin;
// created_at is stored in UTC by SQLite -> show in the phone's local time
const recAt = (e) => e.created_at ? new Date(e.created_at.replace(" ", "T") + "Z").toLocaleString("he-IL", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
const btns = (e) => `<div class="btns"><span class="by">שולם ${esc(fmtD(e.date))}${e.time ? " " + esc(e.time) : ""} · נרשם ${recAt(e)} ע"י ${esc(nameOf(e.created_by))}</span>${e.kind !== "transfer" ? '<button data-act="dup">שכפול</button>' : ""}${canEdit(e) ? `${e.kind !== "transfer" ? '<button data-act="split">פיצול</button>' : ""}<button data-act="edit">עריכה</button><button data-act="del">מחיקה</button>` : ""}${canEdit(e) && e.kind === "expense" && POTS.length > 1 ? `<button type="button" data-move="${e.id}">↪ לקופה אחרת</button>` : ""}</div>`;
function renderList() {
  if (!EXPENSES.length) return ($("#items").innerHTML = '<p class="hint">אין עדיין הוצאות.</p>');
  let html = "", lastDate = "";
  const shownBills = new Set();
  for (const e of EXPENSES) {
    if (e.date !== lastDate) { html += `<h3>${e.date}</h3>`; lastDate = e.date; }
    // split bill: one summary line (total, recorded so far, what is left) above its parts
    const sibs = billParts(e);
    const bk = sibs.length && sibs[0] !== e || String(e.description).includes("חלק מחשבון") ? `${e.date}|${e.currency}|${e.place}|${e.description}` : null;
    if (bk && !shownBills.has(bk)) {
      shownBills.add(bk);
      const sum = sibs.reduce((s2, x) => s2 + x.amount_grosz, 0);
      const m = String(e.description).match(/חלק מחשבון ([\d,.]+)/);
      const total = Math.max(sum, m ? Math.round(Number(m[1].replace(/,/g, "")) * 100) : 0);
      const how = (k) => sibs.filter((x) => (x.method === "cash" ? "cash" : "card") === k).reduce((s2, x) => s2 + x.amount_grosz, 0);
      html += `<div class="bill">🧾 <b>חשבון ${pln(total, e.currency)}</b> · ${esc(e.category)}${e.place || e.geo ? " · " + placeHtml(e) : ""}
        <div class="sub">${sibs.length} משלמים · כרטיס ${pln(how("card"), e.currency)} · מזומן ${pln(how("cash"), e.currency)}${total > sum ? ` · <b class="neg">נותר לשייך ${pln(total - sum, e.currency)}</b>` : " · מאוזן ✓"}</div></div>`;
    }
    if (e.kind === "transfer") {
      html += `<div class="item transfer" data-id="${e.id}">
        <div class="l1">${e.to_user === KITTY ? `💰 <b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))} הפקיד/ה לקופה${e.method === "cash" ? " · מזומן" : " · כרטיס"}` : `↔ <b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(nameOf(e.payer))} העביר/ה ל${esc(nameOf(e.to_user))}`}</div>
        <div class="l2">${esc(e.time)} ${placeHtml(e)} ${e.description ? "— " + esc(e.description) : ""}</div>
        ${btns(e)}
      </div>`;
      continue;
    }
    html += `<div class="item" data-id="${e.id}">
      <div class="l1">${e.receipt_key ? `<a class="rcpt" target="_blank" rel="noopener" href="${P("/receipts/" + encodeURIComponent(e.receipt_key))}" aria-label="קבלה">🧾</a> ` : ""}<b>${pln(e.amount_grosz, e.currency)}</b> · ${esc(whoPaid(e))} · ${esc(e.category)}${e.sub ? " · " + esc(e.sub) : ""}${paysOf(e).length === 1 && !leftOf(e) ? " · " + (e.method === "cash" ? "מזומן" : "כרטיס") : ""}</div>
      ${payDetail(e) ? `<div class="l2 pays">${payDetail(e)}</div>` : ""}
      ${dupOf(e) ? `<div class="l2 neg">⚠️ כפילות: הסכום הזה כבר כלול בחשבון ${pln(dupOf(e).amount_grosz, e.currency)} באותו יום ומקום — נספר פעמיים. מחק רשומה זו.</div>` : ""}
      <div class="l2">${esc(e.time)} ${placeHtml(e)} ${e.description ? "— " + esc(e.description) : ""}</div>
      ${btns(e)}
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
  if (b.dataset.act === "dup") dupExpense(e);
  if (b.dataset.act === "split") {
    const sibs = billParts(e);
    editExpense(e);
    if (sibs.length > 1 && sibs.every(canEdit)) openMulti(sibs);
    else if (!multiOn) openMulti(null, e);
  }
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
    for (const d of ds) html += `<table><tr><th>${sym(d.currency)}</th><th>שילם ביום הזה</th></tr>
      ${USERS.filter((u) => d.day[u.key].paid).map((u) => `<tr><td>${esc(u.name)}</td><td>${pln(d.day[u.key].paid, d.currency)}</td></tr>`).join("")}</table>`;
    html += `<details class="more"><summary>רשומות היום (${list.length})</summary>` + list.map((e) => `<div class="item"><div class="l1">${esc(e.time || "--:--")} · ${e.receipt_key ? `<a class="rcpt" target="_blank" rel="noopener" href="${P("/receipts/" + encodeURIComponent(e.receipt_key))}">🧾</a> ` : ""}<b>${pln(e.amount_grosz, e.currency)}</b> · ${e.kind === "transfer" ? esc(nameOf(e.payer)) + " → " + esc(nameOf(e.to_user)) + " (העברה)" : esc(whoPaid(e))}</div>${payDetail(e) ? `<div class="l2 pays">${payDetail(e)}</div>` : ""}
      <div class="l2">${esc(e.category)}${e.sub ? " · " + esc(e.sub) : ""} ${placeHtml(e)} ${e.description ? "— " + esc(e.description) : ""}</div></div>`).join("") + "</details>";
  }
  $("#dayView").innerHTML = html + "</div>";
}

async function renderDaily() {
  const { days } = await api(P("/summary"));
  window.__days = days;
  if (!$("#dayPick").value) $("#dayPick").value = now().date;
  renderDayView(days);
  $("#dayToday").innerHTML = todayLine() + depositsToday();
  $("#kittyBox").innerHTML = kittyCard();
  if (!days.length) return ($("#days").innerHTML = '<p class="hint">אין עדיין הוצאות.</p>');
  $("#days").innerHTML = days.slice().reverse().map((d) => {
    const c = d.currency;
    return `<div class="card">
      <h3>${d.date} · ${pln(d.total, c)} (${d.count})</h3>
      <table><tr><th></th><th>שילם ביום הזה</th></tr>
      ${USERS.filter((u) => d.day[u.key].paid).map((u) => `<tr><td>${esc(u.name)}</td><td>${pln(d.day[u.key].paid, c)}</td></tr>`).join("")}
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
      <div class="l1"><b>${pln(e.amount_grosz, e.currency)}</b> · ${e.kind === "transfer" ? `${esc(nameOf(e.payer))} העביר/ה ל${esc(nameOf(e.to_user))}` : `${esc(e.category)} · ${esc(whoPaid(e))}`} · ${esc(fmtD(e.date))}${e.place || e.geo ? " · " + placeHtml(e) : ""}</div>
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
// Admin maintenance (reset / purge) — no need for the Cloudflare console
function renderAdmin() {
  $("#adminCard").classList.toggle("hidden", !INFO?.isAdmin);
  if (!INFO?.isAdmin) return;
  const rows = [...EXPENSES].sort((a, b) => a.id - b.id);
  $("#adminKeep").innerHTML = rows.length ? rows.map((e) => `<label class="keep"><input type="checkbox" value="${e.id}">
      #${e.id} · ${pln(e.amount_grosz, e.currency)} · ${e.kind === "transfer" ? "העברה" : esc(e.category)} · ${esc(e.kind === "transfer" ? nameOf(e.payer) : whoPaid(e))} · ${esc(fmtD(e.date))}</label>`).join("")
    : '<div class="ev">אין רשומות פעילות.</div>';
}
async function adminCall(body, question) {
  if (prompt(question + '\nלאישור הקלד: אפס') !== "אפס") return;
  try { const r = await api(P("/admin"), { method: "POST", body }); alert(r.deleted); await refresh(); renderLog(); renderDeleted(); renderAdmin(); }
  catch (e) { alert(e.message); }
}
$("#adminReset").addEventListener("click", () => {
  const keep = [...$("#adminKeep").querySelectorAll("input:checked")].map((i) => Number(i.value));
  adminCall({ action: "reset", keep }, `יימחקו לצמיתות כל הרשומות חוץ מ-${keep.length} מסומנות, והיומן ינוקה. אין ביטול מתוך האפליקציה.`);
});
$("#adminPurge").addEventListener("click", () => adminCall({ action: "purge" }, "הרשומות שברשימת \"רשומות שנמחקו\" יימחקו לצמיתות ולא יהיה אפשר לשחזר אותן."));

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
        <div class="rc-actions"><button type="button" class="primary" data-newfrom="${esc(f.key)}">➕ רשומה חדשה עם הקבלה</button>${POTS.length > 1 ? ` <button type="button" data-movefile="${esc(f.key)}">↪ לקופה אחרת</button>` : ""}</div>
        <div class="rc-actions"><button type="button" class="danger" data-rmfile="${esc(f.key)}">מחיקת הקובץ</button></div>
      </div>`;
    }).join("") : "";
  if (!rows.length && !loose.length) { $("#receipts").innerHTML = '<div class="sub">אין עדיין קבלות. מצרפים קבלה בלשונית הוספה.</div>'; return; }
  $("#receipts").innerHTML = looseHtml + (rows.length ? `<h3>משויכות לרשומות (${rows.length})</h3>` : "") + rows.map((e) => {
    const url = P("/receipts/" + encodeURIComponent(e.receipt_key));
    const pdf = /\.pdf$/i.test(e.receipt_key);
    const what = e.kind === "transfer" ? "העברה" : esc(e.category) + (e.sub ? " · " + esc(e.sub) : "");
    return `<div class="item rc-item">
      <div class="l1">${pdf ? "📄" : "🧾"} <b>${pln(e.amount_grosz, e.currency)}</b> · ${what} · ${esc(e.kind === "transfer" ? nameOf(e.payer) : whoPaid(e))}</div>
      <div class="l2">${esc(fmtD(e.date))}${e.place || e.geo ? " · " + placeHtml(e) : ""}${e.description ? " — " + esc(e.description) : ""}</div>
      ${pdf
        ? pdfBtns(url)
        : `<a href="${url}" target="_blank" rel="noopener"><img class="rc-thumb" loading="lazy" src="${url}" alt="קבלה"></a>`}
      <div class="rc-actions">${recBtns(e)}</div>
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
    // a part of a split bill: attach the receipt to every part of that bill
    const e0 = EXPENSES.find((x) => x.id === Number(id));
    const targets = e0 ? billParts(e0).map((x) => x.id) : [Number(id)];
    try {
      for (const t of targets) await api(P("/receipts/attach"), { method: "POST", body: { key: a.dataset.attach, expense_id: t } });
      if (targets.length > 1) alert(`הקבלה שויכה לכל ${targets.length} חלקי החשבון`);
      await refresh(); renderReceipts();
    }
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
// Group spending by category and sub-type, per currency (who paid is in "רשימה"; no split here).
// Contributions: a deposit to the kitty and a payment for the group (card or cash) both count as "הפקיד".
// balance per member = everything they put in − their share of what the group spent
function contribCard(bal, c, bodyOnly = false) {
  const L = bal.balances[c];
  const dep = (k, m) => EXPENSES.filter((e) => e.kind === "transfer" && e.currency === c && e.to_user === KITTY && e.payer === k && (!m || (e.method === "cash" ? "cash" : "card") === m)).reduce((s2, e) => s2 + e.amount_grosz, 0);
  const tot = { dep: 0, paid: 0, all: 0, share: 0, net: 0, x: 0 };
  const xf = (k) => L[k].sent - dep(k) - L[k].received; // settling transfers between members / payouts from the kitty
  const anyX = USERS.some((u) => xf(u.key));
  const amt = (v) => (Math.abs(v) / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rows = USERS.map((u) => {
    const r2 = L[u.key], d = dep(u.key), all = d + r2.paid;
    tot.dep += d; tot.paid += r2.paid; tot.all += all; tot.share += r2.consumed; tot.net += r2.net; tot.x += xf(u.key);
    return `<tr class="clk${u.key === ME.key ? " me" : ""}" data-mem="${esc(u.key)}" data-curs="${c}" data-share="1"><td>${esc(u.name)} <span class="hint-i">›</span></td>
      <td><b>${amt(all)}</b></td><td>${amt(r2.consumed)}</td>${anyX ? `<td>${xf(u.key) ? (xf(u.key) > 0 ? "+" : "−") + amt(xf(u.key)) : "—"}</td>` : ""}
      <td class="${r2.net > 0 ? "pos" : r2.net < 0 ? "neg" : ""}">${r2.net > 0 ? "מגיע " + amt(r2.net) : r2.net < 0 ? "חסר " + amt(r2.net) : "מאוזן ✓"}</td></tr>`;
  }).join("");
  const kLeft = -L[KITTY].net;
  const body = `<div class="sub">הפקיד = לקופה + תשלומים על הקבוצה · חלק = מה שמגיע ממנו · לחיצה על שם = פירוט</div>
    <table class="nets"><tr><th></th><th>הפקיד</th><th>חלק</th>${anyX ? "<th>העברות ביניהם</th>" : ""}<th>יתרה</th></tr>${rows}
    <tr class="tot"><td>סה"כ</td><td>${amt(tot.all)}</td><td>${amt(tot.share)}</td>${anyX ? `<td>${amt(tot.x)}</td>` : ""}<td>${amt(tot.net)}</td></tr></table>
    <div class="recon">סה"כ הפקיד ${amt(tot.all)} − סה"כ הוצאות ${amt(tot.share)} = ${kLeft >= 0 ? `נשאר בקופה ${amt(kLeft)}` : `חריגה ${amt(kLeft)}`}
    ${Math.abs(tot.net - kLeft) <= 1 ? "✓" : '<b class="neg">✗ לא תואם</b>'}</div>`;
  return bodyOnly ? body : `<div class="card"><h3>💰 הפקדות · ${sym(c)}</h3>${body}</div>`;
}
async function renderCost() {
  const by = {};
  for (const e of EXPENSES) {
    if (e.kind === "transfer") continue;
    const c = (by[e.currency] ??= { total: 0, cats: {} });
    const k = (c.cats[e.category] ??= { total: 0, subs: {}, payers: {}, rows: [] });
    c.total += e.amount_grosz; k.total += e.amount_grosz;
    if (e.sub) k.subs[e.sub] = (k.subs[e.sub] || 0) + e.amount_grosz;
    for (const p of paysOf(e)) k.payers[p.u] = (k.payers[p.u] || 0) + p.g;
    k.left = (k.left || 0) + leftOf(e);
    k.rows.push(e);
  }
  const curs = allCurs().filter((c) => by[c]);
  // each category opens (tap) to its records: date, amount, who paid, cash/card, place, description
  const line = (e, cur) => `<div class="crow" data-id="${e.id}"><span>${esc(fmtD(e.date))}${e.time ? " " + esc(e.time) : ""}</span><b>${pln(e.amount_grosz, cur)}</b>
    <span>${esc(whoPaid(e))}${paysOf(e).length === 1 && !leftOf(e) ? " · " + (e.method === "cash" ? "מזומן" : "כרטיס") : ""}${e.receipt_key ? ` · <a class="rcpt" target="_blank" rel="noopener" href="${P("/receipts/" + encodeURIComponent(e.receipt_key))}">🧾</a>` : ""}</span>
    ${payDetail(e) ? `<div class="sub">${payDetail(e)}</div>` : ""}
    ${e.sub || e.place || e.geo || e.description ? `<div class="sub">${[e.sub && esc(e.sub), (e.place || e.geo) && placeHtml(e), e.description && esc(e.description)].filter(Boolean).join(" · ")}</div>` : ""}
    <div class="cbtns">${canEdit(e) ? '<button type="button" data-cact="split">פיצול</button>' : ""}${recBtns(e)}</div></div>`;
  const bal = await api(P("/balance"));
  const dcurs = allCurs().filter((c) => EXPENSES.some((e) => e.currency === c));
  $("#cost").innerHTML = dcurs.map((c) => contribCard(bal, c)).join("") + (curs.length ? curs.map((cur) => {
    const c = by[cur];
    return `<div class="card"><h3>סה"כ ${pln(c.total, cur)}</h3>${Object.entries(c.cats).sort((a, b) => b[1].total - a[1].total).map(([cat, k]) =>
      `<details class="cat"><summary><b>${esc(cat)}</b><b>${pln(k.total, cur)}</b><span class="cnt">${k.rows.length} ›</span></summary>
        ${Object.keys(k.subs).length ? `<div class="sub">${Object.entries(k.subs).sort((a, b) => b[1] - a[1]).map(([s2, v]) => `${esc(s2)} ${pln(v, cur)}`).join(" · ")}</div>` : ""}
        <div class="sub">שילמו: ${Object.entries(k.payers).sort((a, b) => b[1] - a[1]).map(([p2, v]) => `${esc(whoName(p2))} ${pln(v, cur)}`).join(" · ")}${k.left ? ` · <b class="neg">לא משויך ${pln(k.left, cur)}</b>` : ""}</div>
        ${k.rows.slice().sort((a, b) => (b.date + (b.time || "")).localeCompare(a.date + (a.time || ""))).map((e) => line(e, cur)).join("")}
      </details>`).join("")}</div>`;
  }).join("") : '<p class="hint">אין עדיין הוצאות.</p>');
}

// edit / split straight from the category view (opens the form in the "הוספה" tab)
$("#cost").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-cact]");
  if (!b) return;
  ev.stopPropagation();
  const e = EXPENSES.find((x) => x.id === Number(b.closest(".crow").dataset.id));
  if (!e) return;
  if (b.dataset.cact === "edit") return editExpense(e);
  const sibs = billParts(e);
  editExpense(e);
  if (sibs.length > 1 && sibs.every(canEdit)) openMulti(sibs);
  else if (!multiOn) openMulti(null, e);
});

// ---------- close (ILS settlement) ----------
async function renderClose() {
  const b = await api(P("/balance"));
  const ALL = [...USERS, { key: KITTY, name: "💰 קופה משותפת" }];
  const used = (c) => ALL.some((u) => b.balances[c][u.key].paid || b.balances[c][u.key].net);
  const curs = allCurs().filter(used);
  const amt = (v) => (Math.abs(v) / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const doneBtn = (from, to, cur, major) => `<button type="button" class="settle-btn" data-from="${esc(from)}" data-to="${esc(to)}" data-cur="${cur}" data-amt="${major}">בוצע ✓</button>`;
  // 1) per currency: paid / equal share / balance, and who pays whom (no rate needed)
  const perCur = curs.map((c) => {
    const L = b.balances[c];
    // members: paid = own payments + deposits to the kitty (− payouts received from it)
    const dep = (k) => EXPENSES.filter((e) => e.kind === "transfer" && e.currency === c && e.to_user === KITTY && e.payer === k).reduce((s, e) => s + e.amount_grosz, 0);
    const debt = ALL.map((u) => ({ k: u.key, v: -L[u.key].net })).filter((x) => x.v > 0).sort((x, y) => y.v - x.v);
    const cred = ALL.map((u) => ({ k: u.key, v: L[u.key].net })).filter((x) => x.v > 0).sort((x, y) => y.v - x.v);
    const tr = []; let i = 0, j = 0;
    while (i < debt.length && j < cred.length) {
      const a = Math.min(debt[i].v, cred[j].v);
      tr.push(`<div class="item"><div class="l1">${esc(nameOf(debt[i].k))} ← מעביר/ה ל${esc(nameOf(cred[j].k))} <b>${pln(a, c)}</b> ${doneBtn(debt[i].k, cred[j].k, c, (a / 100).toFixed(2))}</div></div>`);
      debt[i].v -= a; cred[j].v -= a; if (!debt[i].v) i++; if (!cred[j].v) j++;
    }
    return `<div class="card"><h3>${sym(c)} · סה"כ ${pln(b.totals[c] || 0, c)}</h3>
      ${contribCard(b, c, true)}
      ${tr.length ? `<div class="sub">${tr.length} העברות מאזנות:</div>${tr.join("")}` : '<div class="bal">מאוזן</div>'}</div>`;
  }).join("");
  $("#ilsBox").classList.toggle("hidden", depMode());
  if (depMode()) return ($("#balanceByCur").innerHTML = depositsCards());
  $("#balanceByCur").innerHTML = (curs.length ? perCur : '<p class="hint">אין עדיין תשלומים.</p>');
  // 2) optional: everything in shekels at agreed rates (fewer transfers, for the final closing)
  $("#rates").innerHTML = `
    ${allCurs().filter((c) => c !== "ILS" && (used(c) || (b.rates || {})[c])).map((c) => `<label><span>שער מוסכם: ₪ ל${curName(c)} אחד (${sym(c)})</span><input name="${rateKey(c)}" inputmode="decimal" placeholder="כמה ₪ שווה 1 ${sym(c)}" value="${esc((b.rates || {})[c] ?? "")}"></label>`).join("")}
    <button class="primary" type="submit">חישוב בשקלים</button>`;
  const s = b.settlement;
  if (!s) return ($("#settle").innerHTML = '<div class="sub">לסגירה סופית בשקלים: הזינו שער לכל מטבע.</div>');
  const nets = `<table>${ALL.filter((u) => u.key !== KITTY || s.nets[KITTY]).map((u) => `<tr><td>${esc(u.name)}</td><td class="${s.nets[u.key] > 0 ? "pos" : s.nets[u.key] < 0 ? "neg" : ""}">${s.nets[u.key] > 0 ? "מגיע " : s.nets[u.key] < 0 ? "חייב " : ""}₪${amt(s.nets[u.key])}</td></tr>`).join("")}</table>`;
  $("#settle").innerHTML = (s.transfers.length
    ? `<h3>בשקלים: ${s.transfers.length} העברות סוגרות את הכול</h3>` + s.transfers.map((t) => `<div class="item"><div class="l1">${esc(nameOf(t.from))} ← מעביר/ה ל${esc(nameOf(t.to))} <b>₪${t.ils.toLocaleString("he-IL", { minimumFractionDigits: 2 })}</b>
        ${doneBtn(t.from, t.to, "ILS", t.ils)}</div></div>`).join("")
    : '<div class="bal">מאוזן — אין העברות</div>') + `<div class="sub">יתרה של כל אחד בשקלים:</div>` + nets;
}
// deposits-only pot: per currency, what each member put in and how far from an equal share (the average)
function depositsCards() {
  const amt = (v) => (Math.abs(v) / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const deps = EXPENSES.filter((e) => e.kind === "transfer" && e.to_user === KITTY);
  const curs = allCurs().filter((c) => deps.some((e) => e.currency === c));
  if (!curs.length) return '<p class="hint">אין עדיין הפקדות.</p>';
  return curs.map((c) => {
    const by = Object.fromEntries(USERS.map((u) => [u.key, 0]));
    for (const e of deps) if (e.currency === c && e.payer in by) by[e.payer] += e.amount_grosz;
    const tot = Object.values(by).reduce((a, b) => a + b, 0), avg = tot / USERS.length;
    const rows = USERS.map((u) => { const d = Math.round(by[u.key] - avg);
      return `<tr class="${u.key === ME.key ? "me" : ""}"><td>${esc(u.name)}</td><td><b>${amt(by[u.key])}</b></td>
        <td class="${d > 0 ? "pos" : d < 0 ? "neg" : ""}">${d > 0 ? "מעל " + amt(d) : d < 0 ? "חסר " + amt(d) : "שווה ✓"}</td></tr>`; }).join("");
    return `<div class="card"><h3>💰 הפקדות · ${sym(c)} · סה"כ ${pln(tot, c)}</h3>
      <div class="sub">חסר / מעל = לעומת חלק שווה (${pln(Math.round(avg), c)} לכל אחד)</div>
      <table class="nets"><tr><th></th><th>הפקיד</th><th>מול חלק שווה</th></tr>${rows}</table></div>`;
  }).join("");
}

// Shared kitty summary per currency: who deposited (cash/card), what it was spent on, and the cash that should be left
function kittyCard() {
  const amt = (v) => (v / 100).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const how = (e) => (e.method === "cash" ? "cash" : "card");
  const out = [];
  for (const c of allCurs()) {
    const rows = EXPENSES.filter((e) => e.currency === c && (e.to_user === KITTY || (e.kind === "transfer" ? e.payer === KITTY : paysOf(e).some((p) => p.u === KITTY))));
    if (!rows.length) continue;
    const deps = rows.filter((e) => e.kind === "transfer" && e.to_user === KITTY);
    const spent = rows.filter((e) => e.kind !== "transfer").flatMap((e) => paysOf(e).filter((p) => p.u === KITTY).map((p) => ({ category: e.category, amount_grosz: p.g, method: p.m })));
    const paidOut = rows.filter((e) => e.kind === "transfer" && e.payer === KITTY);
    const sum = (l) => l.reduce((s, e) => s + e.amount_grosz, 0);
    const byM = USERS.map((u) => { const l = deps.filter((e) => e.payer === u.key); return l.length ? `<tr><td>${esc(u.name)}</td><td>${amt(sum(l))}</td><td>${amt(sum(l.filter((e) => how(e) === "cash")))}</td><td>${amt(sum(l.filter((e) => how(e) === "card")))}</td></tr>` : ""; }).join("");
    const cats = {};
    for (const e of spent) (cats[e.category] ||= []).push(e);
    const byC = Object.entries(cats).sort((a, b) => sum(b[1]) - sum(a[1])).map(([k, l]) => `<tr><td>${esc(k)}</td><td>${amt(sum(l))}</td><td>${amt(sum(l.filter((e) => how(e) === "cash")))}</td><td>${amt(sum(l.filter((e) => how(e) === "card")))}</td></tr>`).join("");
    const left = sum(deps) - sum(spent) - sum(paidOut);
    // day by day: deposited, spent from the kitty, and what is left at the end of the day
    const dayRows = [...new Set(rows.map((e) => e.date))].sort().map((d) => {
      const dep = deps.filter((e) => e.date === d).reduce((s2, e) => s2 + e.amount_grosz, 0);
      const out2 = rows.filter((e) => e.date === d && e.kind !== "transfer").reduce((s2, e) => s2 + paysOf(e).filter((p) => p.u === KITTY).reduce((a, p) => a + p.g, 0), 0);
      const end = kittyCash(c, d);
      return `<tr><td>${esc(fmtD(d))}</td><td>${amt(dep)}</td><td>${amt(out2)}</td><td class="${end < 0 ? "neg" : ""}">${end < 0 ? "חריגה " + amt(-end) : amt(end)}</td></tr>`;
    }).join("");
    const n = USERS.length, each = left < 0 ? Math.ceil(-left / n) : 0;
    out.push(`<div class="card"><h3>💰 קופה משותפת · ${sym(c)}</h3>
      <div class="bal ${left < 0 ? "neg" : ""}">${left < 0 ? `חסר בקופה: ${pln(-left, c)}` : `בקופה: ${pln(left, c)}`}</div>
      ${left < 0 ? `<button type="button" class="primary" data-kfill="${c}" data-each="${(each / 100).toFixed(2)}">איזון הקופה: כל אחד מוסיף ${pln(each, c)} (מזומן)</button>` : ""}
      <div class="kday"><input inputmode="decimal" placeholder="סכום לכל אחד" data-kdaily-amt="${c}"><button type="button" data-kdaily="${c}">הפקדה יומית לכולם</button></div>
      <details class="more"><summary>פירוט הקופה</summary>
      <div class="sub">לפי יום:</div><table class="nets"><tr><th></th><th>הופקד</th><th>הוצא</th><th>בסוף היום</th></tr>${dayRows}</table>
      <div class="sub">הופקד ${pln(sum(deps), c)} · הוצא ${pln(sum(spent), c)}${paidOut.length ? ` · הוחזר ${pln(sum(paidOut), c)}` : ""}</div>
      ${byM ? `<div class="sub">הפקדות:</div><table class="nets"><tr><th></th><th>סה"כ</th><th>מזומן</th><th>כרטיס</th></tr>${byM}</table>` : ""}
      ${byC ? `<div class="sub">על מה הוצא מהקופה:</div><table class="nets"><tr><th></th><th>סה"כ</th><th>מזומן</th><th>כרטיס</th></tr>${byC}</table>` : ""}</details></div>`);
  }
  return out.join("");
}

// Kitty top-up for everyone at once: a deposit per member (cash). Used for the daily kitty and to cover an overrun.
async function kittyAll(cur, eachMajor, why) {
  const n = now();
  for (const u of USERS) await api(P("/expenses"), { method: "POST", body: { kind: "transfer", currency: cur, amount: eachMajor, payer: u.key, to_user: KITTY, method: "cash", date: n.date, time: n.time, description: why } });
  await refresh(); renderClose(); if ($("#tab-daily").classList.contains("active")) renderDaily();
}
document.addEventListener("click", async (ev) => {
  const f = ev.target.closest("[data-kfill]"), d = ev.target.closest("[data-kdaily]");
  if (f) {
    if (!confirm(`לרשום שכל ${USERS.length} החברים הוסיפו ${f.dataset.each} ${sym(f.dataset.kfill)} לקופה (מזומן)?`)) return;
    f.disabled = true;
    try { await kittyAll(f.dataset.kfill, f.dataset.each, "השלמת חריגה בקופה"); } catch (e) { alert(e.message); f.disabled = false; }
  }
  if (d) {
    const c = d.dataset.kdaily, v = $(`[data-kdaily-amt="${c}"]`).value.trim();
    if (!g(v)) return alert("הזן סכום לכל אחד");
    if (!confirm(`לרשום שכל ${USERS.length} החברים הפקידו ${v} ${sym(c)} לקופה היום (מזומן)?`)) return;
    d.disabled = true;
    try { await kittyAll(c, v, "הפקדה יומית"); } catch (e) { alert(e.message); d.disabled = false; }
  }
});

// "Done": record the settlement transfer itself (ILS), so the balance goes to zero.
async function recordSettle(ev) {
  const b = ev.target.closest("[data-from]");
  if (!b) return;
  const c = b.dataset.cur;
  if (!confirm(`לרשום ש${nameOf(b.dataset.from)} העביר/ה ל${nameOf(b.dataset.to)} ${b.dataset.amt} ${sym(c)}?`)) return;
  const n = now();
  try {
    await api(P("/expenses"), { method: "POST", body: { kind: "transfer", currency: c, amount: b.dataset.amt, payer: b.dataset.from, to_user: b.dataset.to, date: n.date, time: n.time, description: "איזון" } });
    await refresh(); await renderClose();
  } catch (e) { alert(e.message); }
}
$("#settle").addEventListener("click", recordSettle);
$("#balanceByCur").addEventListener("click", recordSettle);
$("#rates").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const body = Object.fromEntries(new FormData(ev.target));
  try { await api(P("/settings"), { method: "PUT", body }); await renderClose(); }
  catch (e) { alert(e.message); }
});

// ---------- receipt photo / screenshot ----------
// ---------- move to another pot ----------
// a record (with its receipt) or an unattached receipt goes to another pot of mine; picked from a list grouped by trip
function pickPot(title, note) {
  return new Promise((done) => {
    const trips = tripsList().map((t) => ({ ...t, pots: t.pots.filter((p) => p.id !== POT.id) })).filter((t) => t.pots.length);
    showGate(`<div class="card"><h2>${title}</h2><p class="hint">${note}</p>
      ${trips.map((t) => `<div class="tripgrp"><h3>${esc(tripLabel(t.pots[0]))}</h3>${t.pots.map((p) =>
        `<button type="button" data-to="${p.id}">${p.members.length < 2 ? "🔒" : "👥"} ${esc(p.name)}</button>`).join("")}</div>`).join("")}
      <button type="button" id="gateBack">ביטול</button><div class="msg"></div></div>`);
    $("#gateBack").addEventListener("click", () => { boot(); done(null); });
    gate.querySelectorAll("[data-to]").forEach((b) => b.addEventListener("click", () => done(POTS.find((p) => p.id === Number(b.dataset.to)))));
  });
}
document.addEventListener("click", async (ev) => {
  const b = ev.target.closest("[data-move], [data-movefile]");
  if (!b) return;
  ev.stopPropagation();
  const file = b.dataset.movefile;
  const e = file ? null : EXPENSES.find((x) => x.id === Number(b.dataset.move));
  if (!file && !e) return;
  const what = file ? "הקבלה" : `${pln(e.amount_grosz, e.currency)} · ${e.category}${e.place ? " · " + e.place.split(" · ")[0] : ""}`;
  const to = await pickPot("↪ העברה לקופה אחרת", file ? "הקבלה תעבור לקופה שתבחר (בין הקבלות שלא שויכו)."
    : `${esc(what)} — תעבור עם הקבלה ותימחק מכאן. בקופת היעד היא תירשם כאילו אתה שילמת, בחלוקה שווה בין חבריה.`);
  if (!to) return;
  if (!confirm(`להעביר את ${what} ל"${to.name}"?`)) return boot();
  try {
    const r = await api(P("/move"), { method: "POST", body: file ? { key: file, to: to.id } : { id: e.id, to: to.id } });
    await boot(); flash("✓ " + r.done);
  } catch (err) { gateError(err); }
});

// Put a receipt already stored on the server into the add form (and read it again where the pot scans)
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
  if (!scanOn()) { st.textContent = "הקבלה צורפה ✓"; saveDraft(); moreSum(); return; }
  st.textContent = "קורא את הקבלה…";
  try {
    const r = await api(P("/receipts/scan"), { method: "POST", body: { key } });
    if (r.scan) { fillFromScan(r.scan, scanFull()); st.textContent = scanFull() ? "מולא מהקבלה ✓ — בדוק את הסכום ושמור" : "פרטים מולאו מהקבלה ✓"; }
    else st.textContent = "הקבלה צורפה. לא הצלחתי לקרוא אותה — מלא ידנית";
  } catch { st.textContent = "הקבלה צורפה ✓"; }
  saveDraft(); moreSum();
}
document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-newfrom]"); if (b) { resetForm(); useReceipt(b.dataset.newfrom); } });

// Draft: what is typed in the add form is kept on the phone until it is saved or cleared,
// so a photo taken (or a half-filled form) is not lost when leaving the app.
const draftKey = () => "draft_" + (POT ? POT.id : "");
function saveDraft() {
  const f = $("#form");
  if (!POT || f.id.value) return; // editing an existing record: nothing to keep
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
  if (isCur(d.currency)) { state.currency = d.currency; renderCurSeg(d.currency); }
  if (d.category) { state.category = d.category; setSeg($("#category"), "category", d.category); state.sub = d.sub || ""; renderSubs(); }
  if (d.receipt_key) {
    const url = P("/receipts/" + encodeURIComponent(d.receipt_key)), pdf = /\.pdf$/i.test(d.receipt_key);
    f.receipt_key.value = d.receipt_key;
    /* buttons stay visible: a new photo replaces the attached one */
    $("#receiptPreview").classList.remove("hidden");
    $("#receiptPreview img").classList.toggle("hidden", pdf);
    if (!pdf) $("#receiptPreview img").src = url;
    $("#scanStatus").textContent = "";
  }
  updateKind(); showPlaceMap(); moreSum();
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

// Every pot scans the receipt. Personal / couple pot (up to 2 members): it fills the whole form, amount included.
// Group pot: it fills only the details (place, date, category, description) — never the amount or the split;
// the amount it read is shown for reference only. Its button stays inside "עוד פרטים".
const scanOn = () => USERS.length <= 2; // group pot: receipt for documentation only, nothing is read
const scanFull = () => USERS.length <= 2;
function applyScan() {
  const full = scanFull(), btn = $("#receiptBtn"), prev = $("#receiptPreview");
  $("#kind").before(btn); btn.after(prev); // always visible at the top: camera / gallery / file
  $("#receiptLabel").textContent = full ? "🧾 סריקת קבלה — ממלאת את הטופס" : "🧾 קבלה (לתיעוד)";
}

// ---------- exact location ----------
// GPS saved with the record → a map link to the exact spot; without GPS, the place name is a map search
// with an address from the receipt the search is exact; a bare name gets the trip's country added
const mapUrl = (e) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(e.geo ||
  (String(e.place).includes(" · ") ? e.place.replace(" · ", ", ") : [e.place, POT && COUNTRIES[POT.trip ? POT.country : "PL"]?.[0]].filter(Boolean).join(" ")));
function placeHtml(e) {
  if (!e.place && !e.geo) return "";
  // shown: the name only; the link searches name + address
  return `<a class="maplink" target="_blank" rel="noopener" href="${mapUrl(e)}">📍${e.place ? " " + esc(e.place.split(" · ")[0]) : " מיקום"}</a>`;
}
// under the place field: a live link to the map for what is written there (or the saved GPS point)
function showPlaceMap() {
  const f = $("#form"), e = { place: f.place.value.trim(), geo: f.geo.value };
  $("#placeMap").innerHTML = e.place || e.geo
    ? `<a class="maplink" target="_blank" rel="noopener" href="${mapUrl(e)}">📍 פתיחה במפה ↗</a>${e.place.includes(" · ") ? " · לפי הכתובת שבקבלה" : ""}`
    : "📍 בסריקת קבלה המקום והכתובת ימולאו כאן";
}
$("#form").place.addEventListener("input", showPlaceMap);
function showGeo() {
  showPlaceMap();
  const v = $("#form").geo.value;
  $("#geoInfo").innerHTML = v ? `<a target="_blank" rel="noopener" href="${mapUrl({ geo: v })}">נשמר ✓ — לפתיחה במפה</a> · <a href="#" id="geoClear">הסרה</a>` : "";
  // the GPS button is off for good (asking for location brings up Android's overlay warning); a GPS point saved earlier still shows
  $("#geoBtn").closest(".geo-row").classList.toggle("hidden", !v);
}
$("#geoBtn").addEventListener("click", () => {
  if (!navigator.geolocation) return flash("הטלפון לא מאפשר מיקום", true);
  $("#geoInfo").textContent = "מאתר…";
  const ok = (p) => { $("#form").geo.value = `${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`; showGeo(); };
  const why = (err) => err.code === 1 ? "אין הרשאת מיקום לאתר — בהגדרות האתר ב-Chrome: מיקום ← אפשר"
    : err.code === 2 ? "המיקום בטלפון כבוי — הדלק \"מיקום\" בהגדרות המהירות (החלקה מלמעלה) ונסה שוב"
    : "לא התקבל מיקום בזמן — נסה שוב, ליד חלון או בחוץ";
  // precise GPS first; if it fails (indoors, slow fix), fall back to an approximate (network) location
  navigator.geolocation.getCurrentPosition(ok, (e1) => {
    if (e1.code === 1) return ($("#geoInfo").textContent = why(e1));
    $("#geoInfo").textContent = "GPS לא זמין, מנסה מיקום משוער…";
    navigator.geolocation.getCurrentPosition(ok, (e2) => ($("#geoInfo").textContent = why(e2)), { enableHighAccuracy: false, timeout: 20000, maximumAge: 300000 });
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
});
document.addEventListener("click", (ev) => { if (ev.target.id === "geoClear") { ev.preventDefault(); $("#form").geo.value = ""; showGeo(); } });

// All the pot's places in one file for Google My Maps (one map per trip; it shows in Google Maps under Saved → Maps).
// One row per place: name, where to find it (GPS point, or name + address from the receipt), category, visits, dates, total.
function placesCsv() {
  const by = new Map();
  for (const e of EXPENSES) {
    if (e.kind === "transfer" || (!e.place && !e.geo)) continue;
    const name = (e.place || "מיקום").split(" · ")[0].trim();
    const where = e.geo || (e.place.includes(" · ") ? e.place.replace(" · ", ", ") : [e.place, COUNTRIES[POT.trip ? POT.country : "PL"]?.[0]].filter(Boolean).join(", "));
    const k = (e.geo || e.place).toLowerCase();
    const p = by.get(k) || { name, where, cat: e.category, dates: new Set(), n: 0, tot: {} };
    p.n++; p.dates.add(e.date); p.tot[e.currency] = (p.tot[e.currency] || 0) + e.amount_grosz;
    if (e.description && !p.desc) p.desc = e.description;
    by.set(k, p);
  }
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [...by.values()].map((p) => [p.name, p.where, p.cat, p.n, [...p.dates].sort().map(fmtD).join(" "),
    Object.entries(p.tot).map(([c, g2]) => pln(g2, c)).join(" + "), p.desc || ""].map(q).join(","));
  return { count: rows.length, text: "\ufeff" + ["שם,מיקום,קטגוריה,ביקורים,תאריכים,סכום,תיאור", ...rows].join("\n") };
}
$("#placesBtn").addEventListener("click", () => {
  const { count, text } = placesCsv();
  if (!count) return alert("אין עדיין מקומות ברשומות של הקופה הזו.");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  a.download = `trip-places-${POT.id}-${now().date}.csv`; // ASCII: some browsers drop a Hebrew file name
  document.body.append(a); a.click(); a.remove();
  showGate(`<div class="card"><h2>🗺️ ${count} מקומות ירדו לקובץ</h2>
    <p>לייבוא למפה (פעם אחת לכל נסיעה):</p>
    <ol class="steps"><li>פתח את Google My Maps (הקישור למטה) ← <b>יצירת מפה חדשה</b></li>
      <li>תן לה שם: <b>${esc(tripLabel(POT))}</b></li>
      <li><b>ייבוא</b> ← בחר את הקובץ שירד (בתיקיית ההורדות)</li>
      <li>עמודת המיקום: <b>מיקום</b> · עמודת השם: <b>שם</b></li></ol>
    <p class="hint">המפה תופיע באפליקציית Google Maps תחת: שמורים ← מפות.</p>
    <a class="button primary" href="https://www.google.com/maps/d/" target="_blank" rel="noopener">פתיחת Google My Maps ↗</a>
    <button type="button" id="gateBack">חזרה</button></div>`);
  $("#gateBack").addEventListener("click", () => boot());
});

// Three sources for the same receipt: camera, gallery (Android's photo picker — includes Google Photos), file / PDF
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
  st.textContent = scanOn() ? "מעלה וקורא את הקבלה…" : "מעלה…";
  try {
    const headers = { "content-type": blob.type || "image/jpeg" };
    if (DEV_AS) headers["x-dev-as"] = DEV_AS;
    headers["x-file-hash"] = await fileHash(file);
    const q = (scanOn() ? "" : "?scan=0");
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
    if (!scanOn()) st.textContent = "הקבלה צורפה ✓";
    else if (r.scan && !scanFull()) {
      fillFromScan(r.scan, false);
      st.textContent = "פרטים מולאו מהקבלה ✓" + (r.scan.amount ? ` · בקבלה: ${r.scan.amount.toFixed(2)} ${sym(r.scan.currency || state.currency)} (לא נכנס לחישוב)` : "");
    }
    else if (r.scan) { fillFromScan(r.scan); st.textContent = "מולא מהקבלה ✓ — בדוק את הסכום ושמור"; }
    else st.textContent = "הקבלה נשמרה, אבל לא הצלחתי לקרוא אותה — מלא ידנית" + (r.error ? ` (${String(r.error).slice(0, 120)})` : "");
    moreSum();
  } catch (e) {
    st.textContent = "שגיאה בהעלאה: " + e.message;
  }
}

function fillFromScan(s, withAmount = true) {
  const f = $("#form");
  if (withAmount && s.amount) f.amount.value = s.amount.toFixed(2);
  if (withAmount && isCur(s.currency)) { state.currency = s.currency; renderCurSeg(s.currency); }
  if (s.date) { f.date.value = s.date; showPicked(); }
  if (s.time) f.time.value = s.time;
  // name + the address printed on the receipt → the map link finds the exact shop, no GPS needed
  if (s.place || s.address) f.place.value = [s.place, s.address].filter(Boolean).join(" · ").slice(0, 100);
  showPlaceMap();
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

// members who see the "💑" button to the couple's app (set by the admin)
const pairSet = () => new Set(String(SETTINGS.pair_users || "").split(",").filter(Boolean));
function renderMembers() {
  const adm = (u) => INFO.isAdmin ? ` <button type="button" class="mini" data-mrename="${esc(u.key)}">שם</button>${u.role === "owner" ? "" : ` <button type="button" class="mini${u.role === "editor" ? " on" : ""}" data-mrole="${esc(u.key)}">${u.role === "editor" ? "✓ עורך/ת" : "הרשאת עריכה"}</button>`}${u.key === ME.key ? "" : ` <button type="button" class="mini${pairSet().has(u.key) ? " on" : ""}" data-mpair="${esc(u.key)}">${pairSet().has(u.key) ? "✓ 💑" : "💑"}</button> <button type="button" class="mini danger" data-mremove="${esc(u.key)}">הסרה</button>`}` : "";
  $("#members").innerHTML = USERS.map((u) => `<div class="mem">${esc(u.name)}${u.role === "owner" ? " · בעל/ת הקופה" : u.role === "editor" ? " · עורך/ת" : ""}${u.key === ME.key ? " (את/ה)" : ""}${adm(u)}</div>`).join("") +
    `<button type="button" class="rename" data-rename>✏️ שינוי השם שלי</button>`;
  $("#newPotBtn").classList.toggle("hidden", !INFO.isAdmin);
  $("#curBtn").classList.toggle("hidden", !INFO.isAdmin && POT.role !== "owner");
  $("#delPotBtn").classList.toggle("hidden", !INFO.isAdmin);
  $("#tripBtn").classList.toggle("hidden", !INFO.isAdmin && POT.role !== "owner");
  $("#modeBtn").classList.toggle("hidden", !INFO.isAdmin && POT.role !== "owner");
  $("#modeBtn").textContent = "⚙️ אופי הקופה: " + MODE_NAME[depMode() ? "deposits" : "full"];
  $("#tripBtn").textContent = "🧳 נסיעה: " + tripLabel(POT);
  $("#restorePotBtn").classList.add("hidden");
  if (INFO.isAdmin) api("/api/pots").then((r) => $("#restorePotBtn").classList.toggle("hidden", !r.pots.length)).catch(() => {});
  $("#curBtn").textContent = "💱 מטבעות הקופה: " + potCurs().map((c) => sym(c)).join(" ");
  $("#inviteBtn").classList.toggle("hidden", POT.role !== "owner" || USERS.length >= 6);
  $("#exportLink").href = P("/export");
}
$("#newPotBtn").addEventListener("click", () => gateCreatePot());
$("#curBtn").addEventListener("click", () => gateCurrencies());
$("#tripBtn").addEventListener("click", () => gateTrip());
$("#modeBtn").addEventListener("click", () => gateMode());
// admin: delete the current pot (soft — hidden from all members, data kept, can be restored)
$("#delPotBtn").addEventListener("click", async () => {
  const typed = prompt(`מחיקת הקופה "${POT.name}" — היא תיעלם אצל כל החברים (הנתונים נשמרים ואפשר לשחזר).\nלאישור הקלד את שם הקופה:`);
  if (typed == null) return;
  if (typed.trim() !== POT.name) return alert("השם לא תואם — הקופה לא נמחקה");
  try { await api(P(""), { method: "DELETE", body: { name: typed.trim() } }); try { localStorage.removeItem("pot"); } catch {} await boot(); flash("הקופה נמחקה"); }
  catch (e) { alert(e.message); }
});
$("#restorePotBtn").addEventListener("click", async () => {
  const { pots } = await api("/api/pots");
  showGate(`<div class="card"><h2>שחזור קופה</h2>${pots.map((p) => `<button type="button" data-restore="${p.id}">♻️ ${esc(p.name)}</button>`).join("")}
    <button type="button" id="gateBack">ביטול</button><div class="msg"></div></div>`);
  $("#gateBack").addEventListener("click", () => boot());
  gate.querySelectorAll("[data-restore]").forEach((b) => b.addEventListener("click", async () => {
    try { await api("/api/pots", { method: "PATCH", body: { id: Number(b.dataset.restore) } }); try { localStorage.setItem("pot", b.dataset.restore); } catch {} await boot(); flash("הקופה שוחזרה ✓"); }
    catch (e) { gateError(e); }
  }));
});
// Admin: fix a member's name / take a member out of the pot
$("#members").addEventListener("click", async (ev) => {
  const r = ev.target.closest("button[data-mrename]"), d = ev.target.closest("button[data-mremove]"), g = ev.target.closest("button[data-mrole]"), pr = ev.target.closest("button[data-mpair]");
  if (pr) {
    const set = pairSet(), k = pr.dataset.mpair;
    set.has(k) ? set.delete(k) : set.add(k);
    try { SETTINGS = (await api(P("/settings"), { method: "PUT", body: { pair_users: [...set].join(",") } })).settings; renderMembers(); flash(set.has(k) ? `ל${nameOf(k)} יופיע כפתור 💑` : `הכפתור 💑 הוסר אצל ${nameOf(k)}`); }
    catch (e) { alert(e.message); }
    return;
  }
  if (g) {
    const u = USERS.find((x) => x.key === g.dataset.mrole);
    const toEditor = u.role !== "editor";
    if (!confirm(toEditor ? `לתת ל${u.name} הרשאה לערוך ולמחוק כל רשומה (לא רק שלו/ה)?` : `לבטל ל${u.name} את הרשאת העריכה?`)) return;
    try { const res = await api(P("/admin"), { method: "POST", body: { action: "role", user: u.key, role: toEditor ? "editor" : "member" } }); alert(res.done); await boot(); }
    catch (e) { alert(e.message); }
    return;
  }
  if (!r && !d) return;
  const key = (r || d).dataset[r ? "mrename" : "mremove"];
  const name = nameOf(key);
  let body;
  if (r) {
    const nn = prompt(`שם חדש עבור ${name}:`, name);
    if (!nn || nn.trim() === name) return;
    body = { action: "rename", user: key, name: nn.trim() };
  } else {
    if (!confirm(`להסיר את ${name} מהקופה? מהרגע הזה ההוצאות יתחלקו בלעדיו/ה, ולא תהיה לו/לה גישה.`)) return;
    body = { action: "remove", user: key };
  }
  try { const res = await api(P("/admin"), { method: "POST", body }); alert(res.done); await boot(); }
  catch (e) { alert(e.message); }
});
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

// pot currencies: chips of the chosen ones (tap ✕ to remove, the first = default), and a list to add any other
const curOpts = (skip) => ALL_CURS.filter((c) => !skip.includes(c)).sort((a, b) => curName(a).localeCompare(curName(b), "he"))
  .map((c) => `<option value="${c}">${curName(c)} ${sym(c)}</option>`).join("");
function curPicker(sel) {
  return `<div class="sub">מטבעות הקופה (הראשון = ברירת מחדל בטופס):</div>
    <div class="seg small" id="curPick"></div>
    <label><span>הוספת מטבע</span><select id="curAdd"></select></label>
    <input type="hidden" name="currencies" value="${sel.join(",")}"><div class="sub" id="curOrder"></div>`;
}
function setPicked(list) {
  const inp = gate.querySelector("input[name=currencies]");
  inp.value = list.join(",");
  $("#curPick").innerHTML = list.map((c, i) => `<button type="button" class="${i ? "" : "on"}" data-unpick="${c}">${curName(c)} ${sym(c)}${i ? "" : " ★"} ✕</button>`).join("");
  $("#curAdd").innerHTML = `<option value="">+ בחירה…</option>` + curOpts(list);
  $("#curOrder").textContent = list.length ? "★ = ברירת המחדל. השאר זמינים בטופס תחת \"עוד\"." : "לא נבחר מטבע";
}
function wireCurPicker() {
  const get = () => gate.querySelector("input[name=currencies]").value.split(",").filter(Boolean);
  $("#curPick").addEventListener("click", (e) => { const b = e.target.closest("[data-unpick]"); if (b) setPicked(get().filter((c) => c !== b.dataset.unpick)); });
  $("#curAdd").addEventListener("change", (e) => { if (e.target.value) setPicked([...get(), e.target.value]); });
  setPicked(get());
}

// a new pot = a new trip: empty data, its own currencies, members join by one invite link. Old pots stay as they are.
function gateCreatePot() {
  showGate(`<form class="card">
    <h2>קופה חדשה</h2>
    <p class="hint">לנסיעה חדשה: מתחילה ריקה, הקופות הקודמות נשמרות כמו שהן. אחרי היצירה תקבל לינק הזמנה אחד לכל החברים.</p>
    ${tripFields(null)}
    <label><span>שם הקופה</span><input name="name" required minlength="2" maxlength="40" placeholder="למשל: רומא — קבוצה / רומא — פרטי"></label>
    ${curPicker(["EUR", "ILS", "USD"])}
    ${modeFields("full")}
    <button type="submit" class="primary">יצירה</button>
    ${POTS.length ? '<button type="button" id="gateBack">ביטול</button>' : ""}
    <div class="msg"></div></form>`);
  wireCurPicker();
  wireTripFields(true);
  $("#gateBack")?.addEventListener("click", () => boot());
  onGateSubmit(async (fd) => {
    if (!fd.get("currencies")) throw new Error("צריך לבחור לפחות מטבע אחד");
    const t = tripFrom(fd);
    const { pot } = await api("/api/pots", { method: "POST", body: { name: fd.get("name"), currencies: fd.get("currencies"), mode: fd.get("mode"), ...t } });
    try { localStorage.setItem("pot", String(pot.id)); } catch {}
    await boot();
    gateInviteMembers();
  });
}

// trip fields: pick an existing trip, or a new one (name, country, dates)
function tripFields(pot) {
  const trips = tripsList();
  const cur = pot ? tripOf(pot) : "";
  const opts = Object.entries(COUNTRIES).sort((x, y) => x[1][0].localeCompare(y[1][0], "he")).map(([k, v]) => `<option value="${k}">${v[1]} ${v[0]}</option>`).join("");
  return `<label><span>נסיעה</span><select name="tripSel">
      ${trips.map((t) => `<option value="${esc(t.name)}" ${t.name === cur ? "selected" : ""}>${esc(tripLabel(t.pots[0]))}</option>`).join("")}
      <option value="" ${pot ? "" : "selected"}>+ נסיעה חדשה</option></select></label>
    <div id="newTrip">
      <label><span>שם הנסיעה</span><input name="trip" maxlength="40" placeholder="למשל: רומא 2027"></label>
      <label><span>מדינה</span><select name="country"><option value="">—</option>${opts}</select></label>
      <label><span>מתי</span><input name="dates" maxlength="30" placeholder="למשל: מרץ 2027"></label>
    </div>`;
}
function wireTripFields(suggestCur) {
  const sel = gate.querySelector("[name=tripSel]"), box = $("#newTrip");
  const sync = () => box.classList.toggle("hidden", !!sel.value);
  sel.addEventListener("change", sync); sync();
  // a new trip's country suggests its currency (+ shekel)
  if (suggestCur) gate.querySelector("[name=country]").addEventListener("change", (e) => {
    const c = COUNTRIES[e.target.value];
    if (!c) return;
    setPicked([...new Set([c[2], "ILS", "USD", "EUR"])]);
  });
}
function tripFrom(fd) {
  const name = fd.get("tripSel");
  if (name) { const p = tripsList().find((t) => t.name === name).pots[0]; return { trip: tripOf(p), country: p.trip ? p.country : "PL", dates: p.dates || "" }; }
  const trip = String(fd.get("trip") || "").trim();
  if (trip.length < 2) throw new Error("כתוב שם לנסיעה");
  return { trip, country: fd.get("country") || "", dates: fd.get("dates") || "" };
}
// switch trip: every trip with its pots; tapping a pot opens it
function gateTrips() {
  showGate(`<div class="card"><h2>🧳 הנסיעות שלי</h2>
    ${tripsList().map((t) => `<div class="tripgrp"><h3>${esc(tripLabel(t.pots[0]))}</h3>
      ${t.pots.map((p) => `<button type="button" data-open="${p.id}" class="${p.id === POT.id ? "on" : ""}">${p.members.length < 2 ? "🔒" : "👥"} ${esc(p.name)}</button>`).join("")}</div>`).join("")}
    <button type="button" id="gateBack">חזרה</button></div>`);
  $("#gateBack").addEventListener("click", () => boot());
  gate.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => {
    try { localStorage.setItem("pot", b.dataset.open); } catch {}
    PREVIEW = false; boot();
  }));
}
// move the current pot to another trip / rename its trip
function gateTrip() {
  showGate(`<form class="card"><h2>נסיעה: ${esc(POT.name)}</h2>
    <p class="hint">לאיזו נסיעה שייכת הקופה הזו.</p>
    ${tripFields(POT)}
    <button type="submit" class="primary">שמירה</button>
    <button type="button" id="gateBack">ביטול</button><div class="msg"></div></form>`);
  wireTripFields(false);
  $("#gateBack").addEventListener("click", () => boot());
  onGateSubmit(async (fd) => {
    await api(P("/settings"), { method: "PUT", body: tripFrom(fd) });
    await boot(); flash("נשמר ✓");
  });
}

// pot type choice (radio)
function modeFields(cur) {
  return `<div class="sub">אופי הקופה:</div>${Object.entries(MODE_NAME).map(([k, v]) => `<label class="radio"><input type="radio" name="mode" value="${k}" ${k === cur ? "checked" : ""}> ${v}</label>`).join("")}
    <div class="sub">בהפקדות בלבד רושמים רק כמה כל אחד הכניס לקופה. תיעוד פרטי וקבלות נשארים רק למי שרשם.</div>`;
}
function gateMode() {
  showGate(`<form class="card"><h2>אופי הקופה: ${esc(POT.name)}</h2>
    ${modeFields(depMode() ? "deposits" : "full")}
    <p class="hint">רשומות קיימות לא נמחקות.</p>
    <button type="submit" class="primary">שמירה</button>
    <button type="button" id="gateBack">ביטול</button><div class="msg"></div></form>`);
  $("#gateBack").addEventListener("click", () => boot());
  onGateSubmit(async (fd) => {
    await api(P("/settings"), { method: "PUT", body: { mode: fd.get("mode") } });
    await boot(); flash("נשמר ✓");
  });
}

// change the currencies of the current pot (records already made keep their currency)
function gateCurrencies() {
  showGate(`<form class="card">
    <h2>מטבעות: ${esc(POT.name)}</h2>
    <p class="hint">רשומות קיימות נשארות במטבע שלהן.</p>
    ${curPicker(potCurs())}
    <button type="submit" class="primary">שמירה</button>
    <button type="button" id="gateBack">ביטול</button>
    <div class="msg"></div></form>`);
  wireCurPicker();
  $("#gateBack").addEventListener("click", () => boot());
  onGateSubmit(async (fd) => {
    if (!fd.get("currencies")) throw new Error("צריך לבחור לפחות מטבע אחד");
    await api(P("/settings"), { method: "PUT", body: { currencies: fd.get("currencies") } });
    await boot();
    flash("המטבעות עודכנו ✓");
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
  if ($("#tab-daily").classList.contains("active")) $("#dayToday").innerHTML = todayLine() + depositsToday();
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
    const k = b.dataset.payer, member = USERS.some((u) => u.key === k) || k === KITTY;
    // an expense can have several payers: tapping more names adds them (equal shares), tapping a selected one removes it.
    // The kitty can be one of them (e.g. I paid my part by card, the rest in cash from the kitty).
    if (state.kind === "expense" && member && (multiOn || (state.payer !== k && USERS.some((u) => u.key === state.payer)))) {
      if (!multiOn) { const first = state.payer; openMulti(); selRow(first); }
      const r = mrow(k);
      if (r.dataset.m) setMRow(r, ""); else selRow(k);
      const left = selRows();
      if (left.length === 0) selRow(k); // at least one payer
      else if (left.length === 1 && !left[0].dataset.fixed && !$("#form").id.value) { closeMulti(); updateKind(); return; }
      recalc();
      return;
    }
    if (multiOn) closeMulti();
    state.payer = k;
    setSeg($("#payer"), "payer", state.payer);
    updateKind();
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
  // links from the couple's app: ?pair=1 (show the way back), ?go=private (my one-member pot) / ?go=group (the group pot)
  const qs = new URLSearchParams(location.search), go = qs.get("go");
  if (qs.get("pair") === "1") { try { localStorage.setItem("pairLink", "1"); } catch {} }
  if (go) {
    const target = go === "private" ? POTS.find((p) => p.members.length === 1 && p.role === "owner")
      : POTS.slice().sort((x, y) => y.members.length - x.members.length)[0];
    if (target) { saved = String(target.id); try { localStorage.setItem("pot", saved); } catch {} }
  }
  if (qs.has("pair") || go) history.replaceState(null, "", location.pathname);
  POT = POTS.find((p) => String(p.id) === saved) || POTS[0];
  // the header names the pot you are in (and how many are in it); with several pots, a selector switches between them
  $("#potName").textContent = POT.name + ` · 👥 ${POT.members.length}`;
  const sel = $("#potSel");
  sel.classList.add("hidden");
  // with several pots: a button per pot, the current one marked; one tap switches
  const bar = $("#potBar");
  // the couple's pot in the original app (separate site, its own login): shown to the admin, and to whoever opened ?pair=1 once
  if (new URLSearchParams(location.search).get("pair") === "1") { try { localStorage.setItem("pairLink", "1"); } catch {} }
  try { SETTINGS = (await api(P("/settings"))).settings || {}; } catch { SETTINGS = {}; }
  let pair = INFO.isAdmin || String(SETTINGS.pair_users || "").split(",").includes(String(INFO.me.id));
  try { pair = pair || localStorage.getItem("pairLink") === "1"; } catch {}
  // the couple's app belongs to the Poland trip only
  pair = pair && tripOf(POT) === "פולין";
  const trips = tripsList();
  const here = trips.find((t) => t.name === tripOf(POT)).pots;
  bar.classList.toggle("hidden", POTS.length < 2 && !pair);
  // order in the row: group pots, the couple's app, personal pots; the trip button last
  const potBtn = (p) => `<button type="button" data-pot="${p.id}" class="${p.id === POT.id ? "on" : ""}">${p.members.length < 2 ? "🔒" : "👥"} ${esc(p.name)}</button>`;
  bar.innerHTML = here.filter((p) => p.members.length >= 2).map(potBtn).join("") +
    (pair ? `<a class="pairlink" href="${PAIR_URL}" target="_blank" rel="noopener">💑 איתן ואורלי</a>` : "") +
    here.filter((p) => p.members.length < 2).map(potBtn).join("") +
    `<button type="button" class="tripbtn" data-trips>🧳 ${esc(tripLabel(POT))}${trips.length > 1 ? " ▾" : ""}</button>`;
  sel.innerHTML = POTS.map((p) => `<option value="${p.id}" ${p.id === POT.id ? "selected" : ""}>🔄 ${esc(p.name)} (${p.members.length})</option>`).join("");

  USERS = POT.members;
  ME = { key: String(INFO.me.id), name: INFO.me.name };
  // a pot of one (personal) opens normally for its owner; others wait for members
  if (USERS.length < 2 && !PREVIEW && POT.role !== "owner") return gateInviteMembers();

  gate.classList.add("hidden");
  $("#app").classList.remove("hidden");
  wireOnce();
  $("#payer").innerHTML = USERS.map((u) => `<button type="button" data-payer="${u.key}">${esc(u.name)}</button>`).join("") +
    `<button type="button" data-payer="${KITTY}">💰 מהקופה המשותפת</button>` +
    `<button type="button" data-payer="${EACH}">👥 כל משתתף את חלקו</button>` +
    `<button type="button" data-payer="${DOC}">📝 תיעוד בלבד (רק אני רואה, לא נספר)</button>`;
  applyMode();
  applyScan();
  const draft = (() => { try { return localStorage.getItem(draftKey()); } catch { return null; } })();
  resetForm();
  if (draft) { try { localStorage.setItem(draftKey(), draft); } catch {} }
  renderMembers();
  setDayBtn();
  showTab("add");
  await refresh();
  if (kittyUsed() && !$("#form").id.value) { state.payer = KITTY; setSeg($("#payer"), "payer", KITTY); updateKind(); }
  restoreDraft();
  if (USERS.length < 2) $("#banner").insertAdjacentHTML("afterbegin", `<div class="sub">🔒 קופה פרטית — רק אתה רואה אותה. <a href="#" id="backInv">להזמנת מישהו</a></div>`);
  $("#backInv")?.addEventListener("click", (e) => { e.preventDefault(); gateInviteMembers(); });
}
boot();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

// "עוד פרטים" (date, participants, description) stays closed; its title shows what is set
function moreSum() {
  const f = $("#form"), el = $("#moreSum");
  if (!el) return;
  const ps = state.kind === "expense" ? (state.parts?.length ? `${state.parts.length} משתתפים` : "כולם") : "";
  el.textContent = [ps, f.receipt_key.value && "🧾 קבלה"].filter(Boolean).join(" · ");
}
["input", "click", "change"].forEach((ev) => $("#form").addEventListener(ev, () => setTimeout(moreSum)));

document.addEventListener("click", (ev) => { const b = ev.target.closest(".subnav [data-sub]"); if (b) showTab(b.dataset.sub); });
$("#ctlBtn").addEventListener("click", () => showTab("log"));

$("#potBar").addEventListener("click", (e) => {
  if (e.target.closest("[data-trips]")) return gateTrips();
  const b = e.target.closest("[data-pot]");
  if (!b || b.classList.contains("on")) return;
  try { localStorage.setItem("pot", b.dataset.pot); } catch {}
  PREVIEW = false;
  boot();
});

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
