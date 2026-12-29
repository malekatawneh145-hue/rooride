// تشخيص المشوار: أي نسخة، وكم مرة وصل الموقع، وأطول سكوت. أرقام بس، بدون أماكن. rideId من ride.js كل ثانية
(function () {
  var id = null, d = null, last = 0, lastG = 0, sent = 0, hid0 = 0;
  function ua(r) { var m = r.exec(navigator.userAgent); return m ? m[1] : null; }
  function gap(n) { if (d && last) { var g = Math.round((n - last) / 1000); if (g > d.gap) { d.gap = g; d.gap_at = Math.round(last / 1000); d.gap_gps = lastG ? Math.round(lastG / 1000) : null; d.gap_hidden = d._h; } } }
  // التطبيق تسكّر بنص المشوار وانفتح: منكمّل على نفس الأرقام، ووقت التسكير بينحسب سكوت
  function keep() { if (d) try { localStorage.setItem('rr_diag', JSON.stringify({ i: id, l: last, d: d })); } catch (e) {} }
  function old(i) { try { var o = JSON.parse(localStorage.getItem('rr_diag') || 'null'); return o && o.i === i && o.d && o.d._t ? o : null; } catch (e) { return null; } }
  setInterval(keep, 5000);
  function send() {
    var n = Date.now(), x = {}; gap(n); for (var k in d) if (k[0] !== '_') x[k] = d[k];
    x.sec = Math.round((n - d._t) / 1000); x.acc = d._n ? Math.round(d._a / d._n) : null; x.hidden = Math.round((d._hs + (hid0 ? n - hid0 : 0)) / 1000);
    x.bg = window.capBgOn ? (d._on ? 'on' : capBgNeed() ? 'no_consent' : 'off') : 'none'; x.gps = window.capGpsState ? capGpsState() : null;
    if (d._bat) { x.powerSave = d._bat.powerSave; x.ignOpt = d._bat.ignoringOptimizations; }
    sent = n; sb.rpc('trip_diag_save', { p_trip: id, p_data: x }).then(function () {}, function () {});
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hid0 = Date.now(); if (d) { d._h = true; d.hides++; } } else if (hid0) { if (d) d._hs += Date.now() - hid0; hid0 = 0; }
  });
  setInterval(function () { if (d && window.capBgOn && capBgOn()) d._on = true; }, 1000);
  function pollBat() { if (d && window.capBattery) capBattery().then(function (b) { if (d) d._bat = b; }); }
  setInterval(pollBat, 30000);
  window.rrDiag = {
    got: function (p) {
      if (!d) return; var n = Date.now(), a = p.coords.accuracy || 0; gap(n); last = n; lastG = +p.timestamp || 0; d._h = document.hidden;
      d[p.bg ? 'fix_bg' : 'fix_web']++; d._n++; d._a += a; if (a > 50) d.weak++;
    },
    trip: function (i) {
      i = i || null;
      if (i !== id) {
        if (d) send(); id = i; if (!i) { d = null; try { localStorage.removeItem('rr_diag'); } catch (e) {} return; }
        var n = Date.now(); last = n; lastG = 0; if (hid0) hid0 = n; sent = n - 105000; // أول إرسال بعد 15 ثانية
        d = { app: +ua(/RooApp\/(\d+)/) || 0, bgapk: /RooBg/.test(navigator.userAgent), build: 88, android: ua(/Android (\d+)/), fix_web: 0, fix_bg: 0, weak: 0, gap: 0, gap_at: null, gap_gps: null, gap_hidden: false, hides: 0, opens: 1, _t: n, _n: 0, _a: 0, _hs: 0, _h: document.hidden };
        var o = old(i); if (o) { for (var k in o.d) if (['app', 'bgapk', 'build', 'android', '_h'].indexOf(k) < 0) d[k] = o.d[k]; d.opens++; last = o.l; d._h = true; gap(n); last = n; d._h = document.hidden; }
        pollBat();
        keep();
      } else if (d && Date.now() - sent > 120000) send();
    }
  };
})();

// native features (RooApp only): location enable dialog, battery warning, location status
(function () {
  if (!/RooApp/.test(navigator.userAgent)) return;
  var P = window.Capacitor && Capacitor.Plugins, D = P && P.RooDiag;
  if (!D) return;

  var locAsked = false;
  window.capLocEnable = function () {
    if (locAsked) return Promise.resolve(true);
    return D.checkLocation().then(function (r) { if (r.enabled) locAsked = true; return r.enabled; }).catch(function () { return false; });
  };

  window.capBattery = function () {
    return D.batteryStatus().catch(function () { return { powerSave: false, ignoringOptimizations: true }; });
  };
  window.capBatterySettings = function () {
    D.openBatterySettings().catch(function () {});
  };

  window.capLocStatus = function () {
    return D.locationStatus().catch(function () { return { gpsEnabled: false, networkEnabled: false }; });
  };

  // مرة كل فتحة، ومش فوق رحلة. تقييد البطارية للتطبيق: مرة كل أسبوع
  var warned = false;
  function snoozed() { try { return Date.now() - (+localStorage.getItem('rr_bat_ask') || 0) < 7 * 864e5; } catch (e) { return false; } }
  window.capBatteryWarn = function () {
    if (warned || !window.ylAsk || window.capOnTrip || document.hidden || document.querySelector('.yl-dlg')) return;
    capBattery().then(function (b) {
      if (warned || window.capOnTrip || document.querySelector('.yl-dlg')) return;
      if (b.powerSave) {
        warned = true;
        ylAsk('وضع توفير الطاقة شغّال — ممكن يوقف الموقع والإشعارات وإنت بالرحلة.\n\nبدك تفتح الإعدادات؟', 'فتح الإعدادات', 'فهمت').then(function (yes) { if (yes) capBatterySettings(); });
      } else if (b.ignoringOptimizations === false && D.openAppSettings && !snoozed()) {
        warned = true; try { localStorage.setItem('rr_bat_ask', Date.now()); } catch (e) {}
        ylAsk('الموبايل ممكن يوقف التطبيق والشاشة مطفية، فيضيع عليك طلب أو كيلومترات.\n\nافتح الإعدادات، اكبس البطارية، واختار "غير مقيّد".', 'فتح الإعدادات', 'بعدين').then(function (yes) { if (yes) D.openAppSettings().catch(function () {}); });
      }
    });
  };
  // أغلب الكباتن بيفتحوا وهم متصلين من قبل، فما بيكبسوا "ابدأ"
  setInterval(function () { if (!warned && window.capOnline && window.capOnTrip === false) capBatteryWarn(); }, 10000);
})();
