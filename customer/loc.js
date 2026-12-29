// أذونات بضغطة وحدة (نفس الملف بالتطبيقين): تشغيل الـ GPS والأذونات من جوّا التطبيق. الإعدادات بس إذا أندرويد ما عاد بيسمح نسأل
(function () {
  var P = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins, D = P && P.RooDiag, G = P && P.Geolocation, busy = null;
  // الكابتن: لازم الموقع الدقيق، بالتقريبي العداد بيغلط بكيلو وأكثر. الزبون: التقريبي بيكفي
  var FINE = location.pathname.indexOf('/captain/') >= 0;
  function yes(c) { return !!c && (c.location === 'granted' || (!FINE && c.coarseLocation === 'granted')); }
  async function gps() { try { var s = await D.locationStatus(); return !!(s.gpsEnabled || s.networkEnabled); } catch (e) { return false; } }
  async function perm() { try { return await G.checkPermissions(); } catch (e) { return null; } }
  async function ask() {
    // الـ GPS أول: إضافة الموقع بترفض تسأل عن الإذن وهو مطفي
    if (!(await gps())) {
      try { await D.checkLocation(); } catch (e) {}
      if (!(await gps())) return 'off';
    }
    var before = await perm(); if (yes(before)) return 'ok';
    var after = null; try { after = await G.requestPermissions({ permissions: ['location', 'coarseLocation'] }); } catch (e) {}
    if (yes(after)) return 'ok';
    // denied بتطلع كمان إذا سكّر السؤال بلا ما يختار، فمنحكي "ممنوع نهائياً" بس من ثاني مرة
    if (before && before.location === 'denied' && after && after.location === 'denied') return 'blocked';
    return after && after.coarseLocation === 'granted' ? 'approx' : 'refused';
  }
  window.rrPerm = {
    can: !!(D && G),
    // بلا أي سؤال: الموقع شغّال ومسموح؟
    ready: async function () { return (await gps()) && yes(await perm()); },
    // من كبسة: ok · off رفض يشغّل الـ GPS · refused رفض الإذن · approx اختار التقريبي (الكابتن بس) · blocked لازم إعدادات
    loc: function () { return busy || (busy = ask().finally(function () { busy = null; })); },
    // صفحة التطبيق بالإعدادات. back بتشتغل لما يرجع
    settings: function (back) {
      var left = false;
      function vis() { if (document.hidden) { left = true; return; } if (!left) return; document.removeEventListener('visibilitychange', vis); setTimeout(back, 400); }
      if (back) document.addEventListener('visibilitychange', vis);
      return D.openAppSettings().catch(function () { document.removeEventListener('visibilitychange', vis); });
    }
  };
})();
