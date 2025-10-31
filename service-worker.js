const CACHE_NAME = 'silicio-cache-v1';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/logo-silicio.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(URLS_TO_CACHE))
  );
  self.skipWaiting();
  console.log('Service Worker instalado e assets em cache.');
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(resp => {
      return resp || fetch(event.request).then(fetchResp => {
        // Optionally cache new requests (runtime caching)
        return caches.open(CACHE_NAME).then(cache => {
          try { cache.put(event.request, fetchResp.clone()); } catch(e) {}
          return fetchResp;
        });
      });
    }).catch(() => {
      // fallback could be a default offline page or image
      return caches.match('/index.html');
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(k => (k !== CACHE_NAME) ? caches.delete(k) : null)
    ))
  );
  self.clients.claim();
});
