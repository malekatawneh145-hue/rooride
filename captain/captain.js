// رقم أردني بأي شكل (07.. / +962.. / 00962.. / أرقام عربية) ← 07XXXXXXXX، وغلط = null. نفس الدالة بتطبيق الزبون (auth.js)
window.normJoPhone = function (v) {
  var d = String(v || '').replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '');
  d = d.replace(/^00/, '').replace(/^962/, '0').replace(/^00/, '0');
  if (/^7[789]\d{7}$/.test(d)) d = '0' + d;
  return /^07[789]\d{7}$/.test(d) ? d : null;
};
(function () {
  var O = '#E50920';
  var css = 'body{direction:rtl;font-family:sans-serif}'
    + '#app{min-height:100vh;display:flex;align-items:center;justify-content:center}'
    + '#app .w{width:100%;max-width:420px;padding:24px;box-sizing:border-box}'
    + '#app h2{text-align:center;margin:0 0 20px}'
    + '#app input{width:100%;box-sizing:border-box;padding:16px;margin-bottom:12px;border:1px solid #ccc;border-radius:16px;font-size:17px;text-align:center}'
    + '#app button{width:100%;padding:16px;margin-bottom:12px;border-radius:16px;font-size:18px;cursor:pointer;border:1px solid ' + O + ';background:#fff;color:' + O + '}'
    + '#app button.p{background:' + O + ';color:#fff}'
    + '#app .m{text-align:center;min-height:22px;margin-bottom:8px;font-size:15px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var app = document.getElementById('app');
  var S = {};

  function inp(id, ph, type) { return '<input id="' + id + '" placeholder="' + ph + '" type="' + (type || 'text') + '">'; }
  function $(id) { return app.querySelector('#' + id); }
  // رسائل Supabase بالإنجليزي -> عربي
  var AR = [[/already registered|already been registered|already exists/i, 'هالإيميل مسجّل قبل، جرّب تسجّل دخول أو "نسيت كلمة السر"'],
    [/password should be at least|weak_password|password is too weak|weak password/i, 'كلمة السر ضعيفة، لازم 8 أحرف على الأقل'],
    [/same password|different from the old/i, 'كلمة السر الجديدة لازم تكون غير القديمة'],
    [/invalid.*email|email.*invalid|unable to validate email/i, 'الإيميل مش مكتوب صح'],
    [/rate limit|too many|security purposes|seconds/i, 'حاول بعد 60 ثانية'],
    [/email.*send|smtp|email.*not.*sent|provider/i, 'ما قدرنا نبعت الرمز هلأ، حاول بعد 60 ثانية'],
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
  function view(title, html, photo) {
    backTo(photo === 1 && !recovering ? login : null);
    app.innerHTML = (photo ? '<i class="phb" aria-hidden="true"></i><div class="phw">' : '') + '<div class="w' + (photo ? ' ph' : '') + '"><h2' + (photo === 2 ? ' class="hid"' : '') + '>' + title + '</h2>' + html + '<div class="m" id="m"></div></div>' + (photo ? '</div>' : '');
    if (photo) lift();
  }
  // الكرت طويل (تسجيل) أو الشاشة قصيرة: الصورة بتطلع لفوق ليضل الشعار اللي فيها مبيّن. مكانه بالصورة: من 19% لـ 39%
  function lift() {
    var w = app.querySelector('.w'), b = app.querySelector('.phb'), H = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sph')) || innerHeight, W = innerWidth;
    var h = W > H * .8 ? H : Math.max(H, W * 1672 / 941), off = (H - h) / 2, top = off + h * .19, bot = off + h * .392;
    var room = H - w.offsetHeight, up = bot + 14 - room;
    if (up > top - 28) up = bot - top + 42 <= room + 20 ? top - 28 : bot + 12; // ما في مكان إله كامل: بنخفيه كله بدل ما ينقص نصه
    b.style.transform = 'translateY(' + -Math.max(0, Math.round(up)) + 'px)';
  }

  function login() {
    view('RooRide · كابتن',
      inp('e', 'الإيميل', 'email') + inp('p', 'كلمة السر', 'password')
      + '<button class="p" id="go">دخول</button><button id="new">تسجيل كابتن جديد</button><button id="fg" style="border:none">نسيت كلمة السر؟</button><button id="lng" data-nolang="1" style="border:none;font-size:13px;opacity:.8">' + ((window.ylLang || 'ar') === 'en' ? 'عربي' : 'English') + '</button>', 2);
    $('lng').onclick = function () { if (window.setLang) setLang((window.ylLang || 'ar') === 'en' ? 'ar' : 'en'); };
    $('go').onclick = async function () {
      // الزر بيتعطّل وقت الدخول، وغلط النت ما بيطلع "كلمة السر غلط"
      var go = $('go'), t0 = go.textContent; go.disabled = true; go.textContent = 'جاري الدخول…';
      var r;
      try { r = await sb.auth.signInWithPassword({ email: $('e').value.trim(), password: $('p').value, options: { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) } }); }
      catch (e) { r = { error: { message: 'network ' + (e && e.message || '') } }; }
      go.disabled = false; go.textContent = t0;
      if (r.error) {
        var em = String(r.error.message || '');
        if (/not confirmed/i.test(em)) return sent($('e').value.trim()); // سجّل وما كتب الرمز
        msg(/not confirmed/i.test(em) ? 'لازم تأكد حسابك أول'
          : /invalid login|invalid credentials|invalid_grant/i.test(em) ? 'الإيميل أو كلمة السر غلط' : ar(em));
      }
    };
    $('new').onclick = signup;
    $('fg').onclick = forgot;
  }

  function signup() {
    view('تسجيل كابتن جديد',
      '<div class="two">' + inp('fn', 'الاسم الأول') + inp('ln', 'الاسم الثاني') + '</div>' + inp('ph', 'رقم الهاتف', 'tel')
      + inp('ct', 'نوع السيارة (مثال: تيوتا كورولا 2018)') + '<div class="two">' + inp('cc', 'لون السيارة') + inp('pl', 'رقم اللوحة') + '</div>'
      + inp('e', 'الإيميل', 'email')
      + inp('p1', 'كلمة السر (8 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">إنشاء الحساب</button><button id="back">رجوع</button>'
      + '<div style="text-align:center;font-size:13px;opacity:.75;margin-top:8px">بإنشاء الحساب إنت موافق على <a href="terms.html" style="color:#B90718">شروط الاستخدام والخصوصية</a></div>', 1);
    $('back').onclick = login;
    $('go').onclick = async function () {
      var d = { first_name: $('fn').value.trim(), last_name: $('ln').value.trim(), phone: $('ph').value.trim(), car_type: $('ct').value.trim(), car_color: $('cc').value.trim().slice(0, 30), plate: $('pl').value.trim() };
      var em = $('e').value.trim(), a = $('p1').value, b = $('p2').value;
      if (!d.first_name || !d.last_name || !d.phone || !d.car_type || !d.car_color || !d.plate || !em) return msg('عبّي كل الحقول');
      if (!(d.phone = normJoPhone(d.phone))) return msg('رقم الموبايل لازم يكون أردني مثل 0791234567');
      if (a.length < 8) return msg('كلمة السر لازم 8 أحرف على الأقل');
      if (a !== b) return msg('كلمتا السر غير متطابقتين');
      msg('جاري الإنشاء...', true);
      var r = await sb.auth.signUp({
        email: em, password: a,
        options: { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined), data: { role: 'driver', first_name: d.first_name, last_name: d.last_name, phone: d.phone, car_type: d.car_type, car_color: d.car_color, plate: d.plate }, emailRedirectTo: location.origin + location.pathname.replace(/\/$/, '/index.html') }
      });
      if (r.error ? /already registered|already been registered|already exists/i.test(r.error.message) : r.data.user && r.data.user.identities && !r.data.user.identities.length) return msg('هالإيميل مسجّل قبل، جرّب تسجّل دخول أو "نسيت كلمة السر"');
      if (r.error) return msg(r.error.message);
      if (r.data.session) return;
      sent(em);
    };
  }

  // حساب زبون بدّه يصير كابتن: معلومات السيارة، وبعدين بيكمّل متل التسجيل العادي (الأوراق والموافقة)
  function becomeCaptain(u) {
    var m = u.user_metadata || {};
    view('سجّل ككابتن',
      inp('fn', 'الاسم الأول') + inp('ln', 'الاسم الثاني') + inp('ph', 'رقم الهاتف', 'tel')
      + inp('ct', 'نوع السيارة (مثال: تيوتا كورولا 2018)') + inp('cc', 'لون السيارة') + inp('pl', 'رقم اللوحة')
      + '<button class="p" id="go">متابعة</button><button id="back">رجوع</button>');
    $('fn').value = m.first_name || ''; $('ln').value = m.last_name || ''; $('ph').value = m.phone || '';
    backTo(home);
    $('back').onclick = home;
    $('go').onclick = async function () {
      var d = { role: 'driver', first_name: $('fn').value.trim(), last_name: $('ln').value.trim(), phone: $('ph').value.trim(), car_type: $('ct').value.trim(), car_color: $('cc').value.trim().slice(0, 30), plate: $('pl').value.trim() };
      if (!d.first_name || !d.last_name || !d.phone || !d.car_type || !d.car_color || !d.plate) return msg('عبّي كل الحقول');
      if (!(d.phone = normJoPhone(d.phone))) return msg('رقم الموبايل لازم يكون أردني مثل 0791234567');
      msg('جاري الحفظ...', true);
      var r = await sb.auth.updateUser({ data: d });
      if (r.error) return msg('ما زبط، جرّب كمان مرة');
      home();
    };
  }

  function forgot() {
    view('نسيت كلمة السر',
      '<p style="text-align:center">اكتب إيميلك وبنبعتلك رمز لتغيّرها</p>'
      + inp('e', 'الإيميل', 'email')
      + '<button class="p" id="go">ابعتلي الرمز</button><button id="back">رجوع</button>', 1);
    $('back').onclick = login;
    $('go').onclick = async function () {
      var em = $('e').value.trim();
      if (!em) return msg('اكتب الإيميل');
      var go = $('go'); go.disabled = true; msg('جاري الإرسال...', true);
      // ما إله حساب: منحكيله بصراحة. إذا السيرفر ما جاوب (نت أو كثرة محاولات) منكمّل عادي
      var ex = null; try { ex = (await Promise.race([sb.rpc('account_exists', { p_email: em }), new Promise(function (k) { setTimeout(function () { k({}); }, 4000); })])).data; } catch (e) {}
      if (ex === false) return noAccount(em);
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname, captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) });
      go.disabled = false;
      if (r.error) return msg(r.error.message);
      resetOtp(em);
    };
  }

  function noAccount(em) {
    view('إنت مش مسجّل عنا', '<p style="text-align:center">ما في حساب بهالإيميل<br><b id="nem"></b><br><small>ممكن تكون مسجّل بإيميل ثاني</small></p>'
      + '<button class="p" id="nnew">إنشاء حساب جديد</button><button id="nfg">جرّب إيميل ثاني</button><button id="nback" style="border:none">رجوع لتسجيل الدخول</button>', 1);
    $('nem').textContent = em; $('nnew').onclick = function () { signup(); $('e').value = em; }; $('nfg').onclick = forgot; $('nback').onclick = login;
  }

  function resetOtp(em) {
    view('اكتب الرمز 📩',
      '<p style="text-align:center">بعتنا رمز على<br><b id="rem"></b><br><small style="opacity:.8">اكتبه هون وبعدها بتحط كلمة سر جديدة</small></p>'
      + '<input id="rotp" inputmode="numeric" maxlength="8" autocomplete="one-time-code" placeholder="الرمز">'
      + '<div class="m" id="rmsg"></div><button class="p" id="rok">تأكيد</button>'
      + '<button id="ragain">ابعتلي رمز جديد</button>'
      + '<button id="rback" style="border:none">رجوع لتسجيل الدخول</button>', 1);
    $('rem').textContent = em;
    $('rback').onclick = login;
    $('ragain').onclick = async function () {
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname });
      $('rmsg').textContent = r.error ? ar(r.error.message) : 'بعتنا رمز جديد';
    };
    $('rok').onclick = async function () {
      var code = $('rotp').value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '');
      if (!code) { $('rmsg').textContent = 'اكتب الرمز'; return; }
      $('rok').disabled = true;
      var b = $('rok'), r; try { r = await sb.auth.verifyOtp({ email: em, token: code, type: 'recovery' }); } catch (e) { r = { error: e }; }
      b.disabled = false; // الشاشة ممكن تكون تبدّلت لـ"كلمة السر الجديدة"
      if (r.error) { if ($('rmsg')) $('rmsg').textContent = /fetch|network|timeout|load failed/i.test((r.error.name || '') + ' ' + (r.error.message || '')) || !navigator.onLine ? 'ما في نت، جرّب كمان مرة' : 'الرمز غلط أو انتهت مدته'; return; }
      newpass();
    };
  }

  var recovering = !!window.rrRecovery;

  function newpass() {
    view('كلمة السر الجديدة',
      inp('p1', 'كلمة السر الجديدة (8 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">حفظ</button>', 1);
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
      if (window.rrRecovery) { window.rrRecovery = false; if (window.ylMsg) await ylMsg('تغيّرت كلمة السر ✅ استعمل الجديدة من هلأ.'); location.replace(location.pathname); return; }
      home();
    };
  }

  async function ensureProfile(user) {
    var r = await sb.from('drivers').select('id').eq('auth_id', user.id).maybeSingle();
    if (r.data) return true;
    var m = user.user_metadata || {};
    if (m.role !== 'driver') { window.lastErr = 'role=' + m.role; return false; }
    var ins = await sb.from('drivers').insert({
      id: user.id, auth_id: user.id, first_name: m.first_name, last_name: m.last_name,
      phone: normJoPhone(m.phone) || m.phone, car_type: m.car_type, plate: m.plate
    });
    window.lastErr = ins.error ? ins.error.message : null;
    // اللون مكانه جدول السيارة. إذا ما انحفظ بيقدر يكتبه مرة وحدة من الإعدادات
    if (!ins.error && m.car_color) try { await sb.rpc('update_my_car', { p_type: m.car_type, p_color: m.car_color, p_plate: m.plate }); } catch (e) {}
    return !ins.error;
  }

  // تصغير صورة الورقة قبل الرفع (أسرع وأوفر نت): أطول ضلع 1600 بكسل، JPEG
  function shrink(f) {
    return new Promise(function (ok) {
      if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 400000 || !window.createImageBitmap) return ok(f);
      createImageBitmap(f).then(function (bm) {
        var k = Math.min(1, 1600 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
        c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
        c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
        c.toBlob(function (b) { ok(b && b.size < f.size ? new File([b], 'doc.jpg', { type: 'image/jpeg' }) : f); }, 'image/jpeg', 0.82);
      }).catch(function () { ok(f); });
    });
  }
  window.capShrink = shrink; // صفحة المستندات بالقائمة بتستعمله كمان
  async function uploadDoc(uid, key, id) {
    var f = await shrink($(id).files[0]);
    var ext = (f.name.split('.').pop() || 'jpg').toLowerCase();
    var path = uid + '/' + key + '_' + Date.now() + '.' + ext;
    var r = await sb.storage.from('captain-docs').upload(path, f);
    if (r.error) throw r.error;
    return path;
  }

  // needOnly: أوراقه موجودة وناقصه السيلفي بس
  function docsForm(u, note, needOnly) {
    var selfie = null;
    view('وثّق حسابك',
      (note || '') +
      (needOnly ? '<p style="text-align:center">ضايل خطوة وحدة: صورتك وإنت ماسك هويتك</p>' :
      '<p style="text-align:center">ارفع صور واضحة للأوراق التالية</p>' +
      '<label>صورة الهوية</label><input type="file" id="f1" accept="image/*">' +
      '<label>صورة الرخصة</label><input type="file" id="f2" accept="image/*">' +
      '<label>رخصة السيارة</label><input type="file" id="f3" accept="image/*">') +
      '<label>صورتك مع هويتك (من الكاميرا بس)</label><button type="button" id="sf">📷 صوّر سيلفي مع الهوية</button><img id="sfp" alt="" hidden style="display:block;width:100%;border-radius:14px;margin:0 0 12px">' +
      '<p style="text-align:center;font-size:13px;color:#5B606A">منستعملها بس لنتأكد إنك صاحب الأوراق. بتشوفها الإدارة بس.</p>' +
      '<p id="msg" style="text-align:center"></p>' +
      '<button class="p" id="send">إرسال للمراجعة</button>' +
      '<button id="lo">تسجيل الخروج</button>');
    $('lo').onclick = async function () { if (window.ylAsk && !(await ylAsk('هل أنت متأكد أنك تريد تسجيل خروج؟', 'نعم', 'لا'))) return; try{if(window.ylPushOff)await Promise.race([ylPushOff(),new Promise(function(r){setTimeout(r,5000)})])}catch(e){} var so;try{so=await Promise.race([sb.auth.signOut({scope:'local'}),new Promise(function(r){setTimeout(r,5000)})])}catch(e){so={error:e}} if(!so||so.error)try{await Promise.race([sb.auth.signOut({scope:'local'}),new Promise(function(r){setTimeout(r,3000)})])}catch(e2){} try{localStorage.removeItem('rr-captain-auth')}catch(e){} location.reload(); };
    $('sf').onclick = function () {
      var b = this; b.disabled = true;
      (window.capSelfie ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'selfie.js?v=1.10'; s.onload = ok; s.onerror = no; document.body.appendChild(s); }))
        .then(function () { return capSelfie(); }).then(function (x) {
          b.disabled = false; if (!x) return;
          selfie = x; var im = $('sfp'); if (im.src) URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(x); im.hidden = false; b.textContent = '✅ تصوّرت. اكبس لإعادتها'; $('msg').textContent = '';
        }, function () { b.disabled = false; $('msg').textContent = 'ما فتحت الكاميرا، تأكد من النت وجرّب كمان مرة'; });
    };
    $('send').onclick = async function () {
      if (!needOnly && (!$('f1').files[0] || !$('f2').files[0] || !$('f3').files[0])) {
        $('msg').textContent = 'لازم ترفع الصور الثلاث';
        return;
      }
      if (!selfie) { $('msg').textContent = 'ضايل صورتك مع هويتك'; return; }
      $('send').disabled = true;
      $('msg').textContent = 'جاري الرفع...';
      try {
        var patch = {}, sp = u.id + '/selfie_' + Date.now() + '.jpg';
        if (!needOnly) { patch.id_url = await uploadDoc(u.id, 'id', 'f1'); patch.license_url = await uploadDoc(u.id, 'license', 'f2'); patch.vehicle_url = await uploadDoc(u.id, 'vehicle', 'f3'); }
        var su = await sb.storage.from('captain-docs').upload(sp, selfie, { contentType: 'image/jpeg' });
        if (su.error) throw su.error;
        patch.selfie_url = sp;
        var up = await sb.from('drivers').update(patch).eq('auth_id', u.id);
        if (up.error) throw up.error;
        home();
      } catch (e) {
        $('send').disabled = false;
        $('msg').textContent = window.ylErr ? ylErr(e, 'ما انرفعت الصور، جرّب كمان مرة') : 'صار خطأ، جرّب كمان مرة';
      }
    };
  }

  function sent(em) {
    view('اكتب الرمز 📩',
      '<p style="text-align:center">بعتنا رمز على<br><b id="otpem"></b></p>' +
      '<input id="otp" inputmode="numeric" maxlength="8" autocomplete="one-time-code" placeholder="الرمز">' +
      '<div class="m" id="otpmsg"></div><button class="p" id="okc">تأكيد</button>' +
      '<button id="again">ابعتلي رمز جديد</button>' +
      '<button id="back" style="border:none">رجوع لتسجيل الدخول</button>', 1);
    $('otpem').textContent = em;
    $('back').onclick = function () { login(); };
    $('again').onclick = async function () {
      var r = await sb.auth.resend({ type: 'signup', email: em, options: { emailRedirectTo: location.origin + location.pathname } });
      $('otpmsg').textContent = r.error ? ar(r.error.message) : 'بعتنا رمز جديد';
    };
    $('okc').onclick = async function () {
      var code = $('otp').value
        .replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); })
        .replace(/\D/g, '');
      if (!code) { $('otpmsg').textContent = 'اكتب الرمز'; return; }
      var b = this; b.disabled = true;
      var r; try { r = await sb.auth.verifyOtp({ email: em, token: code, type: 'signup' }); } catch (e) { r = { error: e }; }
      b.disabled = false;
      if (r.error) { if ($('otpmsg')) $('otpmsg').textContent = /fetch|network|timeout|load failed/i.test((r.error.name || '') + ' ' + (r.error.message || '')) || !navigator.onLine ? 'ما في نت، جرّب كمان مرة' : 'الرمز غلط أو انتهت مدته'; }
      else home();
    };
  }

  function msgScreen(title, text, color) {
    view(title,
      '<p style="text-align:center;line-height:1.8;color:' + color + '">' + text + '</p>' +
      '<button id="lo">تسجيل الخروج</button>');
    $('lo').onclick = async function () { if (window.ylAsk && !(await ylAsk('هل أنت متأكد أنك تريد تسجيل خروج؟', 'نعم', 'لا'))) return; try{if(window.ylPushOff)await Promise.race([ylPushOff(),new Promise(function(r){setTimeout(r,5000)})])}catch(e){} var so;try{so=await Promise.race([sb.auth.signOut({scope:'local'}),new Promise(function(r){setTimeout(r,5000)})])}catch(e){so={error:e}} if(!so||so.error)try{await Promise.race([sb.auth.signOut({scope:'local'}),new Promise(function(r){setTimeout(r,3000)})])}catch(e2){} try{localStorage.removeItem('rr-captain-auth')}catch(e){} location.reload(); };
  }

  // الكابتن بيضل شغّال لو فتح التطبيق بلا نت (من آخر نسخة محفوظة بالموبايل)
  function startPending(d) { var s = document.createElement('script'); s.src = 'pending.js?v=1.12'; s.onload = function () { pendingHome(sb, d); }; s.onerror = function () { d.approval === 'suspended' ? msgScreen('الحساب موقوف', 'تم إيقاف حسابك. تواصل مع الإدارة.', '#B90718') : msgScreen('حسابك مقفول حتى موافقة الإدارة', '', '#171717'); }; document.body.appendChild(s); }
  // مش مقبول بس عنده رحلة شغّالة: بيكمّلها عادي، وبعدها بيوقف
  async function liveTrip() {
    var r; try { r = await Promise.race([sb.rpc('current_ride'), new Promise(function (ok) { setTimeout(function () { ok({ error: 1 }); }, 8000); })]); } catch (e) { r = { error: e }; }
    if (!r.error) return !!(r.data && r.data.trip_id);
    try { return !!JSON.parse(localStorage.getItem('rr_cap_ride')); } catch (e) { return false; } // نت ضعيف: آخر رحلة محفوظة بالموبايل
  }
  function startRide(d) { var s = document.createElement('script'); s.src = 'ride.js?v=59.00'; s.onload = function () { rideHome(sb, d); }; document.body.appendChild(s); }
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') try { localStorage.removeItem('rr_cap_driver'); } catch (e) {} }); // اسمه ورقمه ما بيضلوا عالموبايل بعد الخروج
  function cachedDriver(uid) { try { var d = JSON.parse(localStorage.getItem('rr_cap_driver') || localStorage.getItem('cap' + '_driver')); return d && d.auth_id === uid && d.approval === 'approved' ? d : null; } catch (e) { return null; } }
  async function offlineStart() {
    var sess = (await sb.auth.getSession()).data.session;
    var d = sess && cachedDriver(sess.user.id);
    if (d) { startRide(d); return true; }
    return false;
  }
  async function home() {
    backTo(null);
    var gu = await Promise.race([sb.auth.getUser(), new Promise(function (ok) { setTimeout(function () { ok({ data: {}, error: { message: 'timeout' } }); }, 10000); })]);
    var u = gu.data && gu.data.user;
    if (!u && gu.error && (!navigator.onLine || /fetch|network|load failed|timeout/i.test(gu.error.message || '')) && await offlineStart()) return;
    if (!u && gu.error && (!(gu.error.status >= 400 && gu.error.status < 500)) && window.rrStay && rrStay(sb, 'rr-captain-auth', gu)) return;
    if (!u) return login();
    var ok = await ensureProfile(u);
    if (!ok && await offlineStart()) return;
    if (!ok) {
      var isRole = /^role=/.test(window.lastErr || '');
      msgScreen('هالحساب مش حساب كابتن', isRole ? 'إنت داخل بحساب زبون. فيك تسجّل ككابتن بنفس الحساب، أو تطلع وتدخل بحساب الكابتن.'
        : /drivers_phone_key/.test(window.lastErr || '') ? 'رقم الموبايل مسجّل بحساب كابتن ثاني. إذا الرقم إلك، تواصل مع خدمة العملاء.'
        : 'ما قدرنا نجهّز حسابك ككابتن، جرّب كمان مرة أو تواصل مع خدمة العملاء.', '#171717');
      if (isRole) {
        var bc = document.createElement('button'); bc.className = 'p'; bc.textContent = 'سجّل ككابتن بهالحساب';
        bc.onclick = function () { becomeCaptain(u); };
        $('lo').parentNode.insertBefore(bc, $('lo'));
        $('lo').textContent = 'ادخل بحساب ثاني';
      }
      return;
    }
    var d = (await sb.from('drivers').select('*').eq('auth_id', u.id).single()).data;
    if (!d && await offlineStart()) return;
    if (!d) { // ما وصلت معلومات الحساب (نت ضعيف): بدل ما يعلق التطبيق
      msgScreen('ما في نت', 'ما قدرنا نجيب معلومات حسابك. تأكد من النت وجرّب كمان مرة.', '#171717');
      var rb = document.createElement('button'); rb.className = 'p'; rb.textContent = 'جرّب كمان مرة';
      rb.onclick = function () { home(); };
      $('lo').parentNode.insertBefore(rb, $('lo'));
      return;
    }
    try { localStorage.setItem('rr_cap_driver', JSON.stringify(d && d.approval === 'approved' ? d : null)); } catch (e) {}
    if (d.approval === 'approved' || await liveTrip()) {
      startRide(d);
    } else if (d.approval === 'suspended') {
      startPending(d);
    } else if (!d.id_url || !d.license_url || !d.vehicle_url) {
      docsForm(u, '');
    } else if (d.approval === 'rejected') {
      docsForm(u, '<p style="text-align:center;color:#B90718">تم رفض طلبك: ' + String(d.reject_reason || '').replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }) + '<br>ارفع الأوراق من جديد.</p>');
    } else if ('selfie_url' in d && !d.selfie_url) {
      docsForm(u, '', true);
    } else {
      startPending(d);
    }
  }

  // منعيد بناء الشاشة بس لما يتغيّر المستخدم (دخول/خروج). تجديد الجلسة (كل ساعة، أو لما يرجع من الكاميرا/المعرض)
  // كان يعيد بناء نموذج الأوراق ويضيّع الصور اللي اختارها
  var homeUid = null;
  sb.auth.onAuthStateChange(function (ev, session) {
    if (ev === 'PASSWORD_RECOVERY') { recovering = true; newpass(); return; }
    if (recovering) return;
    if (ev === 'TOKEN_REFRESHED' || ev === 'USER_UPDATED') return;
    if (session) { if (session.user && session.user.id === homeUid) return; homeUid = session.user && session.user.id; setTimeout(home, 0); }
    else { homeUid = null; if (ev !== 'SIGNED_OUT' && window.rrStay && rrStay(sb, 'rr-captain-auth', null)) return; login(); }
  });
  sb.auth.getSession().then(function (r) {
    if (!r.data.session && window.rrStay && rrStay(sb, 'rr-captain-auth', r)) return;
    if (!r.data.session) { recovering = false; login(); } else if (window.rrRecovery) newpass();
  });
})();
