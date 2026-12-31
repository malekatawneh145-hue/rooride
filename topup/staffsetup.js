// أول دخول لمدير أو موظف كاش: كلمة سر من عنده، وبعدها ربط تطبيق المصادقة. نفس الملف بالإدارة وبالكاش
// done(me): me = null لصاحب التطبيق الأساسي. out(رسالة): بيرجع لشاشة الدخول
window.rrGate = function (root, out) {
  function net(e) { return !navigator.onLine || /fetch|network|timeout|load failed/i.test(((e && e.name) || '') + ' ' + ((e && e.message) || '')); }
  function el(t, x, c, p) { var e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; if (p) p.appendChild(e); return e; }
  function page(title, note) {
    root.textContent = ''; var w = el('form', null, 'gate', root); w.noValidate = true; el('h2', title, null, w); if (note) el('p', note, 'gn', w);
    w.msg = function (m) { t.textContent = m || ''; }; w.inp = function (type, ph, ac) { var i = el('input', null, null, w); i.type = type; i.placeholder = ph; i.setAttribute('aria-label', ph); i.autocomplete = ac; return i; };
    var t; w.end = function (btn, fn, bye) { t = el('p', '', 'gm', w); t.setAttribute('role', 'alert'); var b = el('button', btn, 'p', w), x = el('button', bye || 'خروج', 'lnk', w); x.type = 'button'; x.onclick = function () { out(''); };
      w.onsubmit = async function (e) { e.preventDefault(); if (b.disabled) return; b.disabled = true; w.msg(''); try { await fn(); } catch (er) { w.msg(net(er) ? 'ما في نت. تأكد من الاتصال' : 'ما زبط. جرّب كمان مرة'); } b.disabled = false; }; };
    return w;
  }
  return { net: net, el: el, page: page };
};

// أول مرة أو نسي كلمة السر: إيميله ← رمز ← done(). ما حدا غيره بيشوف الرمز ولا الكلمة
window.rrRecover = function (sb, root, done, out, mail) {
  var U = rrGate(root, out);
  function ask() {
    var w = U.page('أول مرة أو نسيت كلمة السر', 'اكتب إيميلك وبنبعتلك رمز عليه'), em = w.inp('email', 'إيميلك', 'username'); em.value = mail || ''; em.dir = 'auto';
    w.end('ابعتلي الرمز', async function () {
      var m = em.value.trim().toLowerCase(); if (!/.+@.+\..+/.test(m)) return w.msg('اكتب الإيميل صح');
      var r = await sb.auth.resetPasswordForEmail(m, { captchaToken: window.ylCaptcha ? await ylCaptcha() : undefined });
      if (r.error) { if (/rate|seconds|limit/i.test(r.error.message)) return w.msg('انبعت كثير، جرّب بعد شوي'); throw r.error; }
      mail = m; code();
    }, 'رجوع للدخول');
  }
  function code() {
    var w = U.page('اكتب الرمز', 'إذا ' + mail + ' مضاف عنا، بيوصلك رمز عليه. شوف البريد المزعج كمان'), c = w.inp('text', 'الرمز', 'one-time-code'); c.inputMode = 'numeric'; c.maxLength = 10; c.className = 'otp';
    w.end('تأكيد', async function () {
      var v = c.value.replace(/[٠-٩]/g, function (x) { return x.charCodeAt(0) - 1632; }).replace(/\D/g, ''); if (v.length < 6) return w.msg('اكتب الرمز كامل');
      var r = await sb.auth.verifyOtp({ email: mail, token: v, type: 'recovery' }); if (r.error) { if (U.net(r.error)) throw r.error; return w.msg('الرمز غلط أو انتهت مدته'); }
      done();
    }, 'رجوع للدخول');
    var k = U.el('button', 'ما وصلني، ابعت رمز جديد', 'lnk', w); k.type = 'button'; k.onclick = ask;
  }
  ask();
};

// force: رجع من "نسيت كلمة السر"، فلازم يحط وحدة جديدة
window.rrStaffSetup = async function (sb, root, done, out, force) {
  var U = rrGate(root, out), net = U.net, el = U.el, page = U.page;
  var r = await sb.rpc('staff_me'); if (r.error) { if (/PGRST202|could not find/i.test((r.error.code || '') + ' ' + r.error.message)) { if (force) return pass(); return done(null); } throw r.error; }
  var me = r.data; if (!me) return force ? pass() : done(null);
  if (!me.active) return out('حسابك موقوف. احكي مع المدير');
  var f = await sb.auth.mfa.listFactors(); if (f.error) throw f.error;
  var has = (f.data.totp || []).some(function (x) { return x.status === 'verified'; });

  function pass(note) {
    var w = page(me ? 'أهلاً ' + me.name : 'كلمة سر جديدة', note || 'اختار كلمة سر من عندك. ما حدا بيعرفها غيرك'), a = w.inp('password', 'كلمة سر جديدة', 'new-password'), b = w.inp('password', 'أعد كتابتها', 'new-password');
    w.end('التالي', async function () {
      if (a.value.length < 8) return w.msg('كلمة السر لازم 8 أحرف على الأقل'); if (a.value !== b.value) return w.msg('الكلمتين مش زي بعض');
      var u = await sb.auth.updateUser({ password: a.value });
      if (u.error && !/different|same/i.test(u.error.message)) { if (/weak|short|pwned/i.test(u.error.message)) return w.msg('كلمة السر سهلة، اختار أصعب'); throw u.error; }
      if (!me || (has && !me.must_change)) { try { await sb.auth.signOut({ scope: 'others' }); } catch (x) {} return done(me); }
      if (has) await finish(); else await link();
    });
  }
  async function link() {
    var e = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'staff-' + Date.now() }); if (e.error) throw e.error;
    var sec = String(e.data.totp.secret || ''), w = page('اربط تطبيق المصادقة', 'نزّل Google Authenticator، وصوّر المربع منه. كل مرة بتدخل بيطلب منك الرمز اللي فيه');
    var im = el('img', null, 'qr', w); im.src = e.data.totp.qr_code; im.alt = 'رمز المصادقة';
    var o = el('a', 'على نفس الموبايل؟ افتح تطبيق المصادقة', 'lnk', w); o.href = e.data.totp.uri || '#';
    var k = el('button', 'أو انسخ المفتاح: ' + sec.replace(/(.{4})/g, '$1 ').trim(), 'lnk key', w); k.type = 'button'; k.onclick = async function () { try { await navigator.clipboard.writeText(sec); k.textContent = 'انتسخ المفتاح ✅'; } catch (x) {} };
    var c = w.inp('text', 'الرمز (6 أرقام)', 'one-time-code'); c.inputMode = 'numeric'; c.maxLength = 6; c.className = 'otp';
    w.end('تأكيد', async function () {
      var v = c.value.replace(/[٠-٩]/g, function (x) { return x.charCodeAt(0) - 1632; }).trim(); if (!/^\d{6}$/.test(v)) return w.msg('اكتب 6 أرقام');
      var y = await sb.auth.mfa.challengeAndVerify({ factorId: e.data.id, code: v }); if (y.error) { if (net(y.error)) throw y.error; c.value = ''; return w.msg('الرمز غلط، جرّب الرمز الجديد'); }
      has = true; if (me.must_change) await finish(); else done(me);
    });
  }
  async function finish() {
    var y = await sb.rpc('staff_changed'); if (y.error) { if (/same_password/.test(y.error.message)) return pass('اختار كلمة ثانية من عندك'); throw y.error; }
    me.must_change = false; done(me);
  }
  if (me.must_change || force) pass(); else if (!has) await link(); else done(me);
};
