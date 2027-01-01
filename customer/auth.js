// توحيد رقم الموبايل الأردني لصيغة 07XXXXXXXX (يرجع null إذا الرقم غلط)
window.normJoPhone = function (v) {
  var d = String(v || '').replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '');
  d = d.replace(/^00/, '').replace(/^962/, '0');
  if (/^9\d{8}$/.test(d)) d = '0' + d;
  return /^07[789]\d{7}$/.test(d) ? d : null;
};

(function () {
  var O = '#E50920';
  var css = '#ab{position:fixed;inset:0;z-index:9999;background:#fff;display:flex;align-items:flex-start;justify-content:center;direction:rtl;font-family:sans-serif;overflow:auto}#ab>*{margin-top:auto;margin-bottom:auto}'
    + '#ab .w{width:100%;max-width:420px;padding:24px}'
    + '#ab h2{text-align:center;margin:0 0 20px}'
    + '#ab input{width:100%;box-sizing:border-box;padding:16px;margin-bottom:12px;border:1px solid #ccc;border-radius:16px;font-size:17px;text-align:center}'
    + '#ab button{width:100%;padding:16px;margin-bottom:12px;border-radius:16px;font-size:18px;cursor:pointer;border:1px solid ' + O + ';background:#fff;color:' + O + '}'
    + '#ab button.p{background:' + O + ';color:#fff}'
    + '#ab .m{text-align:center;min-height:22px;margin-bottom:8px;font-size:15px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = document.createElement('div'); box.id = 'ab';
  document.body.appendChild(box);

  function inp(id, ph, type) { return '<input id="' + id + '" placeholder="' + ph + '" type="' + (type || 'text') + '">'; }
  function $(id) { return box.querySelector('#' + id); }
  // رسائل Supabase بالإنجليزي -> عربي
  var AR = [[/already registered|already been registered|already exists/i, 'هالإيميل مسجّل قبل، جرّب تسجّل دخول أو "نسيت كلمة السر"'],
    [/password should be at least|weak_password|password is too weak|weak password/i, 'كلمة السر ضعيفة، لازم 8 أحرف على الأقل'],
    [/same password|different from the old/i, 'كلمة السر الجديدة لازم تكون غير القديمة'],
    [/invalid.*email|email.*invalid|unable to validate email/i, 'الإيميل مش مكتوب صح'],
    [/rate limit|too many|security purposes|seconds/i, 'محاولات كتير، استنى دقيقة وجرّب'],
    [/expired|invalid.*(otp|token)|token.*(expired|invalid)/i, 'الرمز غلط أو انتهت مدته'],
    [/network|fetch|failed to fetch|timeout/i, 'النت ضعيف أو مقطوع، جرّب كمان مرة'],
    [/signups not allowed|signup.*disabled/i, 'التسجيل موقّف هلأ، جرّب بعدين']];
  function ar(t) { t = String(t || ''); if (/[\u0600-\u06FF]/.test(t)) return t; for (var i = 0; i < AR.length; i++) if (AR[i][0].test(t)) return AR[i][1]; return t ? 'صار خطأ، جرّب كمان مرة' : t; }
  function msg(t, ok) { var m = $('m'); m.textContent = ok ? t : ar(t); m.style.color = ok ? '#080' : '#d00'; }
  // زر الرجوع بالموبايل: من أي شاشة دخول بيرجّع لتسجيل الدخول بدل ما يطلّع من التطبيق
  var bk = false;
  function backTo(fn) {
    if (!window.Back) return;
    if (!fn) { if (bk) { bk = false; Back.pop('auth'); } return; }
    var f = function () { bk = false; fn(); };
    if (bk) Back.swap('auth', 'auth', f); else { bk = true; Back.push('auth', f); }
  }
  function view(title, html) {
    backTo(title === 'RooRide' || recovering ? null : login);
    box.innerHTML = '<div class="w"><div class="lgw" aria-hidden="true"></div><h2' + (title === 'RooRide' ? ' class="hid"' : '') + '>' + title + '</h2>' + html + '<div class="m" id="m"></div></div>';
  }

  function uncover() { var c = document.getElementById('cvr'); if (c) c.remove(); }

  function login() {
    view('RooRide',
      (simOn ? inp('e', 'رقم الموبايل أو الإيميل') : inp('e', 'الإيميل', 'email')) + inp('p', 'كلمة السر', 'password')
      + '<button class="p" id="go">دخول</button><button id="new">إنشاء حساب جديد</button><button id="fg" style="border:none">نسيت كلمة السر؟</button><button id="lng" data-nolang="1" style="border:none;font-size:13px;opacity:.8">' + ((window.ylLang || 'ar') === 'en' ? 'عربي' : 'English') + '</button>');
    if ($('lng')) $('lng').onclick = function () { if (window.setLang) setLang((window.ylLang || 'ar') === 'en' ? 'ar' : 'en'); };
    $('fg').onclick = forgot;
    $('go').onclick = async function () {
      // الزر بيتعطّل وقت الدخول، وغلط النت ما بيطلع "كلمة السر غلط"
      var go = $('go'), t0 = go.textContent; go.disabled = true; go.textContent = 'جاري الدخول…';
      var r;
      var id = $('e').value.trim(), pn = id.indexOf('@') < 0 ? normJoPhone(id) : null;
      try { r = await sb.auth.signInWithPassword({ [pn ? 'phone' : 'email']: pn ? '+962' + pn.slice(1) : id, password: $('p').value, options: { captchaToken: (window.ylCaptcha ? await ylCaptcha(this) : undefined) } }); }
      catch (e) { r = { error: { message: 'network ' + (e && e.message || '') } }; }
      go.disabled = false; go.textContent = t0;
      if (r.error) {
        var em = String(r.error.message || '');
        if (/not confirmed/i.test(em) && !pn) return sent(id); // سجّل وما كتب الرمز: منرجّعه لشاشة الرمز
        msg((window.ylCaptchaErr && ylCaptchaErr(em)) || (/not confirmed/i.test(em) ? 'لازم تأكد حسابك أول'
          : /invalid login|invalid credentials|invalid_grant|phone_provider|phone logins/i.test(em) ? (pn ? 'الرقم أو كلمة السر غلط. إذا سجّلت بالإيميل، ادخل بالإيميل' : 'الإيميل أو كلمة السر غلط') : ar(em)));
      }
      else box.style.display = 'none';
    };
    $('new').onclick = signup;
  }

  // حساب برقم الشريحة: التطبيق بيعرض الرقم والزبون بيكبس عليه. بلا رمز وبلا إيميل. مطفي من السيرفر لحد ما ينفتح
  var HINT = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins && Capacitor.Plugins.RooDiag, simOn = false;
  if (HINT && /RooSim/.test(navigator.userAgent)) sb.rpc('phone_signup_on').then(function (r) { simOn = r.data === true; var e = $('e'); if (simOn && e && $('p') && !e.value) { e.placeholder = window.ylT ? ylT('رقم الموبايل أو الإيميل') : 'رقم الموبايل أو الإيميل'; e.type = 'text'; } }, function () {});
  function signup() {
    if (!simOn) return emailSignup();
    view('حساب جديد', '<p style="text-align:center">أول إشي، خلينا نتأكد من رقمك</p>'
      + '<button class="p" id="sim">أكّد رقمي</button><button id="em">سجّل بالإيميل</button><button id="back" style="border:none">رجوع</button>');
    $('back').onclick = login; $('em').onclick = emailSignup;
    $('sim').onclick = async function () {
      var b = this; b.disabled = true; var n = null, no = false;
      try { n = normJoPhone((await HINT.phoneHint()).phone); } catch (e) { no = /cancel/.test(String(e && e.message)); }
      b.disabled = false;
      if (n) return phoneForm(n);
      if (no) return msg('اكبس على رقمك، أو سجّل بالإيميل');
      view('ما قدرنا نعرف رقمك', '<p style="text-align:center">ولا يهمك، سجّل بالإيميل وبنبعتلك رمز</p><button class="p" id="em">سجّل بالإيميل</button><button id="back">رجوع</button>');
      $('em').onclick = emailSignup; $('back').onclick = signup;
    };
  }
  function phoneForm(n) {
    view('كمّل حسابك', '<div class="pn" dir="ltr">✓ ' + n.replace(/^(\d{3})(\d{3})/, '$1 $2 ') + '</div>'
      + '<div class="two">' + inp('fn', 'الاسم الأول') + inp('ln', 'الاسم الثاني') + '</div>' + inp('p1', 'كلمة السر (8 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">إنشاء الحساب</button><button id="back" style="border:none">مش رقمي</button>'
      + '<div style="text-align:center;font-size:13px;color:#5B606A;margin-top:8px">بإنشاء الحساب إنت موافق على <a href="terms.html" style="color:#E50920">شروط الاستخدام والخصوصية</a></div>');
    $('back').onclick = emailSignup;
    $('go').onclick = async function () {
      var fn = $('fn').value.trim(), ln = $('ln').value.trim(), a = $('p1').value;
      if (!fn || !ln) return msg('عبّي كل الحقول');
      if (a.length < 8) return msg('كلمة السر لازم 8 أحرف على الأقل');
      if (a !== $('p2').value) return msg('كلمتا السر غير متطابقتين');
      var go = this; go.disabled = true; msg('جاري الإنشاء...', true);
      var r; try { r = await sb.auth.signUp({ phone: '+962' + n.slice(1), password: a, options: { data: { first_name: fn, last_name: ln, name: fn + ' ' + ln, phone: n } } }); } catch (e) { r = { error: { message: 'network' } }; }
      go.disabled = false;
      if (r.error) return msg(/already/i.test(r.error.message) ? 'هالرقم مسجّل قبل. ادخل بحسابك أو احكي مع الدعم' : r.error.message);
      if (r.data.session) box.style.display = 'none'; else msg('ما زبط التسجيل بالرقم، سجّل بالإيميل');
    };
  }

  function emailSignup() {
    view('إنشاء حساب',
      '<div class="two">' + inp('fn', 'الاسم الأول') + inp('ln', 'الاسم الثاني') + '</div>' + inp('ph', 'رقم الموبايل (07XXXXXXXX)', 'tel') + inp('e', 'الإيميل', 'email')
      + inp('p1', 'كلمة السر (8 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">إنشاء الحساب</button><button id="back">رجوع</button>'
      + '<div style="text-align:center;font-size:13px;color:#5B606A;margin-top:8px">بإنشاء الحساب إنت موافق على <a href="terms.html" style="color:#E50920">شروط الاستخدام والخصوصية</a></div>');
    $('back').onclick = login;
    $('go').onclick = async function () {
      var fn = $('fn').value.trim(), ln = $('ln').value.trim(), em = $('e').value.trim();
      var a = $('p1').value, b = $('p2').value, ph = normJoPhone($('ph').value);
      if (!fn || !ln || !em) return msg('عبّي كل الحقول');
      if (!ph) return msg('رقم الموبايل لازم يكون أردني مثل 0791234567');
      if (a.length < 8) return msg('كلمة السر لازم 8 أحرف على الأقل');
      if (a !== b) return msg('كلمتا السر غير متطابقتين');
      msg('جاري الإنشاء...', true);
      var r = await sb.auth.signUp({
        email: em, password: a,
        options: { captchaToken: (window.ylCaptcha ? await ylCaptcha(this) : undefined),
          data: { first_name: fn, last_name: ln, name: fn + ' ' + ln, phone: ph },
          emailRedirectTo: location.origin + location.pathname
        }
      });
      if (r.error ? /already registered|already been registered|already exists/i.test(r.error.message) : r.data.user && r.data.user.identities && !r.data.user.identities.length) return msg('هالإيميل مسجّل قبل، جرّب تسجّل دخول أو "نسيت كلمة السر"');
      if (r.error) return msg(r.error.message);
      if (r.data.session) { box.style.display = 'none'; return; }
      sent(em);
    };
  }


  function sent(em) {
    view('اكتب الرمز ' + ylIco('mail',20),
      '<p style="text-align:center;line-height:1.8">بعتنا رمز على<br><b>' + String(em).replace(/[<>&"]/g, '') + '</b></p>'
      + inp('otp', 'الرمز', 'text')
      + '<button class="p" id="go">تأكيد</button>'
      + '<button id="resend">ابعتلي رمز جديد</button>'
      + '<button id="back" style="border:none">رجوع لتسجيل الدخول</button>');
    var o = $('otp');
    o.setAttribute('inputmode', 'numeric');
    o.setAttribute('maxlength', '8');
    o.setAttribute('autocomplete', 'one-time-code');
    $('back').onclick = login;
    $('go').onclick = async function () {
      var t = o.value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '');
      if (!t) return msg('اكتب الرمز');
      msg('جاري التحقق...', true);
      var b = this; b.disabled = true;
      var r; try { r = await sb.auth.verifyOtp({ email: em, token: t, type: 'signup' }); } catch (e) { r = { error: e }; }
      b.disabled = false;
      if (r.error) return msg(/fetch|network|timeout|load failed/i.test((r.error.name || '') + ' ' + (r.error.message || '')) || !navigator.onLine ? 'ما في نت، جرّب كمان مرة' : 'الرمز غلط أو انتهت مدته');
      box.style.display = 'none';
    };
    $('resend').onclick = async function () {
      var r = await sb.auth.resend({ type: 'signup', email: em, options: { captchaToken: (window.ylCaptcha ? await ylCaptcha(this) : undefined), emailRedirectTo: location.origin + location.pathname } });
      if (r.error) return msg(r.error.message);
      msg('بعتنا رمز جديد', true);
    };
  }

  function forgot() {
    view('نسيت كلمة السر',
      '<p style="text-align:center">اكتب إيميلك وبنبعتلك رمز لتغيّرها</p>'
      + inp('e', 'الإيميل', 'email')
      + '<button class="p" id="go">ابعتلي الرمز</button><button id="back">رجوع</button>' + (simOn ? '<button id="hp" style="border:none">سجّلت برقمك؟ احكي مع الدعم</button>' : ''));
    if ($('hp')) $('hp').onclick = function () { window.open('https://wa.me/962781972621', '_blank'); };
    $('back').onclick = login;
    $('go').onclick = async function () {
      var em = $('e').value.trim();
      if (!em) return msg('اكتب الإيميل');
      if (em.indexOf('@') < 0 && normJoPhone(em)) return msg('حساب الرقم بيرجع عن طريق الدعم. اكبس "احكي مع الدعم"');
      var go = $('go'); go.disabled = true; msg('جاري الإرسال...', true);
      // ما إله حساب: منحكيله بصراحة. إذا السيرفر ما جاوب (نت أو كثرة محاولات) منكمّل عادي
      var ex = null; try { ex = (await Promise.race([sb.rpc('account_exists', { p_email: em }), new Promise(function (k) { setTimeout(function () { k({}); }, 4000); })])).data; } catch (e) {}
      if (ex === false) return noAccount(em);
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname, captchaToken: (window.ylCaptcha ? await ylCaptcha(this) : undefined) });
      go.disabled = false;
      if (r.error) return msg(r.error.message);
      resetOtp(em);
    };
  }

  function noAccount(em) {
    view('إنت مش مسجّل عنا', '<p style="text-align:center">ما في حساب بهالإيميل<br><b id="nem"></b><br><small>ممكن تكون مسجّل بإيميل ثاني</small></p>'
      + '<button class="p" id="nnew">إنشاء حساب جديد</button><button id="nfg">جرّب إيميل ثاني</button><button id="nback" style="border:none">رجوع لتسجيل الدخول</button>');
    $('nem').textContent = em; $('nnew').onclick = function () { emailSignup(); $('e').value = em; }; $('nfg').onclick = forgot; $('nback').onclick = login;
  }

  function resetOtp(em) {
    view('اكتب الرمز ' + ylIco('mail',20),
      '<p style="text-align:center">بعتنا رمز على<br><b id="rem"></b><br><small>اكتبه هون وبعدها بتحط كلمة سر جديدة</small></p>'
      + '<input id="rotp" inputmode="numeric" maxlength="8" autocomplete="one-time-code" placeholder="الرمز">'
      + '<div class="m" id="rmsg"></div><button class="p" id="rok">تأكيد</button>'
      + '<button id="ragain">ابعتلي رمز جديد</button>'
      + '<button id="rback" style="border:none">رجوع لتسجيل الدخول</button>');
    $('rem').textContent = em;
    $('rback').onclick = login;
    $('ragain').onclick = async function () {
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname, captchaToken: (window.ylCaptcha ? await ylCaptcha(this) : undefined) });
      $('rmsg').style.color = r.error ? '' : '#080'; $('rmsg').textContent = r.error ? ar(r.error.message) : 'بعتنا رمز جديد';
    };
    $('rok').onclick = async function () {
      var code = $('rotp').value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '');
      if (!code) { $('rmsg').style.color = ''; $('rmsg').textContent = 'اكتب الرمز'; return; }
      $('rok').disabled = true;
      var b = $('rok'), r; try { r = await sb.auth.verifyOtp({ email: em, token: code, type: 'recovery' }); } catch (e) { r = { error: e }; }
      b.disabled = false; // الشاشة ممكن تكون تبدّلت لـ"كلمة السر الجديدة"
      if (r.error) { if ($('rmsg')) $('rmsg').style.color = ''; if ($('rmsg')) $('rmsg').textContent = /fetch|network|timeout|load failed/i.test((r.error.name || '') + ' ' + (r.error.message || '')) || !navigator.onLine ? 'ما في نت، جرّب كمان مرة' : 'الرمز غلط أو انتهت مدته'; return; }
      recovering = true;
      newpass();
    };
  }

  function newpass() {
    box.style.display = 'flex';
    view('كلمة السر الجديدة',
      inp('p1', 'كلمة السر الجديدة (8 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">حفظ</button>');
    $('go').onclick = async function () {
      var a = $('p1').value, b = $('p2').value;
      if (a.length < 8) return msg('كلمة السر لازم 8 أحرف على الأقل');
      if (a !== b) return msg('كلمتا السر غير متطابقتين');
      var r = await sb.auth.updateUser({ password: a });
      // إذا السيرفر طلب تأكيد الهوية (تغيير كلمة السر الآمن): منبعت رمز على الإيميل ومنطلبه
      if (r.error && /reauthenticat|nonce/i.test(r.error.message || '')) {
        await sb.auth.reauthenticate();
        var code = window.ylPrompt ? await ylPrompt('بعتنالك رمز على إيميلك لتأكيد تغيير كلمة السر. اكتبه هون:') : null;
        if (!code) return msg('ما تغيّرت كلمة السر');
        r = await sb.auth.updateUser({ password: a, nonce: String(code).trim() });
      }
      if (r.error) return msg(r.error.message);
      recovering = false;
      if (window.rrRecovery) { window.rrRecovery = false; if (window.ylMsg) await ylMsg('تغيّرت كلمة السر — استعمل الجديدة من هلأ.'); location.replace(location.pathname); return; }
      box.style.display = 'none';
    };
  }

  var recovering = !!window.rrRecovery;

  // رقم عشوائي للتطبيق على هالموبايل، ما إله علاقة برقم الجهاز. منه بتعرف الإدارة إذا زبون موقوف رجع بحساب جديد
  var devFor = null;
  function noteDev(u) {
    if (!u || devFor === u) return; devFor = u;
    try {
      var d = localStorage.getItem('rr_dev');
      if (!/^[0-9a-f-]{36}$/.test(d || '')) { if (!window.crypto || !crypto.getRandomValues) return; d = '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16); }); localStorage.setItem('rr_dev', d); }
      setTimeout(function () { sb.rpc('note_device', { p_dev: d }).then(function (r) { if (r.error) devFor = null; }, function () { devFor = null; }); }, 3000);
    } catch (e) {}
  }
  sb.auth.onAuthStateChange(function (ev, session) {
    if (session) noteDev(session.user.id);
    if (ev === 'PASSWORD_RECOVERY') { recovering = true; newpass(); return; }
    if (ev === 'SIGNED_OUT' && !recovering) {
      recovering = false; window.activeRide = false; document.body.classList.remove('ride-on');
      ['rr_saved','rr_saved_names','rr_recent','rr_recent_hide','rr_pn','rr_ride'].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});
      box.style.display = ''; login(); return;
    }
    if (session && !recovering) { box.style.display = 'none'; backTo(null); }
  });

  sb.auth.getSession().then(function (r) {
    if (r.data.session) { if (window.rrRecovery) newpass(); else if (!recovering) box.style.display = 'none'; } else if (window.rrStay && rrStay(sb, 'rr-passenger-auth', r)) { /* النت ضعيف: ناطرين */ } else { recovering = false; login(); }
    uncover();
  });
})();
