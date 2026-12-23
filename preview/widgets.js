/* widgets.js — slim animated widget cards on the home screen (PREVIEW only, Dec 17 2026).
   Loaded by one line after home2.js in preview/index.html. Remove that line to take it away.
   Replaces the one-line LIVE STOCK bar with one short row of cards (about 116px tall):
   New launch (showroom turntable), Live stock, Bestseller, 50% OFF.
   Each card turns its product photo through different angles (CSS 3D only, no video) and
   cycles through a few products; where a product has a 2nd photo in the accounts app, both
   angles are shown. Animations pause when the row is off-screen. Presentation only: it uses
   the app's own P, IMG, openSheet and the existing tiles; never changes prices, stock or cart. */
(function () {
  if (window.__aadW) return; window.__aadW = 1;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function im(code) { try { return IMG[code] || code + '.jpg'; } catch (e) { return code + '.jpg'; } }
  var SH = { 'Zinc Mortise Handles': 'Zinc Mortise', 'SS Cabinet Handles': 'SS Handles', 'Cabinet Handles': 'Zinc Handles', 'Concealed Handles': 'Concealed', 'Sofa Legs': 'Sofa Legs' };
  var IM2 = {}, IM1 = {};
  try { var c = JSON.parse(localStorage.getItem('aad_dbcat_v3') || 'null'); (c && c.rows || []).forEach(function (r) { if (r.image_url) IM1[r.code] = r.image_url; if (r.image2_url) IM2[r.code] = r.image2_url; }); } catch (e) {}
  if (!IM2['AH-PM-MD-001']) IM2['AH-PM-MD-001'] = 'AH-PM-MD-001-2.jpg'; /* Maharaja 2nd angle in the repo */

  var css = document.createElement('style');
  css.textContent =
    'body.u-home #h2Lv{display:none!important}' +
    '#h2w{display:flex;gap:10px;overflow-x:auto;margin:2px -16px 18px;padding:2px 16px 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;scroll-padding-left:16px}' +
    '#h2w::-webkit-scrollbar{display:none}' +
    '.w-c{flex:0 0 176px;height:112px;border-radius:18px;position:relative;overflow:hidden;cursor:pointer;scroll-snap-align:start;display:flex;border:1px solid #EFE8DA;background:#fff;font:inherit;color:#1C1A16;text-align:left;padding:0;box-shadow:0 4px 14px rgba(60,45,10,.06)}' +
    '.w-c:active{transform:scale(.97)}' +
    '.w-tx{flex:1;min-width:0;padding:11px 0 10px 12px;display:flex;flex-direction:column;z-index:2}' +
    '.w-tg{font-size:9px;font-weight:800;letter-spacing:.1em;display:flex;align-items:center;gap:5px;white-space:nowrap}' +
    '.w-tg i{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}' +
    '.w-nm{font-size:13px;font-weight:800;line-height:1.2;margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;transition:opacity .35s}' +
    '.w-mt{font-size:10px;font-weight:700;margin-top:auto;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .35s}' +
    '.w-st{flex:0 0 78px;position:relative}' +
    '.w-st img{position:absolute;left:4px;right:4px;top:12px;bottom:18px;width:70px!important;height:82px!important;max-width:none!important;object-fit:contain;opacity:0;transition:opacity .8s ease;will-change:transform,opacity;transform-origin:50% 60%;animation:wang 8s ease-in-out infinite;animation-play-state:paused}' +
    '.w-st img.on{opacity:1}' +
    '.w-fl{position:absolute;left:10px;right:8px;bottom:9px;height:12px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.22),transparent);z-index:0}' +
    /* angle motion: front → left 3/4 → top tilt → right 3/4 → close-up → front */
    '@keyframes wang{0%,100%{transform:none}20%{transform:scaleX(.82) skewY(-4deg)}40%{transform:scaleY(.94) skewX(5deg)}60%{transform:scaleX(.82) skewY(4deg)}80%{transform:scale(1.12)}}' +
    '@keyframes wspin{0%,50%,100%{transform:none}25%{transform:scaleX(.74) skewY(-5deg)}75%{transform:scaleX(.74) skewY(5deg)}}' +
    '@keyframes wglint{0%,62%{transform:translateX(-120%) skewX(-18deg)}82%,100%{transform:translateX(220%) skewX(-18deg)}}' +
    '@keyframes wpulse{50%{box-shadow:0 0 0 6px rgba(34,164,93,.06)}}' +
    '.w-new .w-st img{animation-name:wspin}' +
    '#h2w.w-go .w-st img,#h2w.w-go .w-gl:after,#h2w.w-go .w-pg b.on:after{animation-play-state:running}' +
    '#h2w .w-pg b.on:after{animation-play-state:paused}' +
    '.w-gl{position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden;border-radius:inherit}' +
    '.w-gl:after{content:"";position:absolute;top:0;bottom:0;width:38%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-120%) skewX(-18deg);animation:wglint 5s ease-in-out infinite;animation-play-state:paused}' +
    /* New launch: ivory showroom with gold spotlight + turntable */
    '.w-new{background:radial-gradient(110px 95px at 80% 34%,#FFFDF6 0%,#FBF1D6 55%,#F1DFB2 100%);border-color:#EAD9AE}' +
    '.w-new .w-tg{color:#A8801F}.w-new .w-mt{color:#8A6A1C;opacity:1}' +
    '.w-new .w-fl{background:radial-gradient(closest-side,rgba(184,150,58,.55),rgba(184,150,58,.10) 70%,transparent);height:14px;bottom:8px}' +
    '.w-new .w-st img,.w-bs .w-st img,.w-lv .w-st img,.w-of .w-st img{mix-blend-mode:multiply}' +
    /* Live stock */
    '.w-lv{background:linear-gradient(135deg,#F2FAF4,#E3F3E8);border-color:#D6ECDD}' +
    '.w-lv .w-tg{color:#1E7A45}.w-lv .w-tg i{background:#22A45D;box-shadow:0 0 0 3px rgba(34,164,93,.18);animation:wpulse 1.8s infinite}' +
    '.w-lv .w-nm{font-size:19px;color:#16663A;-webkit-line-clamp:1}.w-lv .w-nm small{font-size:11px;font-weight:700}.w-lv .w-nm.sm{font-size:14px}' +
    /* Bestseller */
    '.w-bs{background:linear-gradient(135deg,#FFF8EC,#FAEFE0);border-color:#F1E2C8}' +
    '.w-bs .w-tg{color:#A8801F}' +
    /* Offer */
    '.w-of{background:linear-gradient(135deg,#FCEFE6,#F5D9C6);border-color:#EFD3BF}' +
    '.w-of .w-tg{color:#B4532A}.w-of .w-nm small{font-size:12px;font-weight:800;letter-spacing:.04em}.w-of .w-nm{font-size:24px;color:#1C1A16;letter-spacing:-.02em;white-space:nowrap}.w-of .w-mt{color:#7A4A2E;opacity:1}' +
    /* Dealer card (last) */
    '.w-dl{background:linear-gradient(135deg,#2A2620,#14110C);border-color:#4A3E22;color:#fff}.w-dl .w-tg{color:#E3C262}.w-dl .w-nm{font-size:19px;color:#fff}.w-dl .w-mt{color:#E3C262;opacity:1}' +
    '.w-lg{flex:0 0 70px;display:flex;align-items:center;justify-content:center}.w-lg img{width:56px!important;height:auto!important}' +
    '.w-pg{display:flex;gap:3px;margin-top:6px;height:2px}' +
    '.w-pg b{flex:0 0 14px;height:2px;border-radius:2px;background:rgba(0,0,0,.12);overflow:hidden;position:relative}' +
    '.w-pg b.on:after{content:"";position:absolute;inset:0;background:currentColor;transform-origin:left;animation:wbar 4s linear forwards}' +
    '.w-pg b.dn{background:currentColor;opacity:.55}' +
    '@keyframes wbar{from{transform:scaleX(0)}to{transform:scaleX(1)}}' +
    '.w-360{position:absolute;bottom:7px;right:8px;z-index:4;font-size:8.5px;font-weight:800;letter-spacing:.06em;padding:2px 5px;border-radius:6px;background:rgba(255,255,255,.75);color:#8A6A1C;border:1px solid rgba(184,150,58,.35)}' +
    '.w-new{border:1px solid transparent!important;background:radial-gradient(110px 95px at 80% 34%,#FFFDF6 0%,#FBF1D6 55%,#F1DFB2 100%) padding-box,linear-gradient(135deg,#E9CF86,#B8963A 45%,#F4E3B0 70%,#B8963A) border-box!important}' +
    '.w-c .w-mt:after{content:" ›";font-weight:800}' +
    '@media (prefers-reduced-motion: reduce){#h2w .w-st img,#h2w .w-gl:after,.w-lv .w-tg i{animation:none!important}}';
  document.head.appendChild(css);

  var timers = [], box = null, sig = '';
  function pick(fn, n) { try { return P.filter(fn).slice(0, n); } catch (e) { return []; } }
  /* each slide = one photo of one product; 2nd angle photo gets its own slide */
  function slides(list) {
    var s = [];
    list.forEach(function (p) { s.push({ p: p, src: im(p.code), alt: IM1[p.code] }); if (IM2[p.code]) s.push({ p: p, src: IM2[p.code] }); });
    return s;
  }
  function stage() { return '<div class="w-st"><span class="w-fl"></span><img alt="" decoding="async"><img alt="" decoding="async"></div><span class="w-gl"></span>'; }
  function card(cls, tag, act) { return '<button type="button" class="w-c ' + cls + '" data-w="' + act + '"><div class="w-tx"><div class="w-tg"><i></i>' + tag + '</div><div class="w-nm"></div><div class="w-mt"></div><div class="w-pg"></div></div>' + stage() + (cls === 'w-new' ? '<span class="w-360">360°</span>' : '') + '</button>'; }

  function run(el, list, text) {
    if (!list.length) { el.style.display = 'none'; return; }
    var imgs = el.querySelectorAll('.w-st img'), nm = el.querySelector('.w-nm'), mt = el.querySelector('.w-mt'), pg = el.querySelector('.w-pg'), k = 0, a = 0;
    var tg = el.querySelector('.w-tg'); if (pg && tg) pg.style.color = getComputedStyle(tg).color;
    function dots(i) {
      if (!pg) return; var n = Math.min(list.length, 6);
      if (n < 2) { pg.innerHTML = ''; return; }
      if (pg.children.length !== n) pg.innerHTML = new Array(n + 1).join('<b></b>');
      var cur = i % list.length; if (cur >= n) cur = n - 1;
      [].forEach.call(pg.children, function (b, j) { b.className = j < cur ? 'dn' : ''; });
      void pg.offsetWidth; pg.children[cur].className = 'on';
    }
    function show(i) {
      dots(i);
      var s = list[i % list.length], nx = imgs[1 - a];
      nx.onload = function () {
        var go = function () { imgs[a].classList.remove('on'); nx.classList.add('on'); a = 1 - a; };
        if (nx.decode) nx.decode().then(go, go); else go();
      };
      nx.onerror = function () { if (s.alt && nx.src.indexOf(s.alt) < 0) { nx.src = s.alt; return; } if (list.length > 1) { list.splice(i % list.length, 1); show(i); } };
      nx.src = s.src;
      el.setAttribute('data-code', s.p.code);
      if (text) text(s.p, nm, mt);
    }
    if (!RM) list.forEach(function (x) { var p = new Image(); p.decoding = 'async'; p.src = x.src; });
    show(0);
    if (list.length > 1 && !RM) timers.push(setInterval(function () { if (box && box.classList.contains('w-go')) show(++k); }, 4000));
  }
  function liveText() {
    function n(id) { var e = document.getElementById(id); return e && e.getAttribute('aria-label'); }
    var pcs = n('uLvPcs'), pr = n('uLvProd');
    return pcs ? { a: pcs, b: (pr || '') + ' products ready' } : null;
  }
  function from(p) { try { return isEnq(p) ? 'On enquiry' : 'From ₹' + Number(minNet(p)).toLocaleString('en-IN'); } catch (e) { return ''; } }

  function build() {
    var h2 = document.getElementById('h2'), lv = document.getElementById('h2Lv');
    if (!h2 || !lv) return;
    var sg = ''; try { sg = P.filter(function (p) { return p.isNew || p.bestseller; }).map(function (p) { return p.code; }).join(','); } catch (e) {}
    var old = document.getElementById('h2w');
    if (old && old.getAttribute('data-s') === sg) return;
    if (old) old.remove();
    timers.forEach(clearInterval); timers = [];
    box = document.createElement('div'); box.id = 'h2w'; box.setAttribute('data-s', sg);
    box.innerHTML = card('w-new', 'NEW LAUNCH', 'sheet') + card('w-lv', 'LIVE STOCK', 'live') + card('w-bs', 'BESTSELLER', 'sheet') + card('w-of', 'DEALER OFFER', 'cat') +
      '<button type="button" class="w-c w-dl" data-w="dealer"><div class="w-tx"><div class="w-tg"><i></i>DEALERSHIP</div><div class="w-nm">डीलर बनिए</div><div class="w-mt">WhatsApp karein</div></div><div class="w-lg"><img alt="" src="logo-mark.png"></div><span class="w-gl"></span></button>';
    lv.parentNode.insertBefore(box, lv.nextSibling);
    var cs = box.children;
    /* New launch: premium main door first (Maharaja has 2 angles), then other new products */
    var nw = pick(function (p) { return p.isNew && /premium main door/i.test(p.category); }, 3)
      .concat(pick(function (p) { return p.isNew && !/premium main door/i.test(p.category); }, 5));
    run(cs[0], slides(nw), function (p, nm, mt) { nm.textContent = p.name; mt.textContent = p.code; });
    run(cs[1], slides(pick(function (p) { return p.featured || p.bestseller; }, 6)), null);
    var shown = 0;
    function count(to, nm) {
      var n = parseInt(String(to).replace(/[^0-9]/g, ''), 10); if (!n || n === shown) return;
      var st = shown, t0 = 0, d = RM ? 1 : 900;
      function f(t) { if (!t0) t0 = t; var x = Math.min(1, (t - t0) / d), v = Math.round(st + (n - st) * (1 - Math.pow(1 - x, 3)));
        nm.innerHTML = v.toLocaleString('en-IN') + ' <small>pcs</small>'; if (x < 1) requestAnimationFrame(f); }
      shown = n; requestAnimationFrame(f);
    }
    function lvTxt() { var t = liveText(), nm = cs[1].querySelector('.w-nm'), mt = cs[1].querySelector('.w-mt'); if (t) { nm.className = 'w-nm'; count(t.a, nm); mt.textContent = t.b; } else { nm.className = 'w-nm sm'; nm.textContent = 'Ready maal'; mt.textContent = 'Abhi dekho'; } }
    lvTxt(); timers.push(setInterval(lvTxt, 2000));
    run(cs[2], slides(pick(function (p) { return p.bestseller; }, 6)), function (p, nm, mt) { nm.textContent = p.name; mt.textContent = from(p); });
    var dc = []; try { dc = DISC_CATS; } catch (e) {}
    var seen = {}, ofl = pick(function (p) { if (dc.indexOf(p.category) < 0 || seen[p.category]) return false; return seen[p.category] = 1; }, 5);
    run(cs[3], slides(ofl), function (p, nm, mt) { nm.innerHTML = '50% <small>OFF</small>'; mt.textContent = SH[p.category] || p.category; cs[3].setAttribute('data-cat', p.category); });
    if (!dc.length) cs[3].style.display = 'none';
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { var t = e[e.length - 1]; t.target.classList.toggle('w-go', t.isIntersecting && !document.hidden); }).observe(box);
    else box.classList.add('w-go');
    box.addEventListener('click', function (e) {
      var c = e.target.closest('.w-c'); if (!c) return; e.stopPropagation();
      var w = c.getAttribute('data-w');
      if (w === 'dealer') { window.open('https://wa.me/919913235199?text=' + encodeURIComponent('Namaste AADHAYA Hardware, mujhe aapki dealership ke baare me jaankari chahiye.\n\nNaam: \nFirm: \nCity: '), '_blank', 'noopener'); return; }
      if (w === 'live') { var l = document.querySelector('#uLive .u-lvt'); if (l) l.click(); return; }
      if (w === 'cat') {
        var n = c.getAttribute('data-cat'), t = [].filter.call(document.querySelectorAll('[data-h2cat]'), function (b) { return b.getAttribute('data-h2cat') === n; })[0];
        if (t) t.click(); return;
      }
      try { openSheet(c.getAttribute('data-code')); } catch (x) {}
    }, true);
  }
  document.addEventListener('visibilitychange', function () { if (box) box.classList.toggle('w-go', !document.hidden); });
  var tm;
  new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(build, 120); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') build(); else document.addEventListener('DOMContentLoaded', build);
})();
