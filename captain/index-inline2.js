// كان سكربت مدمج بـ index.html (انفصل لحتى نشيل unsafe-inline من الـ CSP)
// صورة الفتح: بتروح أول ما الصفحة اللي وراها تجهز، بلا انتظار ثابت
(function () {
  var d = document, R = d.documentElement, s = d.getElementById('ylSplash');
  // طول الشاشة قبل الكيبورد: الصورة ما بتنط لما يفتح
  try { R.style.setProperty('--sph', Math.max(innerHeight, 1) + 'px'); } catch (e) {}
  if (!s) return;
  try { if (sessionStorage.getItem('rr_splash')) { s.remove(); return; } sessionStorage.setItem('rr_splash', '1'); } catch (e) {}
  var t0 = Date.now(), done = 0;
  function ready() { return d.readyState !== 'loading' && !!(d.getElementById('ronline') || d.querySelector('#app input, #app button')); }
  function hide() {
    if (done) return; done = 1;
    s.style.opacity = '0'; s.style.pointerEvents = 'none';
    setTimeout(function () { s.remove(); }, 260);
  }
  // نص ثانية على الأقل حتى ما تطلع لمعة، و3.5 ثواني بالكثير حتى ما يعلّق
  (function look() {
    var t = Date.now() - t0;
    if (t > 3500 || (t >= 500 && ready())) return hide();
    setTimeout(look, 40);
  })();
})();
