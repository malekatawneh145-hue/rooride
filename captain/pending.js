// كابتن لسا ما انقبل (أو موقوف): نفس شكل التطبيق بلا محرك الطلبات. ride.js ما بينحمّل، والمنع الحقيقي بالسيرفر
window.pendingHome = function (sb, d) {
  if (document.getElementById('ride')) return;
  var T = function (a, e) { return window.ylLang === 'en' ? e : a; }, sus = d.approval === 'suspended', why = String(d.reject_reason || '').trim();
  var root = document.createElement('div'); root.id = 'ride'; root.className = 'wait'; root.dir = window.ylLang === 'en' ? 'ltr' : 'rtl';
  root.innerHTML = '<style>' +
    '#ride{position:fixed;inset:0;z-index:9999;background:#F4F5F7;color:#171717;display:flex;flex-direction:column;font-family:Cairo,sans-serif}' +
    '#rmap{flex:1;min-height:0;background:#EEF1EF;position:relative}#rmapc{position:absolute!important;inset:0}#rattr{position:absolute;right:12px;bottom:28px;font:9px/1 sans-serif;color:rgba(0,0,0,.45);direction:ltr}' +
    '#rpanel{position:relative;z-index:601;margin-top:-22px;background:#fff;overflow:auto}' +
    '#pwait{display:flex;gap:12px;align-items:flex-start;background:#FFF6E5;border:1.5px solid #F2C66D;border-radius:16px;padding:14px;line-height:1.7}#pwait.sus{background:#FFF0F1;border-color:#F3A6AE}' +
    '#pwait svg{flex:none;width:28px;height:28px;margin-top:2px;fill:none;stroke:#8A5A00;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#pwait.sus svg{stroke:#B90718}' +
    '#pwait span:empty{display:none}#pwait b{display:block;font-size:17px;font-weight:800;line-height:1.5}#pwait span{font-size:14px;color:#4A4F58;white-space:pre-line}' +
    '#ride .pbtn[hidden]{display:none!important}#ride .pbtn{display:block;width:100%;min-height:54px;margin-top:10px;border:0;border-radius:14px;font:800 17px Cairo,sans-serif}#pcall{background:#171717;color:#fff}#pgo{background:#ECEEF1;color:#5B606A}#pbell{background:#E50920;color:#fff}#pbell.on{background:#E3F3EA;color:#00592C}' +
    '</style><div id="rmap"><div id="rmapc"></div><div id="rattr">© OpenStreetMap</div></div><div id="rpanel"><div class="rwait off" hidden><b></b></div>' +
    '<div id="pwait" role="status"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2"/></svg><div><b></b><span></span></div></div>' +
    '<button type="button" class="pbtn" id="pbell" hidden></button><button type="button" class="pbtn" id="pcall"></button><button type="button" class="pbtn" id="pgo" aria-disabled="true"></button></div>';
  document.body.appendChild(root);
  var q = function (s) { return root.querySelector(s); }, box = q('#pwait');
  if (sus) box.className = 'sus';
  q('.rwait b').textContent = T('غير متصل', 'Offline');
  box.querySelector('b').textContent = sus ? T('حسابك موقوف عن العمل', 'Your account is suspended') : T('حسابك مقفول حتى موافقة الإدارة', 'Your account is locked until the admin approves it');
  box.querySelector('span').textContent = sus ? (why && !/^(عدّلت|غيّرت) /.test(why) ? T('السبب: ', 'Reason: ') + why + '\n' : '') + T('تواصل مع الإدارة.', 'Contact the admin.')
    : /^(عدّلت|غيّرت) /.test(why) ? T('لأنك عدّلت بياناتك.', 'Because you changed your details.') : '';
  if (!sus) q('#pcall').remove();
  else q('#pcall').textContent = T('تواصل مع الإدارة', 'Contact the admin');
  q('#pgo').textContent = T('🔒 استقبال الطلبات مقفول', '🔒 Receiving requests is locked');
  if (sus) q('#pcall').onclick = function () { var b = document.querySelector('#cm [data-go=support]'); if (b) b.click(); };
  q('#pgo').onclick = function () { box.scrollIntoView({ block: 'center' }); if (box.animate) box.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], 300); };

  // بدون إذن الإشعارات ما بيعرف إنه انقبل. منطلبه من هون بكبسة، وإذا مسموح من قبل منسجّل الموبايل لحاله
  (async function () {
    var b = q('#pbell'), N = /RooPush/.test(navigator.userAgent) && window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.PushNotifications, p = '';
    if (sus || !window.ylAskNotify) return;
    try { p = N ? (await N.checkPermissions()).receive : window.Notification ? Notification.permission : ''; } catch (e) {}
    if (!p) return;
    function on() { b.hidden = false; b.className = 'pbtn on'; b.disabled = true; b.textContent = T('🔔 رح يوصلك إشعار لما ينقبل حسابك', '🔔 We will notify you when you are approved'); }
    if (p === 'granted') return void ((await ylAskNotify()) && on());
    b.hidden = false; b.textContent = T('🔔 نبّهني لما ينقبل حسابي', '🔔 Notify me when I am approved');
    b.onclick = async function () {
      b.disabled = true; var y = await ylAskNotify(); b.disabled = false; if (y) return on();
      if (window.ylMsg) ylMsg(T('الإشعارات ممنوعة لهالتطبيق. افتح إعدادات الموبايل ← التطبيقات ← RooRide ← الإشعارات، واسمحها.', 'Notifications are blocked. Open phone settings, Apps, RooRide, Notifications, and allow them.'));
    };
  })();

  (function menu(n) { if (window.cmPreview) cmPreview(); else if (n) setTimeout(menu, 200, n - 1); })(100);

  function load(tag, attr) { return new Promise(function (ok, no) { var e = document.createElement(tag); Object.assign(e, attr); e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  load('script', { src: 'map.js?v=7.02' }).then(function () {
    var m = capMap(q('#rmapc'), load); m.setView([32.5556, 35.85], 14);
    if (window.ResizeObserver) new ResizeObserver(function () { m.resize(); }).observe(q('#rmap'));
  }).catch(function () {});

  // تغيّر القرار: تحميل نظيف بيدخله عالمسار الصح (شغل، أو إعادة رفع الأوراق)
  var busy = false;
  async function check() {
    if (busy || document.hidden || document.querySelector('#cm.open')) return;
    busy = true;
    try { var r = await sb.from('drivers').select('approval').eq('id', d.id).maybeSingle(); if (r.data && r.data.approval !== d.approval) location.reload(); } catch (e) {}
    busy = false;
  }
  setInterval(check, 30000);
  document.addEventListener('visibilitychange', check);
};
