// Lets the game open without the internet.  With it the page always comes from the net, so that nobody plays an old version;
// only when the net does not answer in four seconds is the kept copy shown.
const SHELF = "nardy-1", FILES = ["./", "manifest.webmanifest", "icon-180.png", "icon-192.png"];
addEventListener("install", e => { e.waitUntil(caches.open(SHELF).then(shelf => shelf.addAll(FILES)).then(() => skipWaiting())); });
addEventListener("activate", e => { e.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n.startsWith("nardy-") && n !== SHELF).map(n => caches.delete(n)))).then(() => clients.claim())); });
addEventListener("fetch", e => {
  const {request} = e, url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || !url.href.startsWith(registration.scope)) return;      // the store of games is asked directly
  const name = request.mode === "navigate" ? "./" : request, fresh = fetch(request).then(async reply => {
    if (reply.ok) { const copy = reply.clone(); await caches.open(SHELF).then(shelf => shelf.put(name, copy)).catch(() => {}); }
    return reply;
  });
  e.waitUntil(fresh.catch(() => {}));
  const kept = () => caches.match(name, {ignoreSearch: true});
  e.respondWith(Promise.race([fresh, new Promise((_, late) => setTimeout(late, 4000))]).catch(async () => await kept() || fresh));
});
