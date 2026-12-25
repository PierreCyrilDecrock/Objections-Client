/* Garde toute l'application sur le téléphone. La version change à chaque mise à jour. */
const V = "face-au-client-VERSION", FILES = ["./", "index.html", "data.js", "guide.js", "jeu.html", "engine.js", "fonts/bc7.woff2", "fonts/b4.woff2", "fonts/b6.woff2", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("face-au-client-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).catch(() => caches.match("index.html"))));
});
