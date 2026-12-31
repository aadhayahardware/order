/* AADHAYA order app — 4 bhaashaayein: English, हिंदी, ગુજરાતી, मराठी (lang.js) v1 · 31 Dec 2026
   Yatin: "बस ये चारों ही कर दो ना", "यूजर अपने हिसाब से सेट कर सके कौन सी लैंग्वेज चाहिए".
   - Search box ke andar daayein "भाषा" button. Jo chuna, wo us phone me yaad rehta hai (localStorage aad_lang).
   - Kisi ne kuch nahi chuna to app bilkul pehle jaisa: koi shabd nahi badalta, koi extra file nahi aati.
   - Shabdon ki file sirf chuni hui bhaasha ki aati hai: lang-hi.js / lang-gu.js / lang-mr.js / lang-en.js.
   - Item ke naam, code, size, finish aur WhatsApp par jaane wala order English me hi rehta hai.
   - Sirf dikhne wala shabd badalta hai. App ka asli data, cart, rate, order kuch nahi badalta; app ki doosri files
     jab likha hua padhti hain (textContent) to unhe asli English hi milta hai, isliye unme koi badlaav nahi.
   Naya shabd jodna ho: order-app-preview/languages/source me ui.txt, phir node build.js, aur neeche V badhaiye.
   Hatana ho to: index.html se iski <script> line hata dijiye — bas. */
(function () {
"use strict";
var W = window, D = document, H = D.documentElement, KEY = "aad_lang", V = "1";
var NAMES = { hi: ["हिंदी", "Hindi"], gu: ["ગુજરાતી", "Gujarati"], mr: ["मराठी", "Marathi"], en: ["English", ""] }, ORDER = ["en", "hi", "gu", "mr"];
var L = null, cur = "", want = "", pick = "", late = false;

function saved() { try { var v = localStorage.getItem(KEY); return NAMES.hasOwnProperty(v) ? v : ""; } catch (e) { return ""; } }
function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function norm(s) { return s.replace(/\s+/g, " ").trim(); }

/* ---------- shabd → chuni hui bhaasha ---------- */
var CA = new Map(), LET = /[A-Za-z\u0900-\u097F]/, IND = /[\u0900-\u0AFF]/;
function compile(o) {
  if (o.P) return o;
  o.P = o.p.map(function (r) { return [new RegExp(r[0], "i"), r[1]]; });
  o.T = o.d.map(function (r) { return [new RegExp(r[0]), r[1]]; });
  o.ind = IND.test(o.n);
  return o;
}
function fill(tpl, m) {
  var bad = false;
  var out = tpl.replace(/\{([a-zA-Z]?)(\d)\}/g, function (x, k, i) {
    var v = m[+i] || "", q;
    if (k === "u") return /^set/i.test(v) ? L.u[1] : L.u[0];
    if (k === "m") return L.m["janfebmaraprmayjunjulaugsepoctnovdec".indexOf(v.slice(0, 3).toLowerCase()) / 3] || v;
    if (k === "t") return core(v, 1) || v;
    if (k === "l") return v.replace(/ (?:and|&) /g, L.and);
    if (k === "d" || k === "D") { q = v.toLowerCase(); if (has(L.q, q)) return L.q[q]; if (k === "D") bad = true; return v + "."; }
    return v;
  });
  return bad ? null : out;
}
function hit(list, s) {
  for (var i = 0; i < list.length; i++) { var m = s.match(list[i][0]); if (m) { var r = fill(list[i][1], m); if (r !== null) return r; } }
  return null;
}
function core(s, deep) {
  if (!LET.test(s)) return null;
  var k = s.toLowerCase(), r, m;
  if (has(L.x, k)) return L.x[k];
  if (has(L.q, k)) return L.q[k];
  if ((r = hit(L.P, s)) !== null) return r;
  if (s.length > 24 && L.T.length && (r = hit(L.T, s)) !== null) return r;
  if (s.indexOf(" \u00b7 ") > 0) {
    var any = false, a = s.split(" \u00b7 ").map(function (x) { var t = core(x, 0); if (t === null) return x; any = true; return t; });
    return any ? a.join(" \u00b7 ") : null;
  }
  if (deep < 1 && (m = s.match(/^(.*?)([.,:!\u2026]+)$/)) && (r = core(m[1], 1)) !== null) return r + (m[2] === "." ? L.end : m[2]);
  if (deep < 2 && (m = s.match(/^([^A-Za-z0-9₹\u0900-\u097F]*)([\s\S]*?)([^A-Za-z0-9\u0900-\u097F]*)$/)) && m[2] && (m[1] || m[3])) {
    r = core(m[2], 2); if (r !== null) return m[1].replace(/^[\uDC00-\uDFFF]\s*/, "") + r + m[3].replace(/\.$/, L.end);   /* akela aadha emoji (\uFFFD) hata do */
  }
  return null;
}
function tr(v) {
  if (!L) return null;
  var c = CA.get(v); if (c !== undefined) return c;
  var s = norm(v), t = null;
  if (s) {
    try { t = core(s, 0); } catch (e) { t = null; }
    if (t !== null) { var a = /^\s*/.exec(v)[0], z = /\s*$/.exec(v)[0]; t = (t.charAt(0) === "," ? "" : a) + t + z; if (t === v) t = null; }
  }
  if (CA.size > 6000) CA.clear();
  CA.set(v, t); return t;
}

/* ---------- page par likhe shabd: asli English hamesha yaad (WM), dikhta chuna hua ---------- */
var WM = new WeakMap(), AT = new WeakMap(), ATTR = ["placeholder", "title", "aria-label"];
var OFF = { SCRIPT: 1, STYLE: 1, svg: 1, NOSCRIPT: 1, HEAD: 1, TEXTAREA: 1, OPTION: 1, IFRAME: 1, VIDEO: 1 };
var SKIP = { landing: 1, heroWrap: 1, chips: 1, oshP: 1, lgS: 1, lgB: 1 };
function skip(e) { return !!(OFF[e.nodeName] || (e.id && SKIP[e.id]) || (e.classList && e.classList.contains("opt"))); }
function within(e) { for (; e && e.nodeType === 1; e = e.parentNode) if (skip(e)) return true; return false; }
function text(n) {
  var v = n.data, r = WM.get(n), o = v;
  if (r) {
    if (v === r.t) { if (r.l === cur) return; o = r.o; }
    else if (D.readyState === "loading" && v.length > r.t.length && v.slice(0, r.t.length) === r.t) o = r.o + v.slice(r.t.length);
  }
  var t = tr(o);
  if (t === null) { if (r) { WM.delete(n); if (v !== o) n.data = o; } return; }
  WM.set(n, { o: o, t: t, l: cur });
  if (t !== v) n.data = t;
  var p = n.parentNode; if (L.ind && p && p.nodeType === 1 && !p.hasAttribute("data-l")) p.setAttribute("data-l", "");
}
function attr(e, a) {
  if (a === "aria-label" && !late) return;
  if (a === "placeholder" ? false : OFF[e.nodeName]) return;
  var v = e.getAttribute(a), R = AT.get(e), r = R && R[a], o = v;
  if (v === null) return;
  if (r && v === r.t) { if (r.l === cur) return; o = r.o; }
  var t = tr(o);
  if (t === null) { if (r) { delete R[a]; if (v !== o) e.setAttribute(a, o); } return; }
  if (!R) AT.set(e, R = {});
  R[a] = { o: o, t: t, l: cur };
  if (t !== v) e.setAttribute(a, t);
}
function attrs(e) { for (var i = 0; i < 3; i++) if (e.hasAttribute(ATTR[i])) attr(e, ATTR[i]); }
var seen = null;
function walk(n) {
  if (n.nodeType === 3) { text(n); return; }
  if (n.nodeType !== 1 || (seen && seen.has(n))) return;
  if (n.nodeName === "TEXTAREA") attrs(n);
  if (skip(n)) return;
  if (seen) seen.add(n);
  attrs(n);
  for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
}
var mo = W.MutationObserver ? new MutationObserver(function (rs) {
  if (!L) return;
  seen = new Set();
  for (var i = 0; i < rs.length; i++) {
    var r = rs[i];
    if (r.type === "childList") for (var j = 0; j < r.addedNodes.length; j++) {
      var n = r.addedNodes[j], p = n.parentNode;
      if ((n.nodeType === 1 || n.nodeType === 3) && p && !seen.has(n) && !within(p)) walk(n);
    }
    else if (r.type === "characterData") { if (r.target.nodeType === 3 && !within(r.target.parentNode)) text(r.target); }
    else if (!within(r.target.parentNode)) attr(r.target, r.attributeName);
  }
  seen = null;
  mo.takeRecords();                                   /* apne hi badlaav dobara mat dekho */
}) : null;

/* app ki doosri files likha hua padhen to unhe asli shabd mile */
var patched = false;
function patch() {
  if (patched) return; patched = true;
  var np = Node.prototype, a = Object.getOwnPropertyDescriptor(np, "textContent");
  var ep = Element.prototype, b = Object.getOwnPropertyDescriptor(ep, "innerHTML");
  function may(s) { return !!(L && s && (!L.ind || IND.test(s))); }
  function one(n) { var r = WM.get(n), v = n.data; return r && r.t === v ? r.o : v; }
  function raw(n) {
    var t = n.nodeType, s = "";
    if (t === 3) return one(n);
    for (var c = n.firstChild; c; c = c.nextSibling) { t = c.nodeType; if (t === 1 || t === 3) s += raw(c); else if (t === 4) s += c.data; }
    return s;
  }
  if (a && a.get && a.configurable) Object.defineProperty(np, "textContent", { configurable: true, enumerable: a.enumerable, set: a.set, get: function () {
    var s = a.get.call(this), t = this.nodeType;
    return may(s) && (t === 1 || t === 3 || t === 11) ? raw(this) : s;
  } });
  function back(x, y) {                                /* x = page wala, y = uski nakal */
    if (x.nodeType === 3) { y.data = one(x); return; }
    if (x.nodeType !== 1) return;
    y.removeAttribute("data-l");
    var R = AT.get(x); if (R) for (var k in R) if (x.getAttribute(k) === R[k].t) y.setAttribute(k, R[k].o);
    for (var c = x.firstChild, d = y.firstChild; c && d; c = c.nextSibling, d = d.nextSibling) back(c, d);
  }
  if (b && b.get && b.configurable) Object.defineProperty(ep, "innerHTML", { configurable: true, enumerable: b.enumerable, set: b.set, get: function () {
    var s = b.get.call(this); if (!may(s)) return s;
    try { var y = this.cloneNode(true); back(this, y); return b.get.call(y); } catch (e) { return s; }
  } });
}

/* ---------- bhaasha chalu ---------- */
function on(c) {
  var o = (W.AAD_WORDS || {})[c]; if (!o) return false;
  L = compile(o); cur = want = c; CA.clear(); patch();
  H.lang = c; H.setAttribute("translate", "no"); H.classList.toggle("l-ind", L.ind);
  if (!D.querySelector('meta[name="google"]')) { var m = D.createElement("meta"); m.name = "google"; m.content = "notranslate"; (D.head || H).appendChild(m); }
  css("aadLangC", '.pc.gt-l .pr:after,.h2-c.gt-l .h2-cp:after{content:"' + L.see + '"!important}' + (has(L.x, "remove") ? '.citem .cq .del:after{content:"' + L.x.remove + '"!important;letter-spacing:normal}' : ""));
  if (D.body) walk(D.body);
  if (mo) { mo.disconnect(); mo.observe(H, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR }); }
  label(); mark();
  return true;
}
function load(c, bad) {
  want = c;
  if (on(c)) { done(c); return; }
  var s = D.createElement("script"); s.src = "lang-" + c + ".js?v=" + V;
  s.onerror = function () { s.remove(); want = cur; if (bad) bad(); };
  (D.head || H).appendChild(s);
}
function choose(c) { pick = c; busy(c); load(c, function () { pick = ""; busy(""); note(); }); }
function done(c) {                                    /* chuna hua yaad rakho, khaana band karo */
  if (pick !== c) return; pick = "";
  try { localStorage.setItem(KEY, c); } catch (e) {}
  busy(""); setTimeout(close, 160);
}
function css(id, t) { var s = D.getElementById(id); if (!s) { s = D.createElement("style"); s.id = id; (D.head || H).appendChild(s); } s.textContent = t; }

/* ---------- chunne ka button aur khaana ---------- */
var GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3Z"/></svg>';
var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
var TITLE = { "": ["भाषा चुनें", "Choose language"], en: ["Choose language", ""], hi: ["भाषा चुनें", ""], gu: ["ભાષા પસંદ કરો", ""], mr: ["भाषा निवडा", ""] };
var btn = null, box = null, back0 = null;
function label() {
  if (!btn) return;
  btn.lastChild.textContent = cur ? NAMES[cur][0] : "भाषा";
  btn.setAttribute("aria-label", "भाषा · Language" + (cur ? ": " + NAMES[cur][0] : ""));
}
function button() {
  if (btn && btn.isConnected) return;
  var s = D.querySelector("header .search"); if (!s) return;
  btn = D.createElement("button"); btn.type = "button"; btn.id = "lgB"; btn.setAttribute("aria-haspopup", "dialog");
  btn.innerHTML = GLOBE + "<span></span>";
  btn.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); open(); });
  s.appendChild(btn); label();
}
function build() {
  box = D.createElement("div"); box.id = "lgS";
  box.innerHTML = '<div class="lg-p" role="dialog" aria-modal="true" aria-labelledby="lgT"><div class="lg-h"><b id="lgT"></b><small></small><button type="button" class="lg-x" aria-label="बंद करें · Close">\u2715</button></div>' +
    '<div class="lg-l" role="radiogroup" aria-labelledby="lgT">' + ORDER.map(function (c) {
      return '<button type="button" role="radio" class="lg-o" data-c="' + c + '" lang="' + c + '"><span>' + NAMES[c][0] + (NAMES[c][1] ? "<em>" + NAMES[c][1] + "</em>" : "") + "</span><i>" + TICK + "</i></button>";
    }).join("") + '</div><div class="lg-n" role="status"></div></div>';
  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.closest(".lg-x")) { close(); return; }
    var o = e.target.closest(".lg-o"); if (!o) return;
    var c = o.getAttribute("data-c"); if (c === cur) { close(); return; }
    choose(c);
  });
  box.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    var all = [].slice.call(box.querySelectorAll("button")), i = all.indexOf(D.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); var op = [].slice.call(box.querySelectorAll(".lg-o")), k = op.indexOf(D.activeElement); op[(k + (e.key === "ArrowDown" ? 1 : op.length - 1) + op.length) % op.length].focus(); }
    if (e.key === "Tab") { e.preventDefault(); all[(i + (e.shiftKey ? all.length - 1 : 1)) % all.length].focus(); }
  });
  D.body.appendChild(box);
}
function mark() {
  if (!box) return;
  var t = TITLE[cur] || TITLE[""];
  box.querySelector("#lgT").textContent = t[0]; box.querySelector("small").textContent = t[1];
  [].forEach.call(box.querySelectorAll(".lg-o"), function (o) { var y = o.getAttribute("data-c") === cur; o.classList.toggle("on", y); o.setAttribute("aria-checked", y ? "true" : "false"); });
}
function busy(c) { if (box) [].forEach.call(box.querySelectorAll(".lg-o"), function (o) { o.classList.toggle("wait", o.getAttribute("data-c") === c); }); if (box) box.querySelector(".lg-n").textContent = ""; }
function note() { if (box) box.querySelector(".lg-n").textContent = "इंटरनेट देखकर दोबारा दबाएँ · Check internet and try again"; }
function open() {
  if (!box) build(); busy(""); mark(); back0 = D.activeElement;
  void box.offsetWidth; box.classList.add("on");
  var f = box.querySelector(".lg-o.on") || box.querySelector(".lg-o"); try { f.focus({ preventScroll: true }); } catch (e) {}
}
function close() { if (!box) return; box.classList.remove("on"); try { (back0 && back0.isConnected && back0.id !== "q" ? back0 : btn).focus({ preventScroll: true }); } catch (e) {} }

css("aadLang",
  "header .search #q{min-width:0;text-overflow:ellipsis}" +
  "#lgB{flex:none;display:inline-flex;align-items:center;gap:5px;height:34px;margin:0 -7px 0 0;padding:0 11px 0 9px;border:1px solid #E6D9B4;border-radius:999px;background:#FBF6E8;color:#4A3E1E;font:700 12.5px/1.5 var(--u-font,Inter,system-ui,sans-serif);letter-spacing:normal;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
  "#lgB svg{width:16px;height:16px;flex:none;color:#A8862F}#lgB:active{background:#F3E9CC}" +
  "#lgB:focus-visible,#lgS button:focus-visible{outline:2px solid #B8963A;outline-offset:2px}" +
  "#lgS{position:fixed;inset:0;z-index:9980;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,16,8,.46);opacity:0;visibility:hidden;transition:opacity .2s,visibility 0s .2s;font-family:var(--u-font,Inter,system-ui,sans-serif);letter-spacing:normal;color:#1C1A16;touch-action:none}" +
  "#lgS.on{opacity:1;visibility:visible;transition:opacity .2s}" +
  "#lgS .lg-p{width:100%;max-width:460px;max-height:92vh;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;box-sizing:border-box;background:#fff;border-radius:24px 24px 0 0;padding:20px 18px 20px;padding-bottom:calc(20px + env(safe-area-inset-bottom));transform:translateY(24px);transition:transform .24s cubic-bezier(.2,.8,.2,1)}" +
  "#lgS.on .lg-p{transform:none}" +
  "#lgS .lg-h{display:flex;align-items:center;gap:9px;margin:0 2px 14px}#lgS .lg-h b{font-size:19px;font-weight:800;line-height:1.5}#lgS .lg-h small{font-size:13px;color:#6F6756;line-height:1.5;padding-top:2px}" +
  "#lgS .lg-x{margin-left:auto;width:40px;height:40px;border:0;border-radius:50%;background:#F5F1E7;color:#4A4232;font-size:15px;cursor:pointer;flex:none}" +
  "#lgS .lg-l{display:grid;gap:10px}" +
  "#lgS .lg-o{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:60px;padding:8px 16px 8px 18px;border:1.5px solid #ECE4D0;border-radius:16px;background:#fff;color:#1C1A16;font:700 18px/1.5 var(--u-font,Inter,system-ui,sans-serif);text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:border-color .15s,background .15s}" +
  "#lgS .lg-o em{font-style:normal;font-weight:500;font-size:13px;color:#6F6756;margin-left:10px}" +
  "#lgS .lg-o i{width:24px;height:24px;border-radius:50%;border:1.5px solid #D9CFB5;display:flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box}#lgS .lg-o i svg{width:14px;height:14px;opacity:0}" +
  "#lgS .lg-o.on{border-color:#B8963A;background:#FBF6E8}#lgS .lg-o.on i{background:#A8862F;border-color:#A8862F}#lgS .lg-o.on i svg{opacity:1}" +
  "#lgS .lg-o.wait{opacity:.55}#lgS .lg-o.wait i{border-color:#A8862F;border-right-color:transparent;animation:lgR .7s linear infinite}@keyframes lgR{to{transform:rotate(1turn)}}" +
  "#lgS .lg-n{font-size:13px;color:#A33A2A;line-height:1.5;margin:0 4px}#lgS .lg-n:not(:empty){margin-top:12px}" +
  "@media(max-width:379px){#lgB{padding:0 10px}#lgB svg{display:none}}" +
  "@media(min-width:700px){#lgS{align-items:center}#lgS .lg-p{border-radius:24px}}" +
  "@media(prefers-reduced-motion:reduce){#lgS,#lgS .lg-p{transition:none}}" +
  /* Hindi, Gujarati, Marathi: akshar jude rahen, matra kate nahi, aur "₹65 से" ka kram */
  ".l-ind [data-l]{letter-spacing:normal!important}" +
  ".l-ind .pc .pr .u-from,.l-ind .u-pfrom .u-l{order:1}.l-ind .pc .pr s,.l-ind .u-pfrom s{order:2}.l-ind .pc .pr em,.l-ind .u-pfrom em{order:3}.l-ind .pc .pr:after,.l-ind .u-pfrom .u-n{order:4}"
);

W.AAD_LANG = {
  ready: function (c) { if (c === want && on(c)) done(c); },
  open: open, tr: function (s) { return tr(String(s)); }, get lang() { return cur; }
};

/* khulte hi: chuni hui bhaasha ke shabd pehle, phir page — isliye English jhalakti nahi */
want = saved();
if (want) {
  if (D.readyState === "loading") D.write('<script src="lang-' + want + ".js?v=" + V + '"><\/script>');
  else load(want);
}
function start() { button(); }
if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
W.addEventListener("load", function () {
  start(); late = true;
  if (L && D.body) walk(D.body); else if (want) load(want);           /* pehli baar file na aayi ho to ek baar aur */
  var h = W.hayOf;                                    /* search: apni bhaasha me likha range ka naam bhi mile */
  if (typeof h === "function") W.hayOf = function (p) { var s = h(p), c = L && L.ind ? tr(String(p.category)) : null; return c ? s + " " + c.toLowerCase() : s; };
});
})();
