// النت ضعيف والدخول محفوظ بالموبايل: ما منطلّع شاشة الدخول. منستنى النت ومنرجّعه لحسابه لحاله (نفس الملف بالتطبيقات الأربعة)
(function () {
  function kept(key) { try { var s = JSON.parse(localStorage.getItem(key)); return !!(s && s.refresh_token); } catch (e) { return false; } }
  // r نتيجة getSession أو getUser. بترجّع true إذا مسكت الحالة.
  window.rrStay = function (sb, key, r) {
    if (r && r.data && (r.data.session || r.data.user) || !kept(key)) return false;
    if (document.getElementById('rrStay')) return true;
    var en = window.ylLang === 'en', w = document.createElement('div'), busy = false;
    w.id = 'rrStay'; w.setAttribute('role', 'alert');
    // الزبون والكابتن: صورة الفتح نفسها ورا. الإدارة والشحن: بلا صورة
    var m = /\/(customer|captain)\/(index\.html)?$/.exec(location.pathname);
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483600;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:24px 20px calc(34px + env(safe-area-inset-bottom));text-align:center;direction:' + (en ? 'ltr' : 'rtl') + ';font:600 17px/1.7 Cairo,sans-serif;background:' + (m ? 'linear-gradient(transparent 45%,rgba(6,14,28,.8) 88%),url(splash.webp?v=20.10) ' + (m[1] === 'captain' ? '24%' : '50%') + ' 50%/cover no-repeat,#3f93de' : '#16181b');
    if (!document.getElementById('rrStayCss')) { var st = document.createElement('style'); st.id = 'rrStayCss'; st.textContent = '#ylNetBar{display:none!important}@keyframes rrSp{to{transform:rotate(1turn)}}@media (prefers-reduced-motion:reduce){#rrStay i{animation:none!important}}'; document.head.appendChild(st); }
    function add(t, s, css) { var e = document.createElement(t); e.textContent = s; e.style.cssText = css; w.appendChild(e); return e; }
    var sp = add('i', '', 'width:38px;height:38px;border-radius:50%;border:4px solid rgba(255,255,255,.35);border-top-color:#fff;animation:rrSp 1s linear infinite;margin-bottom:10px'); sp.setAttribute('aria-hidden', 'true');
    add('b', en ? 'Weak connection' : 'النت ضعيف', 'font-size:25px;font-weight:800;line-height:1.4;text-shadow:0 1px 8px rgba(0,0,0,.6)');
    add('div', en ? 'You are still signed in. We will open your account once you are online.' : 'إنت لسا داخل، وبنفتحلك أول ما يرجع النت', 'max-width:340px;text-shadow:0 1px 8px rgba(0,0,0,.7)');
    var b = add('button', en ? 'Try now' : 'جرّب هلأ', 'width:100%;max-width:440px;min-height:54px;margin-top:16px;border:0;border-radius:14px;background:linear-gradient(#F01226,#CF0519);color:#fff;font:800 18px Cairo,sans-serif;cursor:pointer');
    // السيرفر رد: منفتح الصفحة من جديد والدخول محفوظ (المكتبة بتضل تعيد بالمحاولة القديمة نص دقيقة)
    async function go() {
      if (busy) return; busy = true;
      if (!kept(key)) return location.reload();
      var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 8000);
      try { var x = await fetch(sb.supabaseUrl + '/auth/v1/health', { headers: { apikey: sb.supabaseKey }, cache: 'no-store', signal: c.signal }); if (x.ok) return location.reload(); } catch (e) {}
      clearTimeout(t); busy = false;
    }
    b.type = 'button'; b.onclick = go; setInterval(go, 4000); window.addEventListener('online', go);
    document.body.appendChild(w); return true;
  };
})();
