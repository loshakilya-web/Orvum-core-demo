// ORVUM canon demo service worker (scope /app/canon/). Bump VERSION whenever cached files change in place.
// HTML: network first, always revalidated with the server; the cache answers only when the network fails.
// Scripts, styles, JSON: network first as well (other sessions edit them in place, without versioned names).
// Images, fonts, vendor libraries, icons (/app/canon/... and /shared/...): cache first under VERSION.
// Never cached or answered here: /api/, /x/, any non-GET request, range requests, audio and video.
const VERSION = 'orvum-canon-v1';
const ASSET = /\.(?:webp|png|jpe?g|svg|ico|woff2?)$|\/vendor\//;
const SKIP = /\.(?:mp3|mp4|m4a|webm|mov)$/;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.add(new Request('/app/canon/index.html', { cache: 'no-cache' }))).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const ours = (u) => u.origin === self.location.origin && (u.pathname.startsWith('/app/canon/') || u.pathname.startsWith('/shared/'));
const cacheable = (u) => ours(u) && !SKIP.test(u.pathname);
const clearAll = () => caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k))));

async function put(req, res) {
  if (res && res.status === 200 && res.type === 'basic' && !res.redirected) {
    const c = await caches.open(VERSION);
    await c.put(req, res.clone());
  }
  return res;
}

async function networkFirst(req, isPage) {
  try {
    const res = await fetch(req, isPage ? { cache: 'no-cache' } : undefined);
    if (res.status === 401 || (isPage && res.type === 'opaqueredirect')) {
      // 401, or for a page the server's redirect to the access-code screen (the only redirect under /app/canon/):
      // the demo session has ended: drop everything cached for it, and send a page back to the access-code screen
      await clearAll();
      return isPage && res.status === 401 ? Response.redirect('/?locked=1', 302) : res;
    }
    return put(req, res);
  } catch (err) {
    const hit = await caches.match(req, { ignoreSearch: isPage });
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  return put(req, await fetch(req));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const u = new URL(req.url);
  if (u.origin === self.location.origin && u.pathname === '/api/logout' && req.method === 'POST') { e.waitUntil(clearAll()); return; }
  if (req.method !== 'GET' || req.headers.has('range') || !cacheable(u)) return;
  const isPage = req.mode === 'navigate' || req.destination === 'document' || req.destination === 'iframe' || u.pathname.endsWith('.html') || u.pathname.endsWith('/');
  e.respondWith(!isPage && ASSET.test(u.pathname) ? cacheFirst(req) : networkFirst(req, isPage));
});

// pwa.js sends the files the first visit loaded before this worker took control, so they work offline too
self.addEventListener('message', (e) => {
  const d = e.data;
  if (!d || d.type !== 'orvum-cache' || !Array.isArray(d.urls)) return;
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(d.urls.slice(0, 400).map(async (s) => {
    let u; try { u = new URL(s, self.location.origin); } catch { return; }
    if (!cacheable(u) || await c.match(u.href)) return;
    try { await put(u.href, await fetch(u.href, { credentials: 'same-origin' })); } catch { /* offline or gone: skip */ }
  }))));
});
