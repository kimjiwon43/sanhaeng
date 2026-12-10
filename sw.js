/* 산행 서비스워커: 한 번 받으면 오프라인·빠른 재실행. 코드는 네트워크 우선, 이미지는 캐시 우선 */
const V = 'sanhaeng-v2';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const img = /.(jpg|png|webp|mp3|ogg)$/i.test(r.url);
  e.respondWith(img
    ? caches.open(V).then(c => c.match(r).then(m => m || fetch(r).then(n => { c.put(r, n.clone()); return n; })))
    : fetch(r).then(n => { const cp = n.clone(); caches.open(V).then(c => c.put(r, cp)); return n; }).catch(() => caches.match(r)));
});
