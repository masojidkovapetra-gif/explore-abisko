const STATIC_CACHE = "explore-abisko-pwa-v117";
const API_CACHE = "explore-abisko-api-v117";

const PRECACHE_URLS = [
  "./",
  "./manifest.webmanifest",
  "./fonts/fraunces-latin.woff2",
  "./fonts/fraunces-latin-ext.woff2",
  "./fonts/plus-jakarta-sans-latin.woff2",
  "./fonts/plus-jakarta-sans-latin-ext.woff2",
  "./fonts/jetbrains-mono-latin.woff2",
  "./fonts/jetbrains-mono-latin-ext.woff2",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/notification-badge-96.png",
  "./images/season-winter.jpg",
  "./images/season-spring.jpg",
  "./images/season-summer.jpg",
  "./images/season-autumn.jpg",
  "./images/nature-wildlife.jpg",
  "./images/animal-moose-winter.jpg",
  "./images/nature-reindeer.jpg",
  "./images/animal-reindeer-summer.jpg",
  "./images/animal-arctic-fox.jpg",
  "./images/animal-arctic-fox-winter.jpg",
  "./images/nature-ptarmigan.jpg",
  "./images/animal-ptarmigan-winter.jpg",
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
  "./images/nature-canyon-winter.jpg",
  "./images/nature-canyon-autumn.jpg",
  "./images/nature-tornetrask.jpg",
  "./images/nature-tornetrask-summer.jpg",
  "./images/nature-sami.jpg",
  "./images/nature-sami-winter.jpg",
  "./images/place-kungsleden-v2.jpg",
  "./images/place-kungsleden-winter-v3.jpg",
  "./images/place-kungsleden-autumn.jpg",
  "./images/place-stornabben.jpg",
  "./images/place-stornabben-summer.jpg",
  "./images/place-abiskojaure.jpg",
  "./images/place-abiskojaure-winter.jpg",
  "./images/place-abisko-park.jpg",
  "./images/place-abisko-park-winter.jpg",
  "./images/place-njulla.jpg",
  "./images/place-njulla-winter.jpg",
  "./images/place-bjorkliden.jpg",
  "./images/bjorkliden-cave.jpg",
  "./images/bjorkliden-gammelgarden-pizza.jpg",
  "./images/bjorkliden-lapporten-summer.jpg",
  "./images/bjorkliden-offpiste.jpg",
  "./images/bjorkliden-rakkasjohka.jpg",
  "./images/bjorkliden-rallarkyrkogarden.jpg",
  "./images/bjorkliden-ski-tour.jpg",
  "./images/bjorkliden-xc-lapporten.jpg",
  "./images/place-trollsjon.jpg",
  "./images/place-karsafallen.jpg",
  "./images/place-silverfallet.jpg",
  "./images/place-marmorbrottet.jpg",
  "./images/place-rallarkyrkan.jpg",
  "./images/place-kratersjon.jpg",
  "./images/place-nissunjakka.jpg",
  "./images/place-stf.jpg",
  "./images/place-abisko-village.jpg",
  "./images/place-abisko-village-winter.jpg",
  "./images/place-riksgransen.jpg",
  "./images/stay-stf.jpg",
  "./images/stay-stf-winter.jpg",
  "./images/stay-mountain-lodge.jpg",
  "./images/stay-guesthouse.jpg",
  "./images/stay-abiskonet.jpg",
  "./images/stay-hotell-fjallet.jpg",
  "./images/hut-abiskojaure.jpg",
  "./images/hut-alesjaure.jpg",
  "./images/hut-karsavagge.jpg",
  "./images/hut-laktatjakko.jpg",
  "./images/hut-tjaktja.jpg",
  "./images/hut-unna-allakas.jpg",
  "./images/hut-vistas.jpg",
  "./images/eat-kungsleden.jpg",
  "./images/eat-storstugan.jpg",
  "./images/eat-fjallkoket.jpg",
  "./images/eat-godisfabriken.jpg",
  "./images/eat-skystation.jpg",
  "./images/eat-fjallboden.jpg",
  "./images/eat-lapporten.jpg",
  "./images/fav-kokkaffe.jpg",
  "./images/fav-kanelbulle.jpg",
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

self.addEventListener("push", (event) => {
  let data = {
    title: "Strong Aurora",
    body: "Go outside now!",
    tag: "explore-abisko-strong-aurora",
    url: "./?tab=aurora",
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        data = { ...data, ...parsed };
      }
    } catch {
      const text = event.data.text();
      if (text) data.body = text;
    }
  }

  const options = {
    body: data.body,
    icon: "./icons/icon-192.png",
    badge: "./icons/notification-badge-96.png",
    tag: data.tag || "explore-abisko-strong-aurora",
    renotify: true,
    vibrate: [200, 100, 200],
    data: { url: data.url || "./?tab=aurora" },
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetRelUrl =
    (event.notification.data && event.notification.data.url) || "./?tab=aurora";
  const targetUrl = new URL(targetRelUrl, self.registration.scope).href;

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.startsWith(self.registration.scope) && "focus" in client) {
            if ("navigate" in client) {
              return client.navigate(targetUrl).then(() => client.focus());
            }
            return client.focus();
          }
        }
        return self.clients.openWindow(targetUrl);
      })
  );
});
