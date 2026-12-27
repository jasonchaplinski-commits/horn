const CACHE = 'horn-v2', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('horn-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Always the newest copy when online, the saved copy when not.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.searchParams.has('check')) return;
  const ask = url.origin === location.origin ? fetch(e.request.url, {cache: 'no-cache'}) : fetch(e.request);
  e.respondWith(ask.then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())));
});
