// Brainflick service worker: keeps the app shell available offline, and caches
// same-origin images (deck diagrams) as they are first shown.
// Deck files are never cached here (the app keeps its own copy of each deck's text).
// Bump VERSION when the SHELL list changes.
const VERSION = "bf-shell-v2";
const IMAGES = "bf-img-v1";
const SHELL = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "parser.js",
  "study.js",
  "render.js",
  "manifest.webmanifest",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
];
const SHELL_URLS = new Set(SHELL.map((p) => new URL(p, self.registration.scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== IMAGES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Shell files: answer from the cache at once, then refresh the cached copy in
// the background, so a new deploy shows up on the next launch.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  url.search = "";
  url.hash = "";
  if (url.origin === self.location.origin && !SHELL_URLS.has(url.href) && /\.(svg|png|jpe?g|gif|webp)$/i.test(url.pathname)) {
    event.respondWith(cachedImage(event, url.href));
    return;
  }
  if (!SHELL_URLS.has(url.href)) return;
  event.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(url.href);
      const fresh = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(url.href, res.clone());
          return res;
        })
        .catch(() => cached);
      if (cached) {
        event.waitUntil(fresh);
        return cached;
      }
      return fresh;
    }),
  );
});

// Deck images: answer from the cache when we have a copy and refresh it in the
// background (an edited diagram shows up next time); otherwise fetch and keep one.
async function cachedImage(event, key) {
  const cache = await caches.open(IMAGES);
  const hit = await cache.match(key);
  const fresh = fetch(event.request)
    .then((res) => {
      if (res.ok) cache.put(key, res.clone());
      return res;
    })
    .catch(() => hit);
  if (hit) {
    event.waitUntil(fresh);
    return hit;
  }
  return fresh;
}
