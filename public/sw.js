// BisStage service worker: brže otvaranje i stranica "Nema interneta".
// Sve se uvijek prvo traži s mreže (da je sadržaj svjež); spremljena kopija
// koristi se samo kad mreža ne odgovori.
const CACHE = "bisstage-v1";
const SHELL = ["/offline.html", "/offline.css", "/icons/icon-192.png?v=2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Supabase, karte, CDN: bez diranja
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(async () => (await caches.match("/offline.html")) || Response.error()));
    return;
  }
  if (/\.(css|js|woff2|png|svg|jpg|webmanifest)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => keep(c, req, copy)); }
      return res;
    }).catch(async () => (await caches.match(req)) || Response.error()));
  }
});

// Spremi novu verziju datoteke i obriši stare (npr. styles.css?v=73 kad stigne v=74).
async function keep(cache, req, res) {
  const path = new URL(req.url).pathname;
  for (const old of await cache.keys()) if (new URL(old.url).pathname === path && old.url !== req.url) await cache.delete(old);
  await cache.put(req, res);
}
