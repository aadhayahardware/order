/* catname.js — category chips/tiles par chhote (shortcut) naam + pastel border.
   Asli category naam (textContent) nahi badalta, isliye filter/swipe/catalog logic same rehta hai.
   Naam badalna ho to sirf SHORT list edit karo. Is file ki script line hata do to sab pehle jaisa. */
(function () {
  var SHORT = {
    'Premium Main Door Handles': 'Premium MD',
    'Main Door Handles': 'SS MD',
    'Zinc Mortise Handles': 'Zinc Mortise',
    'SS Cabinet Handles': 'SS Handle',
    'Kadi Handle': 'SS Kadi',
    'Cabinet Handles': 'Zinc Handle'
  };
  var HIDE = { 'Aluminium Knob': 1 };
  var PASTEL = ['#F4C7D3', '#BFE3D0', '#CFC6F2', '#F8D4B4', '#BBD9F2', '#EFE3A6', '#D9C9B6'];

  /* index.html me hardcoded products bhi hote hain — HIDE wali category ke products list se hata do */
  try {
    var cut = false;
    for (var k = P.length - 1; k >= 0; k--) if (HIDE[P[k].category]) { P.splice(k, 1); cut = true; }
    if (typeof CATS !== 'undefined') for (var j = CATS.length - 1; j >= 0; j--) if (HIDE[CATS[j].name]) CATS.splice(j, 1);
    if (cut && typeof render === 'function') render();
  } catch (e) {}

  var css = document.createElement('style');
  css.textContent =
    '#chips .chip[data-s]{font-size:0!important}' +
    '#chips .chip[data-s]::after{content:attr(data-s);font-size:13px}' +
    '#chips .chip{border:1.5px solid var(--cn-b,#E7DCCB)!important}' +
    '#chips .chip.on{border-color:var(--cn-b,#E7DCCB)!important}' +
    '#chips .chip.cn-hide,.u-cat.cn-hide,.lcard.cn-hide{display:none!important}';
  document.head.appendChild(css);

  function fix() {
    var chips = document.querySelectorAll('#chips .chip'), i = 0;
    [].forEach.call(chips, function (c) {
      var n = c.textContent.trim();
      if (HIDE[n]) { c.classList.add('cn-hide'); return; }
      if (SHORT[n]) { if (c.getAttribute('data-s') !== SHORT[n]) c.setAttribute('data-s', SHORT[n]); }
      else if (c.hasAttribute('data-s')) c.removeAttribute('data-s');
      c.style.setProperty('--cn-b', PASTEL[i++ % PASTEL.length]);
    });
    [].forEach.call(document.querySelectorAll('.u-cat[data-cat]'), function (t) {
      var n = t.getAttribute('data-cat');
      if (HIDE[n]) { t.classList.add('cn-hide'); return; }
      var cn = t.querySelector('.u-cn');
      if (cn && SHORT[n] && cn.textContent !== SHORT[n]) cn.textContent = SHORT[n];
    });
    [].forEach.call(document.querySelectorAll('.lcard .lcn'), function (el) {
      var n = el.getAttribute('data-n') || el.textContent.trim();
      if (!el.getAttribute('data-n')) el.setAttribute('data-n', n);
      if (HIDE[n]) { el.closest('.lcard').classList.add('cn-hide'); return; }
      if (SHORT[n] && el.textContent !== SHORT[n]) el.textContent = SHORT[n];
    });
  }

  var t = 0;
  function soon() { if (t) return; t = setTimeout(function () { t = 0; fix(); }, 60); }
  fix();
  try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener('DOMContentLoaded', fix);
  window.addEventListener('load', fix);
})();
