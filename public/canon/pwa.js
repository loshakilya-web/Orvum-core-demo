// Registers the ORVUM canon service worker (sw.js, scope /app/canon/) and hands it the files this page already loaded.
(function () {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  var urls = function () {
    var list = [location.href];
    var add = function (w) { try { w.performance.getEntriesByType('resource').forEach(function (r) { list.push(r.name); }); } catch (e) { /* not same-origin */ } };
    add(window);
    Array.prototype.forEach.call(document.querySelectorAll('iframe'), function (f) { try { if (f.contentWindow && f.contentWindow.location.href !== 'about:blank') { list.push(f.contentWindow.location.href); add(f.contentWindow); } } catch (e) { /* not same-origin */ } });
    return list;
  };
  var send = function () {
    navigator.serviceWorker.ready.then(function (reg) { if (reg.active) reg.active.postMessage({ type: 'orvum-cache', urls: urls() }); });
  };
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/app/canon/sw.js', { scope: '/app/canon/' }).then(function () {
      send();
      setTimeout(send, 5000); // frames and late files
    }).catch(function () { /* the demo works without it */ });
  });
})();
