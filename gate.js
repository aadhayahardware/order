/* AADHAYA — Exclusive range form (gate.js)  27 Dec 2026, Yatin ke kehne par
   Neeche LOCK list wali category ke RATE aur PHOTO tab tak chhupe rehte hain jab tak visitor
   naam, firm, city aur mobile number na bhare. Ek phone par ek hi baar.
   - Entry Supabase me jaati hai (gate_submit → app_gate_entries); app sirf jod sakta hai, padh nahi sakta.
     Accounts app me "App Visitors" → "Pehchaane hue dealers" me naam, firm, city, number dikhta hai.
   - Band rehte waqt rate / photo page me aate hi nahi (P[], IMG[] aur Supabase ke jawab yahin saaf hote hain),
     isliye card, search, home, Quick Order, पूरा सेट, video — har jagah ek saath band.
   - Yeh aam visitor ke liye taala hai. Photo file ka seedha pata ya public view technical aadmi phir bhi khol sakta hai.
   - Yatin ka owner phone (share.js) khula rehta hai.
   Category badalni ho: sirf LOCK list badlo (accounts app wala poora naam). Ek-do item band karne ho: LOCK_CODES.
   Hatana ho to: index.html ke <head> se iski <script> line hata dijiye — sab pehle jaisa. */
(function () {
"use strict";
if (window.AAD_GATE) return;

/* ================= SETTING ================= */
var LOCK = ["Premium Main Door Handles", "Concealed Handles", "Cabinet Handles"];
var LOCK_CODES = [];
var SHOW = { "Premium Main Door Handles": "Premium Main Door", "Concealed Handles": "Concealed Handles", "Cabinet Handles": "Zinc Handles" };
/* =========================================== */

var API = "https://rtgfbovemrxfsiflwmvp.supabase.co/rest/v1/rpc/gate_submit";
var KEY = "sb_publishable_BjpMZA25KLEHoDiX1FYZmA_W_7XBwjN";
var PIC = "gate-lock.svg?v=1";
var PV = !!window.AAD_GATE_PREVIEW;
var K = "aad_gate", GO = "aad_gate_go";
var CACHES = ["aad_dbcat_v3", "aad_vids_v1", "aad_fin_v1"];

function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
function lsj(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function safe(c) { return String(c).replace(/[^A-Za-z0-9._-]/g, "_"); }

var done = lsj(K), open = !!(done && done.id) || !!ls("aad_own");
var LC = {}; /* band codes */

function lockedCat(n) { return LOCK.indexOf(n) > -1; }
function mark(code) { LC[code] = LC[safe(code)] = 1; }
function hide(p, code) { /* ek product ko band karo: naam / size / finish rehte hain, rate / photo nahi */
  mark(code);
  p.priceRows = [];
  p.bestseller = p.featured = p.isNew = false;
  if ("image_url" in p) p.image_url = null;
  if ("image2_url" in p) p.image2_url = null;
}
function isLocked(code, cat) { return lockedCat(cat) || LOCK_CODES.indexOf(code) > -1; }

var G = window.AAD_GATE = {
  on: !open,
  has: function (code) { return !open && !!LC[code]; },
  pic: function (code) { return !open && LC[code] ? PIC : null; },
  /* index.html me P[] bante hi */
  data: function (list) { if (!open) list.forEach(function (p) { if (isLocked(p.code, p.category)) hide(p, p.code); }); },
  /* openSheet se pehle: band item ho to form khole aur true de */
  ask: function (code) { if (!G.has(code)) return false; form(code); return true; }
};

/* ---------- 1. Supabase ke jawab saaf karo ---------- */
function cleanCat(rows) { rows.forEach(function (r) { if (r && r.code && isLocked(r.code, r.category)) hide(r, r.code); }); return rows; }
function cleanRates(rows) { /* ginti wahi rakho (price.js 1000-1000 karke maangta hai), bas rate 0 */
  rows.forEach(function (r) { if (r && LC[r.app_code]) r.sale_rate = 0; }); return rows;
}
function cleanVids(rows) { return rows.filter(function (r) { return !isLocked(r.product_code, r.category); }); }

if (!open) {
  CACHES.slice(0, 2).forEach(function (k, i) { /* pichhli visit ka phone-cache */
    try {
      var c = lsj(k); if (!c) return;
      if (i === 0 && Array.isArray(c.rows)) { cleanCat(c.rows); ls(k, JSON.stringify(c)); }
      if (i === 1 && Array.isArray(c)) ls(k, JSON.stringify(cleanVids(c)));
    } catch (e) {}
  });
  var nf = window.fetch;
  if (nf) window.fetch = function (input, init) {
    var u = typeof input === "string" ? input : (input && input.url) || "";
    var fn = u.indexOf("/v_public_catalog") > -1 ? cleanCat : u.indexOf("/v_public_rates") > -1 ? cleanRates : u.indexOf("/v_public_videos") > -1 ? cleanVids : null;
    var r = nf.call(window, input, init);
    /* My Orders ka Reorder: purane order me band item ho to rate 0 na lage, pehle form khule */
    if (u.indexOf("/rpc/api_order_status") > -1) return r.then(function (res) {
      return res.clone().json().then(function (j) {
        var it = ((j && j.items) || []).filter(function (x) { return LC[x.code]; })[0];
        if (it) { form(it.code); throw new Error("gate"); }
        return res;
      });
    });
    if (!fn) return r;
    return r.then(function (res) {
      if (!res.ok) return res;
      return res.json().then(function (rows) {
        return new Response(JSON.stringify(Array.isArray(rows) ? fn(rows) : rows), { status: 200, headers: { "Content-Type": "application/json" } });
      });
    });
  };
}

/* ---------- 2. style ---------- */
var LOCKSVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.6"/><path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7"/><path d="M12 14.6v2"/></svg>';
var BADGE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23F2D98A' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='5' y='10.5' width='14' height='10' rx='2.6'/%3E%3Cpath d='M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7'/%3E%3C/svg%3E\")";
function tabs(sfx) { return LOCK.map(function (n) { return '.h3-tab[data-h3tab="' + n + '"]' + sfx; }).join(","); }
var css =
  /* icon patti par chhota taala */
  tabs(":before") + "{content:'';position:absolute;top:0;right:8px;width:18px;height:18px;border-radius:50%;background:#1C1A16 " + BADGE + " center/11px no-repeat;z-index:2;box-shadow:0 1px 3px rgba(0,0,0,.25)}" +
  "header.g-scrolled .h3-tab:before{display:none}" +
  /* band product card */
  ".pc.gt-l .bdg,.pc.gt-l .qab{display:none!important}" +
  ".pc.gt-l .pr,.h2-c.gt-l .h2-cp{font-size:0!important;line-height:0!important;color:transparent!important}" +
  ".pc.gt-l .pr>*{display:none!important}" +
  ".pc.gt-l .pr:after,.h2-c.gt-l .h2-cp:after{content:'रेट व फोटो देखें';display:inline-flex;align-items:center;height:26px;padding:0 11px 0 27px;border-radius:999px;font:700 12px/1 var(--u-font,Poppins,system-ui,sans-serif);letter-spacing:0;color:#F2D98A;background:#1C1A16 " + BADGE + " 9px center/13px no-repeat;white-space:nowrap}" +
  ".h2-c.gt-l .h2-add{display:none!important}" +
  /* category page ka banner */
  ".gt-b{display:flex;align-items:center;gap:13px;width:calc(100% - 32px);margin:2px 16px 16px;padding:14px 14px 14px 15px;border:1px solid #E3CF9E;border-radius:18px;background:linear-gradient(120deg,#FFFDF6,#FBF1D6 60%,#F3E2B4);color:#1C1A16;text-align:left;font-family:inherit;cursor:pointer;box-shadow:0 6px 18px rgba(90,70,20,.10)}" +
  ".gt-b:active{transform:scale(.985)}" +
  ".gt-b i{flex:0 0 44px;height:44px;border-radius:50%;background:#1C1A16;color:#F2D98A;display:flex;align-items:center;justify-content:center}.gt-b i svg{width:22px;height:22px}" +
  ".gt-b b{display:block;font-size:15px;font-weight:800;line-height:1.25}.gt-b small{display:block;font-size:12.5px;line-height:1.4;color:#5C5133;margin-top:2px}" +
  ".gt-b em{margin-left:auto;flex:0 0 auto;font-style:normal;font-weight:800;font-size:13px;background:#1C1A16;color:#F2D98A;border-radius:999px;padding:10px 15px}" +
  /* form */
  "#gt{position:fixed;inset:0;z-index:9990;display:flex;align-items:flex-end;justify-content:center;visibility:hidden;font-family:var(--u-font,Poppins,system-ui,sans-serif)}" +
  "#gt.on{visibility:visible}" +
  "#gt .gt-bg{position:absolute;inset:0;background:rgba(16,13,6,.55);opacity:0;transition:opacity .22s}" +
  "#gt.on .gt-bg{opacity:1}" +
  "#gt form{position:relative;width:100%;max-width:480px;max-height:94vh;max-height:94dvh;overflow:auto;-webkit-overflow-scrolling:touch;background:#FFFDF8;color:#1C1A16;border-radius:24px 24px 0 0;padding:20px 20px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -14px 44px rgba(0,0,0,.28);transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.85,.25,1)}" +
  "#gt.on form{transform:none}" +
  "@media(min-width:700px){#gt{align-items:center}#gt form{border-radius:24px}}" +
  "@media(prefers-reduced-motion:reduce){#gt form,#gt .gt-bg{transition:none}}" +
  "#gt .gt-x{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:50%;background:#F3EEE0;color:#1C1A16;font-size:17px;cursor:pointer}" +
  "#gt .gt-h{display:flex;gap:13px;align-items:center;padding-right:50px}" +
  "#gt .gt-h i{flex:0 0 50px;height:50px;border-radius:50%;background:#1C1A16;color:#F2D98A;display:flex;align-items:center;justify-content:center}#gt .gt-h i svg{width:25px;height:25px}" +
  "#gt .gt-o{font-size:11.5px;font-weight:800;letter-spacing:.06em;color:#8A6D25}" +
  "#gt h3{margin:1px 0 0;font-size:20px;font-weight:800;line-height:1.2;letter-spacing:-.01em;color:#1C1A16}" +
  "#gt p{margin:13px 0 4px;font-size:14px;line-height:1.5;color:#4A4232}" +
  "#gt label{display:block;margin-top:11px;font-size:13px;font-weight:700;color:#3B3322}" +
  "#gt input{display:block;width:100%;height:50px;margin-top:5px;padding:0 14px;border:1.5px solid #DDD2B6;border-radius:13px;background:#fff;color:#1C1A16;font-family:inherit;font-size:16px;font-weight:600;outline:0;-webkit-appearance:none;appearance:none}" +
  "#gt input:focus{border-color:#B8963A;box-shadow:0 0 0 3px rgba(200,168,74,.22)}" +
  "#gt input.er{border-color:#C6392C}" +
  "#gt .gt-m{display:flex;align-items:center;gap:8px}#gt .gt-m span{flex:0 0 auto;margin-top:5px;height:50px;display:flex;align-items:center;padding:0 12px;border-radius:13px;background:#F3EEE0;font-size:15px;font-weight:700;color:#3B3322}" +
  "#gt .gt-e{display:block;min-height:0;font-size:12.5px;font-weight:600;color:#B22E22;margin-top:4px}#gt .gt-e:empty{display:none}" +
  "#gt .gt-go{width:100%;min-height:54px;margin-top:17px;border:0;border-radius:15px;background:#1C1A16;color:#F2D98A;font-family:inherit;font-size:16.5px;font-weight:800;line-height:1.2;cursor:pointer}" +
  "#gt .gt-go:active{transform:scale(.985)}#gt .gt-go[disabled]{opacity:.65}" +
  "#gt .gt-n{margin-top:11px;font-size:12px;line-height:1.5;color:#6B6455;text-align:center}";
if (!open) {
  var st = document.createElement("style"); st.id = "aad-gate"; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
}

/* ---------- 3. cards + banner ---------- */
function codeOf(el) {
  var c = el.getAttribute("data-h2code") || el.getAttribute("data-code"); if (c) return c;
  var m = (el.getAttribute("onclick") || "").match(/openSheet\('([^']+)'\)/); return m ? m[1] : "";
}
function each(sel, fn) { [].forEach.call(document.querySelectorAll(sel), fn); }
function paint() {
  each(".pc:not(.gt-l),.h2-c:not(.gt-l)", function (el) { if (LC[codeOf(el)]) el.classList.add("gt-l"); });
  each("#uqList .u-qr:not(.gt-l)", function (el) {
    if (!LC[codeOf(el)]) return; el.classList.add("gt-l");
    var t = el.querySelector(".u-q2"); if (t) t.textContent = t.textContent.replace("On enquiry", "रेट व फोटो: नाम-नंबर भरकर");
    var a = el.querySelector(".u-qadd"); if (a) a.textContent = "देखें";
  });
  var c = document.getElementById("content"), h = c && c.querySelector(".sec h2");
  var name = h ? h.textContent.trim() : "", old = c && c.querySelector(".gt-b");
  var home = document.body.classList.contains("u-home");
  if (h && !home && lockedCat(name)) {
    if (old) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "gt-b";
    b.innerHTML = "<i>" + LOCKSVG + "</i><span><b>Exclusive range</b><small>रेट और फोटो देखने के लिए बस एक बार नाम-नंबर भरें</small></span><em>देखें</em>";
    b.onclick = function () { form("", name); };
    var sec = h.closest(".sec"); sec.parentNode.insertBefore(b, sec.nextSibling);
  } else if (old) old.remove();
}

/* ---------- 4. form ---------- */
var box = null, want = {}, pushed = false, busy = false;
var F = [
  ["name", "aad_name", "आपका नाम · Your name", 'autocomplete="name" autocapitalize="words" maxlength="60"', "अपना नाम लिखें"],
  ["firm", "aad_firm", "फर्म / दुकान का नाम · Firm name", 'autocomplete="organization" autocapitalize="words" maxlength="80"', "फर्म या दुकान का नाम लिखें"],
  ["city", "aad_city", "शहर · City", 'autocomplete="address-level2" autocapitalize="words" maxlength="60"', "शहर का नाम लिखें"],
  ["mob", "aad_mob", "मोबाइल नंबर · Mobile number", 'type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="16"', "10 अंक का सही मोबाइल नंबर लिखें"]
];
function digits(v) { v = String(v || "").replace(/\D/g, ""); if (v.length === 12 && v.indexOf("91") === 0) v = v.slice(2); if (v.length === 11 && v.charAt(0) === "0") v = v.slice(1); return v; }
function good(k, v) { return k === "mob" ? /^[6-9]\d{9}$/.test(digits(v)) && !/^(\d)\1{9}$/.test(digits(v)) : String(v || "").trim().length > 1; }

function build() {
  box = document.createElement("div"); box.id = "gt"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "gtT");
  box.innerHTML = '<div class="gt-bg"></div><form novalidate>' +
    '<button type="button" class="gt-x" aria-label="बंद करें">✕</button>' +
    '<div class="gt-h"><i>' + LOCKSVG + '</i><div><div class="gt-o">Exclusive range</div><h3 id="gtT"></h3></div></div>' +
    '<p>रेट और फोटो देखने के लिए अपनी जानकारी भरें। बस एक बार, फिर सब खुला रहेगा।</p>' +
    F.map(function (f, i) {
      var inp = '<input id="gt_' + f[0] + '" name="' + f[0] + '" ' + f[3] + ' enterkeyhint="' + (i < 3 ? "next" : "go") + '" aria-describedby="gt_e_' + f[0] + '">';
      return '<label for="gt_' + f[0] + '">' + f[2] + "</label>" + (f[0] === "mob" ? '<div class="gt-m"><span>+91</span>' + inp + "</div>" : inp) + '<span class="gt-e" id="gt_e_' + f[0] + '" role="alert"></span>';
    }).join("") +
    '<span class="gt-e" id="gt_e_all" role="alert"></span>' +
    '<button type="submit" class="gt-go">रेट और फोटो देखें</button>' +
    '<div class="gt-n">आपकी जानकारी Aadhaya Hardware के पास सुरक्षित रहेगी। हमारी टीम इसी नंबर पर आपसे बात कर सकती है।</div></form>';
  document.body.appendChild(box);
  F.forEach(function (f, i) {
    var el = inp(f[0]); el.value = f[0] === "mob" ? digits(ls(f[1])) : ls(f[1]) || "";
    el.addEventListener("input", function () { err(f[0], ""); });
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" && i < 3) { e.preventDefault(); inp(F[i + 1][0]).focus(); } });
    el.addEventListener("focus", function () { setTimeout(function () { try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} }, 280); });
  });
  box.querySelector(".gt-bg").onclick = box.querySelector(".gt-x").onclick = close;
  box.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); send(); });
}
function inp(k) { return document.getElementById("gt_" + k); }
function err(k, m) { var e = document.getElementById("gt_e_" + k); if (e) e.textContent = m; var i = inp(k); if (i) { i.classList.toggle("er", !!m); i.setAttribute("aria-invalid", m ? "true" : "false"); } }
function catOf(code) { try { for (var i = 0; i < P.length; i++) if (P[i].code === code) return P[i].category; } catch (e) {} return ""; }
function nameOf(code) { try { for (var i = 0; i < P.length; i++) if (P[i].code === code) return P[i].name; } catch (e) {} return ""; }

function form(code, cat) {
  if (!box) build();
  want = { code: code || "", cat: cat || catOf(code) };
  document.getElementById("gtT").textContent = (code && nameOf(code)) || SHOW[want.cat] || want.cat || "Aadhaya Hardware";
  err("all", "");
  if (!box.classList.contains("on")) {
    try { history.pushState({ gt: 1 }, ""); pushed = true; } catch (e) {}
    void box.offsetWidth; box.classList.add("on");
    document.documentElement.style.overflow = "hidden";
  }
  if (!PV) try { track("exclusive_form_open", { item_category: want.cat, item_id: code || "" }); } catch (e) {}
}
function shut() { if (!box) return; box.classList.remove("on"); document.documentElement.style.overflow = ""; try { document.activeElement.blur(); } catch (e) {} }
function close() { if (busy) return; if (pushed) { pushed = false; try { history.back(); return; } catch (e) {} } shut(); }
window.addEventListener("popstate", function () { if (box && box.classList.contains("on")) { pushed = false; shut(); } });
document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box && box.classList.contains("on")) { e.stopPropagation(); close(); } }, true);

function vid() { /* visits.js wala hi visitor id */
  var v = ls("aad_vid"); if (v && v.length > 7) return v;
  var c = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"; v = "";
  for (var i = 0; i < 20; i++) v += c[Math.floor(Math.random() * c.length)];
  ls("aad_vid", v); return v;
}
function send() {
  if (busy) return;
  var val = {}, bad = null;
  F.forEach(function (f) { var v = inp(f[0]).value; val[f[0]] = f[0] === "mob" ? digits(v) : v.trim(); var ok = good(f[0], v); err(f[0], ok ? "" : f[4]); if (!ok && !bad) bad = f[0]; });
  if (bad) { inp(bad).focus(); return; }
  var go = box.querySelector(".gt-go"), txt = go.textContent;
  busy = true; go.disabled = true; go.textContent = "खुल रहा है…"; err("all", "");
  var stop = function (m, k) { busy = false; go.disabled = false; go.textContent = txt; err(k || "all", m); if (k) inp(k).focus(); };
  var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 15000);
  fetch(API, { method: "POST", signal: ac ? ac.signal : undefined, headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p: { vid: vid(), name: val.name, city: val.city, firm: val.firm, mob: val.mob, item: want.code || want.cat, ref: ls("aad_ref"),
      device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || "") ? "mobile" : "desktop", test: PV ? "1" : "" } }) })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (j) {
      clearTimeout(tm);
      if (j && j.ok) return unlock(j.id, val);
      var f = F.filter(function (x) { return x[0] === (j && j.why); })[0];
      stop(f ? f[4] : "अभी नहीं खुल पाया। थोड़ी देर बाद दोबारा दबाएँ, या हमें WhatsApp करें।", f && f[0]);
    })
    .catch(function () { clearTimeout(tm); stop("इंटरनेट नहीं चल रहा। नेट देखकर दोबारा दबाएँ।"); });
}
function unlock(id, val) {
  ls(K, JSON.stringify({ id: id, t: Date.now() }));
  F.forEach(function (f) { ls(f[1], val[f[0]]); }); /* cart ka form bhi bhara milega; visits.js naam saath bhejta hai */
  CACHES.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); /* chhupe rate / photo wala cache hatao */
  try { sessionStorage.setItem(GO, JSON.stringify(want)); } catch (e) {}
  if (!PV) try { track("generate_lead", { method: "exclusive_form", item_category: want.cat }); } catch (e) {}
  location.reload();
}

/* form ke baad page naya khulta hai: jo dekhna tha wahi seedha kholo */
function resume() {
  var w = null; try { w = JSON.parse(sessionStorage.getItem(GO) || "null"); sessionStorage.removeItem(GO); } catch (e) {}
  if (!w || !open) return;
  var n = 0, t = setInterval(function () {
    var ok = false; try { ok = P.some(function (p) { return w.code ? p.code === w.code : p.category === w.cat; }); } catch (e) {}
    if (!ok && ++n < 60) return;
    clearInterval(t); if (!ok) return;
    try { enterApp(w.cat || catOf(w.code)); } catch (e) {}
    if (w.code) try { openSheet(w.code); } catch (e) {}
    try { toast("✓ रेट और फोटो खुल गए"); } catch (e) {}
  }, 150);
}

/* ---------- 5. jodna ---------- */
if (open) { window.addEventListener("load", resume); return; }
/* Quick Order: band item chuna to pehle form */
document.addEventListener("click", function (e) {
  var t = e.target && e.target.closest ? e.target.closest("#uqList [data-code]") : null; if (!t) return;
  var c = t.getAttribute("data-code");
  if (G.has(c)) { e.preventDefault(); e.stopPropagation(); form(c); }
}, true);
var start = function () { paint(); new MutationObserver(paint).observe(document.body, { childList: true, subtree: true }); };
if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
