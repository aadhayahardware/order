/* cattabs.js — category page par bhi home wali icon patti (Dec 23 2026, Yatin ke kehne par).
   home3.js jo icon tabs (#h3tb) home par dikhata hai, wahi ab category / favourites / search par bhi
   dikhte hain, purane text chips ki jagah. Khuli category highlight hoti hai aur beech me aa jaati hai.
   Loaded by one line after home3.js; woh line hata do to purane chips wapas.
   Sirf dikhawat: price, stock, cart, order ko nahi chhoota. */
(function () {
  if (window.__aadCT) return; window.__aadCT = 1;
  var B = 'html.cton body:not(.u-home) ';
  var css = document.createElement('style');
  css.textContent =
    B + '#chips{display:none!important}' +
    B + '#h3tb{display:flex;gap:2px;overflow-x:auto;margin:10px -16px 0;padding:0 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}' +
    B + 'header{padding-bottom:0!important}' +
    B + 'header.g-scrolled .h3-tab svg{height:0;width:0;opacity:0}' +
    'body.u-home #h3tb .ct-fav{display:none}';
  document.head.appendChild(css);

  function chips() { return [].slice.call(document.querySelectorAll('#chips .chip')); }
  function isFav(s) { return s.indexOf('Favourites') > -1; }
  var last = null;
  function run() {
    var tb = document.getElementById('h3tb'); if (!tb || !tb.children.length) return;
    document.documentElement.classList.add('cton');
    if (!tb.querySelector('.ct-fav')) {
      var f = document.createElement('button'); f.type = 'button'; f.className = 'h3-tab ct-fav';
      f.innerHTML = '<svg viewBox="0 0 24 24" fill="#E0242F" stroke="#E0242F" stroke-width="1.7" stroke-linejoin="round" style="color:#E0242F"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.4 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/></svg><span>Favourites</span>';
      tb.appendChild(f);
    }
    var home = document.body.classList.contains('u-home');
    var on = chips().filter(function (c) { return c.classList.contains('on'); })[0];
    var name = home || !on ? '' : on.textContent.trim(); if (name === 'All') name = '';
    var act = null;
    [].forEach.call(tb.children, function (t) {
      var me = t.classList.contains('ct-fav') ? isFav(name) : t.getAttribute('data-h3tab') === name;
      if (t.classList.contains('on') !== me) t.classList.toggle('on', me);
      if (me) act = t;
    });
    var key = name + '|' + home + '|' + tb.children.length;
    if (act && key !== last) {
      last = key;
      tb.scrollLeft = act.offsetLeft - tb.offsetLeft - (tb.clientWidth - act.offsetWidth) / 2;
    }
  }
  /* "All" = home, dil = favourites; baaki tabs home3.js khud kholta hai */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('#h3tb .h3-tab') : null; if (!t) return;
    var c = null;
    if (t.classList.contains('ct-fav')) c = chips().filter(function (x) { return isFav(x.textContent); })[0];
    else if (t.getAttribute('data-h3tab') === '' && !document.body.classList.contains('u-home')) c = chips()[0];
    if (!c) return;
    var q = document.getElementById('q'); if (q) q.value = '';
    c.click(); window.scrollTo(0, 0);
  });
  var tm;
  new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(run, 40); })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  run();
})();
