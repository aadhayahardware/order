/* home2.js — fresh Blinkit-style home screen (live Dec 16 2026).
   Loaded by one line after pastel.js in index.html; remove that line to get the old home back.
   Follows pastel.js weeks: pastel tiles in pastel weeks, white tiles in white weeks. Presentation only: it re-uses the app's own
   P, CATS, IMG, openSheet, quickAdd, selectCat (via the existing tiles) and never
   changes prices, stock, cart or the WhatsApp order.
   On the home screen it hides the offer slider, the big live-stock card and the old
   category row, and shows: small live-stock line, pastel category grid,
   "Naye products" row and "Bestseller" row. */
(function () {
  var SHORT = {
    'Premium Main Door Handles': 'Premium MD', 'Main Door Handles': 'SS MD',
    'Zinc Mortise Handles': 'Zinc Mortise', 'SS Cabinet Handles': 'SS Handle',
    'Kadi Handle': 'SS Kadi', 'Cabinet Handles': 'Zinc Handle', 'Bathroom Accessories': 'Bath Acc',
    'Lock Body & Cylinder': 'Lock Body', 'Aluminium Long Handle': 'Alu Long Handle',
    'Aluminium Profile': 'Alu Profile', 'SS Mortise Handles': 'SS Mortise', 'Concealed Handles': 'Concealed'
  };
  /* same palette as pastel.js */
  var MAP = [[/concealed/i, '#ECF4EC'], [/zinc mortise|mortise/i, '#F1EEF8'], [/kadi/i, '#EAF2FA'],
    [/cabinet|zinc handle/i, '#FAEFE6'], [/main door/i, '#F3F0E6'], [/sofa/i, '#F5EEF1'],
    [/knob/i, '#EEF3F5'], [/bath|access/i, '#EAF4F3'], [/alumin|profile/i, '#F2F2EC']];
  var FALL = ['#ECF4EC', '#FAEFE6', '#F1EEF8', '#EAF2FA', '#F5EEF1', '#EAF4F3'], cc = {}, fn = 0;
  var start = Date.UTC(2026, 11, 13, 18, 30), wk = Math.floor((Date.now() - start) / (7 * 864e5));
  var WHITE = false; /* Monday switch removed Dec 20 2026 — always pastel, like pastel.js */
  function col(c) { if (WHITE) return '#FFFFFF'; c = c || ''; if (cc[c]) return cc[c]; for (var i = 0; i < MAP.length; i++) if (MAP[i][0].test(c)) return cc[c] = MAP[i][1]; return cc[c] = FALL[(fn++) % FALL.length]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function im(code) { try { return IMG[code] || code + '.jpg'; } catch (e) { return code + '.jpg'; } }
  function rs(n) { try { return '₹' + Number(n).toLocaleString('en-IN'); } catch (e) { return '₹' + n; } }
  function from(p) { try { if (isEnq(p)) return 'On enquiry'; return 'From ' + rs(minNet(p)); } catch (e) { return ''; } }
  function off(name) { try { return DISC_CATS.indexOf(name) > -1; } catch (e) { return false; } }

  var css = document.createElement('style');
  css.textContent =
    'body.u-home .ofs{display:none!important}' +
    'body.u-home #uLive,body.u-home #uCatsRow{display:none!important}' +
    'header .search{border-radius:28px!important;min-height:52px!important;box-shadow:0 6px 20px rgba(60,45,10,.08)!important}' +
    'header .search input{font-size:15.5px!important}' +
    '#h2{font-family:inherit;color:#1C1A16;padding:4px 0 6px}' +
    '.h2-lv{display:flex;align-items:center;gap:8px;width:100%;border:0;background:#F4FAF5;border-radius:14px;padding:10px 14px;margin:4px 0 18px;font:inherit;font-size:12.5px;color:#2B3A2F;text-align:left;cursor:pointer}' +
    '.h2-lv i{width:8px;height:8px;border-radius:50%;background:#22A45D;box-shadow:0 0 0 4px rgba(34,164,93,.15);flex:none;animation:h2p 1.8s infinite}' +
    '@keyframes h2p{50%{box-shadow:0 0 0 7px rgba(34,164,93,.05)}}' +
    '.h2-lv b{font-weight:800;color:#1E7A45;letter-spacing:.08em;font-size:11px}.h2-lv em{font-style:normal;margin-left:auto;color:#1E7A45;font-weight:700}' +
    '.h2-sh{display:flex;align-items:baseline;justify-content:space-between;margin:6px 2px 12px}' +
    '.h2-sh h3{margin:0;font-size:19px;font-weight:800;letter-spacing:-.01em}' +
    '.h2-sh small{font-size:11px;font-weight:700;color:#B8963A;letter-spacing:.12em}' +
    '.h2-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 10px;margin-bottom:24px}' +
    '@media(min-width:620px){.h2-grid{grid-template-columns:repeat(5,1fr)}}' +
    '.h2-t{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;text-align:center;position:relative}' +
    '.h2-ti{background:var(--pst);border:1px solid #EFE8DA;border-radius:18px;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
    '.h2-ti img{max-width:80%!important;max-height:80%!important;width:auto!important;height:auto!important;object-fit:contain;mix-blend-mode:multiply;border-radius:12px}' +
    '.h2-tn{font-size:12.5px;font-weight:700;margin-top:7px;line-height:1.2}' +
    '.h2-to{position:absolute;top:7px;left:7px;background:#1C1A16;color:#F2D98A;font-size:9px;font-weight:800;padding:3px 6px;border-radius:6px;letter-spacing:.04em}' +
    '.h2-row{display:flex;gap:10px;overflow-x:auto;margin:0 -16px 24px;padding:0 16px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;scroll-padding-left:16px}' +
    '.h2-row::-webkit-scrollbar{display:none}' +
    '.h2-c{flex:0 0 142px;scroll-snap-align:start;background:#fff;border:1px solid #EFE8DA;border-radius:16px;overflow:hidden;cursor:pointer;display:flex;flex-direction:column}' +
    '.h2-ci{background:var(--pst);height:132px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center}' +
    '.h2-ci img{max-width:84%!important;max-height:84%!important;width:auto!important;height:auto!important;object-fit:contain;mix-blend-mode:multiply;border-radius:10px}' +
    '.h2-bd{position:absolute;top:7px;left:7px;font-size:9px;font-weight:800;padding:3px 6px;border-radius:6px;background:#22A45D;color:#fff;letter-spacing:.05em}' +
    '.h2-bd.b{background:#1C1A16;color:#F2D98A}' +
    '.h2-cb{padding:9px 10px 10px;display:flex;flex-direction:column;flex:1}' +
    '.h2-cd{font-size:10px;font-weight:800;color:#B8963A;letter-spacing:.06em}' +
    '.h2-cn{font-size:13px;font-weight:700;line-height:1.25;margin-top:2px;min-height:32px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.h2-cf{display:flex;align-items:center;justify-content:space-between;margin-top:8px;gap:6px}' +
    '.h2-cp{font-size:11.5px;font-weight:700;color:#5C564A}' +
    '.h2-add{border:1.5px solid #22A45D;color:#1E8A4C;background:#F4FBF6;border-radius:9px;font:inherit;font-size:12px;font-weight:800;padding:5px 12px;cursor:pointer;letter-spacing:.04em}' +
    '.h2-add:active{transform:scale(.95)}';
  document.head.appendChild(css);

  function tiles() {
    return CATS.map(function (c) {
      var ps = P.filter(function (p) { return p.category === c.name; });
      if (!ps.length) return '';
      var pick = ps.filter(function (p) { return p.featured || p.bestseller; })[0] || ps[0];
      return '<button type="button" class="h2-t" data-h2cat="' + esc(c.name) + '" style="--pst:' + col(c.name) + '">' +
        '<div class="h2-ti"><img loading="lazy" alt="" src="' + im(pick.code) + '"></div>' +
        (off(c.name) ? '<span class="h2-to">50% OFF</span>' : '') +
        '<div class="h2-tn">' + esc(SHORT[c.name] || c.name) + '</div></button>';
    }).join('');
  }
  function cardH(p, badge) {
    return '<div class="h2-c" data-h2code="' + esc(p.code) + '"><div class="h2-ci" style="--pst:' + col(p.category) + '">' +
      '<img loading="lazy" alt="" src="' + im(p.code) + '">' + badge + '</div>' +
      '<div class="h2-cb"><div class="h2-cd">' + esc(p.code) + '</div><div class="h2-cn">' + esc(p.name) + '</div>' +
      '<div class="h2-cf"><span class="h2-cp">' + esc(from(p)) + '</span><button type="button" class="h2-add" data-h2add="' + esc(p.code) + '">ADD</button></div></div></div>';
  }
  function row(title, tag, list, badge) {
    if (!list.length) return '';
    return '<div class="h2-sh"><h3>' + title + '</h3><small>' + tag + '</small></div><div class="h2-row">' +
      list.map(function (p) { return cardH(p, badge); }).join('') + '</div>';
  }
  function sig() { try { return P.length + '|' + CATS.length + '|' + P.filter(function (p) { return p.isNew || p.bestseller; }).map(function (p) { return p.code; }).join(','); } catch (e) { return ''; } }

  var last = '';
  function build() {
    var hero = document.querySelector('.u-hero'); if (!hero || typeof P === 'undefined') return;
    var box = document.getElementById('h2');
    var s = sig();
    if (box && s === last) return;
    last = s;
    if (!box) { box = document.createElement('div'); box.id = 'h2'; hero.insertBefore(box, hero.firstChild); wire(box); }
    var nw = P.filter(function (p) { return p.isNew; });
    var bs = P.filter(function (p) { return p.bestseller; });
    box.innerHTML =
      '<button type="button" class="h2-lv" id="h2Lv"><i></i><b>LIVE STOCK</b><span id="h2LvT">checking…</span><em>›</em></button>' +
      '<div class="h2-sh"><h3>Shop by category</h3><small>' + CATS.filter(function (c) { return P.some(function (p) { return p.category === c.name; }); }).length + ' RANGES</small></div>' +
      '<div class="h2-grid">' + tiles() + '</div>' +
      row('Naye products', 'JUST LAUNCHED', nw, '<span class="h2-bd">NEW</span>') +
      row('Bestseller', 'DEALER FAVOURITES', bs, '<span class="h2-bd b">BESTSELLER</span>');
    liveLine();
  }
  function wire(box) {
    box.addEventListener('click', function (e) {
      var a = e.target.closest('[data-h2add]');
      if (a) { e.stopPropagation(); try { quickAdd(a.getAttribute('data-h2add'), e); } catch (x) { try { openSheet(a.getAttribute('data-h2add')); } catch (y) {} } return; }
      var c = e.target.closest('[data-h2code]');
      if (c) { e.stopPropagation(); try { openSheet(c.getAttribute('data-h2code')); } catch (x) {} return; }
      var t = e.target.closest('[data-h2cat]');
      if (t) {
        e.stopPropagation();
        var n = t.getAttribute('data-h2cat');
        var old = [].filter.call(document.querySelectorAll('#uCatsRow .u-cat[data-cat]'), function (b) { return b.getAttribute('data-cat') === n; })[0];
        if (old) old.click();
        else { var ch = [].filter.call(document.querySelectorAll('#chips .chip'), function (b) { return b.textContent === n; })[0]; if (ch) { ch.click(); window.scrollTo(0, 0); } }
        return;
      }
      if (e.target.closest('#h2Lv')) { e.stopPropagation(); var lv = document.querySelector('#uLive .u-lvt'); if (lv) lv.click(); }
    }, true);
  }
  function num(id) { var e = document.getElementById(id); return e && e.getAttribute('aria-label'); }
  function liveLine() {
    var t = document.getElementById('h2LvT'); if (!t) return;
    var pcs = num('uLvPcs'), pr = num('uLvProd'), sets = num('uLvSets');
    if (!pcs && !pr) return;
    var s = pcs + ' pcs';
    if (sets && sets !== '0') s += ' · ' + sets + ' sets';
    s += ' ready · ' + pr + ' products';
    if (t.textContent !== s) t.textContent = s;
  }
  function tidy() {
    /* old "New Arrivals" / "Bestsellers" grids on home are now the two rows above */
    if (!document.body.classList.contains('u-home')) return;
    [].forEach.call(document.querySelectorAll('#content .sec h2'), function (h) {
      var x = h.textContent.trim();
      if (x === 'New Arrivals' || x === 'Bestsellers') {
        var sec = h.closest('.sec'); if (!sec) return; sec.style.display = 'none';
        var g = sec.nextElementSibling; if (g && g.classList.contains('grid')) g.style.display = 'none';
      }
    });
  }
  var tm;
  new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { build(); tidy(); }, 80); })
    .observe(document.documentElement, { childList: true, subtree: true });
  setInterval(liveLine, 1500);
  if (document.readyState !== 'loading') build(); else document.addEventListener('DOMContentLoaded', build);
})();
