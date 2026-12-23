// تجربة APK 4: موقع الكابتن بالخلفية، بس وقت المشوار (من القبول للإنهاء). بيشتغل بس بنسخة التجربة (RooBg)
(function () {
  if (!/RooBg/.test(navigator.userAgent) || !window.Capacitor || !Capacitor.Plugins) return;
  var BG = Capacitor.Plugins.BackgroundGeolocation, HTTP = Capacitor.Plugins.CapacitorHttp, id = null, want = false, busy = false;
  if (!BG) return;
  var KEY = 'rr_bg_ok';
  function ok() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  // السؤال مرة وحدة، قبل أول مشوار
  async function ask() {
    if (ok()) return ok() === '1';
    if (document.hidden || !window.ylAsk) return false;
    var y = await ylAsk('موقعك وقت المشوار\n\nمن لحظة ما تقبل الطلب لحد ما تنهيه، التطبيق بيقرا موقعك حتى لو الشاشة مطفية أو فاتح الخرائط. هيك الكيلومترات بتنحسب صح، والزبون بيشوف وين صرت.\n\nطول هالوقت بيضل إشعار ظاهر فوق، وأول ما يخلص المشوار بيوقف لحاله.', 'تمام، فعّل', 'مش هلأ');
    // الإشعار الثابت لازم يبيّن للكابتن طول المشوار
    if (y && Capacitor.Plugins.LocalNotifications) try { await Capacitor.Plugins.LocalNotifications.requestPermissions(); } catch (e) {}
    try { localStorage.setItem(KEY, y ? '1' : '0'); } catch (e) {}
    return y;
  }
  async function sync() {
    if (busy) return; busy = true;
    try {
      if (want && id == null && await ask() && want) {
        id = await BG.addWatcher({ backgroundTitle: 'RooRide · مشوار شغّال', backgroundMessage: 'عم نحسب الكيلومترات. بيوقف لحاله لما تنهي المشوار', requestPermissions: false, stale: false, distanceFilter: 0 }, function (l, err) {
          if (err || !l || !window.capGot) return;
          capGot({ coords: { latitude: l.latitude, longitude: l.longitude, accuracy: l.accuracy, speed: l.speed, heading: l.bearing }, timestamp: l.time });
        });
      } else if (!want && id != null) { var x = id; id = null; await BG.removeWatcher({ id: x }); }
    } catch (e) {}
    busy = false;
    if (want !== (id != null) && !(want && ok() === '0')) setTimeout(sync, 3000);
  }
  // من ride.js: برحلة ولا لأ
  window.capBgTrip = function (on) { on = !!on; if (on === want) return; want = on; sync(); };
  // بالخلفية أندرويد بيخنق طلبات الصفحة بعد 5 دقايق، فمنبعت الموقع بطلب من الجهاز نفسه
  window.capBgSend = async function (url, key, token, body) {
    if (!HTTP || !document.hidden || id == null) return false;
    var r = await HTTP.post({ url: url + '/rest/v1/rpc/update_my_location', headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + token }, data: body, connectTimeout: 8000, readTimeout: 8000 });
    return r && r.status < 300;
  };
})();
