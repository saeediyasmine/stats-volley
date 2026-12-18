// Service worker : met l'appli en cache pour qu'elle s'ouvre sans réseau.
// Quand tu modifies l'appli, change le numéro de version ci-dessous.
const CACHE = "stats-volley-v8";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

// Installation : on télécharge tous les fichiers dans le cache.
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// Activation : on supprime les anciens caches.
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Requêtes : on répond tout de suite avec le cache (rapide, marche hors ligne)
// et, si le réseau est là, on met le cache à jour en arrière-plan.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      const net = fetch(e.request)
        .then((res) => {
          if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
          return res;
        })
        .catch(() => cached);
      return cached || net;
    })
  );
});
