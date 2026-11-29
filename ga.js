// Google Analytics 4 (G-H3M7L3MDT9). Same opt-outs as visit.js: ?notrack=1, Global Privacy Control, Do Not Track.
// Consent Mode: no analytics cookies in the EU/EEA, UK and Switzerland (only cookieless pings there); ads storage is off everywhere.
(function () {
  try { if (localStorage.getItem('notrack') || /[?&]notrack=1/.test(location.search)) return; } catch (e) {}
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || location.hostname !== 'curiocrafter.github.io') return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  var eu = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'];
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: eu });
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', 'G-H3M7L3MDT9');
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-H3M7L3MDT9';
  document.head.appendChild(s);
})();
