// AADHAYA order app service worker — v2 (Nov 2026: speed)
// v25 (23 Dec 2026): live moving product icons (ic/), 5 cards on top, real-photo label, bath range.
// v24 (23 Dec 2026): cattabs.js (home icon tabs on category pages), new address, rates + GST.
// v23 (22 Dec 2026): share.js v7 — iPhone owner Home Screen icon keeps ?owner= (manifest removed on owner page).
// v22 (21 Dec 2026): share.js v6 — owner link keeps ?owner= so Add to Home Screen icon opens as owner.
// v21 (20 Dec 2026): share.js v5 — owner code in search box.
// v20 (20 Dec 2026): share.js v4 — photo link fallback + browser warning.
// v19 (20 Dec 2026): share.js v3 — photo always goes with the message.
// v18 (20 Dec 2026): share.js v2 — Share button in bottom bar; logo hold to switch on.
// v17 (20 Dec 2026): share.js (owner-only Share button) live.
// v16 (20 Dec 2026): daily 3-second intro video removed (his ask).
// v15 (20 Dec 2026): cleanup — old previews, hidden offer slider (offers/livestock/poster + launch videos) removed; page network-first.
// v14 (20 Dec 2026): swap.js (2-photo auto swap) + catbg.js (range colour page background) live.
// v13 (20 Dec 2026): home3.js (Blinkit-style home) live — new VER so phones load it.
// v12 (18 Dec 2026): zoom.js (photo zoom) live — new VER so phones load it.
// v11 (17 Dec 2026): set.js (पूरा सेट) live — new VER so phones load it.
// v8 (16 Dec 2026): product photos sharpened (Real-ESRGAN) — new VER clears old photo cache on phones.
// Page:        turant phone ki copy dikhao, peeche se naya version laao (agli baar khulne par naya dikhega).
//              Agar phone me copy nahi hai to network se.
// ?v= wali files (js/css/photo/video): phone me ek baar aayi to dobara download nahi — naya version = naya ?v=.
// Bina ?v= wali js/css: phone ki copy turant, peeche se update.
// Supabase (stock/rate) ko yeh CHHOOTA NAHI — woh hamesha live aata hai.
const VER = 'aad-v25';
const IMG_CACHE = VER + '-img';
const CORE_CACHE = VER + '-core';
const ASSET_CACHE = VER + '-asset';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CORE_CACHE).then(c => c.addAll(['/', 'manifest.json'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => !k.startsWith(VER)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fresh(req, cacheName, key) {
  return fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(cacheName).then(c => c.put(key || req, copy)); }
    return res;
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            // Supabase, Google etc. — untouched
  if (req.headers.has('range')) return;                  // video seeking — browser handles

  // Page: stale-while-revalidate (instant open) — only the app's own home page.
  // Other pages always come from the network and are never saved as the home copy.
  if (req.mode === 'navigate') {
    if (url.pathname !== '/' && url.pathname !== '/index.html') return;
    // Dec 20 2026: network first (so a new version shows on the FIRST open, no old-look flash),
    // phone copy only if the network is slow (>2.5 s) or offline.
    const net = fresh(req, CORE_CACHE, '/');
    e.waitUntil(net.catch(() => {}));
    e.respondWith(new Promise(resolve => {
      let done = false;
      const useCache = () => caches.match('/').then(hit => { if (!done && hit) { done = true; resolve(hit); } });
      const t = setTimeout(useCache, 2500);
      net.then(res => { if (!done && res && res.ok) { done = true; clearTimeout(t); resolve(res); } else useCache().then(() => { if (!done) { done = true; resolve(res); } }); })
         .catch(() => useCache().then(() => { if (!done) { done = true; resolve(Response.error()); } }));
    }));
    return;
  }

  const p = url.pathname;
  const versioned = url.search.indexOf('v=') > -1;

  // Images: cache first (product photos rarely change)
  if (/\.(jpg|jpeg|png|webp|svg)$/i.test(p)) {
    e.respondWith(caches.match(req).then(hit => hit || fresh(req, IMG_CACHE)));
    return;
  }

  // JS / CSS / video
  if (/\.(js|css|mp4|json)$/i.test(p) && !/sw\.js$/.test(p)) {
    if (versioned) {
      e.respondWith(caches.match(req).then(hit => hit || fresh(req, ASSET_CACHE)));
    } else {
      const net = fresh(req, ASSET_CACHE);
      e.waitUntil(net.catch(() => {}));
      e.respondWith(caches.match(req).then(hit => hit || net));
    }
  }
});
