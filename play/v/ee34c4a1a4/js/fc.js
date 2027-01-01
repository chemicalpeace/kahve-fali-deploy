/* Farcaster mini app bridge. Outside a Farcaster client this does nothing at all: the SDK
   (fc-sdk.js, vendored @farcaster/miniapp-sdk) is only fetched when the page runs in an iframe or
   a React Native WebView (the only places a Farcaster client opens a mini app), and it only takes
   over the wallet once sdk.isInMiniApp() confirms the host answers.

   window.FAL_FC = {
     maybe:    true when the page may be inside a Farcaster client (decided synchronously, i18n.js
               uses the same rule to default to English there),
     inApp:    true once the host is confirmed,
     provider: the host's EIP-1193 wallet (sdk.wallet.getEthereumProvider()) or null,
     ready:    Promise<boolean> (inApp) that never rejects,
     shown():  app.js calls this after the first paint; it hides the host's splash (sdk.actions.ready)
               as soon as the SDK has loaded, even before isInMiniApp() answers
   } */
(function () {
  var maybe = !!window.FAL_FC_MAYBE;
  var FC = { maybe: maybe, inApp: false, provider: null, sdk: null, ready: Promise.resolve(false), shown: function () {} };
  window.FAL_FC = FC;
  if (!maybe) return;
  var me = document.currentScript && document.currentScript.src;
  var sdkUrl = me ? me.replace(/[^/]*$/, "fc-sdk.js") : "js/fc-sdk.js";
  var painted = false, readySent = false;
  function sendReady() {
    if (readySent || !painted || !FC.sdk) return; // sent even if isInMiniApp() is unsure: a host must never be left on its splash
    readySent = true;
    try { FC.sdk.actions.ready(); } catch (e) {}
  }
  FC.shown = function () { painted = true; sendReady(); };
  FC.ready = new Promise(function (resolve) {
    var s = document.createElement("script");
    s.src = sdkUrl; s.async = true;
    s.onerror = function () { resolve(false); };
    s.onload = function () {
      var sdk = window.miniapp && window.miniapp.sdk;
      if (!sdk) return resolve(false);
      FC.sdk = sdk;
      sendReady();
      Promise.resolve().then(function () { return sdk.isInMiniApp(); }).catch(function () { return false; }).then(function (inApp) {
        if (!inApp) return resolve(false);
        FC.inApp = true;
        document.documentElement.classList.add("in-fc");
        Promise.resolve().then(function () { return sdk.wallet.getEthereumProvider(); }).catch(function () { return null; })
          .then(function (p) { FC.provider = p || null; resolve(true); });
      });
    };
    document.head.appendChild(s);
  });
  // Mini app webviews don't open new windows: external links go through the host.
  document.addEventListener("click", function (ev) {
    if (!FC.inApp || !FC.sdk || ev.defaultPrevented || ev.button) return;
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a) return;
    var u; try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { return; }
    if (!/^https:$/.test(u.protocol) || u.origin === location.origin) return;
    ev.preventDefault();
    try { FC.sdk.actions.openUrl(u.href); } catch (e) {}
  }, true);
})();
