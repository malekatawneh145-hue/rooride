// أول فتح للـ APK بعد الدخول: كل إذن بكرت لحاله وزر تفعيل: الموقع، الإشعارات، الكاميرا، الاستديو
(function () {
  if (!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform())) return;
  var P = Capacitor.Plugins || {}, KEY = 'rr_perms_1', APP = (document.currentScript && document.currentScript.getAttribute('data-app')) || 'passenger', tries = 0;
  try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }
  // كرت الإشعارات لحاله ما بيطلع فوق هالشاشة
  try { localStorage.setItem('rr_push_later', Date.now()); } catch (e) {}
  var D = { pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>', bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2.2 2.2 0 0 0 4 0"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', pic: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>', ok: '<path d="M5 13l4.5 4.5L19 7"/>' };
  var cap = APP === 'captain';
  // لكل إذن: كيف منعرف إنه مفعّل، وكيف منطلبه
  var STEPS = [
    ['pin', 'فعّل الموقع', cap ? 'لتوصلك الطلبات القريبة. بدونه ما بيوصلك ولا طلب.' : 'ليعرف الكابتن وين يجيك.', P.Geolocation, 'location', function () { return window.rrPerm && rrPerm.can ? rrPerm.loc() : P.Geolocation.requestPermissions({ permissions: ['location', 'coarseLocation'] }); }],
    ['bell', 'فعّل الإشعارات', cap ? 'بيرن الموبايل لما يجي طلب، حتى والتطبيق مسكّر.' : 'لتعرف لما الكابتن يقبل ويوصل، حتى والتطبيق مسكّر.', P.PushNotifications, 'receive', function () { return window.ylAskNotify ? ylAskNotify() : P.PushNotifications.requestPermissions(); }],
    ['cam', 'فعّل الكاميرا', cap ? 'لتصوّر وثائقك وصورتك.' : 'لتصوّر صورة لحسابك.', P.Camera, 'camera', function () { return P.Camera.requestPermissions({ permissions: ['camera'] }); }],
    ['pic', 'فعّل الاستديو والملفات', cap ? 'لتختار صور وثائقك من موبايلك.' : 'لتختار صورة حسابك من موبايلك.', P.Camera, 'photos', function () { return P.Camera.requestPermissions({ permissions: ['photos'] }); }]
  ].filter(function (x) { return x[3]; });
  // الموقع: لازم الإذن والـ GPS نفسه شغّال
  async function on(x) { if (x[0] === 'pin' && window.rrPerm && rrPerm.can) return rrPerm.ready(); try { return (await x[3].checkPermissions())[x[4]] === 'granted'; } catch (e) { return false; } }
  function show() {
    var w = document.createElement('div'); w.id = 'rrPerms'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'rrPermsT');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147482000;background:rgba(16,17,17,.6);display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl;font-family:Cairo,sans-serif';
    var c = document.createElement('div'); c.style.cssText = 'background:#fff;color:#171717;width:100%;max-width:380px;border-radius:26px;padding:28px 22px 14px;text-align:center;max-height:92vh;overflow:auto';
    w.appendChild(c); document.body.appendChild(w);
    function add(tag, t, css) { var e = document.createElement(tag); if (t) e.textContent = window.ylT ? ylT(t) : t; e.style.cssText = css; c.appendChild(e); return e; }
    function icon(i, k, g) { i.style.background = g ? '#E50920' : '#FFF0F1'; i.innerHTML = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="' + (g ? '#fff' : '#E50920') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + D[k] + '</svg>'; }
    async function step(n) {
      var x = STEPS[n];
      if (!x) { try { localStorage.setItem(KEY, '1'); } catch (e) {} w.remove(); return; }
      if (await on(x)) return step(n + 1); // مفعّل من قبل: ما منسأله
      c.textContent = '';
      var i = add('div', '', 'width:88px;height:88px;border-radius:28px;display:grid;place-items:center;margin:0 auto 16px'); icon(i, x[0]);
      var h = add('h2', x[1], 'margin:0;font-size:23px;font-weight:800'); h.id = 'rrPermsT';
      add('p', x[2], 'margin:6px 0 20px;color:#5B606A;font-size:16px;font-weight:600;line-height:1.6');
      var b = add('button', 'تفعيل', 'width:100%;min-height:56px;border:0;border-radius:16px;background:#E50920;color:#fff;font:800 19px Cairo,sans-serif;cursor:pointer'); b.type = 'button';
      var l = add('button', 'مش هلأ', 'min-height:48px;margin-top:4px;padding:0 24px;border:0;background:none;color:#5B606A;font:700 15px Cairo,sans-serif;cursor:pointer'); l.type = 'button';
      l.onclick = function () { step(n + 1); };
      b.onclick = async function () {
        b.disabled = l.disabled = true;
        try { await x[5](); } catch (e) {}
        if (await on(x)) { icon(i, 'ok', true); b.textContent = window.ylT ? ylT('تفعّل') : 'تفعّل'; l.style.visibility = 'hidden'; await new Promise(function (k) { setTimeout(k, 700); }); }
        step(n + 1);
      };
      b.focus();
    }
    step(0);
  }
  async function start() {
    var ok = false; try { ok = !!(window.sb && (await sb.auth.getSession()).data.session); } catch (e) {}
    var busy = !ok || document.body.classList.contains('ride-on') || window.capOnTrip || window.rrRecovery || [].some.call(document.querySelectorAll('[role=dialog],#ab'), function (d) { return d.getClientRects().length; });
    if (!busy) show(); else if (++tries < 400) setTimeout(start, 1500);
  }
  setTimeout(start, 2500);
})();
