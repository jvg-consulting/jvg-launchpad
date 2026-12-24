/* JVG LaunchPad service worker: keeps the app shell available so it opens instantly.
   The portal itself always loads live from Google, so interns never see old data. */
var CACHE = 'jvg-launchpad-v5';
var SHELL = ['./', './index.html', './portal.html', './config.js', './manifest.webmanifest', './favicon.ico', './jvg-logo.png',
  './icon-192.png', './icon-512.png', './maskable-512.png', './apple-touch-icon.png', './icon.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // never touch Google traffic
  e.respondWith(
    fetch(e.request).then(function (res) {                                           // network first, so updates show at once
      var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
    })
  );
});
