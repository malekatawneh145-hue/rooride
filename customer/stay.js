// النت ضعيف والدخول محفوظ بالموبايل: ما منطلّع شاشة الدخول. منستنى النت ومنرجّعه لحسابه لحاله (نفس الملف بالتطبيقات الأربعة)
(function () {
  function kept(key) { try { var s = JSON.parse(localStorage.getItem(key)); return !!(s && s.refresh_token); } catch (e) { return false; } }
  // r نتيجة getSession أو getUser. بترجّع true إذا مسكت الحالة.
  window.rrStay = function (sb, key, r) {
    if (r && r.data && (r.data.session || r.data.user) || !kept(key)) return false;
    if (document.getElementById('rrStay')) return true;
    var en = window.ylLang === 'en', w = document.createElement('div'), busy = false;
    w.id = 'rrStay'; w.setAttribute('role', 'alert');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147480000;background:#fff;color:#171717;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:28px;text-align:center;direction:' + (en ? 'ltr' : 'rtl') + ';font:600 17px/1.7 Cairo,sans-serif';
    function add(t, s, css) { var e = document.createElement(t); e.textContent = s; e.style.cssText = css; w.appendChild(e); return e; }
    add('b', en ? 'Weak connection' : 'النت ضعيف', 'font-size:23px');
    add('div', en ? 'You are still signed in. We will open your account as soon as you are online.' : 'إنت لسا داخل بحسابك. أول ما يرجع النت بنفتحلك لحالنا.', 'color:#4d525c;max-width:320px');
    var b = add('button', en ? 'Try now' : 'جرّب هلأ', 'width:100%;max-width:320px;min-height:54px;margin-top:10px;border:0;border-radius:14px;background:#E50920;color:#fff;font:800 18px Cairo,sans-serif');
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
