// حماية من الروبوتات بشاشات الدخول والتسجيل (Cloudflare Turnstile، مجاني)
// مسكّرة لحد ما ينحط مفتاح الموقع (site key) هون، ومعه بينضاف challenges.cloudflare.com للـ CSP بالصفحات.
// المفتاح السري (secret) بينحط بـ Supabase بس (Authentication > Attack Protection)، أبداً مش هون.
(function () {
  var SITE_KEY = '0x4AAAAAAHHq0-K_Mxb6qD4W'; // مثال: '0x4AAAAAAA...' (بيعطيه Cloudflare، مش سري)
  var loading = null, widget = null, box = null, bad = false;
  function load() {
    if (window.turnstile) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.onload = ok; s.onerror = function () { loading = null; no(new Error('captcha_load')); };
      var t = setTimeout(function () { loading = null; no(new Error('captcha_timeout')); }, 10000);
      s.onload = function () { clearTimeout(t); ok(); };
      document.head.appendChild(s);
    });
    return loading;
  }
  window.ylCaptcha = async function (anchor) {
    if (!SITE_KEY) return undefined;
    try {
      await load();
      var ref = anchor || document.querySelector('.w button.p, #go, #okc');
      if (!box || !box.isConnected || (ref && box.parentNode !== ref.parentNode)) {
        if (widget != null && window.turnstile) { try { window.turnstile.remove(widget); } catch (e) {} widget = null; }
        if (box) box.remove();
        box = document.createElement('div'); box.style.cssText = 'display:flex;justify-content:center;margin:10px 0';
        (ref && ref.parentNode ? ref.parentNode : document.body).insertBefore(box, ref || null);
        widget = null;
      }
      var lang = (window.ylLang && ylLang !== 'ar') ? ylLang : 'ar';
      bad = false;
      if (widget == null) widget = window.turnstile.render(box, { sitekey: SITE_KEY, language: lang, appearance: 'interaction-only', 'error-callback': function () { bad = true; return true; } });
      else window.turnstile.reset(widget);
      for (var i = 0; i < 60; i++) { // لحد 30 ثانية
        var t = window.turnstile.getResponse(widget);
        if (t) return t;
        if (bad) { try { window.turnstile.remove(widget); } catch (e) {} widget = null; break; }
        await new Promise(function (r) { setTimeout(r, 500); });
      }
    } catch (e) { if (window.logErr) logErr('captcha: ' + (e && e.message || e)); }
    return undefined;
  };
  window.ylCaptchaErr = function (msg) {
    if (/captcha/i.test(msg || '')) return (window.ylLang === 'en') ? "Couldn't verify you're not a robot, try again" : 'ما قدرنا نتحقق إنك مش روبوت، جرّب كمان مرة';
    return null;
  };
})();
