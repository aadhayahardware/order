/* catbg.js — when a range is open, the whole page background (top to bottom) turns that range's
   soft pastel colour, Blinkit-style (live Dec 20 2026, his ask on call). Home stays as it is.
   Loaded by one line after swap.js in index.html; remove that line to switch it off.
   Works together with pastel.js: pastel.js only tints the photo boxes (pastel weeks), this one
   colours the page behind them in a slightly deeper shade of the same colour, so both show.
   Presentation only: never changes prices, stock, cart or the order. */
(function () {
  if (window.__aadCbg) return; window.__aadCbg = 1;
  var MAP = [[/concealed/i, '#DFF0E0'], [/mortise/i, '#E8E2F6'], [/kadi/i, '#DCEAF8'],
    [/cabinet|commercial/i, '#F8E4D3'], [/main door/i, '#EFE8D2'], [/sofa/i, '#F2E1E8'],
    [/knob/i, '#E0ECF0'], [/bath|access/i, '#DCEFEC'], [/alumin|profile|lock/i, '#ECECE0']];
  function col(n) { for (var i = 0; i < MAP.length; i++) if (MAP[i][0].test(n)) return MAP[i][1]; return '#F1EBDD'; }
  var css = document.createElement('style');
  css.textContent =
    '#gAmb{transition:background .5s ease}#gAmb i{transition:opacity .5s}' +
    'body.cbg{background:var(--cbg)!important}' +
    'body.cbg #gAmb{background:var(--cbg)!important}body.cbg #gAmb i{opacity:.22!important}' +
    'body.cbg header{background:var(--cbg)!important;transition:background .5s ease}' +
    'body.cbg .chip:not(.on){background:rgba(255,255,255,.7)!important}';
  document.head.appendChild(css);
  var last = null;
  function run() {
    var b = document.body; if (!b) return;
    var on = document.querySelector('#chips .chip.on');
    var n = on ? on.textContent.trim() : '';
    var cat = '';
    try { if (!b.classList.contains('u-home') && n && CATS.some(function (c) { return c.name === n; })) cat = n; } catch (e) {}
    if (cat === last) return; last = cat;
    if (cat) { b.style.setProperty('--cbg', col(cat)); b.classList.add('cbg'); }
    else b.classList.remove('cbg');
  }
  var tm;
  new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(run, 60); })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  run();
})();
