// sw.js — Service Worker Atelier Vocabulaire
// Le nom du cache et les ?v= sont écrits par « node tools/build.cjs » d'après le contenu des fichiers :
// toute modification renouvelle le cache, sans numéro à incrémenter.

const CACHE_NAME = "atelier-vocab-v18-974397c73a";

const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./data/qcm-reviewed.json",
  "./learning-engine.js?v=974397c73a",
  "./routine-engine.js?v=974397c73a",
  "./crossword-engine.js?v=974397c73a",
  "./crossword-worker.js?v=974397c73a",
  "./app.js?v=974397c73a",
  "./crossword.css?v=974397c73a",
  "./vendor/react.production.min.js?v=974397c73a",
  "./vendor/react-dom.production.min.js?v=974397c73a"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      // Keep the previous worker/cache active if any boot dependency fails.
      return Promise.all(ASSETS.map(asset=>cache.add(asset)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith("atelier-vocab-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

function networkFirst(event) {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
}

function cacheFirst(event) {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
}

self.addEventListener("fetch", event => {
  const url = event.request.url;
  const request = event.request;

  // Toujours chercher la dernière version pour les navigations HTML.
  if (request.mode === "navigate" || url.endsWith("/index.html")) {
    networkFirst(event);
    return;
  }

  // Données vocabulaire / figures : réseau d'abord, cache seulement en secours.
  if (
    url.includes("gist.githubusercontent.com") ||
    url.includes("raw.githubusercontent.com")
  ) {
    networkFirst(event);
    return;
  }

  // Assets statiques : cache d'abord.
  cacheFirst(event);
});
