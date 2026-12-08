/* AADHAYA — Chuna hua rate (rate.js) v2
   Dealer jo SIZE + FINISH chune, price list me usi size/finish wali line gold rang me ho jaati hai.
   Sirf rang — font ka size, baaki lines, rate aur cart wahi ke wahi (8 Dec 2026, Yatin ke kehne par).
   "8″ PVD" jaisi finish wali line ho to PVD chunne par wahi line pakadta hai, warna sirf size wali.
   Line wahi chunta hai jo app ka apna unitPriceOrig() rate ke liye chunta hai.
   Hatana ho to: index.html se iski <script> line hata dijiye. */
(function () {
"use strict";
var G = "#C8A84A";
var css =
"#sheet #shBody tr.ar-on td{background:" + G + "!important;color:#111!important;font-weight:700!important;transition:background .2s}" +
"#sheet #shBody tr.ar-on td:first-child{box-shadow:none!important}" +
"#sheet #shBody tr.ar-on td *{color:inherit}" +
"#sheet #shBody tr.ar-on td s,#sheet #shBody tr.ar-on td s *{color:rgba(0,0,0,.45)!important}";

var st = document.createElement("style"); st.id = "aadRate"; st.textContent = css;
(document.head || document.documentElement).appendChild(st);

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

function paint() {
  try {
    var pad = document.querySelector("#shBody .sh-pad");
    if (!cur || !pad) return;
    var enq = false; try { enq = isEnq(cur); } catch (e) {}
    var t = null, ts = pad.querySelectorAll("table");
    for (var i = 0; i < ts.length; i++) if (!ts[i].closest(".u-mx") && !ts[i].classList.contains("u-mx")) { t = ts[i]; break; }
    if (!t) return;
    var k = enq ? -1 : rowIdx(), trs = t.querySelectorAll("tr");
    for (var j = 0; j < trs.length; j++) trs[j].classList.toggle("ar-on", j === k);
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
document.addEventListener("DOMContentLoaded", hook);
window.addEventListener("load", hook);
try {
  var body = document.getElementById("shBody");
  if (body) new MutationObserver(function () { setTimeout(paint, 0); }).observe(body, { childList: true });
} catch (e) {}
})();
