/* AADHAYA — Product page ka naya roop (pdp.js) v1 · NAMUNA, live nahi (31 Dec 2026)
   Product par tap karne se jo page khulta hai, uska poora sajaav. Kram:
     photo + naam + "From" rate → stock table → size / finish / quantity → price list → पूरा सेट → jaankari.
   - Kuch bhi naya hisaab nahi: rate, stock, photo, rang, cart sab app ke apne. Yahan sirf wahi cheezein
     saaf khaanon me rakhi jaati hain.
   - Size button par bazaar wala inch bhi (4 inch 96mm) — button ka asli text wahi rehta hai.
   - Lambi price list (size × finish) chhoti table ban jaati hai; asli list wahin chhupi rehti hai
     aur usi se rate aur gold line li jaati hai.
   - Yatin ke purane niyam: chuna hua size / finish sirf gold, akshar ka size wahi; Add to Order ke paas bada rate nahi.
   Hatana ho to: index.html se iski <script> line hata dijiye — purana page wapas aa jaata hai. */
(function () {
"use strict";
var body = document.getElementById("shBody"), root = document.documentElement;
if (typeof P === "undefined" || !body) return;
var SEP = " · ";

function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
function put(box, list) { list.forEach(function (n) { if (n) box.appendChild(n); }); return box; }
function name(lbl, txt) {                      /* label ka naam badlo, uske andar ka "50% OFF" rehne do */
  if (!lbl) return;
  [].slice.call(lbl.childNodes).forEach(function (n) { if (n.nodeType === 3) lbl.removeChild(n); });
  lbl.insertBefore(document.createTextNode(txt), lbl.firstChild);
  var off = lbl.querySelector("span"); if (off) { off.removeAttribute("style"); off.className = "pd-off"; off.textContent = off.textContent.replace(/^[\s·]+/, ""); }
}

/* ---------- price list: "96mm · C.P / Z.B" wali lines → size × finish ki table ---------- */
function grid(tb) {
  var rows = [].slice.call(tb.rows), S = [], G = [], at = {};
  for (var i = 0; i < rows.length; i++) {
    var t = rows[i].cells[0].textContent, k = t.indexOf(SEP); if (k < 0) return null;
    var a = t.slice(0, k).trim(), b = t.slice(k + SEP.length).trim();
    if (S.indexOf(a) < 0) S.push(a); if (G.indexOf(b) < 0) G.push(b);
    if (at[a + "||" + b] !== undefined) return null;
    at[a + "||" + b] = i;
  }
  if (S.length < 2 || G.length < 2 || rows.length !== S.length * G.length) return null;
  var bySize = S.length <= G.length && S.length <= 4;            /* khaane = jo ginti me kam ho */
  if (!bySize && G.length > 4) return null;
  var col = bySize ? S : G, row = bySize ? G : S;
  function head(x, isSize) {
    var c = el("span"), z = isSize && size(x);
    if (z) { c.appendChild(el("b", "", z.big)); if (z.mm) c.appendChild(el("small", "", z.mm)); }
    else if (!isSize && (cur.finishes || []).indexOf(x) > -1) {
      var d = el("i", "pd-dot"); try { d.style.background = finColor(x); } catch (e) {}
      c.className = "pd-f"; c.appendChild(d); c.appendChild(el("span", "", x));
    } else c.textContent = x;
    return c;
  }
  var g = el("div", "pd-g"); g.style.setProperty("--n", col.length); g.setAttribute("role", "table"); g.setAttribute("aria-label", "Price list");
  var h = el("div", "pd-gr pd-gh"); h.setAttribute("role", "row");
  function cell(role, inner) { var c = el("div", "pd-gc"); c.setAttribute("role", role); if (inner) c.appendChild(inner); return c; }
  h.appendChild(cell("columnheader", el("span", "", bySize ? "Finish" : "Size")));
  col.forEach(function (x) { h.appendChild(cell("columnheader", head(x, bySize))); });
  g.appendChild(h);
  row.forEach(function (y) {
    var r = el("div", "pd-gr"); r.setAttribute("role", "row"); r.appendChild(cell("rowheader", head(y, !bySize)));
    col.forEach(function (x) {
      var n = at[bySize ? x + "||" + y : y + "||" + x], c = cell("cell"), v = el("span");
      v.innerHTML = rows[n].cells[1].innerHTML;                  /* rate app ka hi likha hua */
      var s = v.querySelector("s"); if (s) s.removeAttribute("style");
      c.setAttribute("data-i", n); c.appendChild(v); r.appendChild(c);
    });
    g.appendChild(r);
  });
  function sync() {                                              /* rate.js jis line ko gold kare, wahi khaana gold */
    [].forEach.call(g.querySelectorAll("[data-i]"), function (c) { c.classList.toggle("on", rows[+c.getAttribute("data-i")].classList.contains("ar-on")); });
  }
  sync();
  new MutationObserver(sync).observe(tb, { attributes: true, attributeFilter: ["class"], subtree: true });
  return g;
}
function size(s) { try { return window.AAD_GODOWN.sizeName(s); } catch (e) { return null; } }

/* ---------- page ko khaanon me rakho ---------- */
function dress() {
  var pad = body.querySelector(".sh-pad");
  if (!pad || pad.getAttribute("data-pd") || typeof cur === "undefined" || !cur || !pad.querySelector(".mdl")) return;
  pad.setAttribute("data-pd", "1");
  var kids = [].slice.call(pad.children), A = { top: [], size: [], fin: [], rate: [], qty: [] }, now = "top";
  var keep = { desc: null, from: null, assure: null, note: null };
  kids.forEach(function (n) {
    if (n.id === "gdStk" || n.id === "uStk" || n.id === "csSet") return;
    if (n.classList.contains("desc")) { keep.desc = n; return; }
    if (n.classList.contains("u-pfrom")) { keep.from = n; return; }
    if (n.classList.contains("u-assure")) { keep.assure = n; return; }
    if (n.classList.contains("lbl")) {
      var t = n.textContent; now = /SIZE/i.test(t) ? "size" : /FINISH/i.test(t) ? "fin" : /PRIC/i.test(t) ? "rate" : /QUANT/i.test(t) ? "qty" : now;
    } else if (n.classList.contains("u-note") && !(now === "rate" && A.rate.length === 1)) { keep.note = n; return; }
    A[now].push(n);
  });
  name(A.size[0], "Select size"); name(A.fin[0], "Select finish"); name(A.qty[0], "Quantity");
  name(A.rate[0], isEnq(cur) ? "Pricing" : "Price list");

  put(pad, [put(el("div", "pd-hd"), A.top.concat(keep.from))]);
  pad.insertBefore(pad.lastChild, pad.firstChild);

  var pick = put(el("section", "pd-c pd-pick"), A.size.concat(A.fin)), q = put(el("div", "pd-q"), A.qty);
  pick.appendChild(q); pad.appendChild(pick);
  [].forEach.call(pick.querySelectorAll("#szOpts .opt"), function (o) { var z = size(o.textContent.trim()); if (z && z.mm) o.setAttribute("data-in", z.big); });

  if (A.rate.length > 1) {
    var rate = put(el("section", "pd-c pd-rate"), A.rate), tb = rate.querySelector("table"), star = tb && tb.nextElementSibling;
    if (star) { star.removeAttribute("style"); star.className = "pd-star"; }
    if (tb) { var g = grid(tb); if (g) { tb.parentNode.insertBefore(g, tb.nextSibling); tb.classList.add("pd-hide"); tb.setAttribute("aria-hidden", "true"); } }
    pad.appendChild(rate);
  }
  if (keep.desc && keep.desc.textContent.trim() || keep.note)
    pad.appendChild(put(el("section", "pd-c pd-about"), [keep.desc && keep.desc.textContent.trim() ? el("div", "lbl", "About this product") : null, keep.desc, keep.note]));
  if (keep.assure) pad.appendChild(keep.assure);
  /* "Dealer price…" wali line: ui.js emoji ka aadha tukda (�) chhod deta hai aur do vaakya jud jaate hain */
  [].forEach.call(pad.querySelectorAll(".u-note span"), function (s) {
    var t = s.textContent, c = t.replace(/^[\s\uD800-\uDFFF\uFFFD]+/, "").replace(/\.(?=[A-Z])/g, ". ").replace(/\.\.$/, ".");
    if (c !== t) s.textContent = c;
  });
}

/* ---------- look ---------- */
var S = "html.pd-on #sheet ", st = el("style"); st.id = "aadPdp";
st.textContent = [
/* saaf zameen: peeche ke rang-birange dhabbe nahi, aur phone par blur ka bojh bhi nahi */
"html.pd-on #sheet{background:#F4F0E6!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}",
S + ".g-spec{display:none}",
S + ".sh-top{background:#fff!important;border-bottom:0!important;border-radius:27px 27px 0 0;padding-bottom:8px!important}",
S + ".sh-body{background:#F4F0E6}",
S + ".sh-img{border-bottom:0}",
S + ".sh-img img{border-radius:14px}",
S + ".sh-pad{display:flex;flex-direction:column;padding:0 0 6px!important}",
S + ".sh-pad>*{flex:0 0 auto}",
/* kram (set.js aur godown.js apna khaana baad me bhi jodte hain, isliye CSS se) */
S + ".pd-hd{order:1}" + S + "#gdStk{order:2}" + S + ".pd-pick{order:3}" + S + ".pd-rate{order:4}" + S + "#csSet{order:5}" + S + ".pd-about{order:6}" + S + ".u-assure{order:7}",
/* naam + rate, photo ke saath ek hi safed hissa */
S + ".pd-hd{background:#fff;padding:4px 18px 18px;border-radius:0 0 24px 24px;box-shadow:0 14px 26px -22px rgba(60,48,20,.55)}",
S + ".pd-hd .mdl{color:#6B6862!important;font-size:12px!important;letter-spacing:.8px!important}",
S + ".u-pfrom{margin:14px 0 0;padding:14px 0 0;border-top:1px solid #EFEADC;border-bottom:0}",
S + ".u-pfrom .u-l," + S + ".u-pfrom .u-n{color:#6B6862}",
S + ".u-pfrom .u-n{font-size:12px;line-height:1.45}",
S + ".u-pfrom s{color:#86827A}",
/* khaane */
S + ".pd-c{background:#fff;border:1px solid #E7E0CE;border-radius:18px;padding:18px 16px;margin:0 14px 14px;box-shadow:0 2px 8px -6px rgba(60,48,20,.35)}",
S + "#gdStk{margin:16px 14px 14px;max-width:none;border:1px solid #D9D1BB;border-radius:18px;box-shadow:0 2px 8px -6px rgba(60,48,20,.35)}",
S + "#gdStk .gd-s .gd-c{border-left-color:transparent}",
S + ".lbl{display:flex;align-items:center;gap:8px;font-size:14.5px!important;letter-spacing:0!important;font-weight:700;text-transform:none;margin:22px 0 13px!important}",
S + ".pd-c>.lbl:first-child{margin-top:0!important}",
S + ".pd-off{background:#EAF6EE;color:#14743A;font-size:12px;font-weight:700;padding:3px 8px;border-radius:6px}",
/* size / finish button: chuna hua sirf gold (select.js), akshar wahi */
S + ".opts{gap:14px 10px!important}",
S + "#szOpts{gap:14px 8px!important}",
S + ".opt{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:8px 14px!important;border-radius:12px!important}",
S + ".opt:not(.on){background:#fff!important;box-shadow:none!important;color:#2B2A27!important}",
S + ".opt:not(.on){border-color:#DCD5C3!important}",
S + ".opt.u-has:not(.on){border-color:#8FD0A8!important}",
S + ".opts .opt.on{color:#1A1505!important}",
S + "#szOpts .opt[data-in]{flex-direction:column;justify-content:center;min-width:68px;min-height:52px;padding:6px 8px!important;font-size:12.5px!important;line-height:1.3;color:#5F5B52!important}",
S + "#szOpts .opt[data-in].on{color:#1A1505!important}",
S + ".opt[data-in]:before{content:attr(data-in);display:block;font-size:14px;font-weight:700;color:#1F1D18;white-space:nowrap}",
S + ".opt .sw{flex:0 0 auto;width:18px!important;height:18px!important;margin-right:8px;box-shadow:none}",
/* quantity */
S + ".pd-q{margin-top:22px;padding-top:18px;border-top:1px solid #EFEADC}",
S + ".pd-q .lbl{margin-top:0!important}",
S + ".pd-q .qtyrow{margin-top:0!important}",
S + ".stepper{border-color:#DCD5C3!important}",
/* price list */
S + ".pd-hide{display:none!important}",
S + ".pd-rate table{border:1px solid #E7E0CE!important;border-radius:14px!important;background:#fff!important}",
S + ".pd-rate td{background:#fff!important;border-bottom-color:#EFEADC;font-size:14px!important}",
S + ".pd-star{font-size:12px;color:#6B6862;margin-top:10px}",
S + ".pd-g{border:1px solid #E7E0CE;border-radius:14px;overflow:hidden;font-size:14px;color:#2B2A27}",
S + ".pd-gr{display:grid;grid-template-columns:minmax(0,1.3fr) repeat(var(--n),minmax(0,1fr))}",
S + ".pd-gr+.pd-gr{border-top:1px solid #EFEADC}",
S + ".pd-gc{display:flex;align-items:center;justify-content:center;text-align:center;padding:8px 5px;min-height:50px;box-sizing:border-box;min-width:0;border-left:1px solid #EFEADC;transition:background .2s}",
S + ".pd-gh .pd-gc{background:#F8F4E9;font-weight:600;font-size:12.5px;line-height:1.3;min-height:46px;padding-left:3px;padding-right:3px}",
S + ".pd-gc:first-child{justify-content:flex-start;text-align:left;padding-left:13px;border-left:0}",
S + ".pd-gc b{font-weight:700}",
S + ".pd-gc small{display:inline-block;margin-left:6px;font-size:12.5px;color:#6B6862;font-weight:500}",
S + ".pd-gh .pd-gc small{display:block;margin:1px 0 0}",
S + ".pd-gc[data-i]{font-weight:700;color:#111}",
S + ".pd-gc[data-i]>span{line-height:1.25}",
S + ".pd-gc s{display:block;font-size:12px;font-weight:400;color:#86827A}",
S + ".pd-gc.on{background:#C8A84A}",
S + ".pd-gc.on s{color:rgba(0,0,0,.5)}",
S + ".pd-f{display:flex;align-items:center;gap:8px;min-width:0}",
S + ".pd-f span{flex:1 1 auto;min-width:0}",
S + ".pd-dot{flex:0 0 auto;width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.25)}",
/* poora set */
S + "#csSet{background:#fff;border:1px solid #E7E0CE;border-radius:18px;padding:18px 16px 14px;margin:0 14px 14px;box-shadow:0 2px 8px -6px rgba(60,48,20,.35)}",
S + "#csSet .cs-t{font-size:14.5px;letter-spacing:0;text-transform:none}",
S + "#csSet .cs-s," + S + "#csSet .cs-f," + S + "#csSet .cs-note{color:#6B6862}",
S + "#csSet .cs-c{border-color:#E7E0CE}",
/* jaankari */
S + ".pd-about p.desc{margin:0!important}",
S + ".u-note{margin-top:14px;background:#F8F4E9;color:#5F5B52;font-size:12.5px}",
S + ".pd-rate .u-note{margin-top:0}",
S + ".u-assure{margin:0 14px 16px}",
S + ".u-assure div{background:#fff;border:1px solid #E7E0CE;font-size:12px}",
S + ".sh-cta{box-shadow:0 -10px 24px -20px rgba(60,48,20,.6)}",
"@media(max-width:350px){" + S + ".pd-dot{display:none}" + S + ".pd-gc small{display:block;margin-left:0}" + S + ".pd-g{font-size:13.5px}" + S + ".pd-c," + S + "#csSet{margin-left:10px;margin-right:10px;padding-left:13px;padding-right:13px}" + S + "#gdStk{margin-left:10px;margin-right:10px}" + S + ".u-assure{margin-left:10px;margin-right:10px}}",
/* computer: photo baayen, baaki daayen */
"@media(min-width:900px){" + S + ".sh-top{border-radius:21px 21px 0 0;border-bottom:1px solid #EFEADC!important}" + S + ".sh-img{border-right:1px solid #EFEADC}" +
  S + ".pd-hd{padding:26px 30px 24px;border-radius:0}" + S + ".pd-c," + S + "#csSet{margin-left:24px;margin-right:24px;padding-left:22px;padding-right:22px}" + S + "#gdStk{margin:22px 24px 14px}" + S + ".u-assure{margin:0 24px 24px}}"
].join("\n");
(document.head || root).appendChild(st);
root.classList.add("pd-on");

/* ui.js apna page-sajaav DOMContentLoaded par jodta hai; hamara uske baad chale */
function boot() {
  new MutationObserver(function () { try { dress(); } catch (e) { root.classList.remove("pd-on"); } }).observe(body, { childList: true });
  try { dress(); } catch (e) { root.classList.remove("pd-on"); }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
