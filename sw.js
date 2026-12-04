/* Septem Arcana — service worker (modo sin conexión)
   IMPORTANTE: cada vez que cambie CUALQUIER archivo del portal, aumente
   CACHE_VERSION (por ejemplo v1 → v2). Si no, los teléfonos que ya abrieron
   el portal seguirán viendo la versión antigua. */
const CACHE_VERSION = 'v1';
const PREFIX = 'septem-arcana-';
const CACHE = PREFIX + CACHE_VERSION;

/* Every file the portal needs. Installation fails if one is missing,
   so the "ready offline" message can never appear with a broken cache. */
const FILES = [
  './',
  './index.html',
  './style.css',
  './missions.js',
  './app.js',
  './manifest.json',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/fonts/cinzel-400.woff2',
  './assets/fonts/cinzel-600.woff2',
  './assets/fonts/eb-garamond-400.woff2',
  './assets/fonts/eb-garamond-400-italic.woff2',
  './assets/fonts/eb-garamond-600.woff2'
];
const url = f => new URL(f, self.registration.scope).href;

self.addEventListener('install', event => {
  /* cache: 'reload' skips the browser's HTTP cache so we store fresh copies */
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(url(f), {cache: 'reload'})))));
  /* No skipWaiting(): a new version waits until the portal is closed everywhere,
     so it never changes in the middle of a mission. */
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || !req.url.startsWith(self.registration.scope)) return; // other sites: not ours
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      const page = await cache.match(url('./index.html'));
      if (page) return page;
      return fetch(req);
    }
    const hit = await cache.match(req, {ignoreSearch: true});
    return hit || fetch(req);
  })());
});

/* The page asks "is everything cached?" before saying it is ready offline. */
self.addEventListener('message', event => {
  if (!event.data || event.data.type !== 'verify' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE), missing = [];
    for (const f of FILES) if (!(await cache.match(url(f)))) missing.push(f);
    event.ports[0].postMessage({ok: missing.length === 0, missing, version: CACHE_VERSION});
  })());
});
