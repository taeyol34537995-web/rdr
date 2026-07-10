// RDR service worker — caches the app shell so it opens instantly and
// still loads (with a "no connection" style fallback for new data) even
// with a flaky connection. Live Kakao API calls always go straight to the
// network — we never want to serve stale search results from cache.

const CACHE_NAME = 'rdr-shell-v4'; // v4: 서브카테고리 유지, 오버레이 피커, 모드별 배경, 위치 갱신
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  // Never cache/intercept calls to Kakao — always live network data.
  if (url.includes('dapi.kakao.com') || url.includes('kakaomobility.com')) {
    return;
  }

  // App shell: cache-first (instant load), falling back to network.
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
