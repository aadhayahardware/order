/* home3.js — quick-commerce style home (live Dec 20 2026; live icons Dec 23 2026).
   Loaded by one line after zoom.js in index.html. Remove that line to take it away.
   On the home screen only:
   - warm gold header with the Rajkot line, rotating search hint ("48 hours" line removed Dec 20, his ask)
   - row of category icon tabs (All + every range) inside the header, in place of the chip row
   - "Bestsellers": cards with 4 product photos, a "+N more" pill and the range name
   - ranges grouped (Door hardware / Cabinet & furniture / Knobs, bath & more) as big photo tiles
   - keeps home2.js rows (Naye products, Dealer favourites) and widgets.js cards
   Presentation only: re-uses the app's own P, CATS, IMG, openSheet, openInfo and the existing
   chips/tiles to open a range. Never changes prices, stock, cart or the WhatsApp order. */
(function () {
  if (window.__aadH3) return; window.__aadH3 = 1;

  var TAB = {
    'Premium Main Door Handles': 'Premium MD', 'Main Door Handles': 'Main Door',
    'Zinc Mortise Handles': 'Zinc Mortise', 'SS Mortise Handles': 'SS Mortise', 'SS Cabinet Handles': 'SS Handle',
    'Kadi Handle': 'Kadi', 'Cabinet Handles': 'Zinc Handle', 'Bathroom Accessories': 'Bath',
    'Lock Body & Cylinder': 'Lock Body', 'Aluminium Long Handle': 'Long Handle', 'Aluminium Profile': 'Profile',
    'Concealed Handles': 'Concealed', 'Commercial Handles': 'Commercial', 'Aluminium Knob': 'Alu Knob',
    'Metal Knob': 'Metal Knob', 'SS Knob': 'SS Knob', 'Sofa Legs': 'Sofa Legs', 'Accessories': 'Accessories'
  };
  var NAME = {
    'Premium Main Door Handles': 'Premium Main Door', 'Cabinet Handles': 'Zinc Cabinet Handles',
    'Kadi Handle': 'SS Kadi Handles', 'Bathroom Accessories': 'Bath Accessories', 'Zinc Mortise Handles': 'Zinc Mortise Handles'
  };
  /* photo on the range tile (his pick, Dec 26 2026); other ranges use their first product */
  var TILE = { 'SS Cabinet Handles': 'AH-SS-052' };
  var GROUPS = [
    ['Door hardware', /mortise|main door|lock/i],
    ['Cabinet & furniture', /cabinet|kadi|concealed|commercial|profile|long handle|sofa/i],
    ['Knobs, bath & more', /./]
  ];
  /* live product icons (Dec 23 2026, his ask): real product cut-outs from ic/, each moving the way the
     product is used — mortise lever goes down and up, main door is pulled, concealed slides, knob turns.
     [match, file, move]. A range without a cut-out shows the photo of its first product. */
  var LIVE = [
    [/ss mortise/i, 'ssmortise', 'lever'], [/zinc mortise/i, 'zinc', ''],
    [/premium main door/i, 'pm360', ''], [/main door/i, 'ssmd', 'pull'],
    [/ss cabinet/i, 'ssroundc', 'draw'], [/commercial/i, 'commercial', 'draw'], [/^cabinet/i, 'zinchandle', 'draw'],
    [/kadi/i, 'kadi', ''], [/concealed/i, 'concealed', 'slide'], [/lock/i, 'lock', 'push'],
    [/sofa/i, 'sofa360', ''], [/profile/i, 'profile', 'draw'], [/long handle/i, 'long', 'draw'],
    [/bath/i, 'bath', ''], [/ss knob/i, '#AH-SSK-N1', 'knob'], [/metal knob/i, 'metalknob', 'knob']
  ];
  var MAP = [[/concealed/i, '#ECF4EC'], [/mortise/i, '#F1EEF8'], [/kadi/i, '#EAF2FA'],
    [/cabinet|commercial/i, '#FAEFE6'], [/main door/i, '#F3F0E6'], [/sofa/i, '#F5EEF1'],
    [/knob/i, '#EEF3F5'], [/bath|access/i, '#EAF4F3'], [/alumin|profile|lock/i, '#F2F2EC']];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function im(code) { try { return IMG[code] || code + '.jpg'; } catch (e) { return code + '.jpg'; } }
  function pick(re, list, d) { for (var i = 0; i < list.length; i++) if (list[i][0].test(re)) return list[i][1]; return d; }
  function icon(name, i) {
    var m = LIVE.filter(function (x) { return x[0].test(name); })[0], d = ' style="animation-delay:' + (i % 5) * 0.45 + 's"';
    if (m && m[1] === 'zinc') return '<div class="h3-i"><img alt="" src="ic/zincplate.webp?v=1"><img alt="" class="m-zinc"' + d + ' src="ic/zinclever.webp?v=1"></div>';
    if (m && m[1] === 'pm360') return '<div class="h3-i m-tilt"><img alt="" class="m-orb" src="ic/pmarm.webp?v=1"><img alt="" src="ic/pmrod.webp?v=1"><img alt="" class="m-orb2" src="ic/pmarm.webp?v=1"></div>';
    if (m && m[1] === 'kadi') return '<div class="h3-i m-3d"><img alt="" class="m-lift" src="ic/kadiring.webp?v=1"><img alt="" src="ic/kadibar.webp?v=1"></div>';
    if (m && m[1] === 'bath') return '<div class="h3-i m-3d"><img alt="" class="m-lift m-ring" src="ic/bathring.webp?v=1"><img alt="" src="ic/bathhub.webp?v=1"></div>';
    if (m && m[1] === 'sofa360') return '<div class="h3-i m-film"><img alt="" src="ic/sofa360.webp?v=1"></div>';
    if (m && m[1].charAt(0) !== '#') return '<div class="h3-i"><img alt="" class="m-' + m[2] + '"' + d + ' src="ic/' + m[1] + '.webp?v=2"></div>';
    var p = prods(name)[0];
    return '<div class="h3-i"><img alt="" class="m-' + (m ? m[2] : 'draw') + ' h3-ph" data-ph="' + esc(m ? m[1].slice(1) : p ? p.code : '') + '"' + d + '></div>';
  }
  /* icon from a product's own live photo: its white margin is trimmed off so the product fills the icon */
  function dbPhoto(code) {
    try { var c = JSON.parse(localStorage.getItem('aad_dbcat_v3') || 'null'), h = (c && c.rows || []).filter(function (x) { return x.code === code; })[0]; return h && h.image_url || ''; } catch (e) { return ''; }
  }
  function photos() {
    var todo = document.querySelectorAll('#h3tb img[data-ph]'); if (!todo.length) return;
    [].forEach.call(todo, function (el) {
      var u = dbPhoto(el.getAttribute('data-ph')) || im(el.getAttribute('data-ph')); if (!u || el.getAttribute('data-u') === u) return;
      el.setAttribute('data-u', u);
      var plain = function () { el.onerror = function () { el.style.visibility = 'hidden'; }; el.onload = function () { el.style.visibility = ''; }; el.src = u; };
      var g = new Image(); g.crossOrigin = 'anonymous'; g.onerror = plain;
      g.onload = function () {
        try {
          var k = Math.min(1, 300 / Math.max(g.naturalWidth, g.naturalHeight)), w = Math.round(g.naturalWidth * k), h = Math.round(g.naturalHeight * k);
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(g, 0, 0, w, h);
          var d = x.getImageData(0, 0, w, h).data, a = w, b = h, e = 0, f = 0, i, j, q;
          for (j = 0; j < h; j++) for (i = 0; i < w; i++) { q = (j * w + i) * 4; if (Math.min(d[q], d[q + 1], d[q + 2]) < 215) { if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; if (j > f) f = j; } }
          if (e <= a || f <= b) return plain();
          var t = document.createElement('canvas'); t.width = e - a + 5; t.height = f - b + 5;
          var y = t.getContext('2d'); y.fillStyle = '#fff'; y.fillRect(0, 0, t.width, t.height); y.drawImage(c, a, b, e - a + 1, f - b + 1, 2, 2, e - a + 1, f - b + 1);
          el.style.visibility = ''; el.src = t.toDataURL('image/jpeg', .9);
        } catch (z) { plain(); }
      };
      g.src = u + (u.indexOf('supabase.co') > -1 ? '?ic=1' : '');
    });
  }
  function off(name) { try { return DISC_CATS.indexOf(name) > -1; } catch (e) { return false; } }
  function rank(p) { return (p.bestseller ? 4 : 0) + (p.featured ? 2 : 0) + (p.isNew ? 1 : 0); }
  function prods(cat) {
    return P.filter(function (p) { return p.category === cat; })
      .map(function (p, i) { return [p, i]; })
      .sort(function (a, b) { return rank(b[0]) - rank(a[0]) || a[1] - b[1]; })
      .map(function (x) { return x[0]; });
  }
  function cats() {
    try { return CATS.map(function (c) { return c.name; }).filter(function (n) { return P.some(function (p) { return p.category === n; }); }); }
    catch (e) { return []; }
  }
  /* a photo that fails to load is hidden, so no broken boxes show */
  var BAD = 'onerror="this.style.visibility=\'hidden\'"';

  var css = document.createElement('style');
  css.textContent =
    'body.u-home header{background:linear-gradient(180deg,#F1D488 0%,#F7E5B0 46%,#FCF3DA 100%)!important;border-radius:0!important;border-bottom:1px solid #E9DBB4!important;padding-bottom:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    'body.u-home header .g-spec{display:none!important}' +
    /* bigger Aadhaya logo on home (his ask Dec 20, in place of the 48 hours line) */
    'body.u-home header .brand .am-mark{width:60px!important;height:50px!important;transition:width .3s,height .3s}' +
    'body.u-home header .brand .am-mark img,body.u-home header .brand .am-mark i{width:100%!important;height:100%!important}' +
    'body.u-home header .brand .am-word{font-size:23px!important;transition:font-size .3s}' +
    'body.u-home header.g-scrolled .brand .am-mark{width:41px!important;height:34px!important}' +
    'body.u-home header.g-scrolled .brand .am-word{font-size:17px!important}' +
    'body.u-home #chips{display:none!important}' +
    '#h3hd,#h3tb{display:none}' +
    'body.u-home #h3hd{display:block;flex:0 0 100%;width:100%;box-sizing:border-box;padding:0 2px 10px;color:#1C1A16;overflow:hidden;max-height:120px;transition:max-height .3s,opacity .25s,padding .3s}' +
    'body.u-home header.g-scrolled #h3hd{max-height:0;opacity:0;padding:0}' +
    '.h3-k{font-size:12.5px;font-weight:800;letter-spacing:.02em;color:#3B3322}' +
    '.h3-big{font-size:31px;font-weight:900;letter-spacing:-.03em;line-height:1.05;margin-top:1px}' +
    '.h3-ad{display:flex;align-items:center;gap:6px;border:0;background:none;padding:0;margin-top:0;font:inherit;font-size:14px;font-weight:600;color:#3B3322;cursor:pointer;text-align:left}' +
    '.h3-ad i{width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid #3B3322;margin-left:2px}' +
    'body.u-home header .search{background:#fff!important;border:1px solid #EADFC2!important;box-shadow:0 4px 14px rgba(90,70,20,.08)!important}' +
    'body.u-home #h3tb{display:flex;gap:2px;overflow-x:auto;margin:10px -16px 0;padding:0 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}' +
    '#h3tb::-webkit-scrollbar{display:none}' +
    '.h3-tab{flex:0 0 auto;min-width:64px;border:0;background:none;font:inherit;color:#4A4232;display:flex;flex-direction:column;align-items:center;gap:4px;padding:2px 8px 9px;position:relative;cursor:pointer}' +
    '.h3-tab{justify-content:flex-end}.h3-tab svg{width:30px;height:30px;margin:8px 0;transition:height .25s,width .25s,margin .25s,opacity .2s}' +
    '.h3-i{width:46px;height:46px;position:relative;transition:height .25s,opacity .2s}' +
    '.h3-i img{position:absolute;inset:0;width:100%!important;height:100%!important;max-width:none!important;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(60,40,0,.22))}' +
    '.h3-i .h3-ph{mix-blend-mode:multiply;filter:none}' +
    'header.g-scrolled .h3-i{height:0;opacity:0;overflow:hidden}header.g-scrolled .h3-i img{animation:none!important}header.g-scrolled .h3-tab svg{margin:0!important}' +
    '.m-lever{transform-origin:18% 47%;animation:hLever 3.6s ease-in-out infinite}' +
    '.m-zinc{transform-origin:39.5% 34.8%;animation:hLever 3.6s ease-in-out infinite}' +
    '.m-pull{animation:hPull 3.6s ease-in-out infinite}.m-draw{animation:hDraw 3.6s ease-in-out infinite}' +
    '.m-slide{animation:hSlide 3.6s ease-in-out infinite}.m-push{animation:hPush 3.6s ease-in-out infinite}' +
    /* Kadi: bar stays fixed, ring lifts up from it. Sofa leg: 40-frame strip, all sides + top + bottom */
    '.m-3d{perspective:130px}.h3-i .m-lift{transform-origin:50% 28%;animation:hLift 3.6s ease-in-out infinite}' +
    '.h3-i .m-ring{transform-origin:50% 24%;animation-name:hRing}@keyframes hRing{0%,25%,85%,100%{transform:rotateX(0)}48%,62%{transform:rotateX(52deg)}}' +
    '.m-film{overflow:hidden}.m-film img{width:4000%!important;object-fit:fill;filter:none;animation:hFilm 6.5s steps(40) infinite}' +
    '@keyframes hLift{0%,25%,85%,100%{transform:rotateX(0)}48%,62%{transform:rotateX(74deg)}}@keyframes hFilm{to{transform:translateX(-100%)}}' +
    '.m-knob{animation:hKnob 3.6s ease-in-out infinite}' +
    /* Premium MD turns 360: the rod is round so it stays, its two brackets go round it (behind, then in front) */
    '.m-tilt{transform:rotate(14deg)}.h3-tab.on .m-tilt{transform:rotate(14deg) scale(1.08)!important}.m-orb,.m-orb2{animation:hOrb 4s linear infinite}.m-orb2{animation-name:hOrb,hFront;animation-duration:4s;animation-timing-function:linear,step-end;animation-iteration-count:infinite}' +
    '@keyframes hOrb{0%{transform:scaleX(1)}8.33%{transform:scaleX(.866)}16.67%{transform:scaleX(.5)}25%{transform:scaleX(0)}33.33%{transform:scaleX(-.5)}41.67%{transform:scaleX(-.866)}50%{transform:scaleX(-1)}58.33%{transform:scaleX(-.866)}66.67%{transform:scaleX(-.5)}75%{transform:scaleX(0)}83.33%{transform:scaleX(.5)}91.67%{transform:scaleX(.866)}100%{transform:scaleX(1)}}' +
    '@keyframes hFront{0%{opacity:0}50%{opacity:1}100%{opacity:0}}' +
    '@keyframes hLever{0%,30%,78%,100%{transform:rotate(0)}46%,58%{transform:rotate(30deg)}}' +
    '@keyframes hPull{0%,35%,85%,100%{transform:none}55%,65%{transform:translateX(5px) scale(1.12)}}' +
    '@keyframes hDraw{0%,35%,85%,100%{transform:none}55%,65%{transform:translateY(4px) scale(1.14)}}' +
    '@keyframes hSlide{0%,30%,90%,100%{transform:none}48%{transform:translateX(-6px)}70%{transform:translateX(6px)}}' +
    '@keyframes hPush{0%,40%,80%,100%{transform:none}50%,62%{transform:translate(4px,-3px)}}' +
    '@keyframes hKnob{0%,30%,85%,100%{transform:rotate(0)}50%,62%{transform:rotate(38deg)}}' +
    '@media (prefers-reduced-motion: reduce){.h3-i img{animation:none!important}}' +
    'body.u-home header.g-scrolled .h3-tab svg{height:0;width:0;opacity:0}' +
    '.h3-tab span{font-size:12.5px;font-weight:600;white-space:nowrap}' +
    '.h3-tab.on{color:#1C1A16}.h3-tab.on span{font-weight:800}' +
    '.h3-tab.on:after{content:"";position:absolute;left:12px;right:12px;bottom:0;height:3.5px;border-radius:3px 3px 0 0;background:#1C1A16}' +
    '.h3-tab.on svg{color:#B8862A}.h3-tab.on .h3-i{transform:scale(1.08)}' +
    /* layout: widgets + rows of home2 and the new blocks as one column */
    'body.u-home .u-hero{display:flex;flex-direction:column}' +
    'body.u-home #h2{display:contents}' +
    'body.u-home #h2>*{order:5}body.u-home #h2>#h2w{order:1}body.u-home #h3a{order:2}body.u-home #h3b{order:3}' +
    'body.u-home #h2 .h3-gone{display:none!important}' +
    '#h3a,#h3b{color:#1C1A16;font-family:inherit}' +
    '.h3-h{font-size:20px;font-weight:900;letter-spacing:-.015em;margin:14px 2px 14px}' +
    '.h3-bs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 10px;margin-bottom:10px}' +
    '@media(min-width:620px){.h3-bs{grid-template-columns:repeat(6,1fr)}}' +
    '.h3-c{border:0;font:inherit;color:inherit;background:#EFE9DD;border-radius:18px;padding:6px 6px 10px;cursor:pointer;display:flex;flex-direction:column;align-items:stretch;text-align:center}' +
    '.h3-c:active,.h3-t:active,.h3-tab:active{transform:scale(.97)}' +
    '.h3-q{display:grid;grid-template-columns:1fr 1fr;gap:5px;position:relative;padding-bottom:9px}' +
    '.h3-q b{background:#fff;border-radius:11px;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
    '.h3-q img{max-width:86%!important;max-height:86%!important;width:auto!important;height:auto!important;object-fit:contain;mix-blend-mode:multiply}' +
    '.h3-m{position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);background:#fff;border:1px solid #E6DFD0;border-radius:999px;font-size:10.5px;font-weight:700;color:#6B6455;padding:2px 9px;white-space:nowrap}' +
    '.h3-n{font-size:13px;font-weight:700;line-height:1.22;margin-top:8px;min-height:32px;display:flex;align-items:center;justify-content:center}' +
    '.h3-g{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 9px;margin-bottom:8px}' +
    '@media(min-width:620px){.h3-g{grid-template-columns:repeat(7,1fr)}}' +
    '.h3-t{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;text-align:center;position:relative}' +
    '.h3-ti{background:var(--pst);border-radius:16px;aspect-ratio:1/1.08;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
    '.h3-ti img{max-width:90%!important;max-height:90%!important;width:auto!important;height:auto!important;object-fit:contain;mix-blend-mode:multiply;border-radius:10px}' +
    '.h3-tn{font-size:12.5px;font-weight:700;line-height:1.22;margin-top:6px}' +
    '.h3-to{position:absolute;top:5px;left:5px;background:#1C1A16;color:#F2D98A;font-size:8.5px;font-weight:800;padding:2px 5px;border-radius:5px;letter-spacing:.03em}';
  document.head.appendChild(css);

  /* ---------- header: brand line, search hint, tabs ---------- */
  function header() {
    var h = document.querySelector('header:not(.lhead)'); if (!h) return;
    var s = h.querySelector('.search'); if (!s) return;
    var d = null;
    if (!document.getElementById('h3hd')) {
      d = document.createElement('div'); d.id = 'h3hd';
      d.innerHTML = '<button type="button" class="h3-ad" id="h3Ad">Swati Park, Rajkot, Gujarat · Pan-India<i></i></button>';
      d.querySelector('#h3Ad').addEventListener('click', function () { try { openInfo(); } catch (e) {} });
    }
    /* the search box may be moved into the logo row later, so keep this block right before it */
    var hd = document.getElementById('h3hd') || d;
    if (hd.nextElementSibling !== s) { s.parentNode.insertBefore(hd, s); }
    try { var o = parseInt(getComputedStyle(s).order, 10) || 0; if (hd.style.order !== String(o)) hd.style.order = o; } catch (e) {}
    var list = cats(), sig = list.join('|');
    var tb = document.getElementById('h3tb');
    if (tb && tb.getAttribute('data-sig') === sig) return;
    if (!tb) {
      tb = document.createElement('div'); tb.id = 'h3tb'; h.appendChild(tb);
      tb.addEventListener('click', function (e) {
        var b = e.target.closest('[data-h3tab]'); if (!b) return;
        var n = b.getAttribute('data-h3tab');
        if (n) goCat(n); else window.scrollTo(0, 0);
      });
    }
    tb.setAttribute('data-sig', sig);
    tb.innerHTML = '<button type="button" class="h3-tab on" data-h3tab=""><svg viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg><span>All</span></button>' +
      list.map(function (n, i) { return '<button type="button" class="h3-tab" data-h3tab="' + esc(n) + '">' + icon(n, i) + '<span>' + esc(TAB[n] || n) + '</span></button>'; }).join('');
  }

  /* rotating search hint, only while the box is empty and not in use */
  var hints = [], hi = 0;
  function hint() {
    var q = document.getElementById('q'); if (!q || !document.body.classList.contains('u-home')) return;
    if (q.value || document.activeElement === q) return;
    if (!hints.length) {
      try { hints = cats().map(function (n) { return TAB[n] || n; }).concat(P.filter(function (p) { return p.bestseller; }).slice(0, 4).map(function (p) { return p.code; })); } catch (e) {}
      if (!hints.length) return;
    }
    q.placeholder = 'Search "' + hints[hi++ % hints.length] + '"';
  }

  /* ---------- open a range the same way the old tiles/chips do ---------- */
  function goCat(n) {
    var old = [].filter.call(document.querySelectorAll('#uCatsRow .u-cat[data-cat]'), function (b) { return b.getAttribute('data-cat') === n; })[0];
    if (old) { old.click(); return; }
    var ch = [].filter.call(document.querySelectorAll('#chips .chip'), function (b) { return b.textContent.trim() === n; })[0];
    if (ch) { ch.click(); window.scrollTo(0, 0); }
  }

  /* ---------- Bestsellers (4-photo cards) + grouped range tiles ---------- */
  function bestH(list) {
    var scored = list.map(function (n, i) {
      var ps = prods(n);
      return { n: n, ps: ps, s: ps.filter(function (p) { return p.bestseller || p.featured; }).length, i: i };
    }).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).slice(0, 6);
    return '<div class="h3-h">Bestsellers</div><div class="h3-bs">' + scored.map(function (c) {
      var four = c.ps.slice(0, 4), more = c.ps.length - four.length;
      return '<button type="button" class="h3-c" data-h3cat="' + esc(c.n) + '"><div class="h3-q">' +
        four.map(function (p) { return '<b><img loading="lazy" alt="" ' + BAD + ' src="' + esc(im(p.code)) + '"></b>'; }).join('') +
        (more > 0 ? '<span class="h3-m">+' + more + ' more</span>' : '') +
        '</div><div class="h3-n">' + esc(NAME[c.n] || c.n) + '</div></button>';
    }).join('') + '</div>';
  }
  function groupsH(list) {
    var used = {};
    return GROUPS.map(function (g) {
      var mine = list.filter(function (n) { if (used[n] || !g[1].test(n)) return false; used[n] = 1; return true; });
      if (!mine.length) return '';
      return '<div class="h3-h">' + g[0] + '</div><div class="h3-g">' + mine.map(function (n) {
        var p = TILE[n] ? { code: TILE[n] } : prods(n)[0];
        return '<button type="button" class="h3-t" data-h3cat="' + esc(n) + '"><div class="h3-ti" style="--pst:' + pick(n, MAP, '#F3EFE6') + '">' +
          '<img loading="lazy" alt="" ' + BAD + ' src="' + esc(im(p.code)) + '"></div>' +
          (off(n) ? '<span class="h3-to">50% OFF</span>' : '') +
          '<div class="h3-tn">' + esc(NAME[n] || n) + '</div></button>';
      }).join('') + '</div>';
    }).join('');
  }

  var last = '';
  function body() {
    var hero = document.querySelector('.u-hero'); if (!hero || typeof P === 'undefined') return;
    var list = cats();
    var sig = P.length + '|' + list.join('|') + '|' + P.filter(function (p) { return p.bestseller || p.featured; }).length;
    var a = document.getElementById('h3a'), b = document.getElementById('h3b');
    if (!a) {
      a = document.createElement('div'); a.id = 'h3a'; b = document.createElement('div'); b.id = 'h3b';
      hero.appendChild(a); hero.appendChild(b);
      hero.addEventListener('click', function (e) {
        var t = e.target.closest('[data-h3cat]'); if (!t) return;
        e.stopPropagation(); goCat(t.getAttribute('data-h3cat'));
      });
    }
    if (sig !== last) { last = sig; a.innerHTML = bestH(list); b.innerHTML = groupsH(list); }
    /* home2's own range grid is now the grouped tiles; its product row is renamed */
    var g = document.querySelector('#h2 .h2-grid');
    if (g) { g.classList.add('h3-gone'); var sh = g.previousElementSibling; if (sh && sh.classList.contains('h2-sh')) sh.classList.add('h3-gone'); }
    [].forEach.call(document.querySelectorAll('#h2 .h2-sh h3'), function (h) {
      if (h.textContent === 'Bestseller') h.textContent = 'Dealer favourites';
    });
    [].forEach.call(document.querySelectorAll('#h2 .h2-sh small'), function (s) {
      if (s.textContent === 'DEALER FAVOURITES') s.textContent = 'MOST ORDERED';
    });
  }

  function run() { try { header(); photos(); body(); } catch (e) {} if (document.querySelector('#h3a')) document.documentElement.classList.add('h3ok'); }
  var tm;
  new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(run, 90); })
    .observe(document.body, { childList: true, subtree: true });
  run();
  setInterval(hint, 2600); hint();
})();
