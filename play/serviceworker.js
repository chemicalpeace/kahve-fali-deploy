/* Kill switch. This domain used to serve another app. If a browser still has a service worker
   registered here, its next update check fetches this file: it takes over at once, deletes every
   Cache API cache, unregisters itself and reloads open tabs so they load the live site from the network.
   Coffee Fortune itself registers no service worker. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (event) {
  event.waitUntil((async function () {
    try { var keys = await caches.keys(); await Promise.all(keys.map(function (k) { return caches.delete(k); })); } catch (e) {}
    try { await self.clients.claim(); } catch (e) {}
    var wins = [];
    try { wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true }); } catch (e) {}
    try { await self.registration.unregister(); } catch (e) {}
    wins.forEach(function (c) { try { if (c.navigate) c.navigate(c.url); } catch (e) {} });
  })());
});
