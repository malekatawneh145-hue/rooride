// تجربة APK 4: موقع الكابتن بالخلفية، بس وقت المشوار (من القبول للإنهاء). بيشتغل بس بنسخة التجربة (RooBg)
(function () {
  if (!/RooBg/.test(navigator.userAgent) || !window.Capacitor || !Capacitor.Plugins) return;
  var P = Capacitor.Plugins, BG = P.BackgroundGeolocation, HTTP = P.CapacitorHttp, KEY = 'rr_bg_ok';
  if (!BG) return;
  // id: المراقب الشغّال. want: في رحلة. bad: المراقب رجّع خطأ. last: آخر موقع وصل. chk: آخر سؤال للسيرفر عن الرحلة
  var id = null, want = false, busy = false, again = 0, bad = false, since = 0, last = 0, chk = 0, ended = false, empty = 0, warned = false, cred = null, asking = null, noteAt = 0;
  function tr(t) { return window.ylT ? ylT(t) : t; }
  function ok() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setOk(y) { try { localStorage.setItem(KEY, y ? '1' : '0'); } catch (e) {} paint(); }
  function notifPerm() { return P.LocalNotifications ? P.LocalNotifications.requestPermissions().catch(function () {}) : Promise.resolve(); }
  // الموافقة: قبل ما يستقبل طلبات. "مش هلأ" بتنسأل كمان مرة لما يضغط الزر. ما في زر بيطفيه
  function ask() {
    if (ok() === '1') return Promise.resolve(true);
    if (document.hidden || !window.ylAsk) return Promise.resolve(false);
    return asking = asking || (async function () {
      try {
        var y = await ylAsk(tr('موقعك وقت المشوار\n\nمن لحظة ما تقبل الطلب لحد ما تنهيه، التطبيق بيقرا موقعك حتى لو الشاشة مطفية أو فاتح الخرائط. هيك الكيلومترات بتنحسب صح، والزبون بيشوف وين صرت.\n\nطول هالوقت بيضل إشعار ظاهر فوق، وأول ما يخلص المشوار بيوقف لحاله.\n\nلازم توافق مشان تستقبل طلبات.'), tr('تمام، فعّل'), tr('مش هلأ'));
        if (y) await notifPerm(); // الإشعار الثابت لازم يبيّن للكابتن طول المشوار
        setOk(y);
        return y;
      } finally { asking = null; }
    })();
  }
  window.capBgNeed = function () { return ok() !== '1'; };
  window.capBgAsk = ask;
  function later(ms) { clearTimeout(again); again = setTimeout(sync, ms); }
  async function drop() { await BG.removeWatcher({ id: id }); id = null; bad = false; } // ما بينتسى إلا بعد ما يوقف فعلاً
  async function sync() {
    if (busy) return later(500); busy = true;
    var wait = 0;
    try {
      var run = want && !ended && ok() !== '0';
      if (id != null && (!run || bad)) await drop();
      if (run && id == null && await ask() && want && !ended) {
        bad = false; since = last = Date.now();
        id = await BG.addWatcher({ backgroundTitle: tr('RooRide · مشوار شغّال'), backgroundMessage: tr('عم نحسب الكيلومترات. بيوقف لحاله لما تنهي المشوار'), requestPermissions: false, stale: false, distanceFilter: 0 }, function (l, err) {
          if (err) { bad = true; warn(true); return later(10000); }
          if (!l || !want || ended) return;
          last = Date.now(); warn(false);
          if (l.simulated && Date.now() - noteAt > 60000) { noteAt = Date.now(); if (window.capBgNote) capBgNote(); }
          if (window.capGot) capGot({ coords: { latitude: l.latitude, longitude: l.longitude, accuracy: l.accuracy, speed: l.speed, heading: l.bearing }, timestamp: l.time });
          alive();
        });
      }
    } catch (e) { wait = 3000; }
    busy = false;
    var on = want && !ended && ok() === '1';
    if (wait || (on ? id == null : id != null) || (want && !ended && ok() === null)) later(wait || 3000);
  }
  // الموقع مطفي أو ممنوع أو ساكت: شريط عالشاشة، وإشعار إذا التطبيق بالخلفية (مرة لكل انقطاع)
  function warn(y) {
    y = y && want && !ended; var b = document.getElementById('rrBgWarn');
    if (!y) {
      if (b) b.remove();
      if (warned && P.LocalNotifications) { P.LocalNotifications.cancel({ notifications: [{ id: 7101 }] }).catch(function () {}); P.LocalNotifications.removeDeliveredNotifications({ notifications: [{ id: 7101 }] }).catch(function () {}); }
      warned = false; return;
    }
    if (!b) {
      b = document.createElement('div'); b.id = 'rrBgWarn'; b.setAttribute('role', 'alert'); b.textContent = tr('الموقع انقطع. افتح التطبيق وتأكد إن الموقع شغّال وتوفير الطاقة مطفي.');
      b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147481000;background:#CE1126;color:#fff;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;font:700 15px/1.6 Cairo,sans-serif;text-align:center';
      document.body.appendChild(b);
    }
    if (!warned && document.hidden && P.LocalNotifications) { warned = true; P.LocalNotifications.schedule({ notifications: [{ id: 7101, title: 'RooRide', body: b.textContent }] }).catch(function () {}); }
  }
  // الزبون لغى والشاشة مطفية: منسأل السيرفر كل 30 ثانية من الجهاز نفسه. جوابين ورا بعض "ما في رحلة" بيوقفوا التتبع. بدون نت ما منوقف
  async function alive() {
    if (!HTTP || !cred || !document.hidden || Date.now() - chk < 30000) return; chk = Date.now();
    try {
      var r = await HTTP.post({ url: cred.url + '/rest/v1/rpc/current_ride', headers: head(), data: {}, connectTimeout: 8000, readTimeout: 8000 });
      if (r.status !== 200) return;
      var d = typeof r.data === 'string' ? (r.data.trim() ? JSON.parse(r.data) : undefined) : r.data;
      if (d === null || (Array.isArray(d) && !d.length)) { if (++empty < 2) return; ended = true; sync(); if (window.capBgEnded) capBgEnded(); } else if (d) empty = 0;
    } catch (e) {}
  }
  function head() { return { 'Content-Type': 'application/json', apikey: cred.key, Authorization: 'Bearer ' + cred.token }; }
  // شغّال فعلاً هلأ؟ موافقة + مراقب بدون خطأ + موقع وصل آخر 45 ثانية
  window.capBgOn = function () { return want && !ended && ok() === '1' && id != null && !bad && last > since && Date.now() - last < 45000; };
  // من ride.js كل ثانية: برحلة ولا لأ
  var tripChkLast = 0, tripChkGrace = 0;
  window.capBgTrip = function (on) {
    on = !!on;
    if (on && id != null) {
      var now = Date.now(), dt = tripChkLast ? now - tripChkLast : 1000; tripChkLast = now;
      if (dt > 5000) { tripChkGrace = now + 10000; }
      if (now - last > 45000 && now > tripChkGrace) warn(true);
      else if (now - last <= 45000) warn(false);
    }
    if (on === want) return;
    want = on; ended = false; empty = 0; warned = false; if (!on) warn(false);
    if (on && window.capBgFresh) capBgFresh(); // دخول جديد لساعة كاملة، مشان ما يخلص والشاشة مطفية
    sync();
  };
  // بالخلفية أندرويد بيخنق طلبات الصفحة بعد 5 دقايق، فمنبعت الموقع بطلب من الجهاز نفسه. بيرجع: true وصل، 401 الدخول خلص، false غير هيك
  window.capBgSend = async function (url, key, token, body) {
    cred = { url: url, key: key, token: token };
    if (!HTTP || !document.hidden || id == null) return false;
    var r = await HTTP.post({ url: url + '/rest/v1/rpc/update_my_location', headers: head(), data: body, connectTimeout: 8000, readTimeout: 8000 });
    return r && r.status === 401 ? 401 : !!r && r.status < 300;
  };
  // سطر بالقائمة: بيبيّن الحالة، ومطفي بيفعّله. ما بيطفيه (كان ممكن ينطفي بنص المشوار وتخرب المسافة)
  function gpsOff() { return !!(window.capGpsOff && capGpsOff()); }
  function paint() {
    var s = document.getElementById('rrBgSw'); if (!s) return;
    var t = tr('الموقع وقت المشوار: ') + tr(ok() === '1' && !gpsOff() ? 'شغّال' : 'مطفي، فعّله'); if (s.lastChild.textContent !== t) s.lastChild.textContent = t;
  }
  setInterval(paint, 2000);
  var tries = 0, w = setInterval(function () {
    var n = document.querySelector('#cm nav'), it = n && n.querySelector('.item'); if (!it) { if (++tries > 240) clearInterval(w); return; }
    clearInterval(w);
    var s = document.createElement('button'); s.type = 'button'; s.className = 'item'; s.id = 'rrBgSw';
    s.innerHTML = '<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg></span><span></span>';
    s.onclick = async function (e) {
      e.stopPropagation();
      if (ok() !== '1') { await ask(); return sync(); }
      if (window.ylMsg) ylMsg(tr(gpsOff() ? 'الموقع (GPS) مطفي أو ممنوع. شغّله من إعدادات الموبايل، واسمح للتطبيق يستعمله.' : 'شغّال ✅\n\nبيشتغل لحاله من قبول الطلب لإنهاء المشوار، وبعدها بيوقف.'));
    };
    n.appendChild(s); paint();
  }, 500);
})();
