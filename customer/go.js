// الرابط القديم (github.io) بالمتصفح: منحوّل لنفس الصفحة على rooridejo.com. التطبيقات القديمة، واللي داخل على حسابه من هون، بيضلوا مكانهم
(function () {
  if (location.hostname !== 'malekatawneh145-hue.github.io') return;
  var u = navigator.userAgent, m = /^\/rooride\/((?:customer\/)?(?:index\.html|track\.html|about\.html|terms\.html)?)$/.exec(location.pathname);
  if (!m || window.Capacitor || /RooApp\//.test(u) || (/; wv\)/.test(u) && !/FB_IAB|FBAN|FBAV|Instagram/.test(u))) return;
  try { if (localStorage.getItem('rr-passenger-auth')) return; } catch (e) {} // الدخول محفوظ على العنوان القديم: لو حوّلناه بيطلع من حسابه ومن رحلته
  location.replace('https://rooridejo.com/' + m[1].replace('index.html', '') + location.search + location.hash);
})();
