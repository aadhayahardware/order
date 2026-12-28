/* AADHAYA — Catalogue → Database  (v5: + categories DB se — tagline, 50% OFF, kram)
   Accounting app (Supabase) me jo product "show in app" hai aur jiska catalogue data
   (finishes / sizes / rates) bhara hai, woh yahan se order app me apne aap aa jaata hai.
   - index.html ki list (P[]) me jo product pehle se hai use yeh CHHEDTA NAHI — sirf naye add karta hai.
   - Nayi category (jaise "Knobs") apne aap chip, landing card aur home tile ke saath dikhti hai.
   - Pichhli visit ka data phone me cache rehta hai, isliye page turant khulta hai; peeche se taaza data aata hai.
   - Rate aur live stock pehle ki tarah price.js / stock.js se aate hain.
   Hatana ho to: index.html se iski <script> line hata dijiye. */
(function () {
"use strict";
if (typeof P === "undefined" || typeof CATS === "undefined") return;

var URL = "https://rtgfbovemrxfsiflwmvp.supabase.co/rest/v1/v_public_catalog" +
  "?select=code,name,category,series,material,finishes,sizes,priceRows,priceNote,description,bestseller,isNew,featured,image_url,image2_url" +
  "&finishes=neq.%5B%5D&order=sort_order.asc";
var KEY = "sb_publishable_BjpMZA25KLEHoDiX1FYZmA_W_7XBwjN";
var CK = "aad_dbcat_v3"; /* v3: Door Stoppers + General + accessories → Accessories, naye codes */
/* 3rd photo onwards (DB has 2 photo slots): code -> [files in this repo]. swap.js reads it too. */
var MORE = window.AAD_MORE = { "AH-WM-KB-006": ["AH-WM-KB-006-3.jpg"],
  /* Premium Main Door: har finish ki pastel photo (28 Dec 2026, Yatin ke kehne par). -p1 = image2_url, baaki yahan, finishes list ke kram me */
  "AH-PM-MD-001": ["AH-PM-MD-001-p2.jpg", "AH-PM-MD-001-2.jpg"],
  "AH-PM-MD-002": ["AH-PM-MD-002-p2.jpg"],
  "AH-PM-MD-003": ["AH-PM-MD-003-p2.jpg", "AH-PM-MD-003-p3.jpg", "AH-PM-MD-003-p4.jpg"],
  "AH-PM-MD-004": ["AH-PM-MD-004-p2.jpg", "AH-PM-MD-004-p3.jpg", "AH-PM-MD-004-p4.jpg"],
  "AH-PM-MD-005": ["AH-PM-MD-005-p2.jpg", "AH-PM-MD-005-p3.jpg"],
  "AH-PM-MD-006": ["AH-PM-MD-006-p2.jpg"] };
var PH = {}, PH2 = {}, DBC = {}; /* code -> uploaded photo URL (accounting app se) */

/* Nayi category ki tagline + 50% OFF wali categories */
var TAGLINE = { "Knobs": "Zinc Alloy Designer Knobs", "Accessories": "Premium Accessories" };
var DISC_ADD = ["Knobs"];
try { DISC_ADD.forEach(function (c) { if (DISC_CATS.indexOf(c) < 0) DISC_CATS.push(c); }); } catch (e) {}

function has(code) { for (var i = 0; i < P.length; i++) if (P[i].code === code) return true; return false; }
function hasCat(n) { for (var i = 0; i < CATS.length; i++) if (CATS[i].name === n) return true; return false; }
function arr(v) { return Array.isArray(v) ? v : []; }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function imgOf(code) { if (PH[code]) return PH[code]; try { return IMG[code]; } catch (e) { return code + ".jpg"; } }
function safe(code) { return String(code).replace(/[^A-Za-z0-9._-]/g, "_"); }
function isOff(n) { try { return DISC_CATS.indexOf(n) > -1; } catch (e) { return false; } }

function merge(rows) {
  var newCats = [], added = 0;
  (rows || []).forEach(function (r) {
    if (!r || !r.code) return;
    /* IMG[] code ke space / * / ” ko "_" bana deta hai (HEAVY CONSIL 1” → HEAVY_CONSIL_1_.jpg) — dono naam se photo milni chahiye */
    if (r.image_url && r.image_url.indexOf("supabase.co") > -1) PH[r.code] = PH[safe(r.code)] = r.image_url;
    if (r.image2_url) PH2[r.code] = r.image2_url;
    if (!r.category || has(r.code)) {
      if (r.isNew) P.forEach(function (p) { if (p.code === r.code) p.isNew = true; });
      /* DB se aaya product (purani cache wala) dusri category me gaya ho to yahan bhi badlo */
      if (r.category && DBC[r.code]) P.forEach(function (p) {
        if (p.code === r.code && p.category !== r.category) {
          p.category = r.category; added++;
          if (!hasCat(r.category)) { CATS.push({ name: r.category, tagline: TAGLINE[r.category] || "Premium Range" }); newCats.push(r.category); }
        }
      });
      return;
    }
    DBC[r.code] = 1;
    P.push({
      code: r.code, name: r.name || r.code, category: r.category,
      series: r.series || "", material: r.material || "",
      finishes: arr(r.finishes), sizes: arr(r.sizes), priceRows: arr(r.priceRows),
      priceNote: r.priceNote || "Per piece, excl. GST", description: r.description || "",
      bestseller: !!r.bestseller, isNew: !!r.isNew, featured: !!r.featured
    });
    added++;
    if (!hasCat(r.category)) {
      CATS.push({ name: r.category, tagline: TAGLINE[r.category] || "Premium Range" });
      newCats.push(r.category);
    }
  });
  newCats.forEach(addCatUI);
  return added;
}

/* index.html chips + landing cards pehle hi ban chuke hote hain — nayi category ke liye yahan jodte hain */
function addCatUI(name) {
  var first = null;
  for (var i = 0; i < P.length; i++) if (P[i].category === name) { first = P[i]; break; }
  var count = P.filter(function (p) { return p.category === name; }).length;

  var chips = document.getElementById("chips");
  if (chips && ![].some.call(chips.children, function (c) { return c.textContent === name; })) {
    var d = document.createElement("div"); d.className = "chip"; d.textContent = name;
    d.onclick = function () {
      try { cat = name; } catch (e) {}
      [].forEach.call(chips.children, function (c) { c.classList.toggle("on", c.textContent === name); });
      try { render(); } catch (e) {}
    };
    chips.appendChild(d);
  }

  var lc = document.getElementById("landCats");
  if (lc && first && !lc.querySelector('[data-dbcat="' + name + '"]')) {
    var el = document.createElement("div"); el.className = "lcard"; el.setAttribute("data-dbcat", name);
    el.onclick = function () { try { enterApp(name); } catch (e) {} };
    el.innerHTML = '<div class="lcimg">' + (isOff(name) ? '<span class="lcoff">50% OFF</span>' : '') +
      '<img loading="lazy" src="' + esc(imgOf(first.code)) + '"></div>' +
      '<div class="lcbd"><div class="lct">' + esc((TAGLINE[name] || "Premium Range").toUpperCase()) + '</div>' +
      '<div class="lcn">' + esc(name) + '</div><div class="lcc">' + count + ' products →</div></div>';
    lc.appendChild(el);
  }

  /* ui.js home "Shop by category" row — agar pehle ban chuki ho */
  var row = document.querySelector("#uCatsRow .u-crow");
  if (row && first && !row.querySelector('[data-cat="' + name + '"]')) {
    var b = document.createElement("div");
    b.innerHTML = '<button type="button" class="u-cat" data-cat="' + esc(name) + '"><div class="u-ci"><img loading="lazy" alt="" src="' +
      esc(imgOf(first.code)) + '"></div><div class="u-cn">' + esc(name) + '</div>' + (isOff(name) ? '<span class="u-co">50% OFF</span>' : '') + '</button>';
    row.appendChild(b.firstChild);
  }
}


/* 3. Uploaded photo: index.html ki IMG list badle bina, page ki <img> me CODE.jpg ki jagah DB photo */
function fname(u) { try { return decodeURIComponent(String(u).split("?")[0].split("/").pop()); } catch (e) { return ""; } }
function swapImgs(root) {
  if (!root || !root.querySelectorAll) return;
  var list = root.tagName === "IMG" ? [root] : root.querySelectorAll("img");
  [].forEach.call(list, function (im) {
    var f = fname(im.getAttribute("src") || ""); if (!/\.jpg$/i.test(f)) return;
    var code = f.replace(/\.jpg$/i, ""); if (PH[code] && im.src !== PH[code]) im.src = PH[code];
  });
}
/* 4. Product sheet me 2nd photo: tap / swipe se badle */
function gallery() {
  var box = document.querySelector("#shBody .sh-img"); if (!box || box.getAttribute("data-g")) return;
  var code = (document.getElementById("shCode") || {}).textContent || ""; var u2 = PH2[code];
  if (!u2) return;
  var im = box.querySelector("img"); if (!im) return;
  var pics = [PH[code] || im.getAttribute("src"), u2].concat(MORE[code] || []), k = 0;
  box.setAttribute("data-g", "1"); box.style.position = "relative";
  var dots = document.createElement("div");
  dots.style.cssText = "position:absolute;left:0;right:0;bottom:10px;display:flex;gap:6px;justify-content:center;pointer-events:none";
  /* 23 Dec 2026 se 2nd photo = asli (real) photo; uske pehle wali 2nd photos par label nahi */
  var up = /\/2-(\d{13})\./.exec(u2), real = !!up && +up[1] > 1797997000000, tag = document.createElement("div");
  tag.style.cssText = "position:absolute;left:12px;bottom:12px;padding:5px 10px;border-radius:999px;background:rgba(20,17,12,.82);color:#F2D98A;font-size:12px;font-weight:700;pointer-events:none;z-index:3";
  if (real) box.appendChild(tag);
  function show(n) { k = (n + pics.length) % pics.length; im.src = pics[k]; mark(k); }
  function mark(k) { tag.textContent = k ? "📷 असली फोटो" : "असली फोटो देखें →";
    dots.innerHTML = pics.map(function (_, i) { return '<span style="width:7px;height:7px;border-radius:50%;background:' + (i === k ? "#C8A84A" : "rgba(0,0,0,.25)") + '"></span>'; }).join(""); }
  box.appendChild(dots); show(0);
  /* slide.js (28 Dec 2026): fade + ungli se swipe. Woh script hata do to neeche wala purana seedha badlav chalta hai */
  box._gal = { pics: pics, at: function () { return k; }, show: show, mark: mark };
  if (window.AAD_SLIDE) AAD_SLIDE.ready(box);
  box.addEventListener("click", function () { if (window.AAD_SLIDE) AAD_SLIDE.click(box); else show(k + 1); });
  var x0 = null;
  box.addEventListener("touchstart", function (e) { if (!window.AAD_SLIDE) x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) show(k + (d < 0 ? 1 : -1)); x0 = null; });
}
function sweep() { swapImgs(document.body); gallery(); deep(); }
/* 5. Seedha product link: order.aadhayahardware.com/?item=CODE */
var DEEP = null, deepDone = false;
try { DEEP = (new URLSearchParams(location.search).get("item") || "").trim().toUpperCase() || null; } catch (e) {}
function deep() {
  if (!DEEP || deepDone) return;
  var p = null; for (var i = 0; i < P.length; i++) if (String(P[i].code).toUpperCase() === DEEP) { p = P[i]; break; }
  if (!p) return;
  deepDone = true;
  setTimeout(function () {
    try { enterApp(p.category); } catch (e) {}
    try { openSheet(p.code); } catch (e) {}
  }, 300);
}

try {
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) swapImgs(n); }); });
    gallery();
  }).observe(document.documentElement, { childList: true, subtree: true });
} catch (e) {}


/* 6. Categories DB se (accounting app → Categories): tagline, 50% OFF, kram */
var CURL = "https://rtgfbovemrxfsiflwmvp.supabase.co/rest/v1/v_public_categories?select=name,tagline,sort_order,disc&order=sort_order.asc";
var CCK = "aad_dbcats_v1", CROWS = null;
function txt(el, sel) { var x = el.querySelector(sel); return x ? x.textContent.trim() : ""; }
function reorderKids(box, keyFn, order) {
  if (!box) return;
  var kids = [].slice.call(box.children), pos = {};
  order.forEach(function (n, i) { pos[n] = i; });
  var movable = kids.filter(function (k) { return pos.hasOwnProperty(keyFn(k)); });
  if (movable.length < 2) return;
  var anchor = movable[0].previousSibling;
  movable.sort(function (a, b) { return pos[keyFn(a)] - pos[keyFn(b)]; });
  movable.forEach(function (k) { box.insertBefore(k, anchor ? anchor.nextSibling : box.firstChild); anchor = k; });
}
function applyCats(rows) {
  if (!Array.isArray(rows) || !rows.length) return;
  CROWS = rows;
  var byN = {}; rows.forEach(function (r) { byN[r.name] = r; if (r.tagline) TAGLINE[r.name] = r.tagline; });
  /* 50% OFF */
  try {
    rows.forEach(function (r) {
      var i = DISC_CATS.indexOf(r.name);
      if (r.disc && i < 0) DISC_CATS.push(r.name);
      if (!r.disc && i > -1) DISC_CATS.splice(i, 1);
    });
  } catch (e) {}
  /* tagline + kram */
  CATS.forEach(function (c) { if (byN[c.name] && byN[c.name].tagline) c.tagline = byN[c.name].tagline; });
  var idx = {}; CATS.forEach(function (c, i) { idx[c.name] = i; });
  CATS.sort(function (a, b) {
    var x = byN[a.name] ? byN[a.name].sort_order : 1000 + idx[a.name], y = byN[b.name] ? byN[b.name].sort_order : 1000 + idx[b.name];
    return x - y;
  });
  var order = CATS.map(function (c) { return c.name; });
  reorderKids(document.getElementById("chips"), function (k) { return k.textContent.trim(); }, order);
  var lc = document.getElementById("landCats");
  reorderKids(lc, function (k) { return txt(k, ".lcn"); }, order);
  if (lc) [].forEach.call(lc.children, function (k) {
    var n = txt(k, ".lcn"), c = byN[n]; if (!c) return;
    var t = k.querySelector(".lct"); if (t && c.tagline) t.textContent = c.tagline.toUpperCase();
    var box = k.querySelector(".lcimg"), b = k.querySelector(".lcoff");
    if (c.disc && !b && box) { var s = document.createElement("span"); s.className = "lcoff"; s.textContent = "50% OFF"; box.insertBefore(s, box.firstChild); }
    if (!c.disc && b) b.remove();
  });
  var row = document.querySelector("#uCatsRow .u-crow");
  reorderKids(row, function (k) { return k.getAttribute("data-cat") || ""; }, order);
  if (row) [].forEach.call(row.children, function (k) {
    var c = byN[k.getAttribute("data-cat")]; if (!c) return;
    var b = k.querySelector(".u-co");
    if (c.disc && !b) { var s = document.createElement("span"); s.className = "u-co"; s.textContent = "50% OFF"; k.appendChild(s); }
    if (!c.disc && b) b.remove();
  });
}
function loadCats() {
  fetch(CURL, { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rows) {
      if (!Array.isArray(rows)) return;
      try { localStorage.setItem(CCK, JSON.stringify(rows)); } catch (e) {}
      applyCats(rows); try { (window.aadRenderSoon || render)(); } catch (e) {}
    }).catch(function () {});
}

/* 1. turant: pichhli visit ka cache */
try { var c = JSON.parse(localStorage.getItem(CK) || "null"); if (c && c.rows) merge(c.rows); } catch (e) {}
try { var cc = JSON.parse(localStorage.getItem(CCK) || "null"); if (cc) applyCats(cc); } catch (e) {}
if (document.readyState !== "loading") sweep(); else document.addEventListener("DOMContentLoaded", sweep);

/* 2. peeche se: taaza data */
function load() {
  fetch(URL, { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rows) {
      if (!Array.isArray(rows)) return;
      try { localStorage.setItem(CK, JSON.stringify({ t: Date.now(), rows: rows })); } catch (e) {}
      if (merge(rows)) { try { (window.aadRenderSoon || render)(); } catch (e) {} }
      if (CROWS) applyCats(CROWS);
      sweep();
    }).catch(function () {});
}
load();
loadCats();
/* ui.js ki home row baad me banti hai — tab bhi kram/badge lagao */
try { var _cw = 0, _ct = setInterval(function () { if (CROWS && document.querySelector("#uCatsRow .u-crow")) { applyCats(CROWS); clearInterval(_ct); } if (++_cw > 20) clearInterval(_ct); }, 500); } catch (e) {}
})();
