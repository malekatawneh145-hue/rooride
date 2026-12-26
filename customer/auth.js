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
    + '#ab .m{text-align:center;min-height:22px;margin-bottom:8px;font-size:15px}'
    + '#ab .sub{text-align:center;font-size:13px;color:#5B606A;margin-top:16px}'
    + '#ab .sub a{color:' + O + '}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = document.createElement('div'); box.id = 'ab';
  document.body.appendChild(box);

  function inp(id, ph, type) { return '<input id="' + id + '" placeholder="' + ph + '" type="' + (type || 'text') + '">'; }
  function $(id) { return box.querySelector('#' + id); }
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
  function view(title, html) {
    box.innerHTML = '<div class="w"><h2>' + title + '</h2>' + html + '<div class="m" id="m"></div></div>';
  }

  function uncover() { var c = document.getElementById('cvr'); if (c) c.remove(); }

  // === الشاشة الرئيسية: دخول بالرقم ===
  function phoneEntry() {
    view('<img class="yl-logo" src="icon-192.png" alt="" style="object-fit:cover">RooRide<div class="yl-tag" style="font-size:15px;font-weight:500;margin:6px 0 0">مشوارك أسهل، بسعر واضح</div>',
      '<p style="text-align:center;font-size:15px;margin:0 0 16px">أدخل رقمك وبنبعتلك رمز على واتساب</p>'
      + inp('ph', '07XXXXXXXX', 'tel')
      + '<button class="p" id="go">ابعتلي رمز</button>'
      + '<div class="sub"><a href="#" id="eml">ادخل بالإيميل</a></div>');
    var phi = $('ph');
    phi.setAttribute('inputmode', 'tel');
    phi.setAttribute('maxlength', '13');
    phi.setAttribute('dir', 'ltr');
    $('eml').onclick = function (e) { e.preventDefault(); emailLogin(); };
    $('go').onclick = async function () {
      var raw = phi.value, norm = normJoPhone(raw);
      if (!norm) return msg('الرقم لازم يكون أردني مثل 0791234567');
      var intl = '+962' + norm.slice(1);
      var go = $('go'), t0 = go.textContent; go.disabled = true; go.textContent = 'جاري الإرسال…';
      var r;
      try {
        r = await sb.auth.signInWithOtp({ phone: intl, options: { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) } });
      } catch (e) {
        r = { error: { message: 'network ' + (e && e.message || '') } };
      }
      go.disabled = false; go.textContent = t0;
      if (r.error) {
        var em = String(r.error.message || '');
        if (/ما قدرنا نبعت|unable to send/i.test(em)) return msg('ما قدرنا نبعت الرمز، جرّب بعدين أو ادخل بالإيميل');
        return msg(em);
      }
      phoneOtp(intl);
    };
  }

  // === شاشة الرمز ===
  function phoneOtp(phone) {
    var display = '0' + phone.replace('+962', '');
    view('أكّد رقمك',
      '<p style="text-align:center;font-size:15px;line-height:1.8;margin:0 0 16px">بعتنالك رمز على واتساب<br><b style="direction:ltr;unicode-bidi:embed">' + display + '</b></p>'
      + inp('otp', 'الرمز', 'text')
      + '<button class="p" id="go">تأكيد</button>'
      + '<button id="resend" disabled>إعادة إرسال (<span id="cd">60</span>)</button>'
      + '<button id="back" style="border:none">تغيير الرقم</button>');
    var o = $('otp');
    o.setAttribute('inputmode', 'numeric');
    o.setAttribute('maxlength', '6');
    o.setAttribute('autocomplete', 'one-time-code');
    o.focus();

    // عداد 60 ثانية لإعادة الإرسال
    var left = 60, cdEl = $('cd'), resend = $('resend');
    var timer = setInterval(function () {
      left--;
      if (left <= 0) { clearInterval(timer); resend.disabled = false; resend.textContent = 'إعادة إرسال الرمز'; return; }
      cdEl.textContent = left;
    }, 1000);

    $('back').onclick = function () { clearInterval(timer); phoneEntry(); };
    $('go').onclick = async function () {
      var t = o.value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '');
      if (!t || t.length < 6) return msg('اكتب الرمز المكوّن من 6 أرقام');
      var go = $('go'); go.disabled = true; msg('جاري التحقق...', true);
      var r;
      try { r = await sb.auth.verifyOtp({ phone: phone, token: t, type: 'sms' }); }
      catch (e) { r = { error: { message: 'network' } }; }
      go.disabled = false;
      if (r.error) return msg('الرمز غلط أو انتهت مدته، جرّب مرة ثانية');
      clearInterval(timer);
      box.style.display = 'none';
    };
    resend.onclick = async function () {
      if (resend.disabled) return;
      resend.disabled = true;
      var r;
      try { r = await sb.auth.signInWithOtp({ phone: phone, options: { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) } }); }
      catch (e) { r = { error: { message: 'network' } }; }
      if (r.error) { resend.disabled = false; return msg(r.error.message); }
      msg('بعتنالك رمز جديد', true);
      left = 60; cdEl = $('cd');
      resend.innerHTML = 'إعادة إرسال (<span id="cd">60</span>)';
      cdEl = $('cd');
      timer = setInterval(function () {
        left--;
        if (left <= 0) { clearInterval(timer); resend.disabled = false; resend.textContent = 'إعادة إرسال الرمز'; return; }
        cdEl.textContent = left;
      }, 1000);
    };
  }

  // === دخول بالإيميل (فولباك) ===
  function emailLogin() {
    view('<img class="yl-logo" src="icon-192.png" alt="" style="object-fit:cover">RooRide',
      inp('e', 'الإيميل', 'email') + inp('p', 'كلمة السر', 'password')
      + '<button class="p" id="go">دخول</button><button id="new">إنشاء حساب جديد</button><button id="fg" style="border:none">نسيت كلمة السر؟</button>'
      + '<div class="sub"><a href="#" id="phn">ادخل بالرقم</a></div>');
    $('phn').onclick = function (e) { e.preventDefault(); phoneEntry(); };
    $('fg').onclick = forgot;
    $('go').onclick = async function () {
      var go = $('go'), t0 = go.textContent; go.disabled = true; go.textContent = 'جاري الدخول…';
      var r;
      try { r = await sb.auth.signInWithPassword({ email: $('e').value.trim(), password: $('p').value, options: { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) } }); }
      catch (e) { r = { error: { message: 'network ' + (e && e.message || '') } }; }
      go.disabled = false; go.textContent = t0;
      if (r.error) {
        var em = String(r.error.message || '');
        msg(/not confirmed/i.test(em) ? 'اضغط رابط التأكيد اللي وصلك على الإيميل أول'
          : /invalid login|invalid credentials|invalid_grant/i.test(em) ? 'الإيميل أو كلمة السر غلط' : ar(em));
      }
      else box.style.display = 'none';
    };
    $('new').onclick = signup;
  }

  function signup() {
    view('إنشاء حساب',
      inp('fn', 'الاسم الأول') + inp('ln', 'الاسم الثاني') + inp('ph', 'رقم الموبايل (07XXXXXXXX)', 'tel') + inp('e', 'الإيميل', 'email')
      + inp('p1', 'كلمة السر (8 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">إنشاء الحساب</button><button id="back">رجوع</button>'
      + '<div style="text-align:center;font-size:13px;color:#5B606A;margin-top:8px">بإنشاء الحساب إنت موافق على <a href="terms.html" style="color:#E50920">شروط الاستخدام والخصوصية</a></div>');
    $('back').onclick = emailLogin;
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
        options: { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined),
          data: { first_name: fn, last_name: ln, name: fn + ' ' + ln, phone: ph },
          emailRedirectTo: location.origin + location.pathname
        }
      });
      if (r.error && /already registered|already been registered|already exists/i.test(r.error.message)) return sent(em);
      if (r.error) return msg(r.error.message);
      if (r.data.session) { box.style.display = 'none'; return; }
      sent(em);
    };
  }


  function sent(em) {
    view('افتح إيميلك ' + ylIco('mail',20),
      '<p style="text-align:center;line-height:1.8">بعتنا رابط التأكيد على<br><b>' + String(em).replace(/[<>&"]/g, '') + '</b><br>اضغط الرابط وبيتفعّل حسابك، وبعدين سجّل دخول.<br><small>إذا ما وصل شوف مجلد Spam. وإذا عندك حساب بهالإيميل من قبل ما رح يوصلك رابط: ارجع وادخل أو استعمل "نسيت كلمة السر"</small></p>'
      + '<div hidden>' + inp('otp', 'الرمز', 'text')
      + '<button class="p" id="go">تأكيد</button></div>'
      + '<button id="resend">إعادة إرسال الرابط</button>'
      + '<button id="back">رجوع لتسجيل الدخول</button>');
    var o = $('otp');
    o.setAttribute('inputmode', 'numeric');
    o.setAttribute('maxlength', '8');
    o.setAttribute('autocomplete', 'one-time-code');
    $('back').onclick = emailLogin;
    $('go').onclick = async function () {
      var t = o.value.replace(/\s/g, '');
      if (!t) return msg('اكتب الرمز');
      msg('جاري التحقق...', true);
      var r = await sb.auth.verifyOtp({ email: em, token: t, type: 'signup' });
      if (r.error) return msg('الرمز غلط أو منتهي، جرّب مرة ثانية');
      box.style.display = 'none';
    };
    $('resend').onclick = async function () {
      var r = await sb.auth.resend({ type: 'signup', email: em, options: { emailRedirectTo: location.origin + location.pathname } });
      if (r.error) return msg(r.error.message);
      msg('أرسلنا رابط جديد', true);
    };
  }

  function forgot() {
    view('نسيت كلمة السر',
      '<p style="text-align:center">اكتب إيميلك وبنبعتلك رابط لتغيّرها</p>'
      + inp('e', 'الإيميل', 'email')
      + '<button class="p" id="go">إرسال الرابط</button><button id="back">رجوع</button>');
    $('back').onclick = emailLogin;
    $('go').onclick = async function () {
      var em = $('e').value.trim();
      if (!em) return msg('اكتب الإيميل');
      var go = $('go'); go.disabled = true; msg('جاري الإرسال...', true);
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname, captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) });
      go.disabled = false;
      if (r.error) return msg(r.error.message);
      resetOtp(em);
    };
  }

  function resetOtp(em) {
    view('افتح إيميلك ' + ylIco('mail',20),
      '<p style="text-align:center">بعتنا رابط على<br><b id="rem"></b><br><small>افتحه وحط كلمة سر جديدة، وبعدين ارجع لهون وسجّل دخول. إذا ما وصل شوف مجلد Spam</small></p>'
      + '<div hidden><input id="rotp" inputmode="numeric" autocomplete="one-time-code" placeholder="الصق الرمز هون">'
      + '<button class="p" id="rok">تأكيد الرمز</button></div>'
      + '<p id="rmsg" style="text-align:center"></p>'
      + '<button id="ragain">إرسال الرابط من جديد</button>'
      + '<button id="rback">رجوع لتسجيل الدخول</button>');
    $('rem').textContent = em;
    $('rback').onclick = emailLogin;
    $('ragain').onclick = async function () {
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname });
      $('rmsg').textContent = r.error ? ar(r.error.message) : 'بعتنا رابط جديد';
    };
    $('rok').onclick = async function () {
      var code = $('rotp').value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '');
      if (!code) { $('rmsg').textContent = 'اكتب الرمز'; return; }
      $('rok').disabled = true;
      var r = await sb.auth.verifyOtp({ email: em, token: code, type: 'recovery' });
      $('rok').disabled = false;
      if (r.error) { $('rmsg').textContent = 'الرمز غلط أو انتهت مدته'; return; }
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

  sb.auth.onAuthStateChange(function (ev, session) {
    if (ev === 'PASSWORD_RECOVERY') { recovering = true; newpass(); return; }
    if (ev === 'SIGNED_OUT' && !recovering) {
      recovering = false; window.activeRide = false; document.body.classList.remove('ride-on');
      ['rr_saved','rr_saved_names','rr_recent','rr_pn','rr_ride'].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});
      box.style.display = ''; phoneEntry(); return;
    }
    if (session && !recovering) box.style.display = 'none';
  });

  sb.auth.getSession().then(function (r) {
    if (r.data.session) { if (window.rrRecovery) newpass(); else if (!recovering) box.style.display = 'none'; } else { recovering = false; phoneEntry(); }
    uncover();
  });
})();
