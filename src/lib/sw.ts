// @ts-nocheck
/** Service Worker for Study Portal - Offline First Support
 * Caches lesson content, exercise data, and static assets
 * Ensures app works offline after initial load
 */

/** Cache names */
const STATIC_CACHE = "study-portal-static";
const DYNAMIC_CACHE = "study-portal-dynamic";

/** Files to cache on install - static assets critical for offline */
const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/assets/index-CYQUg8TX.js",
  "/assets/index-1X9g-Zwc.css",
  "/favicon.ico",
  "/manifest.json",
];

/** Install Service Worker */
self.addEventListener("install", (event) => {
  console.log("Service Worker installing.");

  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      console.log("Caching static assets");
      return cache.addAll(STATIC_ASSETS);
    })
  );

  // Force the waiting service worker to become the active service worker
  self.skipWaiting();
});

/** Activate Service Worker and clean up old caches */
self.addEventListener("activate", (event) => {
  console.log("Service Worker activating.");

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== STATIC_CACHE && cache !== DYNAMIC_CACHE) {
            console.log("Deleting old cache:", cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );

  // Claim all clients immediately
  self.clients.claim();
});

/** Fetch event - serve from cache, fall back to network */
self.addEventListener("fetch", (event) => {
  // Only handle GET requests
  if (event.request.method !== "GET") {
    return;
  }

  // Don't cache API routes or external services
  const url = new URL(event.request.url);
  if (url.pathname.startsWith("/api/") || url.hostname !== self.location.hostname) {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached version
        return cachedResponse;
      }

      // Get from network and cache for future offline use
      return fetch(event.request).then((networkResponse) => {
        // Don't cache non-200 responses
        if (networkResponse.status !== 200 || !networkResponse.ok) {
          return networkResponse;
        }

        // Clone the response for caching
        const responseToClone = networkResponse.clone();

        caches.open(DYNAMIC_CACHE).then((cache) => {
          // Cache with size limit - remove oldest if over limit
          cache.put(event.request, responseToClone);

          // Limit dynamic cache to 50 requests
          cache.keys().then((keys) => {
            if (keys.length > 50) {
              cache.delete(keys[0]);
            }
          });
        });

        return networkResponse;
      });
    })
  );
});

/** Listen for messages from the page */
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});