// Service Worker - Makes app work offline
const CACHE_NAME = "crisis-network-v1";

// Files to cache for offline use
const FILES_TO_CACHE = ["/", "/index.html"];

// Install: cache key files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
});

// Fetch: serve from cache when offline
self.addEventListener("fetch", (event) => {
  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request)
    )
  );
});
