/* demo.orvum.com only (owner 20 Nov 2026): hide internal mockup labels and, inside the canon, the module's own top bar.
   The design mockups themselves keep their labels; this file exists only in the demo copy. */
(function () {
  'use strict';
  var framed = window.top !== window;
  var LABEL = /^(Mockup\b|PREVIEW\b|Mockup:|v1 if no delay|role rule:|outside v1\b)/;
  function hideLabels(root) {
    var all = (root || document).querySelectorAll('button, span, em, b, div, a, small, p');
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.dataset && e.dataset.demoHidden) continue;
      var own = '';
      for (var j = 0; j < e.childNodes.length; j++) if (e.childNodes[j].nodeType === 3) own += e.childNodes[j].textContent;
      own = own.trim();
      if (own && LABEL.test(own)) {
        // PREVIEW inside the role picker: hide only the word, keep the picker
        var target = (e.tagName === 'EM' || e.tagName === 'SPAN') && /^PREVIEW$/.test(own) && e.parentElement && e.parentElement.tagName === 'BUTTON' ? e : (e.closest('.mkw') || e);
        target.style.setProperty('display', 'none', 'important'); target.dataset.demoHidden = '1';
      }
      if (e.tagName === 'A' && /github\.com/.test(e.getAttribute('href') || '')) {
        e.removeAttribute('href'); e.style.setProperty('pointer-events', 'none'); e.dataset.demoHidden = '1';
        if (/^#?\d+$|issue|#\d+/i.test(e.textContent.trim())) e.style.setProperty('display', 'none', 'important');
      }
    }
  }
  function hideTopBar() {
    if (!framed) return;
    var w = window.innerWidth, c = document.querySelectorAll('.top, #top, header');
    for (var i = 0; i < c.length; i++) {
      var e = c[i]; if (e.dataset.demoHidden) continue;
      var r = e.getBoundingClientRect();
      if (r.top < 30 && r.height > 30 && r.height < 130 && r.width > w * 0.85) { e.style.setProperty('display', 'none', 'important'); e.dataset.demoHidden = '1'; }
    }
  }
  function hidePlatform() {
    if (!document.getElementById('demo-hide')) {
      var st = document.createElement('style'); st.id = 'demo-hide';
      st.textContent = '.orvp-rdy,.orvp-rdypop{display:none!important}';
      (document.head || document.documentElement).appendChild(st);
    }
    var hs = document.querySelectorAll('.orvp-rh');
    for (var i = 0; i < hs.length; i++) {
      if (!/not drawn yet/i.test(hs[i].textContent)) continue;
      hs[i].style.setProperty('display', 'none', 'important');
      for (var n = hs[i].nextElementSibling; n && n.tagName === 'BUTTON' && n.disabled; n = n.nextElementSibling) n.style.setProperty('display', 'none', 'important');
    }
  }
  function run() { hideLabels(); hideTopBar(); hidePlatform(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
  new MutationObserver(function () { hideLabels(); hidePlatform(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
