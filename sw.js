/* Kur'an-ı Kerim uygulaması: çevrimdışı destek */
var V = 'kuran-v1';
var STATIC = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
var API = ['api.alquran.cloud', 'api.quran.com', 'api.aladhan.com'];
var LIB = ['cdn.tailwindcss.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(STATIC); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function okRes(r) { return r && (r.ok || r.type === 'opaque'); }
function networkFirst(req) {
  return fetch(req).then(function (r) {
    if (okRes(r)) { var cp = r.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); }
    return r;
  }).catch(function () { return caches.match(req); });
}
function swr(req) {
  return caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (r) {
      if (okRes(r)) { var cp = r.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); }
      return r;
    }).catch(function () { return hit; });
    return hit || net;
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.hostname === 'cdn.islamic.network') return;           /* ses dosyaları önbelleğe alınmaz */
  if (API.indexOf(u.hostname) > -1) { e.respondWith(networkFirst(req)); return; }
  if (LIB.indexOf(u.hostname) > -1) { e.respondWith(swr(req)); return; }
  if (u.origin === self.location.origin) {
    if (req.mode === 'navigate') {
      e.respondWith(networkFirst(req).then(function (r) { return r || caches.match('./index.html'); }));
      return;
    }
    e.respondWith(swr(req));
  }
});
