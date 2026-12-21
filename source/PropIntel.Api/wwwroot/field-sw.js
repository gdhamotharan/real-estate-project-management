// Keeps the field app opening without signal. The app's own screens and files are kept here; its data (tasks, visits,
// photos) is kept by the app in IndexedDB. Pages of the app are fetched fresh when there is signal.
const CACHE = "propintel-field-v1";
const SHELL = ["./field", "./field.webmanifest", "./field-icon.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/")) return;
  // The page itself: fresh when possible, the kept copy without signal.
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put("./field", copy)); return r; }).catch(() => caches.match("./field")));
    return;
  }
  // Built files have their content in their names, so a kept copy is always right.
  if (url.pathname.includes("/assets/")) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })));
  }
});
