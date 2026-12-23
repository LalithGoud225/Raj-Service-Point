/* Keeps the site working when the shop has no internet. Change VERSION after every update. */
const VERSION = "rsp-3";
const FILES = ["./", "index.html", "guide.html", "manifest.webmanifest", "css/site.css", "css/guide.css", "css/art.css", "img/icon.svg", "js/config.js", "js/lang-hi.js", "js/common.js", "js/data-bikes.js", "js/data-problems.js", "js/data-parts.js", "js/data-inside.js", "js/bike-art.js", "js/inside.js", "js/home.js", "js/guide.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("rsp-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const font = /(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== "GET" || (u.origin !== location.origin && !font)) return;
  const save = r => { if (r.ok || r.type === "opaque") { const copy = r.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, copy))); } return r; };
  if (font) e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(save)));
  else e.respondWith(fetch(u.href, { cache: "no-cache" }).then(save).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match("index.html"))));
});
