/* ==========================================================================
   IBRAHIM Admin — Service Worker (application installable, coque hors-ligne)
   Ne met en cache que les ressources de l'espace admin (même origine).
   Les appels vers le backend Apps Script et ntfy ne sont jamais interceptés.
   ========================================================================== */
'use strict';

var CACHE_NAME = 'ibrahim-admin-v1';
var SHELL = [
  './admin.html',
  './css/admin.css',
  './js/admin-i18n.js',
  './js/admin-core.js',
  './js/admin-view.js',
  './js/admin.js',
  './manifest-admin.webmanifest',
  './images/favicon.svg',
  './images/logo-mark.png',
  './admin-assets/icon-192.png',
  './admin-assets/icon-512.png',
  './admin-assets/apple-touch-icon.png',
  './fonts/manrope-latin.woff2',
  './fonts/tajawal-400.woff2',
  './fonts/tajawal-700.woff2',
  './fonts/tajawal-800.woff2',
  './fonts/cormorant-latin.woff2'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(SHELL);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('ibrahim-admin-') === 0 && k !== CACHE_NAME;
      }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  // Ne gérer que la coque admin ; les autres pages du site restent intactes.
  var cacheable = SHELL.some(function (path) {
    try { return new URL(path, self.location.href).pathname === url.pathname; } catch (e) { return false; }
  });
  var isAdminNav = req.mode === 'navigate' && /\/admin\.html$/.test(url.pathname);
  if (!cacheable && !isAdminNav) return;

  if (isAdminNav) {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match(new URL('./admin.html', self.location.href).href);
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});
