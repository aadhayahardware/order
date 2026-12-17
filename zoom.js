/* AADHAYA — Photo Zoom (zoom.js) v1
   Product page ki photo:
   - Ungli photo par rakho / ghumao → ungli wala hissa 2.5x bada dikhta hai. Ungli uthao → normal.
   - Ek tap → zoom ruka rehta hai (ungli se ghuma kar dekho). Dobara tap → normal.
   - Do ungli (pinch) → aur zyada / kam zoom.
   - Computer: mouse photo par le jao → zoom mouse ke saath chalta hai.
   Product list / home / पूरा सेट ke chhote cards:
   - Photo par ungli daba ke rakho (aadha second) → photo badi khulti hai, ungli ghumao → zoom.
     Chhodo → band. Normal tap pehle jaisa product kholta hai, scroll pehle jaisa.
   Rate, stock, cart, kuch nahi badalta.
   Hatana ho to: index.html se iski <script> line hata dijiye. */
(function () {
"use strict";
if (window.__aadZoom) return; window.__aadZoom = 1;

var Z0 = 2.5, ZMIN = 1.5, ZMAX = 5, HOLD = 380;

var css = '' +
  '.sh-img{touch-action:none;-webkit-user-select:none;user-select:none;cursor:zoom-in;overflow:hidden}' +
  '.sh-img img,.pc .imw img,.h2-c img,.cs-c img{-webkit-touch-callout:none;-webkit-user-drag:none;user-select:none}' +
  '.zm-l{position:absolute;inset:0;background-color:#fff;background-repeat:no-repeat;opacity:0;transition:opacity .14s ease;pointer-events:none;z-index:4}' +
  '.zm-l.on{opacity:1}' +
  '.zm-b{position:absolute;right:10px;bottom:10px;z-index:5;pointer-events:none;display:flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;' +
    'background:rgba(17,17,17,.72);color:#fff;font:600 11.5px/1 var(--u-font,Poppins,system-ui,sans-serif);letter-spacing:.01em;' +
    '-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 6px 16px -6px rgba(0,0,0,.4);transition:opacity .2s,background .2s}' +
  '.zm-b i{font-style:normal;font-size:13px}' +
  '.zm-b.pl{animation:zmPl 1.2s ease-in-out 2}' +
  '.zm-b.lk{background:#C8A84A;color:#111}' +
  '.zm-b.hd{opacity:0}' +
  '@keyframes zmPl{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}' +
  '.zm-pk{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;' +
    'background:rgba(10,10,10,.42);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .16s;pointer-events:none}' +
  '.zm-pk.on{opacity:1}' +
  '.zm-pp{position:relative;width:min(88vw,66vh,560px);height:min(88vw,66vh,560px);background:#fff;border-radius:22px;overflow:hidden;' +
    'display:flex;align-items:center;justify-content:center;box-shadow:0 24px 60px -18px rgba(0,0,0,.55);transform:scale(.86);transition:transform .2s cubic-bezier(.2,.9,.3,1.15)}' +
  '.zm-pk.on .zm-pp{transform:scale(1)}' +
  '.zm-pp img{max-width:90%;max-height:90%;object-fit:contain}' +
  '.zm-pc{max-width:min(88vw,560px);text-align:center;color:#fff;font:600 13px/1.35 var(--u-font,Poppins,system-ui,sans-serif);text-shadow:0 1px 6px rgba(0,0,0,.5)}' +
  '.zm-pc small{display:block;font-weight:500;font-size:11.5px;opacity:.85;margin-top:3px}';
var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

/* ---------- zoom engine: one per photo box ---------- */
function Zoomer(box, img) {
  var me = this;
  me.box = box; me.img = img; me.z = 1; me.zt = 1; me.fx = 0; me.fy = 0; me.raf = 0;
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  me.layer = document.createElement('div'); me.layer.className = 'zm-l'; box.appendChild(me.layer);
}
Zoomer.prototype.src = function () {
  var s = this.img.currentSrc || this.img.src;
  if (this.layer._s !== s) { this.layer._s = s; this.layer.style.backgroundImage = 'url("' + s.replace(/"/g, '%22') + '")'; }
};
Zoomer.prototype.at = function (cx, cy) {   /* screen point → box point */
  var C = this.box.getBoundingClientRect();
  this.fx = clamp(cx - C.left, 0, C.width); this.fy = clamp(cy - C.top, 0, C.height);
  this.go();
};
Zoomer.prototype.to = function (z) { this.zt = z; this.go(); };
Zoomer.prototype.go = function () { var me = this; if (!me.raf) me.raf = requestAnimationFrame(function () { me.raf = 0; me.step(); }); };
Zoomer.prototype.step = function () {
  var d = this.zt - this.z;
  this.z = Math.abs(d) < 0.01 ? this.zt : this.z + d * 0.3;
  this.draw();
  if (this.z !== this.zt) this.go();
};
Zoomer.prototype.draw = function () {
  var L = this.layer;
  if (this.z <= 1.001 && this.zt <= 1) { L.classList.remove('on'); return; }
  this.src();
  var C = this.box.getBoundingClientRect(), R = this.img.getBoundingClientRect();
  if (!R.width || !R.height) return;
  var il = R.left - C.left, it = R.top - C.top;
  var u = clamp((this.fx - il) / R.width, 0, 1), v = clamp((this.fy - it) / R.height, 0, 1);
  var bw = R.width * this.z, bh = R.height * this.z, Cw = C.width, Ch = C.height;
  /* shuru me photo apni jagah se badhti hai; poora zoom hone par ungli ki jagah = photo ka wahi hissa,
     aur photo ke bahar safed khali jagah nahi dikhti */
  var t = clamp((this.z - 1) / (Z0 - 1), 0, 1);
  var rx = this.fx - u * bw, ry = this.fy - v * bh;
  var ax = bw > Cw ? (Cw - bw) * (this.fx / Cw) : (Cw - bw) / 2;
  var ay = bh > Ch ? (Ch - bh) * (this.fy / Ch) : (Ch - bh) / 2;
  L.style.backgroundSize = bw + 'px ' + bh + 'px';
  L.style.backgroundPosition = (rx + (ax - rx) * t) + 'px ' + (ry + (ay - ry) * t) + 'px';
  L.classList.add('on');
};

/* ---------- product page photo (#shBody .sh-img) ---------- */
var Z = null, locked = false, pts = {}, g = null, mouseOn = false;

function badge(box) {
  var b = box.querySelector('.zm-b');
  if (!b) { b = document.createElement('div'); b.className = 'zm-b pl'; box.appendChild(b); }
  return b;
}
function setBadge() {
  if (!Z) return; var b = badge(Z.box);
  b.classList.toggle('lk', locked);
  b.innerHTML = locked ? '<i>✕</i>टैप करें — वापस' : '<i>🔍</i>छूकर ज़ूम करें';
}
function decorate() {
  var box = document.querySelector('#shBody .sh-img'); if (!box || box._zm) return;
  var img = box.querySelector('img'); if (!img) return;
  box._zm = 1; Z = new Zoomer(box, img); locked = false; pts = {}; g = null;
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) { badge(box).innerHTML = '<i>🔍</i>माउस रखें — ज़ूम'; }
  else setBadge();
}
function zFor(box) { if (!Z || Z.box !== box) { box._zm = 0; decorate(); } return Z && Z.box === box ? Z : null; }

var sh = document.getElementById('shBody');
if (sh && window.MutationObserver) new MutationObserver(decorate).observe(sh, { childList: true });
decorate();

function boxOf(e) { var t = e.target; return t && t.closest ? t.closest('#shBody .sh-img') : null; }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y) || 1; }

document.addEventListener('pointerdown', function (e) {
  if (e.pointerType === 'mouse') return;
  var box = boxOf(e); if (!box) return;
  var z = zFor(box); if (!z) return;
  try { box.setPointerCapture(e.pointerId); } catch (x) {}
  if (e.isPrimary) pts = {};                         /* nayi ungli = naya gesture */
  pts[e.pointerId] = { x: e.clientX, y: e.clientY };
  var ids = Object.keys(pts);
  if (ids.length === 1) {
    g = { t: Date.now(), x: e.clientX, y: e.clientY, moved: false, was: locked, pinch: false };
    z.at(e.clientX, e.clientY);
    if (!locked) z.to(Z0);
  } else if (ids.length === 2 && g) {
    var a = pts[ids[0]], b = pts[ids[1]];
    g.pinch = true; g.d0 = dist(a, b); g.z0 = Math.max(z.zt, Z0);
    z.at((a.x + b.x) / 2, (a.y + b.y) / 2);
  }
  var bd = box.querySelector('.zm-b'); if (bd) bd.classList.add('hd');
}, { passive: true });

document.addEventListener('pointermove', function (e) {
  if (e.pointerType === 'mouse') { mouseMove(e); return; }
  if (!pts[e.pointerId] || !Z) return;
  pts[e.pointerId] = { x: e.clientX, y: e.clientY };
  var ids = Object.keys(pts);
  if (ids.length >= 2 && g && g.pinch) {
    var a = pts[ids[0]], b = pts[ids[1]];
    Z.to(clamp(g.z0 * dist(a, b) / g.d0, ZMIN, ZMAX));
    Z.at((a.x + b.x) / 2, (a.y + b.y) / 2);
  } else if (g) {
    if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) g.moved = true;
    Z.at(e.clientX, e.clientY);
  }
}, { passive: true });

function up(e) {
  if (e.pointerType === 'mouse' || !pts[e.pointerId]) return;
  delete pts[e.pointerId];
  if (Object.keys(pts).length || !g || !Z) return;
  var tap = !g.moved && !g.pinch && Date.now() - g.t < 450 && e.type !== 'pointercancel';
  if (g.pinch) locked = true;                       /* pinch ke baad zoom ruka rahe */
  else if (tap) locked = !g.was;                     /* tap = zoom on / off */
  /* hold + ghumana: chhodte hi normal (agar pehle se ruka nahi tha) */
  if (!locked) Z.to(1);
  g = null; setBadge();
  var bd = Z.box.querySelector('.zm-b'); if (bd) { bd.classList.remove('hd', 'pl'); }
}
document.addEventListener('pointerup', up, { passive: true });
document.addEventListener('pointercancel', up, { passive: true });

/* computer: mouse ke saath zoom */
function mouseMove(e) {
  var box = boxOf(e);
  if (box) { var z = zFor(box); if (!z) return; mouseOn = true; z.at(e.clientX, e.clientY); if (z.zt < 2.2) z.to(2.2); }
  else if (mouseOn && Z) { mouseOn = false; Z.to(1); }
}
document.addEventListener('mouseleave', function () { if (mouseOn && Z) { mouseOn = false; Z.to(1); } });

/* ---------- chhote cards: daba ke rakho → badi photo + zoom ---------- */
var CARD = '.pc .imw, .h2-c, .cs-c';
var pk = null, pz = null, hold = null, killClick = 0;

function caption(card) {
  var c = card.closest('.pc, .h2-c, .cs-c') || card, cd = c.querySelector('.cd'), nm = c.querySelector('.nm');
  var s = '', k = c.getAttribute('data-h2code');
  if (k && !cd) { try { var p = prod(k); if (p) return p.code + ' · ' + p.name; } catch (x) {} }
  if (cd) s += cd.textContent.trim();
  if (nm) s += (s ? ' · ' : '') + nm.textContent.trim();
  return s;
}
function openPeek(img, card, x, y) {
  pk = document.createElement('div'); pk.className = 'zm-pk';
  var cap = caption(card).replace(/[<>&]/g, '');
  pk.innerHTML = '<div class="zm-pp"><img alt=""></div><div class="zm-pc">' + cap + '<small>👆 उंगली घुमाएँ — ज़ूम · छोड़ें — बंद</small></div>';
  var pi = pk.querySelector('img'); pi.src = img.currentSrc || img.src;
  document.body.appendChild(pk);
  pz = new Zoomer(pk.querySelector('.zm-pp'), pi);
  pz.sx = x; pz.sy = y;
  requestAnimationFrame(function () { if (pk) pk.classList.add('on'); });
  try { navigator.vibrate && navigator.vibrate(12); } catch (z) {}
}
function closePeek() {
  if (!pk) return; var p = pk; pk = null; pz = null;
  p.classList.remove('on'); setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 180);
}
function peekMove(x, y) {
  if (!pz) return;
  var C = pz.box.getBoundingClientRect(), dx = x - pz.sx, dy = y - pz.sy;
  if (pz.zt === 1 && Math.hypot(dx, dy) < 6) return;
  pz.at(C.left + C.width / 2 + dx * 2.2, C.top + C.height / 2 + dy * 2.2);
  if (pz.zt === 1) pz.to(Z0);
}

document.addEventListener('touchstart', function (e) {
  if (e.touches.length !== 1) { if (hold) { clearTimeout(hold.t); hold = null; } return; }
  var t = e.target, card = t && t.closest ? t.closest(CARD) : null;
  if (!card || (t.closest && t.closest('button'))) return;
  var img = card.querySelector('img'); if (!img) return;
  var x = e.touches[0].clientX, y = e.touches[0].clientY;
  hold = { x: x, y: y, t: setTimeout(function () { hold = null; openPeek(img, card, x, y); }, HOLD) };
}, { passive: true });

document.addEventListener('touchmove', function (e) {
  var p = e.touches[0];
  if (hold && Math.hypot(p.clientX - hold.x, p.clientY - hold.y) > 10) { clearTimeout(hold.t); hold = null; }
  if (pk) { if (e.cancelable) e.preventDefault(); peekMove(p.clientX, p.clientY); }
}, { passive: false });

function tEnd(e) {
  if (hold) { clearTimeout(hold.t); hold = null; }
  if (pk) { if (e.cancelable) e.preventDefault(); killClick = Date.now(); closePeek(); }
}
document.addEventListener('touchend', tEnd, { passive: false });
document.addEventListener('touchcancel', tEnd, { passive: false });

/* peek ke baad wala click product na khole */
document.addEventListener('click', function (e) {
  if (Date.now() - killClick < 450) { e.preventDefault(); e.stopPropagation(); killClick = 0; }
}, true);
document.addEventListener('contextmenu', function (e) {
  var t = e.target;
  if (pk || hold || (t && t.closest && t.closest(CARD + ', .sh-img'))) e.preventDefault();
}, true);
})();
