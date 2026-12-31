/* AADHAYA — Godown stock table (godown.js) v3 · NAMUNA, live nahi (31 Dec 2026)
   Product page par "LIVE STOCK" ke ek total dabbe ki jagah table:
   size (inch + mm) → uske neeche finish → RAJKOT (hara) aur PUNE (neela) ka alag-alag stock.
   Rajkot me maal nahi to "No stock", Pune me maal nahi to "जल्द आ रहा है". Total nahi dikhata.
   LOW se kam maal ho to number narangi rang me, neeche "कम स्टॉक". (Yatin, 30 aur 31 Dec 2026)

   - Rajkot = v_public_stock (wahi number jo app pehle se dikhata hai, koi badlaav nahi).
   - Pune   = v_public_stock_pune (alag, sirf padhne wali view). Goa ka stock yahan kabhi nahi aata.
   - Bade product me pehle sirf wahi size / finish jinme maal hai; "Show all" se baaki sab.
   - Table ki line par tap = wahi size + finish neeche chun jaati hai. Chuni hui line halki gold.
   - Dealer aisa size / finish chune jisme maal nahi, to woh line bhi "No stock" ke saath aa jaati hai.
   - Stock ka jawab na aaye to "No stock" nahi likhta (galat na dikhe) — "—" dikhata hai.
   - Card ka "N PCS" tag, size / finish button ke number, Quick Order aur home ka live stock:
     ui.js isi file se Pune ka stock lekar dono godown ka jod dikhata hai (AAD_GODOWN.pune). Un par LOW ka koi asar nahi.
   Hatana ho to: index.html se iski <script> line hata dijiye — purana dabba wapas aa jaata hai. */
(function () {
"use strict";
if (typeof P === "undefined" || !document.getElementById("shBody")) return;

/* "always" = Pune ka khana hamesha · "auto" = Pune me pehla maal aate hi apne aap */
var PUNE_COL = window.AAD_PUNE_COL || "always";
/* isse KAM pcs = "कम स्टॉक" (50 ka matlab 1 se 49). 0 likho to yeh label band. */
var LOW = window.AAD_LOW_STOCK === undefined ? 50 : +window.AAD_LOW_STOCK || 0;
/* khaali khane me kya likha aaye */
var ZERO = { r: "No stock", p: "जल्द आ रहा है" };
var API = "https://rtgfbovemrxfsiflwmvp.supabase.co/rest/v1/";
var KEY = "sb_publishable_BjpMZA25KLEHoDiX1FYZmA_W_7XBwjN";
var Q = "?select=app_code,size,finish,qty&qty=gt.0&order=app_code.asc";
var EVERY = 60000;
var SHOW_ALL_UPTO = 6;          /* itni ya kam lines wale product me sab lines seedha dikhao */

var RAJ = null, PUN = null;     /* code -> { "size||finish": qty } ; null = abhi jawab nahi aaya */
var S = { code: "", el: null, def: "", touched: false, all: false, key: "" };

/* ---------- data ---------- */
function rowsOf(view) {
  var out = [];
  function step(from) {
    /* stock.js jaisi hi request — speed.js dono ko ek hi network request me jod deta hai */
    return fetch(API + view + Q, { headers: { apikey: KEY, Authorization: "Bearer " + KEY, Range: from + "-" + (from + 999) } })
      .then(function (r) { if (!r.ok) throw new Error("stock " + r.status); return r.json(); })
      .then(function (j) {
        if (!Array.isArray(j)) throw new Error("stock");
        out = out.concat(j);
        return j.length < 1000 ? out : step(from + 1000);
      });
  }
  return step(0);
}
function toMap(rows) {
  var m = {};
  rows.forEach(function (r) {
    var q = Number(r.qty) || 0, k = (r.size || "-") + "||" + (r.finish || "-");
    if (q > 0) { m[r.app_code] = m[r.app_code] || {}; m[r.app_code][k] = (m[r.app_code][k] || 0) + q; }
  });
  return m;
}
var pRows = [], pAt = 0, pBusy = null;
/* Pune ki lines — ui.js bhi yahin se leta hai. Jawab na aaye to pichhla number rehta hai. */
function pune() {
  if (pBusy) return pBusy;
  if (pAt && Date.now() - pAt < 20000) return Promise.resolve(pRows);
  pBusy = rowsOf("v_public_stock_pune").then(function (r) {
    pRows = r; pAt = Date.now(); PUN = toMap(r); return r;
  }, function () { return pRows; }).then(function (r) { pBusy = null; return r; });
  return pBusy;
}
function load() {
  var a = rowsOf("v_public_stock").then(function (r) { RAJ = toMap(r); }, function () {});
  return Promise.all([a, pune()]).then(paint);
}
window.AAD_GODOWN = { pune: pune, sizeName: sizeName };

/* ---------- size ka naam: "96mm" -> 4 inch + 96mm ---------- */
/* handle ka mm -> bazaar wala inch (Yatin ke bill / parchi jaisa) */
var MM = { 96: 4, 128: 6, 160: 8, 192: 8, 224: 10, 256: 10, 288: 12, 320: 12, 200: 8, 300: 12, 450: 18, 600: 24 };
function sizeName(s) {
  var t = String(s || "").trim(), m;
  if (!t || t === "-" || /^standard$/i.test(t)) return null;                       /* size nahi */
  if ((m = t.match(/^(\d+(?:\.\d+)?)\s*(?:″|”|"|''|inch(?:es)?)$/i))) return { big: +m[1] + " inch", mm: "" };
  if ((m = t.match(/^(\d+)(\s*)mm$/i))) {
    if (MM[m[1]] && !lock()) return { big: MM[m[1]] + " inch", mm: t };
    return { big: m[1] + " mm", mm: "" };
  }
  return { big: t, mm: "" };
}
function lock() { return !!(cur && /lock|cylinder/i.test(cur.category || "")); }    /* lock body ke mm = asli mm */
function num(s) { var m = String(s).match(/\d+(\.\d+)?/); if (!m) return -1; var n = +m[0]; return /mm/i.test(s) ? n / 25.4 : n; }

/* ---------- table ---------- */
function esc(x) { return String(x == null ? "" : x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function dot(f) { try { return finColor(f); } catch (e) { return "#9a9a9a"; } }
function unit(n) {
  try { var u = uq(n, cur.code), i = u.indexOf(" "); return u.slice(i + 1); } catch (e) { return n === 1 ? "pc" : "pcs"; }
}
function cell(map, k, cls) {
  if (!map) return '<div class="gd-c ' + cls + '" role="cell"><span class="gd-no">—</span></div>';
  var n = (map[cur.code] || {})[k] || 0;
  return '<div class="gd-c ' + cls + '" role="cell">' + (n > 0
    ? '<span' + (n < LOW ? ' class="gd-low"' : '') + '><b' + (n > 999 ? ' class="big"' : '') + '>' + n.toLocaleString("en-IN") + '</b> <i>' + unit(n) + '</i>' +
      (n < LOW ? '<em>कम स्टॉक</em>' : '') + '</span>'
    : '<span class="gd-no' + (cls === "p" ? ' gd-soon' : '') + '">' + ZERO[cls] + '</span>') + '</div>';
}
function sel() { return (selSize || "-") + "||" + (selFin || "-"); }

function model() {
  var r = (RAJ || {})[cur.code] || {}, p = (PUN || {})[cur.code] || {};
  var sizes = (cur.sizes || []).slice(), fins = (cur.finishes || []).slice();
  if (!sizes.length) sizes = ["-"]; if (!fins.length) fins = ["-"];
  var total = {}, keys = {}, k;
  [r, p].forEach(function (m) { for (k in m) keys[k] = (keys[k] || 0) + m[k]; });
  /* jo size / finish stock me hai par button me nahi, woh bhi mat chhodo */
  for (k in keys) {
    var a = k.split("||");
    if (sizes.indexOf(a[0]) < 0) sizes.push(a[0]);
    if (fins.indexOf(a[1]) < 0) fins.push(a[1]);
    total[a[1]] = (total[a[1]] || 0) + keys[k];
  }
  if (sizes.length > 1 && sizes.every(function (s) { return s === "-" || num(s) >= 0; }))
    sizes = sizes.map(function (s, i) { return [num(s), i, s]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; });
  /* jis finish ka maal zyada, woh upar — har size me ek hi kram */
  fins = fins.map(function (f, i) { return [total[f] || 0, i, f]; }).sort(function (x, y) { return y[0] - x[0] || x[1] - y[1]; }).map(function (x) { return x[2]; });
  return { sizes: sizes, fins: fins, keys: keys };
}
function html() {
  var M = model(), n = M.sizes.length * M.fins.length, has = Object.keys(M.keys).length;
  var pcol = PUNE_COL === "always" || (PUN && Object.keys(PUN).length > 0);
  var small = n <= SHOW_ALL_UPTO && has > 0, open = S.all || small || n === 1, me = sel(), shown = 0;
  var h = '<div class="gd-r gd-h" role="row"><div class="gd-n" role="columnheader">Live stock</div>' +
    '<div class="gd-c gr" role="columnheader"><span><b>Rajkot</b><i>Godown</i></span></div>' +
    (pcol ? '<div class="gd-c gp" role="columnheader"><span><b>Pune</b><i>Godown</i></span></div>' : '') + '</div>';
  var blank = '<div class="gd-c"></div>' + (pcol ? '<div class="gd-c"></div>' : '');
  function line(s, f, label, on) {
    var k = s + "||" + f;
    return '<div class="gd-r gd-l' + (on ? ' on' : '') + '" role="row" data-s="' + esc(s) + '" data-f="' + esc(f) + '">' +
      '<div class="gd-n" role="cell">' + (f !== "-" ? '<span class="gd-d" style="background:' + dot(f) + '"></span>' : '') + '<span>' + esc(label) + '</span></div>' +
      cell(RAJ, k, "r") + (pcol ? cell(PUN, k, "p") : '') + '</div>';
  }
  M.sizes.forEach(function (s) {
    var L = M.fins.filter(function (f) {
      var k = s + "||" + f;
      return open || M.keys[k] > 0 || (S.touched && k === me);
    });
    if (!L.length) return;
    var z = sizeName(s) || (M.sizes.length > 1 ? { big: "Standard", mm: "" } : null);
    if (z) h += '<div class="gd-r gd-s" role="row"><div class="gd-n" role="rowheader"><span><b>' + esc(z.big) + '</b>' + (z.mm ? ' <i>' + esc(z.mm) + '</i>' : '') + '</span></div>' + blank + '</div>';
    L.forEach(function (f) { shown++; h += line(s, f, f === "-" ? "Standard" : f, s + "||" + f === me && (n > 1)); });
  });
  if (!shown) {
    /* kahin bhi maal nahi: ek hi saaf line */
    h += '<div class="gd-r gd-l gd-all0" role="row"><div class="gd-n" role="cell"><span>' +
      (M.sizes.length > 1 && M.fins.length > 1 ? "All sizes &amp; finishes" : M.sizes.length > 1 ? "All sizes" : "All finishes") + '</span></div>' +
      cell(RAJ, "", "r") + (pcol ? cell(PUN, "", "p") : '') + '</div>';
  }
  if (!small && n > 1)
    h += '<button type="button" class="gd-m" aria-expanded="' + (S.all ? "true" : "false") + '">' +
      (S.all ? (has ? "Show only sizes in stock" : "Show less") : "Show all " + (M.sizes.length > 1 ? "sizes &amp; finishes" : "finishes")) +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>';
  return { h: h, two: pcol };
}

function paint(user) {
  try {
    var pad = document.querySelector("#shBody .sh-pad");
    if (typeof cur === "undefined" || !cur || !pad || (!RAJ && !PUN)) return;
    var el = document.getElementById("gdStk"), fresh = !el || !pad.contains(el);
    if (fresh) {
      el = document.createElement("div"); el.id = "gdStk"; el.setAttribute("role", "table"); el.setAttribute("aria-label", "Live stock by godown");
      var mdl = pad.querySelector(".mdl");
      var hd = pad.querySelector(".pd-hd") || mdl;                                /* pdp.js ne upar ka hissa jod diya ho to uske baad */
      if (hd && hd.parentNode === pad) pad.insertBefore(el, hd.nextSibling); else pad.insertBefore(el, pad.firstChild);
      el.addEventListener("click", tap);
      S = { code: cur.code, el: el, def: sel(), touched: false, all: false, key: "" };
    }
    if (sel() !== S.def) S.touched = true;
    var o = html();
    if (o.h === S.key) return;
    /* upar table lambi-chhoti ho to neeche ke button ungli ke neeche se na khiskein */
    var body = document.getElementById("shBody"), ref = pad.querySelector("#szOpts,#fnOpts");
    var y0 = user === true && ref && !fresh ? ref.getBoundingClientRect().top : null;
    S.key = o.h; el.className = o.two ? "two" : "one"; el.innerHTML = o.h;
    if (y0 !== null) { var d = ref.getBoundingClientRect().top - y0; if (d) body.scrollTop += d; }
  } catch (e) { document.documentElement.classList.remove("gd-on"); }
}
function pick(s, f) {
  if (s !== "-") { var so = [].filter.call(document.querySelectorAll("#szOpts .opt"), function (o) { return o.textContent.trim() === s; })[0]; if (so) so.click(); }
  var i = (cur.finishes || []).indexOf(f), fo = document.querySelectorAll("#fnOpts .opt")[i]; if (i > -1 && fo) fo.click();
}
function tap(e) {
  if (e.target.closest(".gd-m")) {
    S.all = !S.all; paint();
    if (!S.all) { var b = document.getElementById("shBody"), t = S.el.getBoundingClientRect().top - b.getBoundingClientRect().top; if (t < 0) b.scrollTop += t - 12; }
    return;
  }
  var r = e.target.closest(".gd-l[data-f]"); if (!r) return;
  pick(r.getAttribute("data-s"), r.getAttribute("data-f"));
}

/* ---------- look ---------- */
var st = document.createElement("style"); st.id = "aadGodown";
st.textContent =
"html.gd-on #sheet #uStk{display:none!important}" +
"#shBody{overflow-anchor:none}" +
"#gdStk{margin:14px 0 6px;max-width:560px;border:1.5px solid #C8C3B2;border-radius:14px;overflow:hidden;background:#fff;color:#191919;font-family:inherit;-webkit-tap-highlight-color:transparent}" +
"#gdStk .gd-r{display:grid;grid-template-columns:minmax(0,1.48fr) minmax(0,1fr) minmax(0,1fr)}" +
"#gdStk.one .gd-r{grid-template-columns:minmax(0,1.48fr) minmax(0,1fr)}" +
"#gdStk i{font-style:normal}" +
"#gdStk .gd-n{display:flex;align-items:center;gap:9px;padding:6px 6px 6px 13px;min-width:0;box-sizing:border-box}" +
"#gdStk .gd-c{display:flex;align-items:center;justify-content:center;padding:4px 3px;text-align:center;border-left:1px solid #E2DFD4;min-width:0;box-sizing:border-box}" +
/* heading */
"#gdStk .gd-h .gd-n{min-height:60px;background:#F7F5EE;font-size:clamp(14px,4vw,17px);font-weight:700;text-transform:uppercase;letter-spacing:.1px}" +
"#gdStk .gd-h .gd-c{color:#fff;border-left:0}" +
"#gdStk .gd-h .gd-c b{display:block;font-size:clamp(15px,4.4vw,18px);font-weight:700;line-height:1.15;text-transform:uppercase}" +
"#gdStk .gd-h .gd-c i{display:block;font-size:12.5px;font-weight:500;line-height:1.3;margin-top:2px}" +
"#gdStk .gr{background:#0B7A32}#gdStk .gp{background:#185FA5}" +
/* size */
"#gdStk .gd-s{background:#EEE9D7}" +
"#gdStk .gd-s .gd-n{min-height:40px;white-space:nowrap}" +
"#gdStk .gd-s b{font-size:clamp(16px,4.3vw,18px);font-weight:700}" +
"#gdStk .gd-s i{font-size:13.5px;color:#5F5A4B;margin-left:4px;white-space:nowrap}" +
/* finish */
"#gdStk .gd-l{cursor:pointer;background:#fff;transition:background .2s}" +
"#gdStk .gd-l .gd-n{min-height:50px;font-size:clamp(14.5px,3.9vw,17px);font-weight:500;line-height:1.25}" +
"#gdStk .gd-l+.gd-l{border-top:1px solid #E2DFD4}" +
"#gdStk .gd-l.on{background:#FBF1D3;box-shadow:inset 4px 0 0 #C8A84A}" +
"#gdStk .gd-all0{cursor:default}#gdStk .gd-all0 .gd-n{min-height:58px}" +
"#gdStk .gd-l .gd-n span:last-child{overflow-wrap:break-word;min-width:0}" +
"#gdStk .gd-d{flex:0 0 auto;width:18px;height:18px;border-radius:50%;border:1px solid rgba(0,0,0,.28)}" +
"#gdStk .gd-l .gd-c b{font-size:clamp(21px,5.8vw,25px);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}" +
"#gdStk .gd-l .gd-c b.big{font-size:clamp(18px,4.9vw,22px)}" +
"#gdStk .gd-l .gd-c i{font-size:13px;font-weight:500}" +
"#gdStk .gd-c.r{color:#0B7A32}#gdStk .gd-c.p{color:#185FA5}" +
"#gdStk .gd-no{color:#6F6F69;font-size:clamp(13px,3.6vw,15px);font-weight:500;white-space:nowrap}" +
"#gdStk .gd-soon{color:#2F689F;font-size:clamp(12.5px,3.4vw,14.5px);font-weight:600;line-height:1.3;white-space:normal}" +
/* kam maal: number narangi, neeche chhota label */
"#gdStk .gd-l .gd-low b,#gdStk .gd-l .gd-low i{color:#C2500A}" +
"#gdStk .gd-low em{display:block;width:max-content;margin:3px auto 0;padding:1px 8px 2px;border-radius:20px;background:#FDEBDC;color:#A8430A;font-style:normal;font-size:12px;font-weight:700;line-height:1.35}" +
/* sab dikhao */
"#gdStk .gd-m{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:44px;padding:12px 10px;border:0;border-top:1px solid #E2DFD4;background:#F7F5EE;color:#5F5A4B;font-size:13.5px;font-weight:600;line-height:1.2;font-family:inherit;cursor:pointer}" +
"#gdStk .gd-m svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}" +
"#gdStk .gd-m[aria-expanded=true] svg{transform:rotate(180deg)}" +
"#gdStk .gd-m:focus-visible{outline:2px solid #C8A84A;outline-offset:-3px}" +
"@media(hover:hover){#gdStk .gd-l[data-f]:not(.on):hover{background:#FCFAF3}}" +
"@media(prefers-reduced-motion:reduce){#gdStk *{transition:none!important}}";
(document.head || document.documentElement).appendChild(st);
document.documentElement.classList.add("gd-on");

/* ---------- jodna ---------- */
function hook() {
  if (typeof window.refreshPrice !== "function" || window.refreshPrice._gd) return;
  var orig = window.refreshPrice;
  var w = function () { var r = orig.apply(this, arguments); paint(true); return r; };
  w._gd = true; window.refreshPrice = w;
}
hook(); window.addEventListener("load", hook);
new MutationObserver(function () { paint(); }).observe(document.getElementById("shBody"), { childList: true });
load(); setInterval(load, EVERY);
})();
