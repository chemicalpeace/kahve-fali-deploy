/* Placeholder for an old page that may still load /registerSW.js: registers nothing and
   removes any service worker left on this domain. */
(function () {
  try { if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }); } catch (e) {}
})();
