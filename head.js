// Runs before the page paints: marks that JavaScript works, and decides whether the first-visit intro plays (home page only).
(function () {
  var html = document.documentElement;
  html.classList.add('js');
  try {
    if (!/\/(index\.html)?$/.test(location.pathname)) return;
    var q = new URLSearchParams(location.search), net = navigator.connection || {};
    var first = !localStorage.getItem('cc_intro_v2') && !q.has('notrack') && window.WebGLRenderingContext
      && !matchMedia('(prefers-reduced-motion: reduce)').matches && !net.saveData && !/2g/.test(net.effectiveType);
    if (!q.has('intro') && !first) return;
    html.classList.add('intro-on');
    var code = document.createElement('script'); // fetched only when the intro plays; needs the import map above it in the page
    code.type = 'module'; code.src = 'intro.js?v=ink22';
    document.head.appendChild(code);
    setTimeout(function () { // the 3D code never arrived: show the page
      if (window.__introStarted) return;
      html.classList.remove('intro-on', 'intro-ready');
      var cover = document.getElementById('intro'); if (cover) cover.remove();
    }, 4000);
  } catch (e) {}
})();
