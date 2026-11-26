/* WordForm service worker: makes the installed app work offline.
   - App files (WordForm.html, icons, manifest) and the OCR/QR bundle in vendor/ are stored on install.
   - WordForm.html is served from the cache and refreshed in the background, so a new version
     published on the server is used from the next start.
   - Bump CACHE when the list of files changes. */
const CACHE = 'wordform-v3';
const APP = ['./WordForm.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
const VENDOR = ['jsQR.js', 'tesseract.min.js', 'tesseract-worker.js', 'tesseract-core-simd-lstm.js', 'tesseract-core-lstm.js', 'lang-vie.js', 'lang-eng.js']
  .map(f => './vendor/' + f);
// optional files: index.html exists only in the hosted build (web/), it opens the phone app from the site address
const EXTRA = ['./index.html', ...VENDOR];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(APP);
    // the OCR bundle is optional: a missing vendor/ folder must not break the install
    await Promise.all(EXTRA.map(u => c.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// only the app's own files are cached; anything else (project files, CDN, API) always goes to the network
const OWN = new Set([...APP, ...EXTRA].map(u => new URL(u, self.registration.scope).pathname));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  // WordForm.html?app=run and WordForm.html share one entry; the site address "/" means index.html
  const key = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
  if (req.method !== 'GET' || url.origin !== location.origin || !OWN.has(key)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(key);
    // a redirected answer (the PC test server sends "/" on to the app) must not be stored: browsers refuse it for pages
    const fresh = fetch(req).then(r => { if (r.ok && !r.redirected) c.put(key, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(fresh); return hit; } // stale-while-revalidate: instant + offline, updated for the next start
    return (await fresh) || new Response('Offline and not cached yet', { status: 503 });
  })());
});
