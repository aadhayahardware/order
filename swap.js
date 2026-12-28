/* swap.js — product cards with 2 photos change photo by themselves (live Dec 20 2026, his ask
   "जिस प्रोडक्ट का फोटो एक से ज़्यादा लगा हुआ है, वो अपने आप स्वैप होता रहे").
   Loaded by one line after home3.js in index.html; remove that line to stop it.
   Works on product cards (.pc) and home rows (.h2-c). The 2nd photo comes from the accounts app
   (image2_url, cached by catalog.js). Smooth fade + soft zoom every ~2.5 s (his ask Dec 24), each card at its own time,
   only while the card is on screen. The product page keeps its own tap / swipe gallery.
   Presentation only: never changes prices, stock, cart or the order. */
(function () {
  if (window.__aadSwap) return; window.__aadSwap = 1;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var P1 = {}, P2 = { 'AH-PM-MD-001': 'AH-PM-MD-001-p1.jpg' };
  function load() {
    try {
      var c = JSON.parse(localStorage.getItem('aad_dbcat_v3') || 'null');
      (c && c.rows || []).forEach(function (r) { if (r.image2_url) { P2[r.code] = r.image2_url; if (r.image_url) P1[r.code] = r.image_url; } });
    } catch (e) {}
  }
  load(); setTimeout(load, 4000); setTimeout(load, 12000);

  var css = document.createElement('style');
  css.textContent =
    'img.sw-img{transition:opacity .45s ease,transform .6s cubic-bezier(.2,.7,.2,1)!important}' +
    'img.sw-img.sw-out{opacity:0!important;transform:scale(.94)!important}' +
    '.sw-dots{position:absolute;left:0;right:0;bottom:6px;display:flex;gap:4px;justify-content:center;pointer-events:none;z-index:3}' +
    '.sw-dots i{width:5px;height:5px;border-radius:50%;background:rgba(0,0,0,.18);transition:background .3s,width .3s}' +
    '.sw-dots i.on{background:#C8A84A;width:12px;border-radius:3px}' +
    /* Premium Main Door pastel photos (-p1..-p4.jpg) keep their own colours on the tinted cards */
    [1, 2, 3, 4].map(function (n) { return 'img[src*="AH-PM-MD-00"][src$="-p' + n + '.jpg"]'; }).join(',') + '{mix-blend-mode:normal!important}';
  document.head.appendChild(css);

  function codeOf(card) {
    var c = card.getAttribute('data-h2code'); if (c) return c;
    var m = (card.getAttribute('onclick') || '').match(/openSheet\('([^']+)'\)/); return m ? m[1] : '';
  }
  var cards = [], seen = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  function scan() {
    [].forEach.call(document.querySelectorAll('.pc,.h2-c'), function (card) {
      if (seen ? seen.has(card) : card.__sw) return;
      var code = codeOf(card); if (!code || !P2[code]) return;
      if (window.AAD_GATE && AAD_GATE.has(code)) return; /* exclusive range: photo band */
      var im = card.querySelector('img'); if (!im) return;
      if (seen) seen.add(card); else card.__sw = 1;
      var first = im.getAttribute('src');
      var pics = [P1[code] || first, P2[code]].concat((window.AAD_MORE || {})[code] || []);
      im.classList.add('sw-img');
      var box = im.parentNode; if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      var dots = document.createElement('div'); dots.className = 'sw-dots'; dots.innerHTML = pics.map(function (_, i) { return i ? '<i></i>' : '<i class="on"></i>'; }).join('');
      box.appendChild(dots);
      cards.push({ card: card, im: im, pics: pics, k: 0, dots: dots, next: Date.now() + 2000 + Math.random() * 2500, vis: false });
      if (io) io.observe(card);
    });
  }
  var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { for (var i = 0; i < cards.length; i++) if (cards[i].card === e.target) { cards[i].vis = e.isIntersecting; if (e.isIntersecting && !cards[i].pre) { cards[i].pre = new Image(); cards[i].pre.src = cards[i].pics[1]; } } });
  }, { threshold: 0.3 }) : null;

  function flip(c) {
    if (!c.im.isConnected) return;
    c.k = (c.k + 1) % c.pics.length;
    var dl = c.dots.children; for (var i = 0; i < dl.length; i++) dl[i].className = i === c.k ? 'on' : '';
    if (RM) { c.im.src = c.pics[c.k]; return; }
    c.im.classList.add('sw-out');
    setTimeout(function () {
      var done = function () { c.im.classList.remove('sw-out'); };
      c.im.onload = done; c.im.src = c.pics[c.k];
      setTimeout(done, 500);
    }, 430);
  }
  setInterval(function () {
    if (document.hidden) return;
    var now = Date.now();
    cards = cards.filter(function (c) { return c.im.isConnected; });
    cards.forEach(function (c) { if ((c.vis || !io) && now >= c.next) { c.next = now + 2400; flip(c); } });
  }, 250);
  var tm;
  new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(scan, 150); })
    .observe(document.body, { childList: true, subtree: true });
  scan();
})();
