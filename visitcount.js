/* AADHAYA order app — owner visitor counter (visitcount.js) v1 — 24 Dec 2026, Yatin ke kehne par
   Sirf owner ke phone par (wahi owner check jo share.js me hai): home par header ke neeche ek line —
     Aaj ke visitors: 5 log · 14 baar khula
   "log" = aaj app kholne wale alag-alag phone/computer, number saved ho ya na ho (accounts app ke
   Visitors page wali hi ginti, India time se aaj). Line dabao → ginti taaza.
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
/* sahi code ho tabhi is phone me yaad rakho */
function keep(c) {
  c = String(c || "").trim();
  if (!c || c.length > 64) return Promise.resolve(false);
  return sha(c).then(function (h) { if (h !== HASH) return false; put(CODE, c); put(OWN, HASH); return true; });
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
function ask() {
  var c = window.prompt("Owner code"); if (!c) return;
  keep(c).then(function (ok) { if (ok) load(); else { try { toast("Code galat hai"); } catch (e) {} } });
}
function load() {
  if (!isOwner() || !el || busy) return;
  var code = get(CODE);
  if (!code) { text("Aaj ke visitors", NEED); return; }
  if (!last) text("Aaj ke visitors", "· gin rahe hain…");
  busy = true;
  fetch(RPC, { method: "POST", cache: "no-store",
    headers: { "apikey": KEY, "Authorization": "Bearer " + KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_key: code }) })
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
  var c = String(t.value || "").trim();
  if (c.length < 10 || c.length > 40 || c.indexOf("aad-") !== 0) return;
  keep(c).then(function (ok) { if (ok) begin(); });
}, true);

/* thoda rukkar gino, taaki abhi wali visit bhi ginti me aa jaye (visits.js) */
function begin() { tries = 0; setTimeout(start, 1200); }
if (isOwner() || get(CODE)) begin();
document.addEventListener("visibilitychange", function () {
  if (!document.hidden && isOwner() && el && Date.now() - last > 30000) load();
});
})();
