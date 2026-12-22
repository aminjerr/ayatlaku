const CACHE = "ayatlaku-v2-6-0-logo-polish";
const ASSETS = [
  "./", "./index.html", "./manifest.webmanifest",
  "./favicon.svg", "./favicon.ico", "./apple-touch-icon.png",
  "./logo.svg", "./logo-horizontal.svg", "./logo-horizontal-dark.svg",
  "./logo-icon.svg", "./logo-monochrome.svg", "./icon.svg",
  "./icon-192.png", "./icon-512.png",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return; // never cache AI /generate or /detect
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
