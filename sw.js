/* =========================================================
   New Year Gift - offline cache (service worker)
   The app saves its files on the phone.
   So it opens again with no internet.
   Bump CACHE when you change files, so the phone gets the new ones.
   ========================================================= */

const CACHE = "ny-gift-v1";

const CORE = [
  "./",
  "index.html",
  "settings.js",
  "app.js",
  "style.css",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "icon-180.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Same-origin GET: show the saved copy at once, and update it in the background. */
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // emojis come from a CDN, leave them alone

  event.respondWith(
    caches.match(req).then((cached) => {
      const fresh = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      if (cached) {
        event.waitUntil(fresh.catch(() => {}));
        return cached;
      }
      return fresh.then((res) => res || caches.match("index.html"));
    })
  );
});
