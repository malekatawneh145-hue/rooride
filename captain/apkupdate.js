// كرت "في نسخة جديدة" لتطبيق الـ APK بس (نفس الملف بالتطبيقين). الموقع بيتحدّث لحاله، هاد لما الـ APK نفسه يتغيّر
// apk.json: v = رقم آخر نسخة منشورة (رقم البناء). 0 = ما بيطلع شي. منغيّره بعد ما نجرّب النسخة الجديدة
(function () {
  if (!window.androidBridge && !(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform())) return;
  var APP = (document.currentScript && document.currentScript.getAttribute('data-app')) || 'passenger';
  var mine = +(/RooApp\/(\d+)/.exec(navigator.userAgent) || [])[1] || 0; // 0 = قديم بتوقيع متغيّر: لازم ينحذف أول
  function T(t) { return window.ylT ? ylT(t) : t; }
  function later() { try { return Date.now() - (+localStorage.getItem('rr_apk_later') || 0) < 864e5; } catch (e) { return false; } }
  function card(url) {
    if (document.getElementById('ylApkCard')) return;
    var w = document.createElement('div'); w.id = 'ylApkCard'; w.setAttribute('role', 'status');
    w.style.cssText = 'position:fixed;top:calc(70px + env(safe-area-inset-top));left:12px;right:12px;z-index:' + (APP === 'captain' ? 10001 : 9450) + ';max-width:480px;margin:0 auto;background:#fff;color:#171717;border-radius:18px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.2);font-family:Cairo,sans-serif';
    function add(tag, t, css, p) { var e = document.createElement(tag); e.textContent = T(t); e.style.cssText = css; (p || w).appendChild(e); return e; }
    var P = 'font-size:14px;color:#50504C;margin:2px 0 10px';
    add('b', 'في نسخة جديدة من التطبيق', 'display:block;font-size:16px');
    if (mine) add('div', 'نزّلها وثبّتها فوق القديمة.', P);
    else {
      add('div', 'فيها إشعارات بتوصلك حتى لو التطبيق مسكّر.', P + ';margin-bottom:4px');
      var o = add('ol', '', P + ';color:#171717;padding-inline-start:20px;line-height:1.8');
      ['اكبس "اكبس للتحديث" لينزل الملف', 'احذف التطبيق القديم من موبايلك', 'افتح الملف اللي نزل وثبّته', 'سجّل دخول بنفس حسابك، كل شي بيضل متل ما هو'].forEach(function (t) { add('li', t, '', o); });
    }
    var r = add('div', '', 'display:flex;gap:8px'), B = 'min-height:44px;border:0;border-radius:12px;font:800 15px Cairo,sans-serif;cursor:pointer;';
    // رابط برّا الموقع: الـ APK بيفتحه بالمتصفح وبينزل من هناك. الكرت بيضل حتى يشوف باقي الخطوات
    var a = add('a', 'اكبس للتحديث', B + 'flex:1;background:#E50920;color:#fff;display:flex;align-items:center;justify-content:center;text-decoration:none', r); a.href = url;
    a.onclick = function (e) { if (!unsent() && !window.capOnTrip) return; e.preventDefault(); if (window.ylMsg) ylMsg(T('خلّص رحلتك وخلي النت شغّال دقيقة، وبعدها حدّث.')); };
    add('button', 'بعدين', B + 'padding:0 18px;background:#EFEFED;color:#171717', r).onclick = function () { try { localStorage.setItem('rr_apk_later', Date.now()); } catch (e) {} w.remove(); };
    document.body.appendChild(w);
  }
  // #ab: شاشة الدخول (بتغطّي الكرت)
  // نهاية رحلة ما انبعتت: التحديث أو تغيير عنوان التطبيق بيضيّعها
  function unsent() { try { return APP === 'captain' && (JSON.parse(localStorage.getItem('rr_cap_q') || '[]') || []).length > 0; } catch (e) { return true; } }
  function busy() {
    return unsent() || window.activeRide || window.capOnTrip || document.body.classList.contains('ride-on') || document.getElementById('ylPushCard') ||
      [].some.call(document.querySelectorAll('[role=dialog],#ab'), function (d) { return d.getClientRects().length; });
  }
  async function check() {
    if (later()) return;
    try {
      var j = await (await fetch('apk.json', { cache: 'no-store' })).json();
      if (!(j.v > mine) || !/^https:\/\/raw\.githubusercontent\.com\/malekatawneh145-hue\/rooride\/main\/apk\//.test(j.url)) return;
      (function wait(n) { if (!busy()) card(j.url); else if (n < 40) setTimeout(wait, 15000, n + 1); })(0);
    } catch (e) {}
  }
  setTimeout(check, 5000);
})();
