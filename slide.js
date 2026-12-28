/* AADHAYA — Photo slide (slide.js) v1, 28 Dec 2026, Yatin ke kehne par
   Product page par, jis product ki ek se zyada photo hai:
   - Phone: photo par ungli daayen / baayen → photo ungli ke saath sarakti hai, chhodo → agli / pichhli photo.
   - Ek tap = zoom, ungli rakh kar ghumao = zoom, do ungli = pinch — pehle jaisa (zoom.js). Zoom ruka ho to swipe band.
   - Computer: photo par click → agli photo dheere se fade hokar aati hai; mouse se kheench kar bhi sarakti hai.
   List ke cards ki apne aap badalti photo ka fade swap.js me hai.
   catalog.js photo ki list deta hai (box._gal). Rate, stock, cart, order: kuch nahi badalta.
   Hatana ho to: index.html se iski <script> line hata dijiye — purana seedha badlav wapas. */
(function () {
"use strict";
if (window.AAD_SLIDE || !window.PointerEvent) return;

var FADE = 800, SLIDE = 380, HOLD = 220, DOT = 9;
var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
var st = document.createElement("style");
st.textContent = ".sh-img{overflow:hidden}" +
  "#shBody .sh-img img.sl-b{position:absolute;inset:0;margin:auto;pointer-events:none;visibility:hidden}" +
  "#shBody .sh-img.sl-on .zm-l{visibility:hidden}";
document.head.appendChild(st);

function preload(gal) {
  var n = gal.pics.length, k = gal.at();
  [k + 1, k - 1].forEach(function (i) { new Image().src = gal.pics[(i + n) % n]; });
}
function loaded(img, src, cb) { /* photo poori aane ke baad hi dikhao */
  var done = false, go = function () { if (!done) { done = true; cb(); } };
  if (img.getAttribute("src") !== src) img.src = src;
  if (img.decode) img.decode().then(go, go); else if (img.complete) go(); else img.onload = img.onerror = go;
  setTimeout(go, 2500);
}
function second(box) { /* doosri photo ki parat: ek hi baar banti hai, base photo ke theek upar */
  var b = box.querySelector("img.sl-b"); if (b) return b;
  var a = box.querySelector("img");
  b = document.createElement("img"); b.className = "sl-b"; b.alt = ""; b.setAttribute("aria-hidden", "true");
  a.parentNode.insertBefore(b, a.nextSibling); return b;
}
function clear(el) { el.style.transition = el.style.transform = el.style.opacity = ""; }
function finish(box, k) { /* nayi photo base par, upar wali parat gayab */
  var a = box.querySelector("img"), b = second(box);
  box._gal.show(k);
  loaded(a, box._gal.pics[k], function () {
    clear(a); clear(b); b.style.visibility = ""; box._sl = 0; box.classList.remove("sl-on");
    var L = box.querySelector(".zm-l"); if (L) { L._s = a.src; L.style.backgroundImage = 'url("' + a.src.replace(/"/g, "%22") + '")'; }
    preload(box._gal);
  });
}
function fade(box, d) {
  var gal = box._gal, n = gal.pics.length, k = (gal.at() + d + n) % n, a = box.querySelector("img"), b = second(box);
  if (box._sl) return; box._sl = 1;
  if (RM) return finish(box, k);
  loaded(b, gal.pics[k], function () {
    var same = Math.abs(a.naturalWidth / a.naturalHeight - b.naturalWidth / b.naturalHeight) < .02;
    box.classList.add("sl-on");
    b.style.opacity = "0"; b.style.visibility = "visible"; void b.offsetWidth;
    b.style.transition = a.style.transition = "opacity " + FADE + "ms ease-in-out";
    b.style.opacity = "1"; if (!same) a.style.opacity = "0";
    setTimeout(function () { gal.mark(k); }, FADE / 2);
    setTimeout(function () { finish(box, k); }, FADE + 30);
  });
}

/* ---------- ungli ---------- */
var g = null, lastTouch = 0, lastDrag = 0;
function boxOf(e) { var t = e.target; if (t && t.closest && t.closest("button")) return null; var b = t && t.closest ? t.closest("#shBody .sh-img") : null; return b && b._gal && b._gal.pics.length > 1 ? b : null; }
function zoomed(box) { return !!box.querySelector(".zm-b.lk"); }
function toZoom() { /* yeh swipe nahi hai: rok kar rakha pointerdown ab zoom.js ko do */
  if (!g || g.m) return; g.m = "z"; clearTimeout(g.t);
  var ev = new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId: g.id, pointerType: g.pt, isPrimary: true, clientX: g.cx, clientY: g.cy });
  ev._sl = 1; g.box.dispatchEvent(ev);
}
function drag() {
  var a = g.a, b = g.b, dir = g.dx < 0 ? 1 : -1, n = g.gal.pics.length;
  if (dir !== g.dir) { g.dir = dir; g.to = (g.gal.at() + dir + n) % n; var s = g.gal.pics[g.to]; if (b.getAttribute("src") !== s) b.src = s; b.style.visibility = "visible"; }
  a.style.transform = "translateX(" + g.dx + "px)";
  b.style.transform = "translateX(" + (g.dx + dir * g.w) + "px)";
}
function settle(ok) {
  var s = g, box = s.box, go = ok ? -s.dir * s.w : 0, ms = RM ? 0 : ok ? SLIDE : 260;
  s.a.style.transition = s.b.style.transition = "transform " + ms + "ms cubic-bezier(.22,.7,.25,1)";
  s.a.style.transform = "translateX(" + go + "px)";
  s.b.style.transform = "translateX(" + (go + s.dir * s.w) + "px)";
  if (ok) s.gal.mark(s.to);
  setTimeout(function () {
    if (ok) return finish(box, s.to);
    clear(s.a); clear(s.b); s.b.style.visibility = ""; box._sl = 0; box.classList.remove("sl-on");
  }, ms + 20);
}
document.addEventListener("pointerdown", function (e) {
  if (e._sl) return;
  var box = boxOf(e), mouse = e.pointerType === "mouse";
  if (e.isPrimary && g) { clearTimeout(g.t); if (g.m === "h") settle(false); g = null; }     /* nayi ungli = naya gesture */
  if (mouse) { if (box && e.button === 0 && !box._sl) start(e, box); return; }
  lastTouch = Date.now();
  if (g && g.id !== e.pointerId) { /* doosri ungli */
    if (g.m === "h") { e.stopPropagation(); return; }
    toZoom(); return;
  }
  if (!box) { g = null; return; }
  if (box._sl) { g = null; e.stopPropagation(); return; }   /* photo abhi badal rahi hai */
  if (zoomed(box)) { g = null; return; }                     /* zoom ruka hai: sab zoom.js */
  e.stopPropagation();
  start(e, box); g.t = setTimeout(toZoom, HOLD);
}, true);
function start(e, box) {
  g = { id: e.pointerId, pt: e.pointerType, box: box, gal: box._gal, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, t0: Date.now(), m: null, dx: 0, dir: 0 };
}
document.addEventListener("pointermove", function (e) {
  if (!g || g.id !== e.pointerId || g.m === "z") return;
  var mouse = g.pt === "mouse";
  if (!mouse || g.m) e.stopPropagation();
  g.cx = e.clientX; g.cy = e.clientY;
  var dx = e.clientX - g.x, dy = e.clientY - g.y;
  if (!g.m) {
    if (Math.abs(dx) > DOT && Math.abs(dx) > Math.abs(dy) * 1.2) {
      clearTimeout(g.t); g.m = "h"; g.box._sl = 1; g.box.classList.add("sl-on");
      g.a = g.box.querySelector("img"); g.b = second(g.box); g.w = g.box.clientWidth || 1;
      clear(g.a); clear(g.b); g.a.style.transition = g.b.style.transition = "none";
      try { g.box.setPointerCapture(g.id); } catch (x) {}
    } else { if (!mouse && Math.abs(dy) > 16) toZoom(); return; }
  }
  g.dx = dx; drag();
}, true);
function up(e) {
  if (e.pointerType !== "mouse") lastTouch = Date.now();
  if (!g || g.id !== e.pointerId) return;
  if (g.m === "h") {
    e.stopPropagation(); lastDrag = Date.now();
    var fast = Math.abs(g.dx) > 26 && Math.abs(g.dx) / Math.max(1, Date.now() - g.t0) > .32;
    settle(e.type === "pointerup" && (fast || Math.abs(g.dx) > g.w * .2));
  } else if (!g.m && g.pt !== "mouse") {
    if (e.type === "pointerup") toZoom(); else { clearTimeout(g.t); e.stopPropagation(); } /* tap = zoom chalu */
  }
  g = null;
}
document.addEventListener("pointerup", up, true);
document.addEventListener("pointercancel", up, true);
document.addEventListener("dragstart", function (e) { if (boxOf(e)) e.preventDefault(); });

window.AAD_SLIDE = {
  ready: function (box) { setTimeout(function () { if (box._gal) preload(box._gal); }, 500); },
  click: function (box) { if (Date.now() - lastTouch > 900 && Date.now() - lastDrag > 300) fade(box, 1); } /* sirf mouse */
};
[].forEach.call(document.querySelectorAll("#shBody .sh-img"), function (b) { if (b._gal) AAD_SLIDE.ready(b); });
})();
