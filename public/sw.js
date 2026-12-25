const STATIC_CACHE = "explore-abisko-pwa-v4";
const API_CACHE = "explore-abisko-api-v4";

const PRECACHE_URLS = [
  "./",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./images/season-winter.jpg",
  "./images/season-spring.jpg",
  "./images/season-summer.jpg",
  "./images/season-autumn.jpg",
  "./images/nature-wildlife.jpg",
  "./images/nature-reindeer.jpg",
  "./images/nature-ptarmigan.jpg",
  "./images/nature-flowers.jpg",
  "./images/nature-cloudberry.jpg",
  "./images/nature-canyon.jpg",
  "./images/nature-tornetrask.jpg",
  "./images/nature-sami.jpg",
  "./images/aurora-lapporten.jpg",
  "./images/arctic-night-sky.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE && key !== API_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (
    url.pathname.includes("/@vite") ||
    url.pathname.includes("/@react-refresh") ||
    url.pathname.includes("/src/")
  ) {
    return;
  }

  if (url.pathname.includes("/api/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(API_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches
          .match(request)
          .then(
            (res) =>
              res || (request.mode === "navigate" ? caches.match("./") : undefined)
          )
      )
  );
});
