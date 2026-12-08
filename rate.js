/* AADHAYA — Chuna hua rate (rate.js)
   Dealer jo SIZE + FINISH chune, uska rate turant saaf dikhe:
   - Price list me usi size/finish wali line gold rang me, bade font me chamakti hai (baaki lines halki).
   - Finish buttons ke theek neeche "YOUR RATE" card: chuna hua size · finish aur bada rate.
   - Neeche "Add to Order" button ke paas bhi wahi rate bada dikhta hai.
   - "8″ PVD" jaisi finish wali line ho to PVD chunne par wahi line pakadta hai, warna sirf size wali.
   Rate wahi hai jo cart me jaata hai (app ka apna unitPriceOrig) — rate, stock, cart ka koi logic nahi badla.
   Hatana ho to: index.html se iski <script> line hata dijiye. */
(function () {
"use strict";
var G = "#C8A84A", GD = "#8A6D25";
var css =
/* price list: chuni hui line */
"#sheet #shBody table.ar-has tr td{transition:background .25s,color .25s,opacity .25s,font-size .2s}" +
"#sheet #shBody table.ar-has tr:not(.ar-on) td{opacity:.55}" +
"#sheet #shBody tr.ar-on td{background:" + G + "!important;color:#111!important;font-weight:800!important;font-size:16px!important;opacity:1}" +
"#sheet #shBody tr.ar-on td:first-child{box-shadow:none!important;border-radius:10px 0 0 10px}" +
"#sheet #shBody tr.ar-on td:first-child:before{content:'\\2713';display:inline-block;margin-right:7px;font-weight:900}" +
"#sheet #shBody tr.ar-on td:last-child{font-size:18px!important;border-radius:0 10px 10px 0}" +
"#sheet #shBody tr.ar-on td s{color:rgba(0,0,0,.45)!important;font-weight:500;font-size:13px}" +
"#sheet #shBody tr.ar-on td *{color:inherit}" +
"#sheet #shBody tr.ar-on td s *{color:rgba(0,0,0,.45)!important}" +
/* YOUR RATE card */
".ar-card{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0 2px;padding:13px 16px;border-radius:14px;" +
"background:linear-gradient(135deg,#FFFBF0,#FBF1D6);border:1.5px solid " + G + ";box-shadow:0 8px 22px -14px rgba(138,109,37,.7)}" +
".ar-card .ar-l{display:flex;flex-direction:column;gap:3px;min-width:0}" +
".ar-card .ar-k{font-size:10.5px;letter-spacing:1.6px;font-weight:800;color:" + GD + "}" +
".ar-card .ar-s{font-size:13.5px;font-weight:700;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
".ar-card .ar-r{display:flex;align-items:baseline;gap:6px;flex:0 0 auto}" +
".ar-card .ar-r b{font-size:30px;font-weight:800;color:#111;letter-spacing:-.6px;font-variant-numeric:tabular-nums;line-height:1}" +
".ar-card .ar-r s{font-size:13px;color:#9a9a9a}" +
".ar-card .ar-r .ar-u{font-size:12px;color:#6b6b6b;font-weight:600}" +
".ar-card .ar-off{display:block;font-size:10.5px;font-weight:800;color:#1E9E4F;letter-spacing:.4px}" +
/* Add to Order ke paas */
".sh-cta .ar-cta{display:flex;flex-direction:column;justify-content:center;flex:0 0 auto;min-width:64px;line-height:1.1}" +
".sh-cta .ar-cta b{font-size:21px;font-weight:800;color:#111;letter-spacing:-.4px;font-variant-numeric:tabular-nums}" +
".sh-cta .ar-cta span{font-size:11px;color:#6b6b6b;font-weight:600}" +
/* badlav par halka pop */
"@keyframes arPop{0%{transform:scale(.96);box-shadow:0 0 0 0 rgba(200,168,74,.65)}60%{transform:scale(1.015)}100%{transform:scale(1);box-shadow:0 0 0 12px rgba(200,168,74,0)}}" +
".ar-pop{animation:arPop .45s ease-out}" +
"@media(prefers-reduced-motion:reduce){.ar-pop{animation:none}}";

var st = document.createElement("style"); st.id = "aadRate"; st.textContent = css;
(document.head || document.documentElement).appendChild(st);

function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function rs(n) { n = Math.round(n * 100) / 100; try { return money(n); } catch (e) { return "₹" + n.toLocaleString("en-IN"); } }
function unit() { try { return unitOf(cur) === "set" ? "set" : "pc"; } catch (e) { return "pc"; } }
function pop(el) { if (!el) return; el.classList.remove("ar-pop"); void el.offsetWidth; el.classList.add("ar-pop"); }

/* price list ki kaunsi line — bilkul wahi kram jo app ka unitPriceOrig() rate chunne me lagata hai */
function rowIdx() {
  var rows = cur && cur.priceRows; if (!rows || !rows.length) return -1;
  function fm(list) { return list.filter(function (r) { try { return rowMatchesFin(r.label, selFin); } catch (e) { return false; } }); }
  if (selSize) {
    var sr = rows.filter(function (r) { return r.label.indexOf(selSize) > -1; });
    if (sr.length > 1 && selFin) { var a = fm(sr); if (a.length) return rows.indexOf(a[0]); }
    if (sr.length) return rows.indexOf(sr[0]);
  }
  if (selFin) { var b = fm(rows); if (b.length) return rows.indexOf(b[0]); }
  return -1;
}

var lastKey = "";
function paint() {
  try {
    var pad = document.querySelector("#shBody .sh-pad");
    var cta = document.querySelector("#sheet .sh-cta"), add = document.getElementById("addBtn");
    var cr = cta && cta.querySelector(".ar-cta");
    if (!cur || !pad) return;
    var enq = false; try { enq = isEnq(cur); } catch (e) {}
    var card = pad.querySelector(".ar-card");
    if (enq) { if (card) card.remove(); if (cr) cr.remove(); lastKey = ""; return; }

    /* 1. price list line */
    var t = null, ts = pad.querySelectorAll("table");
    for (var i = 0; i < ts.length; i++) if (!ts[i].closest(".u-mx") && !ts[i].classList.contains("u-mx")) { t = ts[i]; break; }
    var k = rowIdx(), onTr = null;
    if (t) {
      var trs = t.querySelectorAll("tr");
      for (var j = 0; j < trs.length; j++) { var on = j === k; trs[j].classList.toggle("ar-on", on); if (on) onTr = trs[j]; }
      t.classList.toggle("ar-has", !!onTr);
    }

    /* 2. rate (wahi jo cart me jaayega) */
    var o = 0, u = 0, disc = false;
    try { o = unitPriceOrig() || 0; u = offPrice(cur, o) || 0; disc = !!hasDisc(cur) && o > u; } catch (e) {}
    if (!(u > 0)) { if (card) card.remove(); if (cr) cr.remove(); return; }
    var sel = [selSize, selFin].filter(Boolean).join(" · ");
    var un = unit();
    var key = cur.code + "|" + sel + "|" + u;
    var changed = key !== lastKey;

    if (!card) {
      card = document.createElement("div"); card.className = "ar-card";
      var anchor = document.getElementById("fnOpts") || document.getElementById("szOpts");
      if (anchor && anchor.parentNode === pad) pad.insertBefore(card, anchor.nextSibling);
      else { var lb = t ? t.previousElementSibling : null; pad.insertBefore(card, lb || t || null); }
      changed = true;
    }
    if (changed) {
      card.innerHTML =
        '<div class="ar-l"><span class="ar-k">YOUR RATE</span><span class="ar-s">' + esc(sel || cur.code) + '</span>' +
        (disc ? '<span class="ar-off">' + Math.round((1 - u / o) * 100) + '% OFF</span>' : '') + '</div>' +
        '<div class="ar-r">' + (disc ? '<s>' + rs(o) + '</s>' : '') + '<b>' + rs(u) + '</b><span class="ar-u">/ ' + un + '</span></div>';
    }

    /* 3. Add to Order ke paas */
    if (cta && add) {
      if (!cr) { cr = document.createElement("div"); cr.className = "ar-cta"; cta.insertBefore(cr, add); }
      var h = '<b>' + rs(u) + '</b><span>per ' + un + '</span>';
      if (cr.innerHTML !== h) cr.innerHTML = h;
    }

    if (changed && lastKey) { pop(card); pop(onTr); pop(cr); }
    lastKey = key;
  } catch (e) {}
}

/* app ka refreshPrice size/finish/qty badalne par aur sheet khulne par chalta hai — uske baad rang lagao */
function hook() {
  if (typeof window.refreshPrice !== "function" || window.refreshPrice._ar) return;
  var orig = window.refreshPrice;
  var w = function () { var r = orig.apply(this, arguments); paint(); return r; };
  w._ar = true; window.refreshPrice = w;
}
hook();
document.addEventListener("DOMContentLoaded", function () { hook(); });
window.addEventListener("load", function () { hook(); });
/* koi aur file baad me refreshPrice ko lapete to bhi: sheet badalte hi rang */
try {
  var body = document.getElementById("shBody");
  if (body) new MutationObserver(function () { lastKey = ""; setTimeout(paint, 0); }).observe(body, { childList: true });
} catch (e) {}
})();
