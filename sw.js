/* Service Worker – App-Shell offline cachen.
   Bei App-Updates CACHE-Version erhöhen (tt-vN), damit Clients die neue Version laden. */
const CACHE = 'tt-v2';
const ASSETS = [
  './', 'index.html', 'manifest.json',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Fremd-Domains (YouTube-Thumbnails/Videos) immer direkt aus dem Netz
  if (url.origin !== location.origin) return;
  // App-Shell: Netzwerk zuerst (frische Version), Fallback Cache (offline)
  e.respondWith(
    fetch(e.request)
      .then(resp => {
        const copy = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return resp;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
