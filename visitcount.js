/* AADHAYA order app — owner visitor counter (visitcount.js) v4 — owner ke apne phone ginti me nahi: sahi code wala
   phone apna visitor id bhejta hai, server use ginti se bahar rakhta hai (sirf bahar ke log dikhte hain);
   v2 — iPhone: poora message/link paste karo to bhi
   code khud nikal leta hai, "Aad-" (bada A) bhi chalta hai, aur prompt ki jagah apna chhota box + Paste button;
   v1 — 24 Dec 2026, Yatin ke kehne par
   Sirf owner ke phone par (wahi owner check jo share.js me hai): home par header ke neeche ek line —
     Aaj ke visitors: 5 log · 14 baar khula
   "log" = aaj app kholne wale alag-alag phone/computer, number saved ho ya na ho, India time se aaj.
   Accounts app ka Visitors page sabko ginta hai, yahan owner ke phone nahi ginte. Line dabao → ginti taaza.
   Ginti Supabase app_visits_today(p_key) se aati hai: server owner code khud jaanchta hai aur sirf do
   number deta hai — kisi ka naam/number nahi. Dealer ke phone par yeh file turant ruk jaati hai.
   Hatana ho to: index.html se iski <script> line hata dijiye. */
(function () {
"use strict";
var RPC = "https://rtgfbovemrxfsiflwmvp.supabase.co/rest/v1/rpc/app_visits_today";
var KEY = "sb_publishable_BjpMZA25KLEHoDiX1FYZmA_W_7XBwjN";
var HASH = "cce55573cc81bd71e0fc4575da5445a8acc51cfdfbee2bf2bac3e5fe96d82249"; /* share.js wala hi */
var OWN = "aad_own", CODE = "aad_own_k";

function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function put(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
function isOwner() { return get(OWN) === HASH; }
function sha(s) {
  if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.resolve("");
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(function (b) {
    return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  });
}
/* text me se code dhoondho: akela code, link (?owner=…) ya poora copy kiya hua message — sab chalega.
   iPhone pehla akshar bada kar deta hai (Aad-) aur 0 ki jagah O type ho jata hai, wo bhi theek kar lo */
function find(t) {
  var m = String(t || "").replace(/[\u2010-\u2015\u2212]/g, "-").match(/aad-[a-z0-9]{4,40}/gi) || [], out = [];
  m.slice(0, 6).forEach(function (c) {
    /* paste me line toot kar agla shabd code se chipak jata hai, isliye chhote tukde bhi dekho */
    for (var r = c.slice(4); r.length > 3; r = r.slice(0, -1))
      ["aad-" + r, "aad-" + r.replace(/[oO]/g, "0")].forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
  });
  return out;
}
/* sahi code ho tabhi is phone me yaad rakho */
function keep(t) {
  var list = find(t);
  if (!list.length) return Promise.resolve(false);
  return Promise.all(list.map(sha)).then(function (hs) {
    var i = hs.indexOf(HASH); if (i < 0) return false;
    put(CODE, list[i]); put(OWN, HASH); return true;
  });
}

var el = null, busy = false, last = 0, tries = 0;
var NEED = "· dekhne ke liye owner code daalo";
var EYE = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#B8862A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';

function text(big, small) {
  if (!el) return;
  el.innerHTML = EYE + '<b></b><small></small>';
  el.children[1].textContent = big; el.children[2].textContent = small || "";
}
function mount() {
  if (el && document.contains(el)) return true;
  var hd = document.getElementById("h3hd"); if (!hd) return false;
  if (!document.getElementById("vcCss")) {
    var st = document.createElement("style"); st.id = "vcCss";
    st.textContent = "#vcOwn{display:flex;align-items:center;gap:6px;max-width:100%;box-sizing:border-box;margin-top:8px;padding:6px 12px;border:1px solid #E3D3A2;border-radius:999px;background:rgba(255,255,255,.72);color:#1C1A16;font:inherit;font-size:13.5px;line-height:1.3;cursor:pointer;text-align:left;white-space:nowrap}" +
      "#vcOwn b{font-weight:800}#vcOwn small{font-size:12.5px;font-weight:600;color:#6B6455}#vcOwn:active{transform:scale(.98)}";
    document.head.appendChild(st);
  }
  el = document.createElement("button"); el.type = "button"; el.id = "vcOwn";
  el.onclick = function () { if (get(CODE)) load(); else ask(); };
  hd.appendChild(el);
  return true;
}
/* chhota code box (iPhone par prompt me poora message paste karne se code galat ho jata tha) */
function ask() {
  if (document.getElementById("vcBox")) return;
  var bg = document.createElement("div"); bg.id = "vcBox";
  bg.style.cssText = "position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.45);display:flex;justify-content:center;align-items:flex-start;padding:90px 16px 16px;box-sizing:border-box;font-family:inherit";
  bg.innerHTML = '<div style="width:100%;max-width:360px;background:#fff;color:#1C1A16;border-radius:16px;padding:16px;box-sizing:border-box;box-shadow:0 12px 40px rgba(0,0,0,.35)">' +
    '<b style="font-size:16px">Owner code</b><div style="font-size:13px;color:#6B6455;margin:4px 0 10px;line-height:1.4">Code wala poora message copy karke yahan paste kar do, code apne aap mil jayega.</div>' +
    '<input type="text" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Yahan paste karo" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px 12px;border:1px solid #D9CBA0;border-radius:10px;background:#fff;color:#1C1A16">' +
    '<div style="min-height:18px;font-size:13px;color:#B3261E;margin:6px 0"></div>' +
    '<div style="display:flex;gap:8px"><button type="button" style="flex:1;font:inherit;font-weight:700;font-size:15px;padding:11px;border:0;border-radius:10px;background:#EFE9DA;color:#1C1A16">Band karo</button>' +
    '<button type="button" style="flex:1;font:inherit;font-weight:700;font-size:15px;padding:11px;border:0;border-radius:10px;background:#C8A84A;color:#1C1A16">Paste</button></div></div>';
  var inp = bg.querySelector("input"), err = inp.nextSibling, bt = bg.querySelectorAll("button"), paste = bt[1];
  function close() { bg.remove(); }
  function check(show) {
    var t = inp.value;
    keep(t).then(function (ok) {
      if (ok) { close(); load(); }
      else if (show) err.textContent = t.trim() ? "Isme sahi code nahi mila" : "Pehle code wala message copy karo";
    });
  }
  function label() { paste.textContent = inp.value.trim() ? "OK" : "Paste"; }
  inp.addEventListener("input", function () { err.textContent = ""; label(); check(false); });
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(true); });
  bt[0].onclick = close;
  bg.onclick = function (e) { if (e.target === bg) close(); };
  paste.onclick = function () {
    if (inp.value.trim()) { check(true); return; }
    if (!navigator.clipboard || !navigator.clipboard.readText) { inp.focus(); return; }
    navigator.clipboard.readText().then(function (t) { inp.value = t || ""; label(); check(true); }).catch(function () { inp.focus(); });
  };
  document.body.appendChild(bg);
  inp.focus();
}
function load() {
  if (!isOwner() || !el || busy) return;
  var code = get(CODE);
  if (!code) { text("Aaj ke visitors", NEED); return; }
  if (!last) text("Aaj ke visitors", "· gin rahe hain…");
  busy = true;
  fetch(RPC, { method: "POST", cache: "no-store",
    headers: { "apikey": KEY, "Authorization": "Bearer " + KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_key: code, p_vid: get("aad_vid") }) })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) {
      busy = false;
      if (!d || !d.ok) { put(CODE, null); last = 0; text("Aaj ke visitors", NEED); return; }
      last = Date.now();
      text("Aaj ke visitors: " + (+d.people || 0).toLocaleString("en-IN") + " log", "· " + (+d.opens || 0).toLocaleString("en-IN") + " baar khula");
    })
    .catch(function () { busy = false; if (!last) text("Aaj ke visitors", "· net nahi mila, dabao"); });
}
function start() {
  if (!isOwner()) { if (get(CODE)) put(CODE, null); if (el) { el.remove(); el = null; } return; }
  if (mount()) { load(); return; }
  if (++tries < 40) setTimeout(start, 250); /* home3.js header bana raha hai */
}

/* owner link ya search box se code aaye to yaad rakho (share.js usi waqt phone ko owner banata hai) */
var v = null;
try { v = new URLSearchParams(location.search).get("owner"); } catch (e) {}
if (v && v !== "off") keep(v).then(function (ok) { if (ok) begin(); });
document.addEventListener("input", function (e) {
  var t = e.target; if (!t || t.tagName !== "INPUT") return;
  if (!/aad/i.test(t.value || "") || (t.closest && t.closest("#vcBox"))) return;
  keep(t.value).then(function (ok) {
    if (!ok) return;
    if (t.value) { t.value = ""; try { t.dispatchEvent(new Event("input", { bubbles: true })); t.blur(); } catch (x) {} } /* search box saaf */
    begin();
  });
}, true);

/* thoda rukkar gino, taaki abhi wali visit bhi ginti me aa jaye (visits.js) */
function begin() { tries = 0; setTimeout(start, 1200); }
if (isOwner() || get(CODE)) begin();
document.addEventListener("visibilitychange", function () {
  if (!document.hidden && isOwner() && el && Date.now() - last > 30000) load();
});
})();
