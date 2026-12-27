const STATIC_CACHE = "explore-abisko-pwa-v19";
const API_CACHE = "explore-abisko-api-v19";

const PRECACHE_URLS = [
  "./",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./images/season-winter.jpg",
  "./images/season-spring.jpg",
  "./images/season-summer.jpg",
  "./images/season-autumn.jpg",
  "./images/nature-wildlife.jpg",
  "./images/nature-reindeer.jpg",
  "./images/animal-arctic-fox.jpg",
  "./images/nature-ptarmigan.jpg",
  "./images/animal-golden-eagle.jpg",
  "./images/animal-arctic-char.jpg",
  "./images/nature-flowers.jpg",
  "./images/flower-mountain-avens.jpg",
  "./images/flower-arctic-orchid.jpg",
  "./images/flower-saxifrage.jpg",
  "./images/nature-cloudberry.jpg",
  "./images/flower-birch.jpg",
  "./images/flora-birch-winter.jpg",
  "./images/flora-lichen.jpg",
  "./images/flora-crowberry.jpg",
  "./images/nature-canyon.jpg",
  "./images/nature-tornetrask.jpg",
  "./images/nature-sami.jpg",
  "./images/place-kungsleden.jpg",
  "./images/place-stornabben.jpg",
  "./images/place-abiskojaure.jpg",
  "./images/place-abisko-park.jpg",
  "./images/place-njulla.jpg",
  "./images/place-bjorkliden.jpg",
  "./images/place-trollsjon.jpg",
  "./images/place-karsafallen.jpg",
  "./images/place-stf.jpg",
  "./images/place-abisko-village.jpg",
  "./images/place-riksgransen.jpg",
  "./images/stay-stf.jpg",
  "./images/stay-mountain-lodge.jpg",
  "./images/stay-guesthouse.jpg",
  "./images/stay-abiskonet.jpg",
  "./images/stay-hotell-fjallet.jpg",
  "./images/eat-kungsleden.jpg",
  "./images/eat-storstugan.jpg",
  "./images/eat-fjallkoket.jpg",
  "./images/eat-godisfabriken.jpg",
  "./images/eat-skystation.jpg",
  "./images/eat-fjallboden.jpg",
  "./images/eat-lapporten.jpg",
  "./images/activity-ice-climbing.jpg",
  "./images/activity-snowmobile.jpg",
  "./images/activity-stf-ski.jpg",
  "./images/activity-aurora-tour.jpg",
  "./images/activity-sami-tour.jpg",
  "./images/activity-husky.jpg",
  "./images/activity-sauna.jpg",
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
