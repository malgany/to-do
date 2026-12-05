const CACHE_NAME = 'todo-pwa-v62';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=1.5.3',
  './theme-c.css?v=1',
  './script.js?v=1.8.4',
  './vendor/sortable.min.js?v=1.15.0',
  './shopping-catalog.js?v=1',
  './shopping-core.js?v=1',
  './household-model.js?v=1',
  './shopping-remote.js?v=1',
  './shopping-config.js?v=2',
  './shopping-storage.js?v=1',
  './shopping-store.js?v=2',
  './shopping-ui.js?v=8',
  './shopping-cloud.js?v=2',
  './manifest.json?v=1.0.1',
  './assets/quick-lists/quick-market.jpg',
  './assets/quick-lists/quick-pharmacy.jpg',
  './assets/quick-lists/quick-pet.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Never cache Firebase API, authentication, function or model responses.
  if(url.origin !== self.location.origin && !(url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'))) return;
  const isFreshAsset = request.mode === 'navigate' || ['.html', '.js', '.css'].some((ext) => url.pathname.endsWith(ext));
  if (isFreshAsset) {
    event.respondWith(
      fetch(request,{cache:'no-cache'}).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      }).catch(() => caches.match(request).then((cached) => cached || (request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
    );
    return;
  }
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      }).catch(() => request.mode === 'navigate' ? caches.match('./index.html') : Response.error());
    })
  );
});
