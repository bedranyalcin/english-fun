/* Çevrimdışı çalışma: önce önbellek, arkada güncelle (stale-while-revalidate).
   Dosya değiştirince VERSION'u artırmak yeterli. */
const VERSION = 'eylul-eng-v3';
const FILES = ['./', 'index.html', 'manifest.json', 'css/style.css',
  'js/words.js', 'js/art.js', 'js/store.js', 'js/games.js', 'js/app.js',
  'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
