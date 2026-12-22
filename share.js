/* AADHAYA — Owner Share (share.js) v7 — iPhone: owner page par manifest hata ke Home Screen icon owner URL se; v6 — owner link khula rahe to Add to Home Screen ka icon owner wala; v5 — search box me owner code type karke bhi chalu; v4 — photo share na ho to photo link + warning; v3 — photo hamesha saath (DB photo bhi); photo aane tak button ruka — button ab neeche Add to Order ke paas; logo par 2 sec dabakar bhi chalu  (20 Dec 2026, Yatin ke kehne par)
   Sirf Yatin ke phone par: product page aur "Your Order" me "Share" button.
   Do tarah:
     Supplier  = order form jaisa — item code, naam, finish, size, qty. Rate NAHI.
     Customer  = wahi items + sale rate (app ka hi rate, 50% off wale par off ke baad ka).
   Photo + message WhatsApp share se jaata hai (khud se kuch nahi bhejta — aap contact chunte ho).
   Message hamesha copy bhi ho jaata hai, taaki caption na aaye to paste kar sakein.

   Kaun dekhega: koi login nahi hai app me, isliye ek private link se phone "owner" banta hai:
     order.aadhayahardware.com/?owner=<code>   (ek baar kholo, phone yaad rakhta hai)
     ?owner=off  → is phone se hata do.
   Code me sirf uska hash hai, asli code nahi — dealer ko button kabhi nahi dikhta.
   Hatana ho to: index.html se iski <script> line hata dijiye. */
(function () {
"use strict";
var HASH = "cce55573cc81bd71e0fc4575da5445a8acc51cfdfbee2bf2bac3e5fe96d82249";
var LS = "aad_own";
var G = "#C8A84A";

function isOwner() { try { return localStorage.getItem(LS) === HASH; } catch (e) { return false; } }

/* ---------- owner unlock via ?owner= ---------- */
function sha(s) {
  if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.resolve("");
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(function (b) {
    return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  });
}
function cleanUrl() {
  try { var u = new URL(location.href); u.searchParams.delete("owner"); history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (e) {}
}
(function unlock() {
  var v = null;
  try { v = new URL(location.href).searchParams.get("owner"); } catch (e) {}
  if (v === null) return;
  if (v === "off") { try { localStorage.removeItem(LS); } catch (e) {} cleanUrl(); say("Share button is phone se hata diya"); return; }
  sha(v).then(function (h) {
    if (h !== HASH) { cleanUrl(); return; }
    var was = isOwner();
    try { localStorage.setItem(LS, HASH); } catch (e) {}
    if (!was) say("✓ Owner share chalu — product kholo, neeche 📤 Share dikhega");
    mount();
    /* URL me ?owner= rehne do: "Add to Home Screen" isi URL se icon banata hai → naya icon khulte hi owner */
    ownerManifest(v);
    if (isIOS() && !standalone()) homeHint();
  });
})();
function isIOS() { return /iPhone|iPad|iPod/i.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
function standalone() { try { return !!(navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches)); } catch (e) { return false; } }
/* Home-screen icon ka start_url bhi owner wala (Android/Chrome ke liye; iPhone page ka URL leta hai) */
function ownerManifest(code) {
  try {
    var ln = document.querySelector('link[rel="manifest"]'); if (!ln) return;
    /* iPhone: manifest ka start_url (/?source=pwa) owner code hata deta hai, aur blob manifest iPhone nahi padhta.
       Manifest hi hata do → "Add to Home Screen" isi page ka URL (?owner=…) leta hai → icon har baar owner khulta hai. */
    if (isIOS()) { ln.parentNode.removeChild(ln); return; }
    fetch("manifest.json").then(function (r) { return r.json(); }).then(function (m) {
      m.start_url = "/?owner=" + encodeURIComponent(code);
      m.id = "/?source=pwa";
      var blob = new Blob([JSON.stringify(m)], { type: "application/manifest+json" });
      ln.setAttribute("href", URL.createObjectURL(blob));
    }).catch(function () {});
  } catch (e) {}
}
function homeHint() {
  if (document.getElementById("oshHome")) return;
  var d = document.createElement("div"); d.id = "oshHome";
  d.style.cssText = "position:fixed;left:10px;right:10px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:10000;background:#111;color:#fff;border-radius:14px;padding:12px 40px 12px 14px;font-size:13.5px;line-height:1.45;box-shadow:0 8px 30px rgba(0,0,0,.35);font-family:inherit";
  d.innerHTML = '<b style="color:#C8A84A">Owner wala icon banao:</b><br>Neeche Safari ka Share ⬆️ dabao → <b>Add to Home Screen</b>. Purana AADHAYA icon hata dena.' +
    '<span style="position:absolute;right:12px;top:8px;font-size:20px;cursor:pointer">✕</span>';
  d.lastChild.onclick = function () { d.remove(); };
  (document.body || document.documentElement).appendChild(d);
}
function say(m) { setTimeout(function () { try { toast(m); } catch (e) {} }, 900); }

/* ---------- helpers (app ke globals: P, cur, selSize, selFin, qty, cart, IMG, offPrice, isEnq, uq, rowMatchesFin) ---------- */
function prod(code) { for (var i = 0; i < P.length; i++) if (P[i].code === code) return P[i]; return null; }
function unitIsSet(p) { try { return uq(2, p).indexOf("set") > -1; } catch (e) { return false; } }
function u(n, p) { try { return uq(n, p); } catch (e) { return n + " pcs"; } }
function per(p) { return unitIsSet(p) ? "set" : "pc"; }
function rs(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

/* app ke unitPriceOrig() jaisa hi, par kisi bhi product/size/finish ke liye */
function rateOf(p, size, fin) {
  try {
    if (isEnq(p)) return 0;
    var rows = p.priceRows || [], o = 0;
    if (!rows.length) return 0;
    if (size) {
      var sr = rows.filter(function (r) { return r.label.indexOf(size) > -1; });
      if (sr.length > 1 && fin) { var fm = sr.filter(function (r) { return rowMatchesFin(r.label, fin); }); if (fm.length) o = fm[0].price; }
      if (!o && sr.length) o = sr[0].price;
    }
    if (!o && fin) { var m = rows.filter(function (r) { return rowMatchesFin(r.label, fin); }); if (m.length) o = m[0].price; }
    if (!o) return 0;
    return offPrice(p, o);
  } catch (e) { return 0; }
}

/* ---------- state ---------- */
var S = { mode: "sup", lines: [], note: "", files: [], from: "" };

function lineFor(p, size, fin, q) {
  if (!size && (p.sizes || []).length) size = p.sizes[0];
  if (!fin && (p.finishes || []).length) fin = p.finishes[0];
  return { code: p.code, size: size || "", fin: fin || "", qty: q || "", rate: rateOf(p, size, fin) || "" };
}

/* ---------- message ---------- */
function msg() {
  var out = [], tq = 0, tq2 = 0, tot = 0, allRate = true, sup = S.mode === "sup";
  if (S.note.trim()) out.push(S.note.trim(), "");
  out.push(sup ? "*ORDER — AADHAYA*" : "*AADHAYA Hardware*");
  out.push("");
  S.lines.forEach(function (l, i) {
    var p = prod(l.code); if (!p) return;
    var q = Number(l.qty) || 0, r = Number(l.rate) || 0;
    var v = [l.fin, l.size].filter(Boolean).join(" · ");
    out.push((i + 1) + ". " + p.code + " " + p.name);
    if (sup) {
      out.push("   " + (v ? v + " — " : "") + (q ? "Qty: " + u(q, p) : "Qty: __"));
    } else {
      var t = r ? rs(r) + "/" + per(p) : (q ? u(q, p) + " — " : "") + "Rate: call karein";
      if (r && q) { t = u(q, p) + " × " + rs(r) + " = " + rs(q * r); tot += q * r; }
      else if (!r) allRate = false;
      out.push("   " + (v ? v + " — " : "") + t);
    }
    if (q) { if (unitIsSet(p)) tq2 += q; else tq += q; }
  });
  var tqs = [tq2 ? tq2 + (tq2 == 1 ? " set" : " sets") : "", tq ? tq + " pcs" : ""].filter(Boolean).join(" + ");
  if (S.lines.length > 1 && tqs) { out.push(""); out.push("Total qty: " + tqs); }
  if (!sup && tot && S.lines.length > 1 && allRate) out.push("Total: " + rs(tot));
  return out.join("\n");
}

/* ---------- photos (panel khulte hi taiyaar, taaki Share dabate hi chale) ----------
   Photo ka asli pata: accounts app wali photo (DB) pehle, phir product page par dikh rahi photo, phir repo ki CODE.jpg */
function dbPhoto(code) {
  try { var c = JSON.parse(localStorage.getItem("aad_dbcat_v3") || "null"); var rows = (c && c.rows) || [];
    for (var i = 0; i < rows.length; i++) if (rows[i].code === code && rows[i].image_url) return rows[i].image_url; } catch (e) {}
  return "";
}
function shownPhoto(code) {
  try { if (cur && cur.code === code) { var im = document.querySelector("#shBody .sh-img img"); if (im && im.src) return im.src; } } catch (e) {}
  return "";
}
function urlsFor(code) {
  var a = [dbPhoto(code), shownPhoto(code), IMG[code]], out = [];
  a.forEach(function (x) { if (x && out.indexOf(x) < 0) out.push(x); });
  return out;
}
function getBlob(urls) {
  if (!urls.length) return Promise.resolve(null);
  return fetch(urls[0], { mode: "cors" }).then(function (r) { return r.ok ? r.blob() : null; })
    .catch(function () { return null; })
    .then(function (b) { return (b && b.size > 500 && /^image\//.test(b.type || "image/")) ? b : getBlob(urls.slice(1)); });
}
var loading = 0;
function loadFiles() {
  S.files = [];
  var codes = [];
  S.lines.forEach(function (l) { if (codes.indexOf(l.code) < 0) codes.push(l.code); });
  codes = codes.slice(0, 10);
  var my = ++loading, left = codes.length;
  ready(false);
  if (!left) { ready(true); return; }
  codes.forEach(function (c) {
    getBlob(urlsFor(c)).then(function (b) {
      if (my !== loading) return;
      if (b) { try { S.files.push(new File([b], c.replace(/[^A-Za-z0-9._-]/g, "_") + ".jpg", { type: (b.type && b.type.indexOf("image/") === 0) ? b.type : "image/jpeg" })); } catch (e) {} }
      if (--left === 0) ready(true);
    });
  });
  setTimeout(function () { if (my === loading) ready(true); }, 8000);
}
function ready(ok) {
  var g = document.getElementById("oshG"); if (!g) return;
  g.disabled = !ok;
  g.style.opacity = ok ? "1" : ".6";
  g.textContent = ok ? (S.files.length ? "📷 Photo + message bhejo" : "WhatsApp par bhejo") : "Photo aa rahi hai…";
}

/* ---------- UI ---------- */
var css =
"#osh-bg{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9998;display:none}" +
"#osh{position:fixed;left:0;right:0;bottom:0;max-height:92vh;background:#fff;color:#111;z-index:9999;border-radius:20px 20px 0 0;display:none;flex-direction:column;font-family:inherit;box-shadow:0 -10px 40px rgba(0,0,0,.25)}" +
"#osh.on,#osh-bg.on{display:flex}#osh-bg.on{display:block}" +
"#osh .oh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 10px;border-bottom:1px solid #eee}" +
"#osh .oh b{font-size:15px;letter-spacing:.3px}#osh .ox{font-size:20px;padding:2px 8px;cursor:pointer;color:#666}" +
"#osh .ob{overflow:auto;padding:12px 16px;flex:1}" +
"#osh .tg{display:flex;background:#f3f1ea;border-radius:12px;padding:4px;gap:4px;margin-bottom:12px}" +
"#osh .tg div{flex:1;text-align:center;padding:9px 4px;border-radius:9px;font-size:13px;font-weight:600;color:#555;cursor:pointer}" +
"#osh .tg div.on{background:#111;color:#fff}" +
"#osh .ln{border:1px solid #eee;border-radius:12px;padding:10px;margin-bottom:8px;display:flex;gap:10px;align-items:flex-start}" +
"#osh .ln img{width:46px;height:46px;object-fit:cover;border-radius:8px;background:#f6f6f6;flex:none}" +
"#osh .lc{flex:1;min-width:0}#osh .lt{font-size:12.5px;font-weight:600;margin-bottom:6px}" +
"#osh .lr{display:flex;gap:6px;flex-wrap:wrap}" +
"#osh select,#osh input,#osh textarea{font:inherit;font-size:13px;border:1px solid #ddd;border-radius:8px;padding:7px 8px;background:#fff;color:#111;min-width:0}" +
"#osh select{flex:1 1 90px}#osh input.q{width:70px}#osh input.r{width:80px}" +
"#osh .ld{color:#b00;font-size:18px;padding:0 4px;cursor:pointer;line-height:30px}" +
"#osh .add{font-size:12.5px;color:#8a6d1c;font-weight:600;cursor:pointer;padding:4px 0 10px}" +
"#osh textarea{width:100%;box-sizing:border-box;resize:vertical}" +
"#osh .pv{white-space:pre-wrap;background:#f7f7f2;border-radius:10px;padding:10px;font-size:12px;line-height:1.45;margin-top:10px;color:#333}" +
"#osh .lb{font-size:10.5px;letter-spacing:1px;color:#888;margin:10px 0 5px;font-weight:600}" +
"#osh .of{padding:10px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #eee;display:flex;gap:8px}" +
"#osh .of button{flex:1;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:700;font-size:14px;cursor:pointer}" +
"#osh .go{background:#25D366;color:#fff}#osh .cp{background:#f3f1ea;color:#111;flex:0 0 auto!important;padding:13px 16px!important}" +
".osh-btn{flex:0 0 auto!important;border:2px solid #25D366;color:#128C4A;background:#fff;border-radius:13px;padding:0 16px;min-height:52px;font-size:15px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit;display:flex;align-items:center;gap:6px}";

function el(h) { var d = document.createElement("div"); d.innerHTML = h; return d.firstChild; }

function build() {
  if (document.getElementById("osh")) return;
  var st = document.createElement("style"); st.id = "oshCss"; st.textContent = css; document.head.appendChild(st);
  document.body.appendChild(el('<div id="osh-bg"></div>'));
  document.body.appendChild(el(
    '<div id="osh" role="dialog" aria-label="Share">' +
    '<div class="oh"><b>Share on WhatsApp</b><span class="ox">✕</span></div>' +
    '<div class="ob">' +
    '<div class="tg"><div data-m="sup">Supplier ko order</div><div data-m="cus">Customer ko rate</div></div>' +
    '<div id="oshL"></div><div class="add" id="oshAdd">+ Aur size / finish</div>' +
    '<div class="lb">APNA MESSAGE (optional)</div><textarea id="oshN" rows="2" placeholder="Jaise: Bhai ye maal jaldi bhejna"></textarea>' +
    '<div class="lb">JAAYEGA</div><div class="pv" id="oshP"></div>' +
    '<div id="oshW" style="display:none;margin-top:10px;font-size:12px;line-height:1.45;background:#fff4e5;border:1px solid #f0c27a;border-radius:10px;padding:9px 10px;color:#7a4b00">⚠ Is browser se photo file nahi jaati — photo ka link jaayega. Photo ke saath bhejna ho to order app <b>Chrome</b> me ya Home-screen wale app se kholo.</div>' +
    '</div>' +
    '<div class="of"><button class="cp" id="oshC">Copy</button><button class="go" id="oshG">WhatsApp par bhejo</button></div>' +
    '</div>'));
  document.getElementById("osh-bg").onclick = close;
  document.querySelector("#osh .ox").onclick = close;
  [].forEach.call(document.querySelectorAll("#osh .tg div"), function (d) {
    d.onclick = function () { S.mode = d.getAttribute("data-m"); draw(); };
  });
  document.getElementById("oshN").oninput = function () { S.note = this.value; pv(); };
  document.getElementById("oshAdd").onclick = function () {
    var last = S.lines[S.lines.length - 1]; if (!last) return;
    var p = prod(last.code);
    S.lines.push(lineFor(p, last.size, last.fin, ""));
    draw();
  };
  document.getElementById("oshC").onclick = function () { copy(msg()); try { toast("Message copy ho gaya"); } catch (e) {} };
  document.getElementById("oshG").onclick = send;
}

function opts(list, v) {
  return list.map(function (x) { return '<option' + (x === v ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("");
}

function draw() {
  [].forEach.call(document.querySelectorAll("#osh .tg div"), function (d) { d.classList.toggle("on", d.getAttribute("data-m") === S.mode); });
  var sup = S.mode === "sup", h = "";
  S.lines.forEach(function (l, i) {
    var p = prod(l.code); if (!p) return;
    var sz = (p.sizes || []).length ? '<select data-i="' + i + '" data-k="size">' + opts(p.sizes, l.size) + "</select>" : "";
    var fn = (p.finishes || []).length ? '<select data-i="' + i + '" data-k="fin">' + opts(p.finishes, l.fin) + "</select>" : "";
    var q = '<input class="q" type="number" inputmode="numeric" min="0" placeholder="Qty" data-i="' + i + '" data-k="qty" value="' + esc(l.qty) + '">';
    var r = sup ? "" : '<input class="r" type="number" inputmode="decimal" min="0" placeholder="Rate ₹" data-i="' + i + '" data-k="rate" value="' + esc(l.rate) + '">';
    h += '<div class="ln"><img src="' + esc(IMG[p.code]) + '" alt=""><div class="lc"><div class="lt">' + esc(p.code) + " · " + esc(p.name) + "</div>" +
      '<div class="lr">' + fn + sz + q + r + "</div></div>" +
      (S.lines.length > 1 ? '<span class="ld" data-del="' + i + '">✕</span>' : "") + "</div>";
  });
  var L = document.getElementById("oshL"); L.innerHTML = h;
  [].forEach.call(L.querySelectorAll("select,input"), function (x) {
    var ev = x.tagName === "SELECT" ? "change" : "input";
    x.addEventListener(ev, function () {
      var l = S.lines[+x.getAttribute("data-i")], k = x.getAttribute("data-k");
      l[k] = x.value;
      if (k === "size" || k === "fin") { l.rate = rateOf(prod(l.code), l.size, l.fin) || ""; draw(); return; }
      pv();
    });
  });
  [].forEach.call(L.querySelectorAll("[data-del]"), function (x) {
    x.onclick = function () { S.lines.splice(+x.getAttribute("data-del"), 1); draw(); };
  });
  document.getElementById("oshAdd").style.display = S.from === "item" ? "" : "none";
  document.getElementById("oshN").value = S.note;
  pv();
}
function pv() {
  document.getElementById("oshP").textContent = msg();
  var w = document.getElementById("oshW"); if (w) w.style.display = canFiles() ? "none" : "block";
}

function open(lines, from) {
  build();
  S.lines = lines; S.from = from; S.note = "";
  draw(); loadFiles();
  document.getElementById("osh").classList.add("on");
  document.getElementById("osh-bg").classList.add("on");
}
function close() {
  var o = document.getElementById("osh"); if (o) o.classList.remove("on");
  var b = document.getElementById("osh-bg"); if (b) b.classList.remove("on");
}

function copy(t) {
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).catch(function () {}); return; } } catch (e) {}
  try { var a = document.createElement("textarea"); a.value = t; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); } catch (e) {}
}

function send() {
  var t = msg();
  copy(t); /* backup: caption na aaye to paste */
  var files = S.files.slice();
  var data = { text: t };
  if (files.length) data.files = files;
  var can = false;
  try { can = !!(navigator.share && (!files.length || (navigator.canShare && navigator.canShare({ files: files })))); } catch (e) {}
  if (can) {
    navigator.share(data).then(function () { close(); }).catch(function (e) {
      if (e && e.name === "AbortError") return;
      /* photo ke saath nahi gaya to sirf photo try karo, message clipboard me hai */
      if (files.length) { navigator.share({ files: files }).then(close).catch(function () { wa(t); }); return; }
      wa(t);
    });
    return;
  }
  wa(t);
}
/* Photo file share na ho sake (kuch in-app browser) to photo ka link message me — WhatsApp uski photo dikhata hai */
function photoLinks() {
  var codes = [], out = [];
  S.lines.forEach(function (l) { if (codes.indexOf(l.code) < 0) codes.push(l.code); });
  codes.slice(0, 5).forEach(function (c) {
    var u = urlsFor(c)[0]; if (!u) return;
    try { out.push(new URL(u, location.href).href); } catch (e) {}
  });
  return out;
}
function canFiles() {
  try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.jpg", { type: "image/jpeg" })] })); } catch (e) { return false; }
}
function wa(t) {
  var L = photoLinks();
  if (L.length) t = t + "\n\nPhoto: " + L.join("\n");
  location.href = "https://wa.me/?text=" + encodeURIComponent(t);
}

/* ---------- buttons ---------- */
function fromSheet() {
  if (typeof cur === "undefined" || !cur) return;
  var q = 0; try { q = qty; } catch (e) {}
  var s = null, f = null; try { s = selSize; f = selFin; } catch (e) {}
  open([lineFor(cur, s, f, q > 1 ? q : "")], "item");
}
function fromCart() {
  var c = []; try { c = cart || []; } catch (e) {}
  if (!c.length) { try { toast("Order khaali hai"); } catch (e) {} return; }
  var lines = c.map(function (it) {
    var p = prod(it.code); if (!p) return null;
    var l = lineFor(p, it.size, it.finish, it.qty);
    if (it.price) l.rate = it.price;
    return l;
  }).filter(Boolean);
  open(lines, "cart");
}

function addBtn(sheetId, fn) {
  var bar = document.querySelector("#" + sheetId + " .sh-cta");
  if (!bar || bar.querySelector(".osh-btn")) return;
  if (!document.getElementById("oshCss2")) { var st = document.createElement("style"); st.id = "oshCss2"; st.textContent = css; document.head.appendChild(st); }
  var b = document.createElement("button");
  b.className = "osh-btn"; b.type = "button"; b.textContent = "📤 Share";
  b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); fn(); };
  bar.insertBefore(b, bar.firstChild);
}

/* App ke search box me owner code type karo → owner chalu (sabse aasaan, har browser me) */
document.addEventListener("input", function (e) {
  var el = e.target; if (!el || el.tagName !== "INPUT") return;
  var v = String(el.value || "").trim();
  if (v.length < 10 || v.length > 40 || v.indexOf("aad-") !== 0) return;
  sha(v).then(function (h) {
    if (h !== HASH) return;
    try { localStorage.setItem(LS, HASH); } catch (x) {}
    el.value = ""; try { el.dispatchEvent(new Event("input", { bubbles: true })); } catch (x) {}
    try { el.blur(); } catch (x) {}
    try { toast("✓ Owner share chalu — product kholo, neeche 📤 Share"); } catch (x) {}
    mount();
  });
}, true);

/* App ke andar se owner chalu: upar AADHAYA logo par 2 second ungli rakho → code daalo.
   (Link kisi aur browser me khula ho to bhi yahin se chalu ho jaata hai.) */
(function hold() {
  var tm = null, fired = false;
  function down(e) {
    if (!e.target.closest || !e.target.closest(".hdrlogo")) return;
    fired = false; clearTimeout(tm);
    tm = setTimeout(function () {
      fired = true;
      if (isOwner()) { try { toast("Owner share chalu hai — product kholo, neeche 📤 Share"); } catch (x) {} return; }
      var c = window.prompt("Owner code");
      if (!c) return;
      sha(c.trim()).then(function (h) {
        if (h === HASH) { try { localStorage.setItem(LS, HASH); } catch (x) {} try { toast("✓ Owner share chalu"); } catch (x) {} mount(); }
        else { try { toast("Code galat hai"); } catch (x) {} }
      });
    }, 2000);
  }
  function up() { clearTimeout(tm); }
  document.addEventListener("pointerdown", down, true);
  document.addEventListener("pointerup", up, true);
  document.addEventListener("pointercancel", up, true);
  document.addEventListener("click", function (e) { if (fired && e.target.closest && e.target.closest(".hdrlogo")) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
  document.addEventListener("contextmenu", function (e) { if (e.target.closest && e.target.closest(".hdrlogo")) e.preventDefault(); }, true);
})();

function mount() {
  if (!isOwner()) return;
  addBtn("sheet", fromSheet);
  addBtn("cartSheet", fromCart);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
window.addEventListener("load", mount);
})();
