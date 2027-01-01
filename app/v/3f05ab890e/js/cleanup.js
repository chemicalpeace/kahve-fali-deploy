/* One-time cleanup for returning visitors of the old Driftcrown game that used to live on this domain.
   Unregisters any service worker, empties the Cache API, asks the server to clear the HTTP cache
   (sw.js answers with Clear-Site-Data: "cache"), and removes only the old game's own storage keys. */
(function () {
  var FLAG = "fal.cleanup.v1";
  try { if (localStorage.getItem(FLAG)) return; } catch (e) { return; }
  if (/\.github\.io$/.test(location.hostname)) return; // shared origin: other sites live here
  var OLD = ["driftcrown.coach.v1", "driftcrown.daily.v1", "driftcrown.guest.v1", "driftcrown.level.v1", "driftcrown.sound", "driftcrown.theme.v1"];
  try {
    OLD.forEach(function (k) { localStorage.removeItem(k); sessionStorage.removeItem(k); });
    for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (k && k.indexOf("driftcrown.") === 0) localStorage.removeItem(k); }
  } catch (e) {}
  var jobs = [];
  try { if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })); } catch (e) {}
  try { if (window.caches && caches.keys) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })); } catch (e) {}
  try { if (window.indexedDB && indexedDB.databases) jobs.push(indexedDB.databases().then(function (ds) { ds.forEach(function (d) { if (d.name && /^driftcrown/i.test(d.name)) indexedDB.deleteDatabase(d.name); }); })); } catch (e) {}
  try { if (window.fetch) jobs.push(fetch("/sw.js", { cache: "no-store", credentials: "same-origin" }).then(function (r) { return r.text(); })); } catch (e) {}
  Promise.all(jobs.map(function (j) { return j.catch(function () {}); })).then(function () { try { localStorage.setItem(FLAG, String(Date.now())); } catch (e) {} });
})();
