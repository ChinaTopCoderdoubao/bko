const CACHE = 'bko-cache-v96';
const KEY = '/bko/index.html';

self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// stale-while-revalidate：命中缓存立刻给，同时后台拉新版
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.mode !== 'navigate') return;
  e.respondWith(
    caches.open(CACHE).then(function (cache) {
      var net = fetch(req, { cache: 'no-cache' }).then(function (r) {
        if (r && r.ok) cache.put(KEY, r.clone());
        return r;
      }).catch(function () { return null; });
      return cache.match(KEY).then(function (hit) {
        return hit || net;
      });
    })
  );
});
