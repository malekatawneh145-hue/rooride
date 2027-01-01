// لوحة الإدارة (كانت جوا admin.html، انفصلت لحتى نقدر نمنع أي سكربت مدسوس: CSP بدون unsafe-inline)
function popTxt(lines) { var e = document.createElement('div'); lines.forEach(function (t, i) { if (i) e.appendChild(document.createElement('br')); e.appendChild(document.createTextNode(String(t))); }); return e; }
var sb = supabase.createClient('https://mdeelwztmnwrgvkuhtlr.supabase.co', 'sb_publishable_cjWSVroTHQaInEBMCcwkOQ_K4z619IJ', { auth: { storageKey: 'rr-admin-auth' } }); // دخول الإدارة لحاله
var app = document.getElementById('app'), body, tab = 'home', auto = null;
var ST = { pending: 'بانتظار كابتن', accepted: 'مقبول', coming: 'الكابتن جاي', arrived: 'الكابتن وصل', started: 'بالرحلة', finished: 'منتهية', cancelled: 'ملغاة' };
function h(tag, text, cls, parent) {
  var e = document.createElement(tag);
  if (text != null) e.textContent = text;
  if (cls) e.className = cls;
  (parent || body).appendChild(e);
  return e;
}
var ICO = {edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',live:'M4 13h3l3-8 4 14 3-6h3',car:'M5 17h14M4 17v-4l2-5h12l2 5v4M6.500 17v2M17.500 17v2M4 13h16',home:'M3 11l9-8 9 8v9h-6v-6H9v6H3z',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',more:'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',wal:'M3 7h18v12H3zM3 7l12-3v3M16 13h2',bell:'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',map:'M12 21s7-6.500 7-12a7 7 0 1 0-14 0c0 5.500 7 12 7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',star:'M12 3l2.700 5.600 6.100.900-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.900z',tag:'M3 12V4h8l10 10-8 8zM7.500 8.500h.01',sos:'M12 3l9 16H3zM12 10v4M12 17h.01',chat:'M4 5h16v11H9l-5 4z',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .500-1.500-1.500.500-2-3-1-1 2h-2l-1-2-3 1 .500 2L6 8.500 4 8l-1 3 2 1-2 1 1 3 2-.500 1.500 1.500-.500 2 3 1 1-2h2l1 2 3-1-.500-2 1.500-1.500 2 .500 1-3z',lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',log:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',mega:'M4 10v4h3l8 4V6l-8 4zM18 9a4 4 0 0 1 0 6',cash:'M3 7h18v10H3zM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',alert:'M12 8v5M12 16h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',x:'M9 9l6 6M15 9l-6 6M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'};
function ico(n, z) { var d = document.createElement('i'); d.className = 'ic'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<svg width="' + (z || 24) + '" height="' + (z || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + ICO[n] + '"/></svg>'; return d; }
function money(n) { return rrMoney(Number(n) || 0); }
function when(t) { return new Date(t).toLocaleString('ar-JO-u-nu-latn', { dateStyle: 'short', timeStyle: 'short' }); }
function tag(s, parent) { return h('span', ST[s] || s, 'tag t-' + s, parent); }

// نافذة السؤال: ألوان أزرار اللوحة كانت بتغلب عليها و"لا" ما كانت تنقرا
(function () { var c = document.createElement('style'); c.textContent = '.yl-dlg .b .ok{background:#E50920!important;color:#fff!important}.yl-dlg .b .no{background:#E7EDE9!important;color:#171817!important}'; document.head.appendChild(c); })();
function isNet(e) { return !navigator.onLine || /fetch|network|timeout|load failed/i.test((e && ((e.name || '') + ' ' + (e.message || ''))) || ''); }
// شاشة دخول: شعار، عنوان، خانات، زر، وروابط تحت
function gatePage(title, note) {
  clearInterval(auto); app.innerHTML = '';
  var w = h('form', null, 'gate', app); w.noValidate = true; w.onsubmit = function (e) { e.preventDefault(); };
  var im = h('img', null, null, w); im.src = 'admin-mark.webp?v=1'; im.alt = ''; h('span', 'إدارة', 'pill', w); h('h2', title, null, w); if (note) h('p', note, 'gn', w);
  return w;
}
function inp(w, type, ph, ac) { var e = h('input', null, null, w); e.type = type; e.placeholder = ph; e.setAttribute('aria-label', ph); e.autocomplete = ac || 'off'; if (type !== 'text') e.dir = 'auto'; return e; }
function gateMsg(w) { var m = h('p', '', 'gm', w); m.setAttribute('role', 'alert'); return function (t, ok) { m.textContent = t || ''; m.className = 'gm' + (ok ? ' good' : ''); }; }
async function cap() { return window.ylCaptcha ? await ylCaptcha() : undefined; }
function login(note) {
  var w = gatePage('لوحة الإدارة'), em = inp(w, 'email', 'الإيميل', 'username'), pw = inp(w, 'password', 'كلمة السر', 'current-password'), msg = gateMsg(w), b = h('button', 'دخول', 'p', w); msg(note);
  w.onsubmit = async function (e) {
    e.preventDefault(); if (!em.value.trim() || !pw.value) return msg('اكتب الإيميل وكلمة السر');
    b.disabled = true; b.textContent = 'لحظة...'; msg('');
    var r; try { r = await sb.auth.signInWithPassword({ email: em.value.trim().toLowerCase(), password: pw.value, options: { captchaToken: await cap() } }); } catch (x) { r = { error: x }; }
    if (r.error) { b.disabled = false; b.textContent = 'دخول'; return msg(isNet(r.error) ? 'ما في نت. تأكد من الاتصال' : /banned/i.test(r.error.message) ? 'حسابك موقوف. احكي مع المدير' : 'الإيميل أو كلمة السر غلط'); }
    start();
  };
  var f = h('button', 'أول مرة؟ أو نسيت كلمة السر', 'lnk', w); f.type = 'button'; f.onclick = function () { rrRecover(sb, app, function () { start(true); }, function () { login(); }, em.value.trim()); };
}
// من "حسابي والأمان"
function newPass() {
  var w = gatePage('كلمة سر جديدة', '8 أحرف على الأقل. وبتطلع من كل الموبايلات الثانية'), a = inp(w, 'password', 'كلمة السر الجديدة', 'new-password'), b2 = inp(w, 'password', 'أعد كتابتها', 'new-password'), msg = gateMsg(w), b = h('button', 'حفظ', 'p', w);
  w.onsubmit = async function (e) {
    e.preventDefault(); if (a.value.length < 8) return msg('كلمة السر لازم 8 أحرف على الأقل'); if (a.value !== b2.value) return msg('الكلمتين مش زي بعض');
    b.disabled = true; msg('');
    var r; try { r = await sb.auth.updateUser({ password: a.value }); } catch (x) { r = { error: x }; }
    if (r.error) { b.disabled = false; return msg(isNet(r.error) ? 'ما في نت. تأكد من الاتصال' : /different|same/i.test(r.error.message) ? 'هاي نفس كلمة السر القديمة، اكتب وحدة ثانية' : /weak|pwned|short/i.test(r.error.message) ? 'كلمة السر سهلة، اختار أصعب' : /reauth|nonce|current/i.test(r.error.message) ? 'للأمان: اطلع من الحساب، واكبس "نسيت كلمة السر؟" بشاشة الدخول' : 'ما انحفظت. جرّب كمان مرة'); }
    try { await sb.auth.signOut({ scope: 'others' }); } catch (x) {}
    tab = 'home'; ylToast('انحفظت كلمة السر الجديدة'); start();
  };
  var k = h('button', 'رجوع', 'lnk', w); k.type = 'button'; k.onclick = function () { tab = 'mfa'; start(); };
}

// التحقق بخطوتين: إذا الحساب مفعّل عليه، منطلب الرمز من التطبيق قبل ما نفتح اللوحة
var TITLES = { orders: 'الطلبات', drivers: 'الكباتن', customers: 'الزبائن', more: 'المزيد', cash: 'شحن', wallets: 'المحافظ', promos: 'أكواد الخصم', settings: 'الأسعار والإعدادات', map: 'الخريطة', ratings: 'التقييمات', cancels: 'أسباب الإلغاء', push: 'إشعارات الموبايل', news: 'الإعلانات', complaints: 'الشكاوي', sos: 'الطوارئ', live: 'مين نشط الآن', staff: 'الموظفين', texts: 'نصوص التطبيق', deletions: 'طلبات الحذف', audit: 'السجل', errors: 'الأخطاء', mfa: 'حسابي والأمان' };
var cashTab = 'charge';
async function signOutHere() { if (!(await ylAsk('هل أنت متأكد أنك تريد تسجيل خروج؟', 'نعم', 'لا'))) return; for (var i = 0; i < 2; i++) { var o; try { o = await Promise.race([sb.auth.signOut({ scope: 'local' }), new Promise(function (r) { setTimeout(r, 4000); })]); } catch (e) { o = { error: e }; } if (o && !o.error) break; } try { localStorage.removeItem('rr-admin-auth'); } catch (e) {} login(); }
async function mfaGate() {
  try {
    var l = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (l.error || !l.data || l.data.nextLevel !== 'aal2' || l.data.currentLevel === 'aal2') return true;
  } catch (e) { return true; }
  return new Promise(function (done) {
    var w = gatePage('التحقق بخطوتين', 'افتح تطبيق المصادقة واكتب الرمز (6 أرقام)'), c = inp(w, 'text', '6 أرقام', 'one-time-code'), msg = gateMsg(w), b = h('button', 'تأكيد', 'p', w); c.inputMode = 'numeric'; c.maxLength = 6; c.className = 'otp'; c.focus();
    w.onsubmit = async function (e) {
      e.preventDefault(); var v = c.value.replace(/[٠-٩]/g, function (x) { return x.charCodeAt(0) - 1632; }).trim(); if (!/^\d{6}$/.test(v)) return msg('اكتب 6 أرقام');
      b.disabled = true; msg('');
      var f = await sb.auth.mfa.listFactors(), L = ((f.data && f.data.totp) || []).filter(function (x) { return x.status === 'verified'; }), er = f.error;
      // الموبايل الأساسي أو الاحتياط: أي واحد منهم بيزبط
      for (var x of L) { var r = await sb.auth.mfa.challengeAndVerify({ factorId: x.id, code: v }); if (!r.error) return done(true); er = r.error; }
      b.disabled = false; c.value = ''; c.focus(); msg(isNet(er) ? 'ما في نت. تأكد من الاتصال' : !L.length ? 'ما لقينا تطبيق مصادقة مربوط' : 'الرمز غلط أو انتهى، جرّب الرمز الجديد');
    };
    var k = h('button', 'خروج', 'lnk', w); k.type = 'button'; k.onclick = async function () { try { await sb.auth.signOut({ scope: 'local' }); } catch (x) {} try { localStorage.removeItem('rr-admin-auth'); } catch (x) {} login(); done(false); };
  });
}

async function mfaSetup(add) {
  body.innerHTML = '';
  var u = await sb.auth.getUser(), f = await sb.auth.mfa.listFactors(), L = ((f.data && f.data.totp) || []).filter(function (x) { return x.status === 'verified'; });
  if (!add) {
    var c0 = h('div', null, 'card'); h('b', 'إيميل الدخول', null, c0); h('div', (u.data && u.data.user && u.data.user.email) || '-', 'mut', c0).dir = 'auto';
    h('button', 'غيّر كلمة السر', 'sm', c0).onclick = function () { newPass(); };
    h('button', 'طلّع كل الموبايلات الثانية', 'sm', c0).onclick = async function () { if (!(await ylAsk('كل موبايل أو كمبيوتر ثاني داخل بهالحساب بيطلع. وهاد بيضل داخل. نكمّل؟'))) return; var o = await sb.auth.signOut({ scope: 'others' }); alert(o.error ? 'ما زبط، جرّب كمان مرة' : 'طلعوا كلهم. ممكن ياخد لحد ساعة ليطلع آخر واحد.'); };
    if (L.length) {
      var c1 = h('div', null, 'card'); h('b', 'تطبيق المصادقة', null, c1);
      L.forEach(function (x, i) {
        var r = h('div', null, 'row', c1); h('span', (i ? 'موبايل احتياط' : 'الموبايل الأساسي') + ' · من ' + fmtDay(x.created_at), 'mut', r);
        if (L.length > 1) h('button', 'احذفه', 'sm no', r).onclick = async function () { if (!(await ylAsk('تحذف هالموبايل من المصادقة؟ رموزه بتبطل. تأكد إن الثاني معك وبيعطيك رموز.'))) return; var d = await sb.auth.mfa.unenroll({ factorId: x.id }); if (d.error) return alert('ما زبط، جرّب كمان مرة'); show(); };
      });
      if (L.length < 2) { h('p', '⚠️ عندك موبايل واحد بس. إذا ضاع، بتعلق برّا اللوحة. ضيف موبايل ثاني احتياط.', 'mut', c1); h('button', 'ضيف موبايل احتياط', 'p', c1).onclick = function () { mfaSetup(true); }; }
      return;
    }
  }
  h('h3', add ? 'موبايل احتياط' : 'التحقق بخطوتين');
  if (add) h('p', 'على الموبايل الثاني نزّل Google Authenticator، وصوّر الرمز اللي رح يطلع هون.', 'mut');
  h('p', 'بيحمي اللوحة لو حدا عرف كلمة السر. بتحتاج تطبيق مثل Google Authenticator أو Microsoft Authenticator.', 'mut');
  h('button', add ? 'طلّع الرمز' : 'فعّل التحقق بخطوتين', 'p').onclick = async function () {
    var e = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'admin-' + Date.now() });
    if (e.error) return alert(e.error.message);
    body.innerHTML = ''; h('h3', 'امسح الرمز بتطبيق المصادقة');
    var img = h('img'); img.src = e.data.totp.qr_code; img.alt = 'رمز QR'; img.style.cssText = 'width:220px;height:220px;background:#fff;padding:8px;border-radius:12px;display:block;margin:10px auto';
    // المفتاح مكتوب بخط واضح مع زر نسخ (إذا لوحة الإدارة على نفس الموبايل ما فيك تصوّر الـ QR)
    h('p', 'إذا لوحة الإدارة على نفس الموبايل: انسخ المفتاح، وبـ Google Authenticator اختار "إدخال مفتاح الإعداد" والصقه.').style.cssText = 'font-weight:800;margin-top:14px';
    var sec = String(e.data.totp.secret || '');
    var kb = h('div', sec.replace(/(.{4})/g, '$1 ').trim());
    kb.style.cssText = 'direction:ltr;text-align:center;font:800 20px/1.6 monospace;letter-spacing:1px;background:#fff;color:#111;padding:12px;border-radius:12px;word-break:break-all;user-select:all;margin:8px 0';
    var cp = h('button', '📋 نسخ المفتاح', 'p');
    cp.onclick = function () {
      var done = function () { cp.textContent = 'انتسخ ✅'; setTimeout(function () { cp.textContent = '📋 نسخ المفتاح'; }, 2500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(sec).then(done, function () { ylPrompt('انسخ المفتاح:', sec); });
      else ylPrompt('انسخ المفتاح:', sec);
    };
    h('p', 'بعدين اكتب الرمز (6 أرقام) اللي بيطلع بالتطبيق هون تحت:', 'mut');
    var c = h('input'); c.inputMode = 'numeric'; c.maxLength = 6; c.placeholder = 'الرمز من التطبيق';
    var m = h('p', '', 'mut');
    h('button', 'تأكيد وتفعيل', 'p').onclick = async function () {
      var r = await sb.auth.mfa.challengeAndVerify({ factorId: e.data.id, code: c.value.trim() });
      if (r.error) { m.textContent = 'الرمز غلط، جرّب الرمز الجديد'; return; }
      var mw = document.getElementById('mfaWarn'); if (mw) mw.remove();
      alert(add ? 'انضاف الموبايل الاحتياط ✅ جرّب رمزه أول مرة بتدخل.' : 'تفعّل التحقق بخطوتين ✅'); show();
    };
  };
}

async function start(force) {
  if (!(await mfaGate())) return;
  // مدير جديد: كلمة سر من عنده وربط المصادقة قبل أي إشي
  try { if (!(await new Promise(function (y, n) { rrStaffSetup(sb, app, function () { y(true); }, function (m) { sb.auth.signOut({ scope: 'local' }).then(function () { login(m); }, function () { login(m); }); y(false); }, force === true).catch(n); }))) return; } catch (e) { app.innerHTML = ''; body = h('main', null, null, app); h('h2', 'لوحة الإدارة'); h('p', 'ما قدرنا نفتح اللوحة. تأكد من النت وجرّب كمان مرة.', 'mut'); h('button', 'جرّب كمان مرة', 'p').onclick = function () { start(force); }; return; }
  var a = await sb.rpc('is_admin');
  // خطأ نت أو سيرفر: ما منطلّعه من حسابه، بس منخليه يعيد
  if (a.error) {
    app.innerHTML = ''; body = h('main', null, null, app); h('h2', 'لوحة الإدارة'); h('p', 'ما قدرنا نفتح اللوحة. تأكد من النت. إنت لسا داخل بحسابك.', 'mut'); h('button', 'جرّب كمان مرة', 'p').onclick = start; return;
  }
  if (!a.data) { try{await sb.auth.signOut({scope:'local'})}catch(e){} try{localStorage.removeItem('rr-admin-auth')}catch(e){} return login('هالحساب مش للإدارة. إذا إنت موظف كاش، افتح تطبيق الكاش'); }
  app.innerHTML = '';
  var role = await sb.rpc('admin_role').then(function (r) { return r.data; }, function () { return null; });
  var hd = h('header', null, null, app), li = h('img', null, null, hd); li.src = 'admin-192.png?v=5'; li.alt = '';
  var ttl = h('b', '', null, hd), who = h('button', '', 'who', hd); who.hidden = true; who.type = 'button'; who.title = 'غيّر اسمك';
  who.onclick = async function () {
    var v = await ylPrompt('اسمك اللي بيطلع فوق وبالسجل', window.myName || ''); if (v == null || v.trim() === window.myName) return;
    var r; try { r = await sb.rpc('set_my_name', { p_name: v }); } catch (e) { r = { error: e }; }
    if (r.error) return alert(/bad_name/.test(r.error.message || '') ? 'الاسم لازم يكون من حرفين لـ40 حرف' : isNet(r.error) ? 'ما في نت. تأكد من الاتصال' : 'ما زبط، جرّب كمان مرة');
    window.myName = who.textContent = r.data; ylToast('تغيّر الاسم');
  };
  sb.rpc('my_name').then(function (r) { if (r.data) { window.myName = r.data; who.textContent = r.data; who.hidden = false; } }, function () {});
  body = h('main', null, null, app);
  var nav = h('nav', null, 'bn', app); nav.setAttribute('aria-label', 'الأقسام');
  // تحت: الأهم. الباقي بـ"المزيد"
  [['home', 'الرئيسية', 'home'], ['orders', 'الطلبات', 'car'], ['drivers', 'الكباتن', 'user'], ['customers', 'الزبائن', 'user'], ['more', 'المزيد', 'more']].forEach(function (t) {
    var b = h('button', null, null, nav); b.type = 'button'; b.append(ico(t[2]), t[1]); b.dataset.t = t[0]; b.onclick = function () { goTab(t[0]); };
  });
  function markTab() {
    var top = ['home', 'orders', 'drivers', 'customers'].indexOf(tab) > -1 ? tab : 'more';
    nav.querySelectorAll('button').forEach(function (x) { var on = x.dataset.t === top; x.classList.toggle('on', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    ttl.textContent = tab === 'home' ? 'لوحة الإدارة' : TITLES[tab] || 'المزيد';
  }
  window.goTab = function (t, arg) {
    cashTab = arg || 'charge'; if (tab === t && !arg) { scrollTo(0, 0); return show(); }
    var prev = tab, pc = cashTab; tab = t; markTab(); scrollTo(0, 0); show();
    // زر الرجوع بيرجّع للقسم اللي قبل بدل ما يطلّع من اللوحة
    if (window.Back) Back.push('tab', function () { tab = prev; cashTab = pc; markTab(); show(); });
  };
  window.adminRole = role; markTab();
  if (!window.rrSeenOn && window.rrSeen) { window.rrSeenOn = true; rrSeen(sb, 'admin'); }
  show();
  clearInterval(auto);
  auto = setInterval(function () { if (tab === 'home' && !document.hidden) show(true); sosCheck(); }, 15000);
  sosCheck();
  mfaWarn();
  try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {}
}

// تقييم واحد. full: مين قيّم مين والطريق
function rateRow(x, box, full) {
  if (full) h('b', x.by === 'captain' ? 'الكابتن ' + (x.captain || '-') + ' قيّم الزبون ' + (x.customer || '-') : 'الزبون ' + (x.customer || '-') + ' قيّم الكابتن ' + (x.captain || '-'), null, box).style.display = 'block';
  var st = h('b', '★'.repeat(x.stars) + '☆'.repeat(5 - x.stars), null, box); st.style.cssText = 'color:' + (x.stars <= 3 ? '#B42318' : '#B77900') + ';letter-spacing:1px;direction:ltr;display:inline-block'; st.setAttribute('aria-label', x.stars + ' من 5');
  h('span', '  ' + when(x.at) + (full ? '' : ' · الكابتن ' + (x.captain || '-')) + (x.blocked ? ' · حظره' : ''), 'mut', box);
  if (x.note) { var n = h('div', x.note, null, box); n.style.cssText = 'white-space:pre-wrap;margin-top:6px;padding:8px 10px;border-radius:10px;background:var(--card2);font-weight:700'; }
  if (full && x.pickup_name) h('div', x.pickup_name + ' ← ' + (x.dest_name || 'بدون وجهة'), 'mut', box);
}

// تحذير أحمر إذا حساب الإدارة بلا تحقق بخطوتين (ما منسكّر اللوحة، بس منبيّن زر للتفعيل)
async function mfaWarn() {
  try {
    var f = await sb.auth.mfa.listFactors();
    var ok = f.data && (f.data.totp || []).some(function (x) { return x.status === 'verified'; });
    if (ok || document.getElementById('mfaWarn')) return;
    var w = document.createElement('div'); w.id = 'mfaWarn';
    w.style.cssText = 'background:#7a1010;color:#fff;padding:12px 14px;font-weight:800;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap';
    var t = document.createElement('span'); t.textContent = '⚠️ حسابك بلا تحقق بخطوتين. إذا حدا عرف كلمة السر بيفوت على كل بيانات الناس.';
    var b = document.createElement('button'); b.className = 'sm'; b.textContent = 'فعّله هلأ'; b.style.cssText = 'width:auto;background:#fff;color:#7a1010';
    b.onclick = function () { goTab('mfa'); };
    w.append(t, b);
    var hd = app.querySelector('header'); app.insertBefore(w, hd ? hd.nextSibling : app.firstChild);
  } catch (e) {}
}

// إعادة تعيين كلمة السر: الإيميل بيروح للشخص نفسه، والإدارة ما بتشوف ولا بتحط كلمة السر
async function sendReset(email, isCaptain, btn) {
  if (!email) return alert('ما في إيميل لهالحساب');
  if (!(await ylAsk('نبعت رابط تغيير كلمة السر على ' + email + '؟'))) return;
  btn.disabled = true;
  var base = /rooridejo\.com/.test(location.host) ? 'https://rooridejo.com' : location.origin + '/rooride';
  var to = isCaptain ? base + '/captain/index.html' : base + '/customer/index.html';
  var r = await sb.auth.resetPasswordForEmail(email, { redirectTo: to, captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) });
  btn.disabled = false;
  alert(r.error ? (/rate|seconds|limit/i.test(r.error.message) ? 'انبعت كتير مؤخراً، جرّب بعد شوي (Supabase بيحدّد عدد الإيميلات)' : 'ما انبعت: ' + r.error.message) : 'انبعت ✅ الشخص بيوصله إيميل فيه رابط ليغيّر كلمة السر');
}
function fmtDay(x) { return x ? new Date(x).toLocaleDateString('ar-JO-u-nu-latn') : '-'; }

// تنبيه طوارئ فوري: شريط أحمر فوق + صوت + اهتزاز + إشعار (كل 15 ثانية منفحص)
var sosBar = null, sosLast = null, baseTitle = document.title;
async function sosCheck() {
  var r = await sb.rpc('admin_sos_new'); if (r.error || !r.data) return;
  var n = +r.data.n || 0;
  if (!n) { if (sosBar) { sosBar.remove(); sosBar = null; } document.title = baseTitle; sosLast = null; return; }
  if (!sosBar || !sosBar.isConnected) {
    sosBar = document.createElement('button');
    sosBar.style.cssText = 'position:sticky;top:0;z-index:1000;display:block;width:100%;padding:14px;border:0;background:#d92d20;color:#fff;font:900 17px Cairo,sans-serif;cursor:pointer';
    sosBar.onclick = function () { goTab('sos'); };
    app.insertBefore(sosBar, app.firstChild);
  }
  sosBar.textContent = '🚨 في ' + n + ' بلاغ طوارئ جديد! اكبس هون';
  document.title = '🚨 (' + n + ') طوارئ';
  if (r.data.last && r.data.last !== sosLast) {
    sosLast = r.data.last;
    try {
      var A = window.AudioContext || window.webkitAudioContext, ac = new A();
      for (var i = 0; i < 6; i++) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = i % 2 ? 660 : 990; o.connect(g); g.connect(ac.destination); g.gain.value = 0.25; o.start(ac.currentTime + i * 0.3); o.stop(ac.currentTime + i * 0.3 + 0.25); }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 400]); } catch (e) {}
    try { if (Notification.permission === 'granted') navigator.serviceWorker.ready.then(function (reg) { reg.showNotification('🚨 بلاغ طوارئ', { body: 'في ' + n + ' بلاغ جديد. افتح لوحة الإدارة', requireInteraction: true, tag: 'yl-sos-' + r.data.last, renotify: true, dir: 'rtl', lang: 'ar', vibrate: [400, 150, 400, 150, 400], data: { url: /admin\.html$/.test(location.pathname) ? 'admin.html' : './' } }).catch(function () {}); }); } catch (e) {}
  }
}

// مسح ملفات الحساب (صور وأوراق) قبل مسح بياناته. بس لصاحب التطبيق
async function purgeFiles(uid) {
  for (var b of ['captain-docs', 'documents', 'avatars']) {
    for (var k = 0; k < 20; k++) {
      var l = await sb.storage.from(b).list(uid, { limit: 100 });
      if (l.error) throw l.error;
      var names = (l.data || []).filter(function (f) { return f.id; }).map(function (f) { return uid + '/' + f.name; });
      if (!names.length) break;
      var d = await sb.storage.from(b).remove(names);
      if (d.error) throw d.error;
      if (!d.data || !d.data.length) throw new Error('ما في صلاحية لمسح الملفات');
    }
  }
}

// مين فاتح هلأ: بتتحدث لحالها كل 3 ثواني وهي مفتوحة
var liveT = 0;
async function liveGet() { try { var r = await sb.rpc('live_stats'); return r.error ? null : r.data; } catch (e) { return null; } }
function liveCard(box) {
  var dot = h('span', null, 'dot', box), tx = h('b', 'نشط الآن: ...', null, box); h('span', '‹', 'mut', box);
  clearInterval(liveT);
  async function go() { if (document.hidden) return; if (!box.isConnected) return clearInterval(me); var d = await liveGet(); if (!d) { if (tx.textContent === 'نشط الآن: ...') box.hidden = true; return; } box.hidden = false; tx.textContent = 'نشط الآن: ' + d.passenger + ' زبون · ' + d.captain + ' كابتن'; }
  var me = liveT = setInterval(go, 3000); go();
}
async function livePage() {
  body.innerHTML = ''; clearInterval(liveT);
  var top = h('div', null, 'row'); h('span', null, 'dot', top); var up = h('span', 'لحظة...', 'mut', top); up.style.flex = '1';
  // كبسة على أي رقم بتطلّع أسماءهم تحته، وكبسة على الاسم بتفتح حسابه
  var pick = 'passenger', D = null, g = h('div', null, 'grid2'), N = {}, B = {};
  [['passenger', 'زبون نشط'], ['captain', 'كابتن نشط'], ['online', 'كابتن متصل للطلبات'], ['on_trip', 'كابتن برحلة']].forEach(function (x) { var b = h('button', x[1], 'tile', g); b.type = 'button'; N[x[0]] = h('b', '-', null, b); B[x[0]] = b; b.onclick = function () { pick = x[0]; last = ''; paint(); }; });
  var who = h('div'), days = h('div'), last = '', lastD = '';
  function from(x) { return x.since ? 'من ' + new Date(x.since).toLocaleTimeString('ar-JO-u-nu-latn', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Amman' }) : ''; }
  function open_(t, ph) { goTab(t); var n = 0, w = setInterval(function () { var q = tab === t && body.querySelector('input'); if (q) { clearInterval(w); q.value = ph; if (q.oninput) q.oninput(); } else if (++n > 40) clearInterval(w); }, 100); }
  function list(title, L, none, say, t) { h('h3', title + ' (' + L.length + ')', null, who); var c = h('div', null, 'card', who); if (!L.length) h('div', none, 'mut', c); L.forEach(function (x) { var r = h(t && x.phone ? 'button' : 'div', null, 'row lrow', c); if (t && x.phone) { r.type = 'button'; r.onclick = function () { open_(typeof t === 'function' ? t(x) : t, x.phone); }; } var a = h('span', null, null, r); h('b', x.name, null, a); if (x.phone) { var f = h('small', x.phone, 'mut', a); f.dir = 'ltr'; } h('span', say(x), 'mut', r); }); }
  function paint() {
    var d = D; if (!d) return; Object.keys(B).forEach(function (k) { B[k].setAttribute('aria-pressed', String(k === pick)); });
    var s = JSON.stringify([pick, d.customers, d.captains, d.admin, d.cash, d.recent, Math.floor(Date.now() / 60000)]); if (s === last) return; last = s; who.innerHTML = '';
    if (pick === 'passenger') list('الزبائن النشطين الآن', d.customers, 'ما في زبون نشط الآن', function (x) { return x.state === 'trip' ? 'برحلة' : x.state === 'wait' ? 'بيستنى كابتن' : from(x); }, 'customers');
    else list({ captain: 'الكباتن النشطين الآن', online: 'الكباتن المتصلين', on_trip: 'الكباتن برحلة' }[pick], d.captains.filter(function (x) { return pick === 'captain' ? x.open : pick === 'online' ? x.online : x.trip; }), 'ما في كابتن هلأ', function (x) { return x.trip ? 'برحلة' : x.online ? (x.open ? 'متصل' : 'متصل، والتطبيق بالخلفية') : 'فاتح، بس مش متصل'; }, 'drivers');
    if (d.admin) list('تطبيق الإدارة', d.admin, 'ما حدا', from); list('تطبيق الكاش', d.cash, 'ما حدا', from);
    // اللي سكّر أو نزّل التطبيق: بيضل مبيّن ساعة
    if (d.recent) list('طلعوا قبل شوي', d.recent, 'ما حدا طلع بآخر ساعة', function (x) { var m = Math.max(0, Math.floor((Date.now() - new Date(x.seen)) / 60000)); return { passenger: 'زبون', captain: 'كابتن', cash: 'كاش' }[x.app] + ' · ' + (m < 1 ? 'هلأ' : m === 1 ? 'قبل دقيقة' : m === 2 ? 'قبل دقيقتين' : m < 11 ? 'قبل ' + m + ' دقايق' : 'قبل ' + m + ' دقيقة'); }, function (x) { return x.app === 'captain' ? 'drivers' : 'customers'; });
  }
  // كل ثانية، بس ما بيطلب طلب جديد قبل ما يرجع اللي قبله. إذا علق أكثر من 8 ثواني بيتركه
  var busy = false;
  async function go() {
    if (document.hidden || busy) return; if (!g.isConnected) return clearInterval(me);
    busy = true; var d = await Promise.race([liveGet(), new Promise(function (ok) { setTimeout(ok, 8000); })]); busy = false; if (!g.isConnected) return;
    if (!d) { up.textContent = 'ما في اتصال. الأرقام مش محدّثة'; g.style.opacity = '.45'; return; }
    g.style.opacity = ''; up.textContent = 'مباشر · آخر تحديث ' + new Date().toLocaleTimeString('ar-JO-u-nu-latn', { timeZone: 'Asia/Amman' });
    Object.keys(N).forEach(function (k) { if (N[k].textContent !== String(d[k])) N[k].textContent = d[k]; });
    D = d; paint(); var s = JSON.stringify(d.days); if (s !== lastD) { lastD = s; days.innerHTML = ''; h('h3', 'كم واحد فتح كل يوم', null, days); var c = h('div', null, 'card', days), hd = h('div', null, 'row dayr', c); ['اليوم', 'زبائن', 'كباتن'].forEach(function (x) { h('span', x, 'mut', hd); }); d.days.slice().reverse().forEach(function (x, i) { var r = h('div', null, 'row dayr', c); h('b', i ? new Date(x.day + 'T12:00:00').toLocaleDateString('ar-JO-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'numeric' }) : 'اليوم', null, r); h('b', String(x.passenger), null, r); h('b', String(x.captain), null, r); }); }
  }
  var me = liveT = setInterval(go, 1000); await go();
}

// المدراء وموظفين الكاش. كل واحد بحسابه، والمنع الحقيقي بالسيرفر
var SE = { active_trip: 'معه رحلة أو طلب شغّال هلأ. استنى لتخلص.', main_only: 'المدراء بيضيفهم وبيوقفهم صاحب التطبيق بس', email_taken: 'هالإيميل مستعمل', bad_email: 'اكتب الإيميل صح', bad_name: 'اكتب الاسم', bad_limit: 'الحد لازم يكون بين 1 و5000', bad_account: 'هالإيميل عنده حساب ما تأكد أو موقوف. خليه يأكد إيميله أول', owner_only: 'هاي للمدراء بس', self: 'ما بتقدر توقف حالك', too_many: 'وصلت أكثر عدد' };
function serr(e) { var m = (e && e.message) || ''; for (var k in SE) if (m.indexOf(k) > -1) return SE[k]; return isNet(e) ? 'ما في نت. تأكد من الاتصال' : 'ما زبط، جرّب كمان مرة'; }
async function srpc(n, a) { try { var r = await sb.rpc(n, a || {}); return r; } catch (e) { return { error: e }; } }
async function staffPage() {
  var r = await srpc('staff_list'); body.innerHTML = '';
  if (r.error) { h('p', serr(r.error), 'mut'); return; }
  var main = r.data.some(function (x) { return x.main && x.me; });
  h('button', main ? '+ ضيف مدير أو موظف كاش' : '+ ضيف موظف كاش', 'p').onclick = function () { staffAdd(main); };
  (main ? [['manager', 'المدراء'], ['cashier', 'موظفين الكاش · شحن بس']] : [['cashier', 'موظفين الكاش · شحن بس']]).forEach(function (g) {
    var L = r.data.filter(function (x) { return x.kind === g[0]; }); h('h3', g[1]); if (!L.length) h('p', 'لسا ما في', 'mut');
    L.forEach(function (x) {
      var c = h('div', null, 'card'), t = h('div', null, 'row', c); h('b', x.name + (x.me ? ' (إنت)' : ''), null, t);
      h('span', !x.active ? 'موقوف' : x.main ? 'الحساب الأساسي' : x.must_change || !x.ready ? 'لسا ما دخل' : 'شغّال', 'tag ' + (!x.active ? 't-cancelled' : x.must_change || !x.ready ? 't-pending' : 't-finished'), t);
      if (x.username) { var u = h('div', x.username, 'mut', c); u.dir = 'ltr'; u.style.textAlign = 'right'; }
      if (x.kind === 'cashier') h('div', 'اليوم قبض ' + money(x.today) + ' من حد ' + money(x.daily_limit) + ' دينار', 'mut', c);
      if (!x.can) return;
      if (x.kind === 'cashier') h('button', 'غيّر الحد', 'sm', c).onclick = async function () { var v = await ylPrompt('أكثر إشي بيشحنه باليوم (دينار)', String(+x.daily_limit)); if (v == null) return; var n = Number(v); if (!(n >= 1 && n <= 5000)) return alert(SE.bad_limit); var s = await srpc('staff_set', { p_id: x.id, p_active: null, p_limit: n }); if (s.error) return alert(serr(s.error)); show(); };
      h('button', 'ضاع موبايله؟', 'sm', c).onclick = async function () { if (!(await ylAsk('يبدأ ' + x.name + ' من جديد؟\n\nبيطلع من كل الموبايلات، وبيرجع يدخل برمز على إيميله وبيحط كلمة سر جديدة.', 'آه', 'لا'))) return; var s = await srpc('staff_reset', { p_id: x.id }); if (s.error) return alert(serr(s.error)); staffDone(x.name, x.kind, { email: x.username }); };
      h('button', x.active ? 'إيقاف' : 'رجّعه', 'sm ' + (x.active ? 'no' : 'ok'), c).onclick = async function () { if (!(await ylAsk(x.active ? 'توقف ' + x.name + '؟ بيطلع فوراً وما بيقدر يشحن ولا يدخل.' : 'ترجّع ' + x.name + '؟', 'آه', 'لا'))) return; var s = await srpc('staff_set', { p_id: x.id, p_active: !x.active, p_limit: null }); if (s.error) return alert(serr(s.error)); show(); };
    });
  });
}
function staffAdd(main) {
  body.innerHTML = ''; var kind = 'cashier', c = h('div', null, 'card');
  function fld(l, ph, v) { var b = h('label', l, 'f', c), i = h('input', null, null, c); i.placeholder = ph; i.value = v || ''; i.setAttribute('aria-label', l); return i; }
  var gl = h('label', 'شو شغله؟', 'f', c), g = h('div', null, 'grid2', c), bs = [['manager', 'مدير'], ['cashier', 'كاش']].map(function (k) { var b = h('button', k[1], '', g); b.type = 'button'; b.onclick = function () { kind = k[0]; paint(); }; return [k[0], b]; });
  var nm = fld('الاسم أو نقطة البيع', 'مثلاً: أحمد، أو دكان النور'), us = fld('إيميله', 'ahmad@gmail.com'); us.type = 'email'; us.dir = 'auto';
  var lb = h('label', 'أكثر إشي بيشحنه باليوم (دينار)', 'f', c), lim = h('input', null, null, c); lim.inputMode = 'numeric'; lim.value = '100'; lim.setAttribute('aria-label', 'الحد اليومي');
  var info = h('p', '', 'mut', c), er = h('p', '', 'mut', c); er.style.color = '#B00618'; er.setAttribute('role', 'alert');
  function paint() { bs.forEach(function (b) { var on = b[0] === kind; b[1].className = on ? 'ok' : ''; b[1].setAttribute('aria-pressed', String(on)); }); lb.hidden = lim.hidden = kind !== 'cashier'; lb.style.display = lim.style.display = kind === 'cashier' ? '' : 'none'; info.textContent = kind === 'cashier' ? 'بيشحن وبيعمل كود كليك بس. ما بيخصم، ولا بيشوف زبائن أو أسعار أو دخل.' : '⚠️ بيقدر على كل إشي متلك: الأسعار والمحافظ والحذف وموظفين الكاش. بس ما بيضيف مدراء ولا بيوقفهم. ضيف بس حدا بتثق فيه.'; }
  if (!main) { gl.remove(); g.remove(); }
  paint();
  var b = h('button', 'ضيفه', 'p', c); b.onclick = async function () {
    er.textContent = ''; if (nm.value.trim().length < 2) return void (er.textContent = SE.bad_name);
    if (kind === 'manager' && !(await ylAsk(nm.value.trim() + ' رح يصير مدير بكل الصلاحيات. متأكد؟', 'آه', 'لا'))) return;
    b.disabled = true; var q = { p_name: nm.value.trim(), p_username: us.value.trim(), p_kind: kind, p_limit: kind === 'cashier' ? Number(lim.value) || 0 : 100 }, s = await srpc('staff_add', q);
    // حساب موجود: ما بيتغيّر إشي قبل ما يوافق
    if (s.error && /has_account/.test(s.error.message || '')) { if (!(await ylAsk(q.p_username + '\n\nهالإيميل عنده حساب زبون أو كابتن. إذا كمّلت بتتغيّر كلمة سره وبيطلع من التطبيق. متأكد إنه إيميل ' + q.p_name + '؟', 'آه، إيميله', 'لا'))) { b.disabled = false; return; } q.p_link = true; s = await srpc('staff_add', q); }
    b.disabled = false;
    if (s.error) return void (er.textContent = serr(s.error)); staffDone(nm.value.trim(), kind, s.data);
  };
  h('button', 'رجوع', '').onclick = show;
}
function staffDone(name, kind, d) {
  body.innerHTML = ''; var c = h('div', null, 'card'), url = 'https://admin.rooridejo.com/' + (kind === 'cashier' ? 'topup/' : ''); c.style.textAlign = 'center';
  h('h3', '✅ انضاف ' + name, null, c); var m = h('div', d.email, null, c); m.dir = 'ltr'; m.style.cssText = 'font-size:20px;font-weight:800;overflow-wrap:anywhere';
  h('p', 'ابعتله الرابط، وهو بيحط كلمة السر من عنده. ما حدا بيعرفها غيره، ولا إنت.', 'mut', c);
  if (d.linked) h('p', '⚠️ كان عنده حساب عنا بنفس الإيميل، فطلع منه. بيرجع يدخل بالكلمة الجديدة.', 'mut', c);
  var t = 'أهلاً ' + name + '، انضفت على RooRide ' + (kind === 'cashier' ? 'كاش' : 'إدارة') + ' ✅\n\n1. افتح: ' + url + '\n2. اكبس "أول مرة؟ أو نسيت كلمة السر"\n3. اكتب إيميلك: ' + d.email + '\n4. بيوصلك رمز على إيميلك، اكتبه، وحط كلمة سر من عندك\n5. اربط تطبيق Google Authenticator (مرة وحدة)\n\nلا تعطي كلمة السر ولا الرمز لحدا.';
  h('button', 'ابعته واتساب', 'p', c).onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); };
  h('button', 'انسخ الرسالة', '', c).onclick = async function () { try { await navigator.clipboard.writeText(t); ylToast('انتسخت'); } catch (e) { alert(t); } };
  h('button', 'رجوع للموظفين', '').onclick = show;
}

// حذف كابتن نهائياً. الإيقاف غير: حسابه بيضل بس ما بيشتغل
function delCaptain(x, box, load) {
  var act = h('button', 'حذف', 'sm red', box), more = h('div', null, 'acts', box); more.hidden = true; act.setAttribute('aria-expanded', 'false');
  act.onclick = function () { more.hidden = !more.hidden; act.setAttribute('aria-expanded', String(!more.hidden)); };
  var b = h('button', '🗑️ حذف حساب الكابتن', 'sm no', more), bal = +x.balance || 0;
  b.onclick = async function () {
    if (bal > 0) { if (await ylAsk('إله رصيد ' + money(bal) + ' دينار بالمحفظة. رجّعله ياه وصفّر رصيده أول، وبعدها احذفه.', 'صفّر رصيده', 'لا')) goTab('cash', { captain_id: x.auth_id, name: x.name, phone: x.phone, car_type: x.car_type, plate: x.plate, balance: bal, approval: x.approval }); return; }
    if (!(await ylAsk('حذف حساب الكابتن ' + (x.name || '') + ' ' + (x.phone || '') + ' نهائياً؟\n\nاسمه ورقمه وسيارته وأوراقه بينمسحوا وما بيرجعوا. وإذا عنده حساب زبون بنفس الدخول، بينمسح كمان.' + (bal < 0 ? '\n\n⚠️ عليه إلك ' + money(-bal) + ' دينار. تأكد إنك أخذتهم.' : '') + (x.approval === 'suspended' ? '\n\n⚠️ هالكابتن موقوف. إذا حذفته بيقدر يسجّل من جديد.' : ''), 'احذف', 'لا'))) return;
    b.disabled = true; var u; try { u = await sb.rpc('owner_delete_captain', { p_auth: x.auth_id }); } catch (e) { u = { error: { message: String(e) } }; } b.disabled = false;
    if (u.error) { var m = u.error.message || ''; return alert(/has_balance/.test(m) ? 'إله رصيد بالمحفظة. صفّره أول.' : /active_trip/.test(m) ? 'معه رحلة شغّالة، أو طلب. استنى لتخلص.' : /owner_only/.test(m) ? 'هاي لصاحب التطبيق بس' : /is_admin/.test(m) ? 'هاد حساب إدارة، ما بينحذف.' : 'ما انحذف. جرّب كمان مرة'); }
    try { await purgeFiles(x.auth_id); } catch (e) { await alert('الحساب انحذف، بس أوراقه ما انمسحت. امسحها من "طلبات حذف".'); }
    ylToast('انحذف حساب الكابتن'); load();
  };
}

var cache = null, pushDraft = null;
async function overview() {
  var r = await sb.rpc('admin_overview');
  if (r.error) throw r.error;
  return cache = r.data;
}

async function show(quiet) {
  if (!quiet) { body.innerHTML = ''; h('p', 'جاري التحميل...', 'mut'); }
  try { await PAGES[tab](); }
  catch (e) { body.innerHTML = ''; h('p', 'صار خطأ: ' + (e.message || e)); }
}

var PAGES = {
  home: async function () {
    var d = await overview(), ps = await sb.rpc('admin_phone_signup').then(function (x) { return x.data; }, function () { return null; });
    body.innerHTML = '';
    var cm = d.today.commission != null ? d.today.commission : null, inc = h('div', null, 'card inc'); h('span', 'دخلك اليوم', null, inc);
    h('b', money(cm != null ? cm : (Number(d.today.revenue) || 0) * d.commission_percent / 100), null, inc); h('i', ' دينار', null, inc); h('div', 'من رحلات قيمتها ' + money(d.today.revenue) + ' دينار · عمولتك ' + d.commission_percent + '%', null, inc);
    if (window.adminRole === 'owner') { var qk = h('div', null, 'grid2'); [['charge', 'شحن كابتن', 'cash'], ['code', 'كود كليك', 'tag']].forEach(function (x) { var b = h('button', null, 'card quick2', qk); b.type = 'button'; b.append(ico(x[2], 26), x[1]); b.onclick = function () { goTab('cash', x[0]); }; }); }
    if (window.adminRole === 'owner') { var lv = h('button', null, 'card livec'); lv.type = 'button'; lv.onclick = function () { goTab('live'); }; liveCard(lv); }
    var t = h('div', null, 'grid2');
    [['الطلبات اليوم', d.today.orders], ['خلصت', d.today.finished], ['انلغت', d.today.cancelled], ['كباتن متصلين', d.online_drivers]].forEach(function (x) { var b = h('div', x[0], 'tile', t); h('b', String(x[1]), null, b); });
    if (ps) { // تسجيل رقم الشريحة: عدّاد وزر توقيف
      var pc = h('div', null, 'card'); h('b', '📞 تسجيل بالرقم: ' + (ps.on ? 'شغّال' : 'متوقف'), null, pc);
      h('div', 'آخر 24 ساعة: ' + ps.ok + ' من ' + ps.max + ' · مرفوض: ' + ps.no + (ps.ok >= 20 ? ' ⚠️ أكثر من العادة' : ''), 'mut', pc);
      if (ps.on) h('button', 'وقّف التسجيل بالرقم', 'sm no', pc).onclick = async function () {
        if (!(await ylAsk('توقف التسجيل بالرقم؟\nاللي عندهم حساب بيضلوا يدخلوا عادي، والجداد بيسجّلوا بالإيميل. الترجيع بدو المطوّر.'))) return;
        var u = await sb.rpc('owner_stop_phone_signup'); if (u.error) return alert(/owner_only/.test(u.error.message) ? 'هاي لصاحب التطبيق بس' : 'ما زبط، جرّب كمان مرة');
        show();
      };
    }
    if (d.pending_drivers > 0) {
      var go = h('button', '⏳ في ' + d.pending_drivers + ' كابتن بانتظار موافقتك', 'p');
      go.onclick = function () { goTab('drivers'); };
    }
    var low = (d.drivers || []).filter(function (x) { return x.rating != null && +x.rating < 3.5; });
    if (low.length) { var lw = h('button', '⚠️ في ' + low.length + ' كابتن تقييمه تحت 3.5', 'p'); lw.style.background = '#b91c1c'; lw.onclick = function () { goTab('drivers'); }; }
    h('button', '⬇️ تنزيل آخر الطلبات (Excel)', 'sm', body).onclick = function () {
      var rows = [['التاريخ', 'الحالة', 'من', 'إلى', 'السعر', 'الزبون', 'الكابتن', 'سبب الإلغاء']];
      (d.recent || []).forEach(function (o) { rows.push([new Date(o.at).toLocaleString('sv-SE', { timeZone: 'Asia/Amman' }).slice(0, 16), ST[o.status] || o.status, o.pickup_name, o.dest_name, o.price, o.customer, o.driver, o.cancel_reason]); });
      var csv = '\ufeff' + rows.map(function (r) { return r.map(function (v) { v = v == null ? '' : typeof v === 'string' && /^[=+\-@\t]/.test(v) ? "'" + v : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'orders-' + new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Amman' }) + '.csv'; a.click();
    };
    h('a', '📞 طلب لزبون بالتلفون', 'sm', body).href = /rooridejo\.com/.test(location.host) ? 'https://rooridejo.com/customer/' : '../customer/';
    h('p', 'افتح تطبيق الزبون بحساب الإدارة، حدد المكان، واكبس "ملاحظة للكابتن أو طلب لشخص ثاني"، واختار "الطلب لشخص تاني" واكتب اسمه ورقمه.', 'mut');
    h('h3', 'شغّال هلأ (' + d.live.length + ')');
    if (!d.live.length) h('p', 'ما في طلبات شغّالة', 'mut');
    d.live.forEach(function (o) { orderCard(o, true); });
    h('p', 'بتتحدث لحالها كل 15 ثانية', 'mut');
  },
  orders: async function () {
    var d = await overview();
    body.innerHTML = '';
    h('h3', 'آخر 40 طلب');
    d.recent.forEach(function (o) { orderCard(o); });
  },
  drivers: async function () {
    var d = await overview();
    body.innerHTML = '';
    var stats = {}; d.drivers.forEach(function (x) { stats[x.id] = x; });
    h('p', 'الأرقام (دخل وعمولة) لآخر 30 يوم. العمولة محسوبة على نسبة ' + d.commission_percent + '%', 'mut');
    var tools = h('div', null, 'row'); tools.style.cssText = 'gap:8px;flex-wrap:wrap';
    var q = h('input', null, null, tools); q.placeholder = 'دوّر بالاسم، الرقم، الإيميل أو النمرة'; q.style.flex = '1';
    var sel = h('select', null, null, tools);
    [['all', 'الكل'], ['pending', 'بانتظار المراجعة'], ['approved', 'مقبولين'], ['online', 'متصلين هلأ'], ['suspended', 'موقوفين'], ['rejected', 'مرفوضين']].forEach(function (o) { var op = h('option', o[1], null, sel); op.value = o[0]; });
    var list = h('div');
    async function load() {
      list.innerHTML = '';
      var r = await sb.rpc('admin_captains', { p_q: q.value.trim() || null }), rich = !r.error && Array.isArray(r.data);
      if (!rich) r = await sb.from('drivers').select('*'); // قبل تطبيق الدالة الجديدة
      if (r.error) { h('p', r.error.message, null, list); return; }
      var rank = function (x) { return x.approval === 'pending' ? 0 : x.approval === 'approved' ? 1 : 2; };
      var qq = rich ? '' : q.value.trim().toLowerCase();
      var rows = r.data.filter(function (x) { var f = sel.value; return (!qq || [x.name, x.first_name, x.last_name, x.phone, x.plate].join(' ').toLowerCase().indexOf(qq) > -1) && (f === 'all' || (f === 'online' ? x.online || x.status === 'available' : x.approval === f)); });
      rows = rows.filter(function (x) { return !/^deleted-/.test(x.phone || ''); }); rows.sort(function (a, b) { return rank(a) - rank(b); });
      h('p', rows.length + ' كابتن', 'mut', list);
      for (var x of rows) {
        var box = await driverCard(x, stats[x.id], d.commission_percent, list);
        if (rich) {
          var inf = h('div', '📧 ' + (x.email || '-') + ' · سجّل: ' + fmtDay(x.created_at) + ' · آخر دخول: ' + fmtDay(x.last_login), 'mut');
          var inf2 = h('div', 'كل الرحلات: ' + x.trips + ' · التقييم: ' + (x.rating != null ? x.rating + ' ⭐' : '-') + ' · الرصيد: ' + money(x.balance) + (x.online ? ' · 🟢 متصل هلأ' : ''), 'mut');
          box.insertBefore(inf2, box.children[2] || null); box.insertBefore(inf, inf2);
          (function (x, box) { var rb = h('button', '🔑 رابط تغيير كلمة السر', 'sm', box); rb.onclick = function () { sendReset(x.email, true, rb); }; if (window.adminRole === 'owner' && x.auth_id) delCaptain(x, box, load); })(x, box);
        }
      }
      if (!rows.length) h('p', 'ما في كباتن', 'mut', list);
    }
    var t; q.oninput = function () { clearTimeout(t); t = setTimeout(load, 400); }; sel.onchange = load;
    load();
  },
  customers: async function () {
    body.innerHTML = '';
    var q = h('input'); q.placeholder = 'دوّر بالاسم، الرقم أو الإيميل';
    var list = h('div');
    async function load() {
      list.innerHTML = '';
      var r = await sb.rpc('admin_customers', { p_q: q.value.trim() || null });
      if (r.error) { h('p', r.error.message, null, list); return; }
      var same = {}, sp = await sb.rpc('admin_same_phone').then(function (x) { return x; }, function () { return {}; });
      (sp.data || []).forEach(function (x) { same[x.auth_id] = x; });
      r.data = r.data.filter(function (c) { return !(/^(deleted-|$)/.test(c.phone || '') && /@deleted\.invalid$/.test(c.email || '')); }); // المحذوفين ما بيبيّنوا
      h('p', r.data.length + ' زبون', 'mut', list);
      r.data.forEach(function (c) {
        var box = h('div', null, 'card', list);
        var top = h('div', null, 'row', box);
        h('b', c.name || '-', null, top);
        if (c.blocked) h('span', 'موقوف', 'tag t-cancelled', top);
        var sm = !c.blocked && same[c.auth_id];
        if (sm) h('span', sm.allowed ? 'مسموح' : 'ممنوع يطلب', 'tag ' + (sm.allowed ? 't-finished' : 't-cancelled'), top);
        h('div', 'الرقم: ' + (c.phone || '-') + (c.email ? ' · 📧 ' + c.email : '') + ' · سجّل: ' + when(c.created_at) + (c.last_login ? ' · آخر دخول: ' + fmtDay(c.last_login) : ''), 'mut', box);
        h('div', 'طلبات: ' + c.orders + ' · منتهية: ' + c.finished + ' · ملغاة: ' + c.cancelled + (c.rating != null ? ' · تقييم الكباتن إلو: ' + c.rating + ' ⭐' : ''), 'mut', box);
        if (sm) (function (c, sm) {
          h('div', (sm.asked ? '📱 نفس موبايل حساب طلب الحذف ولسا ما انمسح: ' : '📱 نفس موبايل الموقوف: ') + sm.other + (sm.allowed ? '. إنت سمحتله يطلب.' : '. ما بيقدر يطلب.'), 'mut', box);
          h('button', sm.allowed ? 'رجّع المنع' : 'اسمحله يطلب', 'sm ' + (sm.allowed ? 'no' : 'ok'), box).onclick = async function () {
            if (!sm.allowed && !(await ylAsk('تسمح لـ' + (c.name || 'هالزبون') + ' يطلب، مع إنه من نفس موبايل ' + sm.other + '؟\nمناسب إذا الموبايل مشترك بين العيلة أو انباع لحدا ثاني.'))) return;
            var u = await sb.rpc('admin_allow_phone', { p_auth: c.auth_id, p_ok: !sm.allowed });
            if (u.error) return alert(/owner_only/.test(u.error.message) ? 'هاي لصاحب التطبيق بس' : 'ما زبط، جرّب كمان مرة');
            load();
          };
        })(c, sm);
        (function (c, box) {
          var tb = h('button', '🧾 سجل رحلاته', 'sm', box), tl = null;
          tb.onclick = async function () {
            if (tl) { tl.remove(); tl = null; return; }
            tl = h('div', 'عم نجيب...', 'mut', box); box.insertBefore(tl, tb.nextSibling);
            var x = await sb.rpc('admin_customer_trips', { p_customer: c.id });
            tl.textContent = '';
            if (x.error) { tl.textContent = 'ما قدرنا نجيب الرحلات'; return; }
            if (!x.data.length) { tl.textContent = 'ما في رحلات'; return; }
            x.data.forEach(function (t) {
              var it = h('div', null, null, tl); it.style.cssText = 'padding:6px 0;border-bottom:1px solid var(--line)';
              h('div', fmtDay(t.at) + ' · ' + (ST[t.status] || t.status) + (t.price != null && t.status !== 'cancelled' ? ' · ' + money((+t.price || 0) - (+t.discount || 0)) : ''), null, it);
              h('div', (t.pickup_name || '-') + ' ← ' + (t.dest_name || 'بدون وجهة') + (t.driver ? ' · الكابتن: ' + t.driver : '') + (t.cancel_reason ? ' · ' + t.cancel_reason : ''), 'mut', it);
            });
          };
          var nb = h('button', 'شو كتبوا عنه الكباتن', 'sm', box), nl = null;
          nb.onclick = async function () {
            if (nl) { nl.remove(); nl = null; return; }
            var me = nl = h('div', 'عم نجيب...', 'mut', box); box.insertBefore(nl, nb.nextSibling);
            var x = await sb.rpc('admin_ratings', { p_by: 'captain', p_customer: c.id });
            me.textContent = '';
            if (x.error) { me.textContent = 'ما قدرنا نجيب التقييمات'; return; }
            if (!x.data.length) { me.textContent = 'ما حدا من الكباتن قيّمه لسا'; return; }
            x.data.forEach(function (t) { var it = h('div', null, null, me); it.style.cssText = 'padding:8px 0;border-bottom:1px solid var(--line)'; rateRow(t, it, false); });
          };
          if (c.email) { var rb = h('button', '🔑 رابط تغيير كلمة السر', 'sm', box); rb.onclick = function () { sendReset(c.email, false, rb); }; }
          else if (c.auth_id) h('button', '🔑 كلمة سر مؤقتة', 'sm', box).onclick = async function () {
            if (!(await ylAsk('حكيت مع صاحب الرقم ' + (c.phone || '') + ' وتأكدت إنه هو؟ كلمة سره القديمة بتبطل، وبيطلع من موبايله.'))) return;
            var tp = await sb.rpc('owner_temp_password', { p_auth: c.auth_id });
            alert(tp.error ? 'ما زبطت: ' + (/owner_only/.test(tp.error.message) ? 'هاي لصاحب التطبيق بس' : 'جرّب كمان مرة') : 'كلمة السر المؤقتة:\n' + tp.data + '\n\nاعطيه ياها، وخليه يغيّرها من حسابه.');
          };
        })(c, box);
        var act = h('button', 'إجراءات', 'sm red', box), more = h('div', null, 'acts', box); more.hidden = true; act.setAttribute('aria-expanded', 'false'); act.onclick = function () { more.hidden = !more.hidden; act.setAttribute('aria-expanded', String(!more.hidden)); };
        var b = h('button', c.blocked ? 'فك الإيقاف' : 'إيقاف الحساب', 'sm ' + (c.blocked ? 'ok' : 'no'), more);
        b.onclick = async function () {
          if (!(await ylAsk((c.blocked ? 'فك الإيقاف عن ' : 'إيقاف ') + (c.name || 'الزبون') + '؟' + (c.blocked ? '' : '\nوأي حساب جديد من نفس موبايله ما بيقدر يطلب.')))) return;
          var u = await sb.rpc('admin_set_customer_blocked', { p_id: c.id, p_blocked: !c.blocked });
          if (u.error) return alert(u.error.message);
          load();
        };
        // حذف نهائي، وبيقدر يسجّل من جديد بنفس الرقم أو الإيميل. الإيقاف غير: الحساب بيضل بس ما بيطلب
        if (c.auth_id) { var db = h('button', '🗑️ حذف الحساب', 'sm no', more); db.onclick = async function () {
          if (!(await ylAsk('حذف حساب ' + (c.name || 'الزبون') + ' ' + (c.phone || c.email || '') + ' نهائياً؟\n\nاسمه ورقمه وإيميله بينمسحوا وما بيرجعوا، وبيقدر يعمل حساب جديد بنفس الرقم أو الإيميل.' + (c.blocked ? '\n\n⚠️ هالحساب موقوف. إذا حذفته بيقدر يرجع يسجّل، وبينفك المنع عن موبايله كمان.' : ''), 'احذف', 'لا'))) return;
          db.disabled = true;
          var u; try { u = await sb.rpc('owner_delete_customer', { p_auth: c.auth_id }); } catch (e) { u = { error: { message: String(e) } }; }
          db.disabled = false;
          if (u.error) { var m = u.error.message || ''; return alert(/has_balance/.test(m) ? 'عنده رصيد بالمحفظة. رجّعله ياه أو صفّره أول.' : /active_trip/.test(m) ? 'عنده طلب أو رحلة شغّالة. استنى لتخلص.' : /owner_only/.test(m) ? 'هاي لصاحب التطبيق بس' : /is_driver/.test(m) ? 'هاد مسجّل ككابتن كمان، فما بينحذف من هون.' : /is_admin/.test(m) ? 'هاد حساب إدارة، ما بينحذف.' : 'ما زبط، جرّب كمان مرة'); }
          try { await purgeFiles(c.auth_id); } catch (e) { alert('الحساب انحذف، بس صورته ما انمسحت. امسحها من "طلبات حذف".'); }
          ylToast('انحذف الحساب'); load();
        }; }
      });
    }
    var t; q.oninput = function () { clearTimeout(t); t = setTimeout(load, 400); };
    load();
  },
  // كل التقييمات والملاحظات بمكان واحد: الزباين عن الكباتن، والكباتن عن الزباين
  ratings: async function () {
    body.innerHTML = '';
    h('h3', 'التقييمات والملاحظات');
    var by = h('select'); by.setAttribute('aria-label', 'مين كتب');
    [['', 'الكل'], ['passenger', 'الزباين عن الكباتن'], ['captain', 'الكباتن عن الزباين']].forEach(function (o) { h('option', o[1], null, by).value = o[0]; });
    var fl = h('div', null, 'row'); fl.style.justifyContent = 'flex-start';
    var on = { p_low: false, p_notes: false }, list = h('div'), run = 0;
    [['p_low', '3 نجوم وأقل'], ['p_notes', 'فيها ملاحظة']].forEach(function (f) {
      var b = h('button', f[1], 'sm', fl); b.style.margin = '0'; b.style.minHeight = '40px'; b.setAttribute('aria-pressed', 'false');
      b.onclick = function () { on[f[0]] = !on[f[0]]; b.className = on[f[0]] ? 'sm ok' : 'sm'; b.setAttribute('aria-pressed', String(on[f[0]])); load(); };
    });
    by.onchange = function () { load(); };
    async function load(before, more) {
      var me = ++run; if (!before) { list.innerHTML = ''; h('p', 'عم نجيب...', 'mut', list); }
      var r = await sb.rpc('admin_ratings', { p_by: by.value || null, p_low: on.p_low, p_notes: on.p_notes, p_before: before || null });
      if (me !== run) return; // غيّر الفلتر قبل ما يوصل الجواب
      if (!before) list.innerHTML = ''; if (more) more.remove();
      if (r.error) { h('p', window.ylErr ? ylErr(r.error) : r.error.message, null, list); return; }
      if (!before && !r.data.length) { h('p', on.p_low || on.p_notes || by.value ? 'ما في تقييمات بهالاختيار' : 'ما في تقييمات لسا', 'mut', list); return; }
      r.data.forEach(function (x) { rateRow(x, h('div', null, 'card', list), true); });
      if (r.data.length === 50) { var m = h('button', 'أقدم', null, list); m.onclick = function () { m.disabled = true; load(r.data[49].at, m); }; }
    }
    await load();
  },
  complaints: async function () {
    var r = await sb.rpc('admin_complaints');
    if (r.error) throw r.error;
    body.innerHTML = '';
    var open = r.data.filter(function (x) { return x.status === 'open'; }).length;
    h('h3', 'الشكاوي (' + open + ' مفتوحة)');
    if (!r.data.length) h('p', 'ما في شكاوي 👍', 'mut');
    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', x.kind, null, top);
      h('span', x.status === 'open' ? 'مفتوحة' : 'مسكّرة', 'tag ' + (x.status === 'open' ? 't-pending' : 't-finished'), top);
      h('div', (x.app === 'captain' ? 'كابتن: ' : 'زبون: ') + (x.who || '-') + (x.phone ? ' (' + x.phone + ')' : '') + ' · ' + when(x.at) + ' · رقم ' + x.id, 'mut', c);
      h('div', x.body, null, c).style.whiteSpace = 'pre-wrap';
      if (x.admin_note) h('div', 'الرد: ' + x.admin_note, 'mut', c);
      if (x.status === 'open') {
        var n = h('input', null, null, c); n.placeholder = 'الرد للزبون (اختياري)'; n.style.cssText = 'width:100%;margin-top:8px';
        h('button', 'تسكير الشكوى', 'sm ok', c).onclick = async function () {
          var u = await sb.rpc('admin_close_complaint', { p_id: x.id, p_note: n.value });
          if (u.error) return alert(u.error.message); show();
        };
      }
    });
  },
  news: async function () {
    var r = await sb.from('announcements').select('*').order('at', { ascending: false }).limit(50);
    if (r.error) throw r.error;
    body.innerHTML = '';
    h('h3', 'إعلان جديد');
    var f = h('div', null, 'card');
    var aud = h('select', null, null, f);
    [['all', 'للكل'], ['passenger', 'للزبائن بس'], ['captain', 'للكباتن بس']].forEach(function (o) { var e = h('option', o[1], null, aud); e.value = o[0]; });
    var t = h('input', null, null, f); t.placeholder = 'العنوان'; t.maxLength = 80; t.style.cssText = 'display:block;width:100%;margin:8px 0';
    var b = h('textarea', null, null, f); b.placeholder = 'النص'; b.maxLength = 500; b.style.cssText = 'display:block;width:100%;min-height:70px';
    h('button', 'نشر الإعلان', 'p', f).onclick = async function () {
      if (!t.value.trim()) return alert('اكتب عنوان');
      var u = await sb.from('announcements').insert({ audience: aud.value, title: t.value.trim(), body: b.value.trim() || null });
      if (u.error) return alert(u.error.message); show();
    };
    h('h3', 'الإعلانات');
    if (!r.data.length) h('p', 'ما في إعلانات', 'mut');
    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', x.title, null, top); h('span', x.active ? 'شغّال' : 'موقف', 'tag ' + (x.active ? 't-finished' : 't-cancelled'), top);
      h('div', ({ all: 'للكل', passenger: 'للزبائن', captain: 'للكباتن' })[x.audience] + ' · ' + when(x.at), 'mut', c);
      if (x.body) h('div', x.body, null, c);
      h('button', x.active ? 'وقّف الإعلان' : 'رجّعه', 'sm', c).onclick = async function () {
        var u = await sb.from('announcements').update({ active: !x.active }).eq('id', x.id);
        if (u.error) return alert(u.error.message); show();
      };
    });
  },
  deletions: async function () {
    var r = await sb.from('deletion_requests').select('*').order('at', { ascending: false }).limit(100);
    if (r.error) throw r.error;
    body.innerHTML = '';
    h('h3', 'طلبات حذف الحساب');
    h('p', 'الحساب بيتوقف لحاله لما يطلب. خلال 30 يوم اكبس "امسح بياناته": بينشال الاسم والرقم والإيميل والأوراق والأماكن المحفوظة. الرحلات والمبالغ بتضل للحسابات بدون اسم.', 'mut');
    if (!r.data.length) h('p', 'ما في طلبات', 'mut');
    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', x.app === 'captain' ? 'كابتن' : 'زبون', null, top); h('span', x.done ? 'تم' : 'بانتظار', 'tag ' + (x.done ? 't-finished' : 't-pending'), top);
      var days = Math.floor((Date.now() - new Date(x.at).getTime()) / 86400000);
      var left = 30 - days;
      h('div', when(x.at) + (x.done ? '' : ' · ' + (left <= 0 ? '⚠️ فات الوقت!' : 'ضايل ' + left + ' يوم')) + ' · user: ' + x.user_id + (x.reason ? ' · السبب: ' + x.reason : ''), 'mut', c);
      if (!x.done) h('button', 'امسح بياناته', 'sm ok', c).onclick = async function () {
        if (!(await ylAsk('أكيد؟ معلومات هالحساب وصوره وأوراقه بتنمسح وما بترجع.'))) return;
        var u = await sb.rpc('admin_purge_account', { p_request: x.id });
        if (u.error) return alert(/has_balance/.test(u.error.message) ? 'عنده رصيد بالمحفظة — تواصل معه أول' : /active_trip/.test(u.error.message) ? 'عنده رحلة شغّالة — لازم تخلص أول' : /owner_only/.test(u.error.message) ? 'هاي بس لصاحب التطبيق' : 'ما زبط: ' + u.error.message);
        try { await purgeFiles(x.user_id); } catch (e) { alert('البيانات انمسحت بس الصور ما انمسحت: ' + (e.message || e)); }
        show();
      };
      if (x.done) h('button', 'امسح الصور', 'sm', c).onclick = async function () {
        try { await purgeFiles(x.user_id); alert('انمسحت'); } catch (e) { alert('ما زبطت: ' + (e.message || e)); }
      };
    });
  },
  map: async function () {
    body.innerHTML = '';
    h('h3', 'الكباتن هلأ');
    var info = h('p', 'جاري التحميل...', 'mut');
    var box = h('div'); box.style.cssText = 'height:65vh;border-radius:16px;overflow:hidden';
    if (!window.L) {
      await new Promise(function (ok) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'vendor/leaflet.css'; document.head.appendChild(l); var sc = document.createElement('script'); sc.src = 'vendor/leaflet.js'; sc.onload = ok; document.head.appendChild(sc); });
    }
    var m = L.map(box).fitBounds([[32.46, 35.76], [32.64, 36.03]]); m.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    var layer = L.layerGroup().addTo(m), first = true;
    async function paint() {
      if (tab !== 'map') return clearInterval(mapT);
      var r = await sb.rpc('admin_live_drivers'); if (r.error) { info.textContent = r.error.message; return; }
      layer.clearLayers(); var pts = [];
      var n = { trip: 0, on: 0, off: 0 };
      r.data.forEach(function (d) {
        var k = d.on_trip ? 'trip' : d.status === 'available' && d.seen_s < 180 ? 'on' : 'off'; n[k]++;
        var col = k === 'trip' ? '#f5a623' : k === 'on' ? '#087443' : '#888';
        L.circleMarker([d.lat, d.lng], { radius: 8, color: '#000', weight: 1, fillColor: col, fillOpacity: .95 })
          .bindPopup(popTxt([d.name || 'كابتن', d.phone || '', (k === 'trip' ? 'برحلة' : k === 'on' ? 'متصل' : 'غير متصل') + ' · آخر موقع قبل ' + Math.round(d.seen_s / 60) + ' د'])).addTo(layer);
        pts.push([d.lat, d.lng]);
      });
      info.textContent = '🟢 متصل: ' + n.on + ' · 🟠 برحلة: ' + n.trip + ' · ⚪ غير متصل: ' + n.off + ' (بيتحدث كل 20 ثانية)';
      if (first && pts.length) { m.fitBounds(pts, { padding: [30, 30], maxZoom: 14 }); first = false; }
    }
    var mapT = setInterval(paint, 20000); paint();
    setTimeout(function () { m.invalidateSize(); }, 200);
  },
  wallets: async function () {
    var r = await sb.rpc('admin_wallets');
    if (r.error) throw r.error;
    var ws = await sb.from('app_config').select('value').eq('key', 'wallet_stop').maybeSingle();
    var stop = ws.data && ws.data.value !== '' ? +ws.data.value : null;
    body.innerHTML = '';
    h('h3', 'محافظ الكباتن');
    h('p', 'الكابتن بيدفعلك وإنت بتشحنله هون، والعمولة بتنخصم من رصيده لحالها آخر كل رحلة.' + (stop == null ? '' : ' لما رصيده يصير ' + money(stop) + ' أو أقل ما بيوصله طلبات.'), 'mut');
    var tot = r.data.reduce(function (a, x) { return a + (+x.balance < 0 ? -x.balance : 0); }, 0);
    h('p', 'المجموع اللي على الكباتن: ' + money(tot));
    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', (x.name || 'كابتن') + (x.phone ? ' · ' + x.phone : ''), null, top);
      var bl = h('b', money(x.balance), null, top); bl.style.color = +x.balance < 0 ? '#B42318' : '#087443';
      if (stop != null && +x.balance <= stop) h('span', 'موقوف: ما بيوصله طلبات', 'tag t-cancelled', c);
      if (x.last_topup) h('div', 'آخر شحن: ' + when(x.last_topup), 'mut', c);
      // الشحن من مكان واحد بس، حتى عملية معلّقة ما تنعاد من شاشة ثانية
      if (window.adminRole === 'owner') h('button', 'شحن أو خصم', 'sm ok', c).onclick = function () { goTab('cash', x); };
    });
    if (!r.data.length) h('p', 'ما في كباتن', 'mut');
  },
  mfa: async function () { await mfaSetup(); },
  staff: async function () { await staffPage(); },
  texts: async function () { body.innerHTML = ''; h('p', 'اكبس على أي كلام لتعدّله. التعديل بيوصل للتطبيقات لحاله.', 'mut'); await rrTexts(sb, h('div'), h, ylAsk); },
  live: async function () { await livePage(); },
  cash: async function () { body.innerHTML = ''; rrCash(sb, h('div'), cashTab); },
  more: async function () {
    body.innerHTML = ''; var g = h('div', null, 'grid3'), own = window.adminRole === 'owner';
    [['cash', 'شحن', 'cash'], ['wallets', 'المحافظ', 'wal'], ['promos', 'أكواد الخصم', 'tag'], ['settings', 'الأسعار', 'gear'], ['map', 'الخريطة', 'map'], ['ratings', 'التقييمات', 'star'], ['cancels', 'الإلغاءات', 'x'], ['push', 'الإشعارات', 'bell'], ['news', 'الإعلانات', 'mega'], ['complaints', 'الشكاوي', 'chat'], ['sos', 'الطوارئ', 'sos'], ['live', 'مين نشط الآن', 'live'], ['staff', 'الموظفين', 'user'], ['texts', 'نصوص التطبيق', 'edit'], ['deletions', 'طلبات الحذف', 'user'], ['audit', 'السجل', 'log'], ['errors', 'الأخطاء', 'alert']].forEach(function (t) {
      if (((t[0] === 'cash' || t[0] === 'staff' || t[0] === 'live' || t[0] === 'texts') && !own) || (t[0] === 'settings' && window.adminRole === 'support')) return;
      var b = h('button', null, 'card' + (t[0] === 'cash' ? ' hot' : ''), g); b.type = 'button'; b.append(ico(t[2], 28), t[1]); b.onclick = function () { goTab(t[0]); };
    });
    var s = h('button', null, 'card line'); s.type = 'button'; var d = document.createElement('span'); h('b', 'حسابي والأمان', null, d); h('small', 'كلمة السر، المصادقة، موبايل احتياط', null, d); s.append(ico('lock'), d); s.onclick = function () { goTab('mfa'); };
    h('button', 'تسجيل خروج', 'card out').onclick = signOutHere;
  },
  audit: async function () {
    var r = await sb.from('admin_audit').select('*').order('at', { ascending: false }).limit(150);
    if (r.error) throw r.error;
    var sl = await sb.rpc('staff_list'), me = ((await sb.auth.getSession()).data.session || {}).user, NM = {}; (Array.isArray(sl.data) ? sl.data : []).forEach(function (x) { NM[x.id] = x.name; }); if (me) NM[me.id] = NM[me.id] || window.myName || 'إنت';
    body.innerHTML = '';
    h('h3', 'سجل الإدارة (آخر 150 تغيير)');
    h('p', 'كل تغيير بيعمله أي حساب إدارة بينسجل هون لحاله.', 'mut');
    var T = { staff: 'موظف', admins: 'مدير', drivers: 'كابتن', customers: 'زبون', fare_settings: 'الأسعار', app_config: 'الإعدادات', announcements: 'إعلان', complaints: 'شكوى', trips: 'رحلة', deletion_requests: 'طلب حذف', promo_codes: 'كود خصم', admins: 'حساب إدارة' };
    var O = { INSERT: 'إضافة', UPDATE: 'تعديل', DELETE: 'حذف' };
    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', (O[x.op] || x.op) + ' · ' + (T[x.tbl] || x.tbl), null, top); h('span', when(x.at), 'mut', top);
      var ch = x.changes || {}, lines = [];
      if (x.op === 'UPDATE') Object.keys(ch).forEach(function (k) { lines.push(k + ': ' + (Array.isArray(ch[k]) ? JSON.stringify(ch[k][0]) + ' ← ' + JSON.stringify(ch[k][1]) : JSON.stringify(ch[k]))); });
      h('div', 'من: ' + (NM[x.admin_id] || 'الإدارة') + ' · السطر: ' + String(x.row_id || '').slice(0, 12), 'mut', c);
      if (lines.length) { var pre = h('div', lines.join('\n'), null, c); pre.style.cssText = 'white-space:pre-wrap;font-size:13px;direction:ltr;text-align:left'; }
    });
    if (!r.data.length) h('p', 'ما في تغييرات لسا', 'mut');
  },
  push: async function () {
    // إشعار خارجي: بيطلع على شاشة الموبايل حتى لو التطبيق مسكّر
    var r = await sb.from('push_log').select('*').order('at', { ascending: false }).limit(50);
    if (r.error) throw r.error;
    var pre = pushDraft || {}; pushDraft = null;
    body.innerHTML = '';
    h('h3', 'إشعار جديد');
    h('p', 'بيطلع على شاشة الموبايل حتى لو التطبيق مسكّر. بيوصل بس للي فعّلوا الإشعارات.', 'mut');
    var f = h('div', null, 'card');
    function fld(label, el) { var l = h('label', label, 'f', f); l.htmlFor = el.id; f.appendChild(el); return el; }
    function mk(t, id) { var e = document.createElement(t); e.id = id; return e; }
    var aud = fld('لمين', mk('select', 'pAud'));
    [['all', 'للكل'], ['passenger', 'للزبائن بس'], ['captain', 'للكباتن بس'], ['one', 'لشخص واحد (للتجربة)']].forEach(function (o) { var e = h('option', o[1], null, aud); e.value = o[0]; });
    var ph = h('input', null, null, f); ph.type = 'tel'; ph.placeholder = 'رقم موبايله المسجّل'; ph.dir = 'ltr'; ph.setAttribute('aria-label', ph.placeholder);
    var t = fld('العنوان', mk('input', 'pT')); t.maxLength = 80; t.placeholder = 'مثلاً: خصم 20% اليوم';
    var b = fld('النص', mk('textarea', 'pB')); b.maxLength = 300; b.placeholder = 'مثلاً: استعمل كود EID20 على رحلتك الجاية';
    b.style.cssText = 'width:100%;min-height:80px;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font:600 15px Cairo,sans-serif';
    var pr = fld('كود خصم للزبون (اختياري): لما يكبس الإشعار بينحط الكود لحاله', mk('input', 'pP')); pr.dir = 'ltr'; pr.maxLength = 30; pr.style.textTransform = 'uppercase'; pr.placeholder = 'EID20';
    var nl = h('label', null, 'f', f); nl.style.cssText = 'display:flex;align-items:center;gap:8px;min-height:44px';
    var nw = h('input', null, null, nl); nw.type = 'checkbox'; nw.style.cssText = 'width:20px;height:20px;margin:0'; h('span', 'كمان اعرضه إعلان جوّا التطبيق', null, nl);
    var cnt = h('p', '', 'mut', f), go = h('button', 'ابعت الإشعار', 'p', f), n = null, seq = 0;
    aud.value = pre.aud || 'all'; t.value = pre.title || ''; b.value = pre.body || ''; pr.value = pre.promo || '';
    async function count() {
      var my = ++seq, one = aud.value === 'one'; n = null;
      ph.style.display = one ? '' : 'none'; nl.style.display = one ? 'none' : 'flex';
      if (one && ph.value.replace(/\D/g, '').length < 9) { cnt.textContent = 'اكتب رقم الموبايل'; return; }
      var c = await sb.rpc('admin_push_count', { p_audience: aud.value, p_phone: one ? ph.value : null });
      if (my !== seq) return;
      if (c.error) { cnt.textContent = 'ما قدرنا نعدّ: ' + c.error.message; return; }
      n = c.data.people;
      cnt.textContent = n ? 'رح يوصل لـ ' + n + (n === 1 ? ' شخص' : ' أشخاص') : one ? 'هالرقم ما فعّل الإشعارات لسا' : 'ما في حدا فعّل الإشعارات لسا';
    }
    aud.onchange = count; ph.oninput = count; count();
    go.onclick = async function () {
      if (!t.value.trim()) return alert('اكتب عنوان');
      if (!n) return alert(cnt.textContent || 'استنى لحظة');
      go.disabled = true;
      try {
        if (!(await ylAsk('نبعت "' + t.value.trim() + '" لـ ' + n + (n === 1 ? ' شخص' : ' أشخاص') + '؟ ما فيك ترجّعه بعد ما ينبعت.'))) return;
        var x = await sb.functions.invoke('push', { body: { audience: aud.value, phone: aud.value === 'one' ? ph.value : null, title: t.value, body: b.value, promo: pr.value || null } });
        if (x.error) {
          var m = ''; try { m = (await x.error.context.json()).error || ''; } catch (e) {}
          return alert(/duplicate/.test(m) ? 'هالإشعار انبعت قبل شوي' : /bad_promo/.test(m) ? 'كود الخصم مش موجود أو موقوف' : /not_admin/.test(m) ? 'لازم تكون داخل كأدمن بالتحقق بخطوتين' : 'ما انبعت. جرّب كمان مرة' + (m ? ' (' + m + ')' : ''));
        }
        var note = '';
        if (nw.checked && aud.value !== 'one') {
          var u = await sb.from('announcements').insert({ audience: aud.value, title: t.value.trim(), body: b.value.trim() || null });
          if (u.error) note = '، بس الإعلان جوّا التطبيق ما انحفظ: ' + u.error.message;
        }
        alert('انبعت لـ ' + x.data.sent + ' موبايل' + (x.data.failed ? '، وما وصل لـ ' + x.data.failed : '') + note);
        show();
      } finally { go.disabled = false; }
    };
    h('h3', 'اللي انبعت');
    if (!r.data.length) h('p', 'ما في إشعارات لسا', 'mut');
    r.data.forEach(function (x) {
      var c = h('div', null, 'card');
      h('b', x.title, null, c);
      if (x.body) h('div', x.body, null, c);
      h('div', ({ all: 'للكل', passenger: 'للزبائن', captain: 'للكباتن', one: 'لرقم ' + x.phone })[x.audience] + (x.promo ? ' · كود ' + x.promo : '') + ' · ' + when(x.at) + ' · ' +
        (x.sent == null ? 'ما اكتمل الإرسال' : 'انبعت لـ ' + x.sent + (x.failed ? '، فشل ' + x.failed : '')), 'mut', c);
    });
  },
  promos: async function () {
    // أكواد الخصم: الإنشاء والتعديل والإيقاف بس هون (التطبيقين فيهم خانة لإدخال الكود بس)
    var r = await sb.rpc('admin_promo_list');
    if (r.error) throw r.error;
    body.innerHTML = '';
    h('h3', 'أكواد الخصم');
    h('p', 'كود الزبون: خصم على سعر الرحلة (نسبة أو مبلغ)، والخصم بيرجع للكابتن بمحفظته. كود الكابتن: مبلغ بينضاف رصيد بمحفظته.', 'mut');
    var f = h('div', null, 'card');
    function fld(label, el) { var l = h('label', label, 'mut', f); l.style.cssText = 'display:block;margin-top:8px'; f.appendChild(el); return el; }
    var code = fld('الكود (حروف إنجليزي وأرقام)', document.createElement('input')); code.placeholder = 'مثلاً EID2027'; code.style.textTransform = 'uppercase'; code.dir = 'ltr';
    var tg = fld('لمين', document.createElement('select'));
    [['customer', 'للزبون'], ['captain', 'للكابتن']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; tg.appendChild(op); });
    var kd = fld('نوع الخصم', document.createElement('select'));
    [['percent', 'نسبة %'], ['amount', 'مبلغ ثابت']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; kd.appendChild(op); });
    var val = fld('القيمة', document.createElement('input')); val.type = 'number'; val.min = '0.01'; val.step = 'any'; val.inputMode = 'decimal';
    var mx = fld('أقصى خصم بالدينار (اختياري، للنسبة)', document.createElement('input')); mx.type = 'number'; mx.min = '0'; mx.step = 'any';
    var mu = fld('عدد الاستعمالات الكلي (اختياري)', document.createElement('input')); mu.type = 'number'; mu.min = '1';
    var pp = fld('كم مرة لكل شخص', document.createElement('input')); pp.type = 'number'; pp.min = '1'; pp.value = '1';
    var ex = fld('بينتهي بتاريخ (اختياري)', document.createElement('input')); ex.type = 'date';
    var nt = fld('ملاحظة (اختياري)', document.createElement('input'));
    function sync() { var cap = tg.value === 'captain'; if (cap) kd.value = 'amount'; kd.disabled = cap; mx.parentNode && (mx.previousSibling.style.display = mx.style.display = (kd.value === 'percent') ? '' : 'none'); }
    tg.onchange = sync; kd.onchange = sync; sync();
    var sv = h('button', 'حفظ الكود', 'p', f); sv.style.marginTop = '12px';
    sv.onclick = async function () {
      var v = kd.value === 'percent' ? Math.round(+val.value) : rr2(+val.value);
      if (!code.value.trim() || !v) return alert('اكتب الكود والقيمة');
      if (kd.value === 'percent' && v > 100) return alert('النسبة لازم تكون من 1 لـ 100');
      sv.disabled = true;
      var x = await sb.rpc('admin_promo_save', { p_code: code.value, p_target: tg.value, p_percent: kd.value === 'percent' ? v : 0, p_amount: kd.value === 'amount' ? v : 0,
        p_max_discount: +mx.value || null, p_max_uses: +mu.value || null, p_per_person: +pp.value || 1,
        p_expires: ex.value ? new Date(ex.value + 'T23:59:59').toISOString() : null, p_note: nt.value || null });
      sv.disabled = false;
      if (x.error) return alert(/owner_only/.test(x.error.message) ? 'هاي بس لصاحب التطبيق' : /bad_code/.test(x.error.message) ? 'الكود لازم يكون 3-30 حرف إنجليزي أو رقم' : /captain_amount_only/.test(x.error.message) ? 'كود الكابتن لازم يكون مبلغ ثابت' : 'ما انحفظ: ' + x.error.message);
      ylToast('انحفظ الكود ' + x.data + ' ✅'); show();
    };
    var list = r.data || [];
    h('h3', 'الأكواد (' + list.length + ')');
    if (!list.length) h('p', 'ما في أكواد لسا', 'mut');
    list.forEach(function (p) {
      var c = h('div', null, 'card');
      var top = h('div', null, 'row', c);
      var b = h('b', p.code, null, top); b.style.direction = 'ltr';
      h('span', p.active ? 'شغّال' : 'موقوف', 'tag ' + (p.active ? 't-finished' : 't-cancelled'), top);
      var v = p.percent ? p.percent + '%' + (p.max_discount ? ' (أقصى ' + money(p.max_discount) + ')' : '') : money(p.amount);
      h('div', (p.target === 'captain' ? '🚕 للكابتن: رصيد ' : '👤 للزبون: خصم ') + v, null, c);
      h('div', 'انستعمل ' + p.uses + (p.max_uses ? ' من ' + p.max_uses : '') + ' مرة · ' + (p.target === 'captain' ? 'رصيد انعطى: ' : 'خصم انعطى: ') + money(p.given) +
        ' · ' + p.per_customer + ' مرة للشخص' + (p.expires_at ? ' · بينتهي ' + fmtDay(p.expires_at) : '') + (p.note ? ' · ' + p.note : ''), 'mut', c);
      var row = h('div', null, 'row', c); row.style.gap = '8px';
      h('button', p.active ? 'إيقاف' : 'تشغيل', 'sm ' + (p.active ? 'no' : 'ok'), row).onclick = async function () {
        var x = await sb.rpc('admin_promo_toggle', { p_code: p.code, p_active: !p.active });
        if (x.error) return alert(/owner_only/.test(x.error.message) ? 'هاي بس لصاحب التطبيق' : x.error.message); show();
      };
      h('button', 'تعديل', 'sm', row).onclick = function () {
        code.value = p.code; tg.value = p.target; kd.value = p.percent ? 'percent' : 'amount'; val.value = p.percent || p.amount || '';
        mx.value = p.max_discount || ''; mu.value = p.max_uses || ''; pp.value = p.per_customer || 1; ex.value = p.expires_at ? String(p.expires_at).slice(0, 10) : ''; nt.value = p.note || '';
        sync(); window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      // بيفتح صفحة الإشعارات والنص جاهز للتعديل
      if (p.active) h('button', '🔔 ابعته للناس', 'sm', row).onclick = function () {
        var cap = p.target === 'captain', bal = p.target === 'customer_balance';
        pushDraft = { aud: cap ? 'captain' : 'passenger', promo: cap || bal ? '' : p.code,
          title: cap || bal ? 'رصيد هدية ' + money(p.amount) + ' 🎁' : 'خصم ' + (p.percent ? p.percent + '%' : money(p.amount)) + ' على رحلتك 🎁',
          body: 'استعمل الكود ' + p.code + (p.expires_at ? ' قبل ' + fmtDay(p.expires_at) : '') };
        goTab('push');
      };
    });
  },
  sos: async function () {
    var r = await sb.rpc('admin_sos');
    if (r.error) throw r.error;
    var list = r.data || [];
    sb.rpc('admin_sos_seen').then(function () { if (sosBar) { sosBar.remove(); sosBar = null; } document.title = baseTitle; });
    body.innerHTML = '';
    h('h3', 'بلاغات الطوارئ (' + list.length + ')');
    h('p', 'زبون أو كابتن كبس زر الطوارئ وقت الرحلة. تواصل معه بسرعة.', 'mut');
    if (!list.length) h('p', 'ما في بلاغات 👍', 'mut');
    list.forEach(function (x) {
      var c = h('div', null, 'card');
      if (!x.seen_at) c.style.border = '2px solid #d92d20';
      var top = h('div', null, 'row', c);
      h('b', x.who === 'captain' ? '🚨 الكابتن ' + (x.driver || '') + ' كبس طوارئ' : '🚨 الزبون ' + (x.customer || '') + ' كبس طوارئ', null, top); h('span', when(x.at), 'mut', top);
      var l = h('div', null, null, c);
      if (x.customer_phone) { var a = h('a', '📞 الزبون ' + x.customer_phone, null, l); a.href = 'tel:' + x.customer_phone; a.style.cssText = 'color:var(--gold);display:block'; }
      if (x.driver_phone) { var a2 = h('a', '📞 الكابتن ' + (x.driver || '') + ' ' + x.driver_phone, null, l); a2.href = 'tel:' + x.driver_phone; a2.style.cssText = 'color:var(--gold);display:block'; }
      if (x.trip_status) h('div', 'الرحلة: ' + (typeof ST !== 'undefined' && ST[x.trip_status] || x.trip_status), 'mut', c);
      if (x.lat != null) { var m = h('a', '📍 المكان على الخريطة', null, c); m.href = 'https://www.openstreetmap.org/?mlat=' + x.lat + '&mlon=' + x.lng + '#map=17/' + x.lat + '/' + x.lng; m.target = '_blank'; m.rel = 'noopener'; m.style.color = 'var(--gold)'; }
    });
    // اشتراك Web Push للطوارئ
    h('h3', 'إشعارات الطوارئ على هالجهاز');
    var pushBox = h('div', null, 'card');
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) { h('p', 'المتصفح ما بيدعم الإشعارات', 'mut', pushBox); }
    else {
      var pushMsg = h('p', 'جاري الفحص...', 'mut', pushBox);
      var pushBtn = h('button', '', null, pushBox); pushBtn.style.cssText = 'margin:8px 0;padding:8px 16px;border:0;border-radius:6px;background:var(--gold);color:#000;font:600 14px Cairo,sans-serif;cursor:pointer;display:none';
      var testBtn = h('button', 'جرّب الإشعار', null, pushBox); testBtn.style.cssText = 'margin:8px 8px 8px 0;padding:8px 16px;border:0;border-radius:6px;background:#333;color:#fff;font:600 14px Cairo,sans-serif;cursor:pointer;display:none';
      var testMsg = h('p', '', 'mut', pushBox); testMsg.style.display = 'none';
      (async function () {
        try {
          var reg = await navigator.serviceWorker.ready;
          var sub = await reg.pushManager.getSubscription();
          var sr = sub ? await sb.rpc('sos_push_status', { p_endpoint: sub.endpoint }) : { data: false };
          if (sr.data) {
            pushMsg.textContent = '✅ الإشعارات شغّالة على هالجهاز';
            testBtn.style.display = ''; testBtn.onclick = async function () {
              testBtn.disabled = true; testMsg.style.display = ''; testMsg.textContent = 'جاري الإرسال...';
              var tr = await sb.rpc('sos_push_test');
              if (tr.error) testMsg.textContent = tr.error.message === 'too_fast' ? 'جرّب بعد دقيقة' : 'خطأ: ' + tr.error.message;
              else testMsg.textContent = '✅ تم الإرسال، المفروض يوصلك إشعار';
              testBtn.disabled = false;
            };
          } else {
            pushMsg.textContent = 'الإشعارات مطفية على هالجهاز';
            pushBtn.textContent = 'فعّل الإشعارات'; pushBtn.style.display = '';
            pushBtn.onclick = async function () {
              pushBtn.disabled = true; pushMsg.textContent = 'جاري التفعيل...';
              try {
                var perm = await Notification.requestPermission();
                if (perm !== 'granted') { pushMsg.textContent = 'ما سمحت بالإشعارات من المتصفح'; pushBtn.disabled = false; return; }
                var kr = await sb.from('app_config').select('value').eq('key', 'push_public_key').single();
                if (kr.error || !kr.data) { pushMsg.textContent = 'مفتاح الإشعارات مش موجود'; pushBtn.disabled = false; return; }
                var vapid = Uint8Array.from(atob(kr.data.value.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); });
                var reg2 = await navigator.serviceWorker.ready;
                var newSub = await reg2.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapid });
                var k = newSub.toJSON();
                var sv = await sb.rpc('push_save', { p_app: 'admin', p_kind: 'web', p_endpoint: k.endpoint, p_p256dh: k.keys.p256dh, p_auth: k.keys.auth });
                if (sv.error) { pushMsg.textContent = 'خطأ: ' + sv.error.message; pushBtn.disabled = false; return; }
                pushMsg.textContent = '✅ تم التفعيل';
                pushBtn.style.display = 'none';
                testBtn.style.display = ''; testBtn.onclick = async function () {
                  testBtn.disabled = true; testMsg.style.display = ''; testMsg.textContent = 'جاري الإرسال...';
                  var tr2 = await sb.rpc('sos_push_test');
                  if (tr2.error) testMsg.textContent = tr2.error.message === 'too_fast' ? 'جرّب بعد دقيقة' : 'خطأ: ' + tr2.error.message;
                  else testMsg.textContent = '✅ تم الإرسال، المفروض يوصلك إشعار';
                  testBtn.disabled = false;
                };
              } catch (ex) { pushMsg.textContent = 'خطأ: ' + (ex.message || ex); pushBtn.disabled = false; }
            };
          }
        } catch (ex) { pushMsg.textContent = 'خطأ: ' + (ex.message || ex); }
      })();
    }
  },
  errors: async function () {
    var r = await sb.from('client_errors').select('at,app,msg,src,line,url,ua,user_id,stack').order('at', { ascending: false }).limit(100);
    if (r.error) throw r.error;
    body.innerHTML = '';
    h('h3', 'آخر الأخطاء عند المستخدمين (' + r.data.length + ')');
    h('p', 'كل خطأ بيصير بالتطبيقين بينسجل هون لحاله. الخطأ نفسه ما بيتكرر من نفس الشخص خلال 10 دقايق. الأقدم من 30 يوم بينمسح.', 'mut');
    if (!r.data.length) { h('p', 'ما في أخطاء 👍', 'mut'); return; }
    var APPS = { passenger: 'الزبون', captain: 'الكابتن', admin: 'الإدارة' };
    var groups = {};
    r.data.forEach(function (e) { var k = e.app + '|' + e.msg; (groups[k] = groups[k] || []).push(e); });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k], e = g[0];
      var c = h('div', null, 'card');
      var top = h('div', null, null, c);
      h('b', APPS[e.app] || e.app, null, top);
      h('span', ' · ' + when(e.at) + (g.length > 1 ? ' · صار ' + g.length + ' مرات' : ''), 'mut', top);
      var m = h('div', e.msg, null, c); m.style.cssText = 'margin:6px 0;direction:ltr;text-align:left;font-family:monospace;font-size:13px;word-break:break-word';
      h('div', (e.src || '') + (e.line ? ':' + e.line : '') + '  ' + (e.url || ''), 'mut', c).style.direction = 'ltr';
      var d = h('details', null, null, c); h('summary', 'تفاصيل', null, d);
      var pre = h('pre', (e.stack || '') + '\n\n' + (e.ua || '') + '\nuser: ' + (e.user_id || 'مش مسجّل'), null, d);
      pre.style.cssText = 'white-space:pre-wrap;direction:ltr;text-align:left;font-size:11px';
    });
  },
  cancels: async function () {
    var d = await overview(), dr = await sb.rpc('admin_drops', { p_open: !dropAll });
    body.innerHTML = '';
    if (window.adminRole === 'owner') { var au = await sb.rpc('admin_auto_accept'); if (!au.error) {
      var ac = h('div', null, 'card'), ar = h('div', null, 'row', ac), on = au.data > 0; h('b', 'القبول التلقائي: ' + (on ? 'شغّال (' + au.data + ' ثواني)' : 'مطفي'), null, ar);
      var ab = h('button', on ? 'أوقفه' : 'شغّله', 'sm', ar); ab.type = 'button'; ab.onclick = async function () { if (!(await ylAsk(on ? 'توقف القبول التلقائي عند كل الكباتن؟' : 'تشغّل القبول التلقائي (10 ثواني) عند كل الكباتن؟'))) return; ab.disabled = true; var z = await sb.rpc('admin_auto_accept', { p_s: on ? 0 : 10 }); if (z.error) { ab.disabled = false; return ylMsg('ما انحفظ، جرّب كمان مرة'); } goTab('cancels'); };
      h('div', 'إذا الكابتن ما رد على الطلب، بينقبل لحاله.', 'mut', ac);
    } }
    if (!dr.error) {
      var hd = h('div', null, 'row'); h('h3', dropAll ? 'إلغاءات الكباتن (60 يوم)' : 'كباتن ألغوا، وبانتظار قرارك', null, hd);
      var tg = h('button', dropAll ? 'الجديدة بس' : 'كلها', 'sm', hd); tg.type = 'button'; tg.onclick = function () { dropAll = !dropAll; goTab('cancels'); };
      if (!dr.data.length) h('p', 'ما في إلغاءات جديدة', 'mut');
      dr.data.forEach(dropCard);
    }
    h('h3', 'أسباب الإلغاء (آخر 30 يوم)');
    var total = d.cancel_reasons.reduce(function (s, x) { return s + x.n; }, 0);
    if (!total) h('p', 'ما في إلغاءات', 'mut');
    d.cancel_reasons.forEach(function (x) {
      var c = h('div', null, 'card');
      var r = h('div', null, 'row', c); h('b', x.reason, null, r); h('span', x.n + ' (' + Math.round(x.n * 100 / total) + '%)', 'mut', r);
      h('div', null, 'bar', c).style.width = Math.max(4, x.n * 100 / total) + '%';
    });
  },
  settings: async function () {
    var f = await sb.from('fare_settings').select('*').limit(1).maybeSingle();
    var cfg = await sb.from('app_config').select('key,value');
    if (cfg.error) throw cfg.error; // بدونها الخانات بتطلع فاضية، والحفظ بيصفّر العمولة وبيلغي حد المحفظة
    if (f.error) throw f.error;
    var fs = f.data || {}, c = {};
    (cfg.data || []).forEach(function (x) { c[x.key] = x.value; });
    body.innerHTML = '';
    h('h3', 'أسعار الرحلة');
    var F = {};
    [['opening_fee', 'فتحة العداد'], ['min_fare', 'أقل أجرة'], ['free_km', 'كيلومترات مشمولة بالفتحة'], ['per_km', 'سعر الكيلو بعدها'],
     ['wait_free_minutes', 'دقايق الوقت المجانية (ما بتنحسب)'], ['wait_per_minute', 'سعر الدقيقة بعد الدقايق المجانية']].forEach(function (x) {
      h('label', x[1], 'f'); var i = h('input'); i.type = 'number'; i.min = 0; i.step = 'any'; i.value = fs[x[0]] != null ? fs[x[0]] : ''; F[x[0]] = i;
    });
    var ex = h('p', '', 'mut');
    function example() {
      var km = 5, mins = 20, v = function (k) { return Number(F[k].value) || 0; };
      var base = v('opening_fee') + Math.max(0, km - v('free_km')) * v('per_km');
      var timeAll = fs.time_mode === 'all';
      var wait = timeAll ? mins * v('wait_per_minute') : Math.max(0, mins - v('wait_free_minutes')) * v('wait_per_minute');
      ex.textContent = 'مثال: رحلة 5 كم خلال 20 دقيقة = ' + money(Math.max(v('min_fare'), base + wait)) + (wait ? ' (منها ' + money(wait) + ' أجرة وقت)' : ' (ما في أجرة على الوقت)');
    }
    Object.keys(F).forEach(function (k) { F[k].oninput = example; }); example();
    h('h3', 'العمولة والدعم');
    h('label', 'عمولة التطبيق من كل رحلة (%) — بتنسجل على محفظة الكابتن لحالها آخر كل رحلة', 'f');
    var pct = h('input'); pct.type = 'number'; pct.min = 0; pct.max = 50; pct.value = c.commission_percent || 0;
    h('label', 'رقم خدمة العملاء (واتساب)', 'f');
    var ph = h('input'); ph.type = 'tel'; ph.dir = 'ltr'; ph.value = c.support_phone || '';
    h('label', 'وقّف الطلبات عن الكابتن لما رصيده يصير هالمبلغ أو أقل، لحد ما يشحن. فاضي = ما منوقّف حدا', 'f');
    var wl = h('input'); wl.type = 'number'; wl.min = 0; wl.step = 'any'; wl.dir = 'ltr';
    wl.value = c.wallet_stop || '';
    var rvBox = h('div'), rvIn = null, rvOld = '';
    sb.rpc('admin_review_settings').then(function (r) {
      if (r.error || !r.data) return;
      h('label', r.data.label, 'f', rvBox); rvIn = h('input', null, null, rvBox); rvIn.type = 'number'; rvIn.min = 1; rvIn.max = 100; rvIn.dir = 'ltr'; rvIn.value = rvOld = String(r.data.early_pct);
    }, function () {});
    var msg = h('div', '', null); msg.id = 'msg';
    var save = h('button', 'حفظ', 'p');
    save.onclick = async function () {
      if (!(await ylAsk('أكيد؟ الأسعار الجديدة بتنطبق على كل الطلبات الجاية'))) return;
      save.disabled = true;
      var n = function (k) { return Number(F[k].value); };
      var r = await sb.rpc('admin_set_settings', {
        p_opening_fee: n('opening_fee'), p_min_fare: n('min_fare'), p_free_km: n('free_km'), p_per_km: n('per_km'),
        p_wait_free_minutes: n('wait_free_minutes'), p_wait_per_minute: n('wait_per_minute'),
        p_commission_percent: Number(pct.value) || 0, p_support_phone: ph.value.trim()
      });
      if (!r.error && rvIn && rvIn.value.trim() !== rvOld) { r = await sb.rpc('admin_set_review', { p_early_pct: rvIn.value.trim() === '' ? null : Number(rvIn.value) }); if (!r.error) rvOld = rvIn.value.trim(); }
      if (!r.error) r = await sb.rpc('admin_set_wallet_limit', { p_max_debt: wl.value.trim() === '' ? null : Math.max(0, Number(wl.value) || 0) });
      save.disabled = false;
      msg.textContent = r.error ? (r.error.message.indexOf('bad_value') > -1 ? 'في رقم غلط (لازم موجب، والعمولة أقل من 50%)' : r.error.message) : 'انحفظ ✅' + (!ph.value.trim() && c.support_phone ? ' (رقم خدمة العملاء ما انمسح، ضلّ ' + c.support_phone + '. لتغيّره اكتب الجديد)' : '');
    };
  }
};

// اسم المكان الحقيقي بدل "موقعي الحالي" (للطلبات القديمة): من الإحداثيات، طلب واحد بالثانية، وبينحفظ
var placeQ = [], placeBusy = false;
function placeLabel(el, name, lat, lng) {
  name = (name || '').trim();
  if (name && !/^(موقعي الحالي|موقعك الحالي|موقعي|مكان ع(لى)? الخريطة)$/.test(name)) { el.textContent = name; return; }
  if (lat == null || lng == null) { el.textContent = name || '-'; return; }
  var k = 'rr_pl_' + (+lat).toFixed(4) + ',' + (+lng).toFixed(4), c = null;
  try { c = localStorage.getItem(k); } catch (e) {}
  if (c) { el.textContent = c; return; }
  el.textContent = (+lat).toFixed(4) + ', ' + (+lng).toFixed(4);
  placeQ.push({ el: el, k: k, lat: lat, lng: lng }); pump();
}
function pump() {
  if (placeBusy || !placeQ.length) return; placeBusy = true;
  var x = placeQ.shift();
  fetch('https://nominatim.openstreetmap.org/reverse?format=json&accept-language=ar&zoom=16&lat=' + x.lat + '&lon=' + x.lng).then(function (r) { return r.json(); }).then(function (j) {
    var a = (j && j.address) || {};
    var parts = [a.road, a.neighbourhood || a.suburb || a.quarter, a.city || a.town || a.village || a.county].filter(function (v, i, arr) { return v && arr.indexOf(v) === i; }).slice(-2);
    var n = parts.join('، ') || (j && j.display_name ? j.display_name.split(',').slice(0, 2).join('،') : '');
    if (n) { x.el.textContent = n; try { localStorage.setItem(x.k, n); } catch (e) {} }
  }).catch(function () {}).then(function () { setTimeout(function () { placeBusy = false; pump(); }, 1100); });
}

// ملاحظات السيرفر على الرحلات: منجمعهم بطلب واحد
var revQ = [], revT = 0, revSum = null, revAt = 0;
function revTrip(id, f) {
  revQ.push([id, f]); clearTimeout(revT);
  revT = setTimeout(function () {
    var q = revQ; revQ = [];
    sb.rpc('admin_trip_flags', { p_trips: q.map(function (x) { return x[0]; }) }).then(function (r) { if (!r.error && r.data) q.forEach(function (x) { if (r.data[x[0]]) x[1](r.data[x[0]]); }); }, function () {});
  }, 30);
}
function revAll() {
  if (!revSum || Date.now() - revAt > 30000) { revAt = Date.now(); revSum = sb.rpc('admin_flag_summary').then(function (r) { return !r.error && r.data || {}; }, function () { return {}; }); }
  return revSum;
}

function orderCard(o, live) {
  var c = h('div', null, 'card');
  var top = h('div', null, 'row', c);
  tag(o.status, top);
  h('b', o.price == null ? 'حسب الاتفاق' : money(o.price), null, top).style.color = 'var(--gold)';
  var ft = h('div', '', null, c), fromT = document.createElement('span'), toT = document.createElement('span');
  ft.append('🟢 ', fromT, '  ←  🔴 ', toT);
  placeLabel(fromT, o.pickup_name, o.pickup_lat, o.pickup_lng);
  placeLabel(toT, o.dest_name, o.dest_lat, o.dest_lng);
  if (o.trip_id && o.status === 'finished' && window.showRouteMap) {
    var rb = h('button', '🗺️ الطريق', 'sm', c);
    rb.onclick = function () { rb.remove(); var mb = document.createElement('div'); c.appendChild(mb); showRouteMap(mb, o.trip_id, sb); };
  }
  h('div', 'الزبون: ' + (o.customer || '-') + (live && o.customer_phone ? ' (' + o.customer_phone + ')' : '') +
    ' · الكابتن: ' + (o.driver || '-') + (live && o.driver_phone ? ' (' + o.driver_phone + ')' : '') + ' · ' + when(o.at), 'mut', c);
  var fl = h('div', o.km_flag ? '⚠️ راجع الطريق والسعر: قياس المسافة ناقص أو غريب' : '', 'mut', c); fl.style.color = '#8A5300';
  if (o.trip_id) revTrip(o.trip_id, function (a) { fl.textContent = '⚠️ ' + a.join(' + '); });
  if (o.cancel_reason) h('div', 'سبب الإلغاء: ' + o.cancel_reason, 'mut', c).style.color = '#B42318';
  // رحلة علقانة: الإدارة بتقدر تنهيها أو تلغيها
  if (live && ['coming', 'arrived', 'started'].indexOf(o.status) > -1) {
    var row = h('div', null, 'row', c);
    [['إنهاء الرحلة', true], ['إلغاء الرحلة', false]].forEach(function (x) {
      h('button', x[0], 'sm', row).onclick = async function () {
        if (!(await ylAsk(x[1] ? 'أكيد بدك تنهي هالرحلة؟ السعر بينحسب لحاله.' : 'أكيد بدك تلغي هالرحلة؟'))) return;
        var r = await sb.rpc('admin_close_order', { p_order: o.id, p_finish: x[1] });
        if (r.error) return alert(/trip_not_found/.test(r.error.message) ? 'الرحلة مسكّرة من قبل' : 'ما زبط: ' + r.error.message);
        show();
      };
    });
  }
}

// كابتن لغى بعد ما قبل: السبب، وكم مرة تكرر، والقرار
var dropAll = false;
function dropCard(x) {
  var c = h('div', null, 'card'), t = h('div', null, 'row', c); h('b', x.name || 'كابتن', null, t); h('span', when(x.at), 'mut', t);
  h('div', (x.kind === 'left' ? 'الزبون تركه: ' : 'السبب: ') + x.reason, null, c).style.fontWeight = '800';
  h('div', 'من ' + (x.pickup || '-') + ' · ' + (x.phone || '-'), 'mut', c);
  var m = h('div', 'نفس السبب هالشهر: ' + x.same + ' · كل إلغاءاته: ' + x.total, 'mut', c); if (x.same >= 3) { m.style.color = '#B42318'; m.style.fontWeight = '800'; }
  if (x.suspended) h('div', '⛔ حسابه موقوف', null, c).style.color = '#B42318'; else if (x.paused) h('div', '⏸ الطلبات متوقفة عنه لحد ' + new Date(x.paused).toLocaleTimeString('ar-JO-u-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Amman' }), null, c).style.color = '#8A5300';
  if (x.msgs && x.msgs.length) { var mb = h('button', 'رسائلهم (' + x.msgs.length + ')', 'sm', c), ml = h('div', null, 'mut', c); mb.type = 'button'; ml.hidden = true; mb.onclick = function () { ml.hidden = !ml.hidden; }; x.msgs.forEach(function (g) { h('div', (g.from === 'captain' ? 'الكابتن: ' : 'الزبون: ') + g.body, null, ml); }); }
  if (x.state !== 'open') { h('div', x.state === 'excused' ? '✅ عذر مقبول' : '❌ محسوبة عليه', null, c); if (x.state === 'excused') return; }
  var r = h('div', null, 'row', c); r.style.marginTop = '8px';
  var put = async function (ok) { bs.forEach(function (b) { b.disabled = true; }); var z = await sb.rpc('admin_drop_decide', { p_id: x.id, p_ok: ok }); if (z.error) { bs.forEach(function (b) { b.disabled = false; }); return ylMsg('ما انحفظ، جرّب كمان مرة'); } goTab('cancels'); };
  var bs = [['عذر مقبول', true, 'p']].concat(x.state === 'open' ? [['تنحسب عليه', false, null]] : []).map(function (b) { var e = h('button', b[0], b[2], r); e.type = 'button'; e.onclick = function () { put(b[1]); }; return e; });
}
async function driverCard(d, st, pct, parent) {
  var box = h('div', null, 'card', parent);
  var top = h('div', null, 'row', box);
  h('b', ((d.first_name || d.name || '') + ' ' + (d.last_name || '')).trim() || '-', null, top);
  h('span', d.approval === 'approved' ? 'مقبول' : d.approval === 'rejected' ? 'مرفوض' : d.approval === 'suspended' ? 'موقوف' : 'بانتظار المراجعة',
    'tag ' + (d.approval === 'approved' ? 't-finished' : d.approval === 'pending' ? 't-pending' : 't-cancelled'), top);
  h('div', 'الهاتف: ' + (d.phone || '-') + ' · السيارة: ' + (d.car_type || '-') + (d.car_color ? ' ' + d.car_color : '') + ' ' + (d.plate || ''), 'mut', box);
  if (d.edited_at && d.approval === 'suspended') h('div', '⚠️ غيّر بياناته وهو موقوف (' + when(d.edited_at) + '). راجعها قبل ما ترجّعه.', null, box).style.color = '#B42318';
  if (st) h('div', 'رحلات: ' + st.trips + ' · دخل: ' + money(st.revenue) + ' · عمولة (' + pct + '%): ' + money(st.commission) +
    ' · تقييم: ' + (st.rating != null ? st.rating + ' ⭐' : '-') + ' · ' + (d.status === 'available' ? '🟢 متصل' : d.status === 'busy' ? '🟡 برحلة' : '⚫ غير متصل'), null, box);
  if (d.approval === 'approved') { var pz = h('div', '', 'mut', box); sb.rpc('admin_captain_passes', { p_driver: d.id }).then(function (r) { var c = r.data; if (c && (c.reject || c.pass || c.customer)) pz.textContent = 'آخر 7 أيام: رفض ' + c.reject + ' · حوّل ' + c.pass + ' · لم يؤكد ' + c.customer; }, function () {}); }
  var rv = h('div', '', null, box); rv.style.color = '#8A5300';
  revAll().then(function (m) {
    var x = m[d.id]; if (!x) return;
    rv.textContent = [x.n ? '⚠️ ملاحظات آخر 30 يوم: ' + x.n + ' (' + x.kinds.map(function (k) { return k.label + ': ' + k.n; }).join('، ') + ')' : '', x.cancels ? 'لغى ' + x.cancels + (x.cancels_arrived ? '، منها ' + x.cancels_arrived + ' بعد ما وصل' : '') : ''].filter(Boolean).join(' · ');
  });
  // تاريخ انتهاء الرخصة وأوراق السيارة (الكابتن بيتوقف لحاله لما تنتهي)
  var ex = h('div', null, 'row', box); ex.style.cssText = 'flex-wrap:wrap;gap:8px;margin:6px 0';
  [['license_expires', 'انتهاء الرخصة'], ['papers_expires', 'انتهاء أوراق السيارة']].forEach(function (f) {
    var l = h('label', f[1] + ' ', 'mut', ex); var i = h('input', null, null, l); i.type = 'date'; i.value = d[f[0]] || '';
    var soon = d[f[0]] && (new Date(d[f[0]]) - Date.now()) < 30 * 864e5; if (soon) l.style.color = '#B42318';
    i.onchange = async function () { var patch = {}; patch[f[0]] = i.value || null; var u = await sb.from('drivers').update(patch).eq('id', d.id); if (u.error) alert(u.error.message); };
  });
  if (st && st.rating != null && +st.rating < 3.5) { var w = h('div', '⚠️ تقييمه نزل تحت 3.5، تواصل معه', null, box); w.style.cssText = 'color:#B42318;font-weight:800'; box.style.borderColor = '#b91c1c'; }
  // آخر التقييمات مع تعليقات الزبائن (بتنجاب لما تكبس)
  var rb = h('button', '⭐ التقييمات والتعليقات', 'sm', box), rl = null;
  rb.onclick = async function () {
    if (rl) { rl.remove(); rl = null; return; }
    rl = h('div', 'عم نجيب...', 'mut', box); box.insertBefore(rl, rb.nextSibling);
    var q = await sb.rpc('admin_driver_ratings', { p_driver: d.id });
    rl.textContent = '';
    if (q.error) { rl.textContent = q.error.message; return; }
    if (!q.data.length) { rl.textContent = 'ما في تقييمات لسا'; return; }
    q.data.forEach(function (x) {
      var it = h('div', null, null, rl); it.style.cssText = 'padding:6px 0;border-bottom:1px solid var(--line)';
      var st = h('b', '★'.repeat(x.stars) + '☆'.repeat(5 - x.stars), null, it); st.style.cssText = 'color:#B77900;letter-spacing:1px;direction:ltr;display:inline-block';
      h('span', '  ' + when(x.at) + (x.customer ? ' · ' + x.customer : '') + (x.blocked ? ' · 🚫 حظره' : ''), 'mut', it);
      if (x.note) h('div', x.note, null, it);
    });
  };
  var links = h('div', null, null, box);
  for (var doc of [['الهوية', d.id_url], ['الرخصة', d.license_url], ['السيارة', d.vehicle_url]]) {
    if (!doc[1]) { h('span', doc[0] + ': ما انرفعت  ', 'mut', links); continue; }
    // الورقة لازم تكون بمجلد الكابتن نفسه (ما يحط رابط لورقة كابتن تاني)
    if (!d.auth_id || String(doc[1]).indexOf(d.auth_id + '/') !== 0 || String(doc[1]).indexOf('..') > -1) { var bad = h('span', doc[0] + ': ⚠️ رابط مش إلو  ', null, links); bad.style.color = '#B42318'; continue; }
    var s = await sb.storage.from('captain-docs').createSignedUrl(doc[1], 3600);
    if (s.error) { h('span', doc[0] + ': خطأ  ', 'mut', links); continue; }
    var a = h('a', 'عرض ' + doc[0], null, links); a.href = s.data.signedUrl; a.target = '_blank'; a.style.marginLeft = '14px';
  }
  // مقارنة الوجه: الهوية والسيلفي جنب بعض
  if ('selfie_url' in d) {
    var own = function (p) { return p && d.auth_id && String(p).indexOf(d.auth_id + '/') === 0 && String(p).indexOf('..') < 0; };
    if (!own(d.selfie_url)) h('div', '⚠️ ما في سيلفي مع الهوية', 'mut', box);
    else {
      h('div', '🪪 قارن الوجهين. السيلفي انرفع: ' + (d.selfie_at ? when(d.selfie_at) : '-'), 'mut', box);
      var cmp = h('div', null, null, box); cmp.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px;align-items:start';
      for (var im of [['الهوية', d.id_url], ['السيلفي الحي', d.selfie_url]]) {
        var cell = h('div', null, null, cmp); h('div', im[0], 'mut', cell);
        if (!own(im[1])) { h('div', '-', 'mut', cell); continue; }
        var sg = await sb.storage.from('captain-docs').createSignedUrl(im[1], 3600);
        if (sg.error) { h('div', 'خطأ', 'mut', cell); continue; }
        var lk = h('a', null, null, cell); lk.href = sg.data.signedUrl; lk.target = '_blank'; lk.rel = 'noopener';
        var pic = h('img', null, null, lk); pic.src = sg.data.signedUrl; pic.alt = im[0]; pic.loading = 'lazy'; pic.style.cssText = 'width:100%;max-height:260px;object-fit:contain;background:#000;border-radius:10px;display:block';
      }
    }
  }
  function action(label, value, cls) {
    h('button', label, 'sm ' + cls, box).onclick = async function () {
      if (value === 'approved' && !(await ylAsk('selfie_url' in d && !d.selfie_url ? 'هالكابتن ما صوّر سيلفي مع الهوية. توافق عليه بدونه؟' : 'selfie_url' in d ? 'تأكدت إن وجهه بالسيلفي نفس وجه الهوية، وعمل الحركة المكتوبة؟' : label + '؟'))) return;
      var patch = { approval: value };
      if (value === 'rejected') { var why = await ylPrompt('شو سبب الرفض؟ (بيوصل للكابتن)', 'الأوراق مش واضحة'); if (why == null) return; patch.reject_reason = why.trim().slice(0, 200); }
      if (value === 'suspended') { var whyS = await ylPrompt('شو سبب الإيقاف؟ (بيوصل للكابتن، وفيك تتركه فاضي)', ''); if (whyS == null) return; patch.reject_reason = whyS.trim().slice(0, 200) || null; }
      var u = await sb.from('drivers').update(patch).eq('id', d.id).select();
      if (u.error || !u.data.length) return alert(u.error ? (/owner_only/.test(u.error.message) ? 'قبول وإيقاف الكباتن بس لصاحب التطبيق' : /plate_taken/.test(u.error.message) ? 'ما انقبل: رقم اللوحة ' + (d.plate || '') + ' مسجّل لكابتن ثاني. تأكد مين صاحبه، أو افتحله التعديل ليصلّحه.' : u.error.message) : 'ما تعدّل إشي، افحص الصلاحيات');
      // الإشعار بيوصله لحاله إذا سامح بالإشعارات. الواتساب احتياط
      if (value === 'approved' && d.approval !== 'suspended') { var w = String(d.phone || '').replace(/\D/g, '').replace(/^0/, '962'); if (/^9627\d{8}$/.test(w) && (await ylAsk('انقبل ✅\n\nانبعتله إشعار بالموافقة. إذا كان مانع الإشعارات بموبايله ما بيوصله. تبعتله واتساب كمان؟', 'واتساب', 'لا'))) window.open('https://wa.me/' + w + '?text=' + encodeURIComponent('أهلاً ' + (d.first_name || d.name || '') + '، تم قبولك ككابتن بـRooRide ✅\nبلّش الشغل الآن: افتح تطبيق الكابتن واستقبل الطلبات.'), '_blank'); }
      show();
    };
  }
  if ('edit_open' in d) h('button', d.edit_open ? '🔓 التعديل مفتوح. اقفله' : '🔒 اسمح له يعدّل السيارة والأوراق', 'sm', box).onclick = async function () {
    if (!d.edit_open && !(await ylAsk('بيقدر يغيّر سيارته وأوراقه. إذا كان مقبول وغيّر شي، بيرجع للمراجعة. وبيتقفل لحاله لما توافق عليه. تسمح؟'))) return;
    var u = await sb.from('drivers').update({ edit_open: !d.edit_open }).eq('id', d.id).select();
    if (u.error || !u.data.length) return alert(u.error ? u.error.message : 'ما تعدّل إشي، افحص الصلاحيات');
    show();
  };
  if (d.approval !== 'approved') action(d.approval === 'suspended' ? 'رجّعه' : 'موافقة', 'approved', 'ok');
  if (d.approval === 'pending') action('رفض', 'rejected', 'no');
  if (d.approval === 'approved') action('إيقاف الكابتن', 'suspended', 'no');
  return box;
}

sb.auth.getSession().then(function (r) { if (r.data.session) return start(); if (window.rrStay && rrStay(sb, 'rr-admin-auth', r)) return; login(); });

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
