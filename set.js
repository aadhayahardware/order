/* AADHAYA — Poora Set (set.js) v1 — PREVIEW
   Product page ke neeche "पूरा सेट": usi FINISH aur milte-julte LOOK wale saathi products,
   aur ek tap me poora set order me.
   - Finish: dealer jo finish chunta hai (Rose Gold, Z. Black, Satin…) usi rang ke saathi aate hain.
   - Look: naam / design shabd (Fluted, Capsule, Square, Arch…), shape (square ya round) aur
     material (SS / Zinc / Aluminium) milaakar sabse milta-julta design chunta hai.
   - Saathi: Mortise handle → Lock body + Cylinder + Kadi + Door stopper;
             Cabinet / Concealed handle → Knob + doosra handle + Sofa leg; Knob → handle; …
   - Rate, stock, cart ka app wala logic hi use hota hai; kuch nahi badalta.
   Hatana ho to: index.html se iski <script> line hata dijiye. */
(function () {
"use strict";
if (typeof P === "undefined") return;

/* ---------- finish → rang (tone) ---------- */
function tone1(s) {
  s = " " + String(s || "").toLowerCase() + " ";
  if (/rose|\brg\b|r gold|r\.g/.test(s)) return "rg";
  if (/antiq|antik|bronze|copper|choco|brown|a\/b/.test(s)) return "ant";
  if (/black|\bz\.?\s?b\b|\bbtt\b|\bbsm\b|\bb\.s\b|\bn\.?b\b|slate/.test(s)) return "blk";
  if (/gold|brass|pvd/.test(s)) return "gold";
  if (/chrome|\bcp\b|c\.p|polish|\btt\b/.test(s)) return "cp";
  if (/satin|matt|\bs\.?n\b|nickel|brush|steel|grey|gray|\bss\b/.test(s)) return "sat";
  if (/wood|walnut|teak/.test(s)) return "wood";
  return "x";
}
function tones(f) {
  f = String(f || "").replace(/a\/b/i, "antique ");
  var parts = f.split(/\s*[\/&]\s*|\s+-\s*|-(?=[A-Za-z])/).filter(function (x) { return x.replace(/[^A-Za-z]/g, "").length > 1; }), out = [];
  parts.forEach(function (p) { var t = tone1(p); if (out.indexOf(t) < 0) out.push(t); });
  if (/^\s*pvd\s*$/i.test(f)) out = ["gold", "rg"];
  return out.length ? out : ["x"];
}
function norm(f) { return String(f || "").toLowerCase().replace(/[^a-z]/g, ""); }
/* anchor finish ke saamne candidate ki sabse sahi finish */
function bestFin(q, af) {
  var A = tones(af), best = null, bs = 0;
  (q.finishes || []).forEach(function (f) {
    var T = tones(f), s = 0;
    if (norm(f) === norm(af)) s = 100;
    else if (T[0] === A[0] && T.length === A.length && T.every(function (t) { return A.indexOf(t) > -1; })) s = 70;
    else if (T[0] === A[0]) s = 55;
    else if (T.indexOf(A[0]) > -1) s = 35;
    else if (A.indexOf(T[0]) > -1) s = 20;
    if (A[0] === "x") s = 0;
    if (s > bs) { bs = s; best = f; }
  });
  return { fin: best, score: bs };
}

/* ---------- look (design) ---------- */
var STOP = "handle handles series collection cabinet concealed conceal mortise main door premium knob knobs kadi ss s.s zinc aluminium alu profile designer pull lock body leg legs sofa new the and with for mm per piece set standard back screw edge-mount mount heavy line".split(" ");
var SQ = "square sq patti patto edge slot linear frame grid pyramid milling hexagon hex box cut flat facet step stepped tapered slim rail v-line vline".split(" ");
var RD = "round capsule oval ovel arch pebble flower wave ring bamboo candy dome teardrop aura crest bead twist spiral damru curve curved fluted rado telephone".split(" ");
function words(p) {
  return (String(p.name || "") + " " + String(p.code || "").replace(/^[A-Z]+-[A-Z]*-?\d*-?/, " ") + " " + String(p.series || ""))
    .toLowerCase().split(/[^a-z\-]+/).filter(function (w) { return w.length > 2 && STOP.indexOf(w) < 0; });
}
function shape(p) {
  var t = (String(p.name || "") + " " + String(p.series || "") + " " + String(p.description || "")).toLowerCase(), s = 0, r = 0;
  SQ.forEach(function (w) { if (t.indexOf(w) > -1) s++; });
  RD.forEach(function (w) { if (t.indexOf(w) > -1) r++; });
  return s > r ? "sq" : r > s ? "rd" : "";
}
function mat(p) {
  var t = (String(p.material || "") + " " + String(p.category || "") + " " + String(p.series || "")).toLowerCase();
  if (/alumin/.test(t)) return "alu";
  if (/zinc|metal knob/.test(t) || /^(NH|P|R|FISH|CODE|AM-WM)/.test(p.code)) return "zinc";
  if (/stainless|\bss\b|s\.s|steel/.test(t)) return "ss";
  return "";
}
function look(a, q) {
  var aw = words(a), s = 0;
  words(q).forEach(function (w) { if (aw.indexOf(w) > -1) s += 50; });
  var sa = shape(a), sq = shape(q);
  if (sa && sq) s += sa === sq ? 25 : -15;
  var ma = mat(a), mq = mat(q);
  if (ma && mq && ma === mq) s += 15;
  if (q.bestseller) s += 3;
  return s;
}

/* ---------- saathi kaun ---------- */
function inCats(list) { return function (q) { return list.indexOf(q.category) > -1; }; }
var KNOB = inCats(["Metal Knob", "SS Knob", "Aluminium Knob", "Knobs"]);
var CAB = inCats(["SS Cabinet Handles", "Cabinet Handles", "Commercial Handles"]);
var CONC = inCats(["Concealed Handles"]);
var MORT = inCats(["SS Mortise Handles", "Zinc Mortise Handles"]);
var KADI = inCats(["Kadi Handle"]);
var SOFA = inCats(["Sofa Legs"]);
var LONGH = inCats(["Aluminium Long Handle"]);
function BODY(q) { return q.category === "Lock Body & Cylinder" && /^ALB/.test(q.code); }
function CYL(q) { return q.category === "Lock Body & Cylinder" && /^ALC/.test(q.code); }
function STOPPER(q) { return /stopper/i.test(q.name || "") || /^AH-DS/.test(q.code); }
/* kisi khaas item ko thoda aage rakho (mortise body, double cylinder) */
var PREF = { "ALB-101": 30, "ALC-201": 30 };

function plan(p) {
  var c = p.category || "";
  if (MORT(p) || /Main Door/.test(c)) return [BODY, CYL, KADI, STOPPER];
  if (BODY(p)) return [MORT, CYL, KADI, STOPPER];
  if (CYL(p)) return [MORT, BODY, KADI, STOPPER];
  if (KADI(p)) return [MORT, BODY, STOPPER];
  if (LONGH(p)) return [KNOB, CONC, SOFA];
  if (CONC(p)) return [KNOB, CAB, SOFA];
  if (CAB(p)) return [KNOB, CONC, SOFA];
  if (KNOB(p)) return [CAB, CONC, SOFA];
  if (SOFA(p)) return [CAB, KNOB];
  return [];
}

/* ---------- rate (app ke unitPriceOrig jaisa) ---------- */
function rowFin(label, f) { try { return rowMatchesFin(label, f); } catch (e) { return String(label).toLowerCase().indexOf(String(f).toLowerCase()) > -1; } }
function priceOf(q, size, fin) {
  var rows = q.priceRows || []; if (!rows.length) return 0;
  if (size) {
    var sr = rows.filter(function (r) { return r.label.indexOf(size) > -1; });
    if (sr.length > 1 && fin) { var fm = sr.filter(function (r) { return rowFin(r.label, fin); }); if (fm.length) return fm[0].price; }
    if (sr.length) return sr[0].price;
  }
  if (fin) { var m = rows.filter(function (r) { return rowFin(r.label, fin); }); if (m.length) return m[0].price; }
  return Math.min.apply(null, rows.map(function (r) { return r.price; }));
}
function num(s) { var m = String(s || "").match(/[\d.]+/); return m ? parseFloat(m[0]) : NaN; }
function pickSizeFor(q, as) {
  var ss = q.sizes || []; if (!ss.length) return null;
  if (as && ss.indexOf(as) > -1) return as;
  var an = num(as), mmA = /mm/i.test(as || "");
  if (!isNaN(an) && mmA && ss.every(function (s) { return /mm/i.test(s); })) {
    var b = ss[0], d = 1e9; ss.forEach(function (s) { var x = Math.abs(num(s) - an); if (x < d) { d = x; b = s; } }); return b;
  }
  return ss[0];
}

function build(p, af, as) {
  var used = {}; used[p.code] = 1;
  var out = [];
  plan(p).forEach(function (test) {
    var best = null, bs = -1e9;
    P.forEach(function (q) {
      if (used[q.code] || !test(q)) return;
      if (!q.priceRows || !q.priceRows.length) return; /* enquiry wale nahi */
      var bf = bestFin(q, af); if (!bf.fin) return;
      var s = look(p, q) + bf.score * 0.6 + (PREF[q.code] || 0);
      if (s > bs) { bs = s; best = { p: q, fin: bf.fin }; }
    });
    if (best) {
      used[best.p.code] = 1;
      best.size = pickSizeFor(best.p, as);
      best.orig = priceOf(best.p, best.size, best.fin);
      best.unit = offPrice(best.p, best.orig);
      out.push(best);
    }
  });
  return out.slice(0, 4);
}

/* ---------- UI ---------- */
var css =
"#csSet{margin:22px 0 6px;padding:14px 0 2px;border-top:1px solid var(--u-line,#EBEBE8)}" +
"#csSet .cs-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px}" +
"#csSet .cs-t{font-size:12px;font-weight:700;letter-spacing:1px;color:var(--u-ink,#111);text-transform:uppercase}" +
"#csSet .cs-t b{color:var(--u-goldink,#8A6D25);font-weight:700}" +
"#csSet .cs-s{font-size:11px;color:var(--u-mut,#7C7C78);white-space:nowrap}" +
"#csSet .cs-row{display:flex;gap:8px;overflow-x:auto;padding:10px 1px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}" +
"#csSet .cs-row::-webkit-scrollbar{display:none}" +
"#csSet .cs-c{position:relative;flex:0 0 31%;min-width:98px;max-width:130px;background:var(--u-bg,#fff);border:1px solid var(--u-line,#EBEBE8);border-radius:12px;padding:6px 6px 8px;transition:opacity .2s,border-color .2s}" +
"#csSet .cs-c.off{opacity:.45}" +
"#csSet .cs-c img{display:block;width:100%;aspect-ratio:1/1;object-fit:contain;background:#fff;border-radius:8px}" +
"#csSet .cs-k{position:absolute;top:6px;right:6px;width:20px;height:20px;border-radius:50%;background:#C8A84A;color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(0,0,0,.2)}" +
"#csSet .cs-c.off .cs-k{background:#fff;color:transparent;border:1.5px solid #CFCFCB}" +
"#csSet .cs-cat{font-size:9px;letter-spacing:.8px;color:var(--u-goldink,#8A6D25);text-transform:uppercase;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
"#csSet .cs-n{font-size:11.5px;font-weight:600;color:var(--u-ink,#111);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}" +
"#csSet .cs-f{font-size:10px;color:var(--u-mut,#7C7C78);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}" +
"#csSet .cs-p{font-size:11px;color:var(--u-ink2,#3D3D3D);margin-top:3px}" +
"#csSet .cs-btn{width:100%;margin-top:8px;padding:11px 12px;border-radius:12px;border:1.5px solid #C8A84A;background:var(--u-goldsoft,#FBF6E9);color:var(--u-ink,#111);font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px}" +
"#csSet .cs-btn span{font-weight:600;color:var(--u-ink2,#3D3D3D)}" +
"#csSet .cs-btn:active{transform:scale(.98)}" +
"#csSet .cs-note{font-size:10px;color:var(--u-mut,#7C7C78);margin-top:6px;text-align:center}";
var st = document.createElement("style"); st.id = "aadSet"; st.textContent = css;
(document.head || document.documentElement).appendChild(st);

function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function img(code) { try { return IMG[code]; } catch (e) { return code + ".jpg"; } }
function shortCat(c) { return String(c || "").replace(/^SS /, "SS ").replace(/ Handles?$/, "").replace("Lock Body & Cylinder", "Lock"); }

var SET = [], OFF = {};
function anchorUnit() { try { return offPrice(cur, unitPriceOrig()); } catch (e) { return 0; } }

function render() {
  var pad = document.querySelector("#shBody .sh-pad"); if (!pad || !cur) return;
  var box = document.getElementById("csSet");
  if (isEnq(cur)) { if (box) box.remove(); return; }
  SET = build(cur, selFin, selSize);
  if (!SET.length) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement("div"); box.id = "csSet"; pad.appendChild(box); }
  var q = Math.max(1, Number(qty) || 1), n = 1, tot = anchorUnit() * q;
  var cards = SET.map(function (it, i) {
    var k = it.p.code + "|" + it.fin, off = !!OFF[k];
    if (!off) { n++; tot += (it.unit || 0) * q; }
    var ft = [it.fin, it.size].filter(Boolean).join(" · ");
    return '<div class="cs-c' + (off ? " off" : "") + '" data-i="' + i + '">' +
      '<div class="cs-k" data-t="' + i + '">✓</div>' +
      '<img loading="lazy" src="' + esc(img(it.p.code)) + '" alt="">' +
      '<div class="cs-cat">' + esc(shortCat(it.p.category)) + '</div>' +
      '<div class="cs-n">' + esc(it.p.name) + '</div>' +
      '<div class="cs-f">' + esc(ft) + '</div>' +
      '<div class="cs-p">' + (hasDisc(it.p) ? '<s style="color:#A5A5A0">' + money(it.orig) + '</s> ' : '') + money(it.unit) + '</div></div>';
  }).join("");
  box.innerHTML =
    '<div class="cs-h"><div class="cs-t">पूरा सेट · <b>' + esc(selFin || "") + '</b></div><div class="cs-s">same finish · same look</div></div>' +
    '<div class="cs-row">' + cards + '</div>' +
    '<button class="cs-btn" type="button" id="csAdd">+ पूरा सेट जोड़ें <span>(' + n + ' items · ' + money(tot) + ')</span></button>' +
    '<div class="cs-note">हर item की qty ऊपर वाली (' + q + ') — cart में बदल सकते हैं</div>';
}

document.addEventListener("click", function (e) {
  var box = document.getElementById("csSet"); if (!box || !box.contains(e.target)) return;
  var t = e.target.closest("[data-t]");
  if (t) { e.stopPropagation(); var it = SET[+t.getAttribute("data-t")]; if (it) { var k = it.p.code + "|" + it.fin; OFF[k] = !OFF[k]; render(); } return; }
  var c = e.target.closest(".cs-c");
  if (c) { var it2 = SET[+c.getAttribute("data-i")]; if (it2) { try { openSheet(it2.p.code); } catch (x) {} } return; }
  if (e.target.closest("#csAdd")) addSet();
}, true);

function addSet() {
  if (!cur) return;
  var q = Math.max(1, Number(qty) || 1), items = [], o = 0;
  try { o = unitPriceOrig(); } catch (e) {}
  items.push({ code: cur.code, name: cur.name, size: selSize, finish: selFin, qty: q, price: offPrice(cur, o), orig: o, disc: hasDisc(cur), cat: cur.category });
  SET.forEach(function (it) {
    if (OFF[it.p.code + "|" + it.fin]) return;
    items.push({ code: it.p.code, name: it.p.name, size: it.size, finish: it.fin, qty: q, price: it.unit, orig: it.orig, disc: hasDisc(it.p), cat: it.p.category });
  });
  var val = 0;
  items.forEach(function (x) {
    var ex = cart.find(function (c) { return c.code === x.code && c.size === x.size && c.finish === x.finish && c.price === x.price; });
    if (ex) ex.qty += x.qty; else cart.push({ code: x.code, name: x.name, size: x.size, finish: x.finish, qty: x.qty, price: x.price, orig: x.orig, disc: x.disc });
    val += (x.price || 0) * x.qty;
  });
  saveCart();
  try { track("add_to_cart", { currency: "INR", value: val, set: true, items: items.map(function (x) { return { item_id: x.code, item_name: x.name, item_category: x.cat, quantity: x.qty, price: x.price || 0 }; }) }); } catch (e) {}
  try { toast("पूरा सेट जोड़ दिया · " + items.length + " items"); } catch (e) {}
  try { closeAll(); } catch (e) {}
}

/* app ke functions ke baad bas set dobara banao */
function after(name, fn) {
  var o = window[name]; if (typeof o !== "function") return;
  window[name] = function () { var r = o.apply(this, arguments); try { fn(); } catch (e) {} return r; };
}
after("openSheet", function () { OFF = {}; render(); });
["pickFin", "pickSize", "chQty", "setQty"].forEach(function (n) { after(n, render); });
})();
