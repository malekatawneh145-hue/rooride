// سيلفي حيّ مع الهوية: كاميرا داخل التطبيق بس، بلا أي طريق للمعرض. بيرجّع صورة وحدة فيها اللقطتين، أو null إذا تراجع
window.capSelfie = function () {
  var T = function (a, e) { return window.ylLang === 'en' ? e : a; };
  // حركة عشوائية: صورة قديمة جاهزة ما بتطابقها. الإدارة بتشوف المطلوب مكتوب على الصورة
  var ACTS = [['ابتسم وبيّن سنانك', 'Smile showing your teeth'], ['سكّر عين وحدة', 'Close one eye'], ['افتح تمك', 'Open your mouth'], ['ارفع راسك شوي لفوق', 'Tilt your head up a little']];
  var act = ACTS[(window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now()) % ACTS.length];
  return new Promise(function (done) {
    var w = document.createElement('div'); w.id = 'capSelfie'; w.dir = window.ylLang === 'en' ? 'ltr' : 'rtl'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', T('صورتك مع الهوية', 'Photo with your ID'));
    w.innerHTML = '<style>#capSelfie{position:fixed;inset:0;z-index:2147483000;background:#F4F5F7;color:#171717;display:flex;flex-direction:column;font:16px/1.7 Cairo,sans-serif;padding:calc(12px + env(safe-area-inset-top)) 16px calc(14px + env(safe-area-inset-bottom));box-sizing:border-box}' +
      '#capSelfie h2{margin:0 0 2px;font-size:20px;font-weight:800;text-align:center}#capSelfie .t{text-align:center;margin:0 0 10px;color:#4A4F58;min-height:54px;white-space:pre-line}' +
      '#capSelfie .v{position:relative;flex:1;min-height:0;border-radius:22px;overflow:hidden;background:#1B2030;display:flex;align-items:center;justify-content:center}#capSelfie video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}#capSelfie .v img{max-width:100%;max-height:100%;object-fit:contain}' +
      '#capSelfie .f{position:relative;aspect-ratio:3/4;width:100%;max-height:100%;flex:none}#capSelfie .v.on{background:none;border-radius:0;container-type:size}#capSelfie .v.on .f{width:min(100cqw,75cqh);border-radius:22px;overflow:hidden;background:#1B2030}' + // نفس قصّة الصورة المحفوظة 3:4
      '#capSelfie svg.g{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#capSelfie .n{position:absolute;inset:0;display:grid;place-items:center;font-size:110px;font-weight:800;color:#fff;text-shadow:0 4px 20px rgba(0,0,0,.6);pointer-events:none}' +
      '#capSelfie .b{display:flex;gap:10px;margin-top:12px}#capSelfie button{flex:1;min-height:54px;border:0;border-radius:14px;font:800 17px Cairo,sans-serif;background:#ECEEF1;color:#171717}#capSelfie button.p{flex:2;background:linear-gradient(#F01226,#CF0519);color:#fff}#capSelfie button:disabled{opacity:.5}</style>' +
      '<h2></h2><p class="t" role="status"></p><div class="v"></div><div class="b"><button type="button" class="p"></button><button type="button" class="x"></button></div>';
    document.body.appendChild(w);
    var q = function (s) { return w.querySelector(s); }, box = q('.v'), go = q('.p'), no = q('.x'), stream = null, video = null, shots = [], closed = false, url = null, run = 0;
    function say(h, t) { q('h2').textContent = h; q('.t').textContent = t; }
    function btn(b, t, f) { b.textContent = t; b.disabled = false; b.onclick = f; }
    function stop() { if (stream) stream.getTracks().forEach(function (k) { k.stop(); }); stream = null; }
    function end(v, back) { if (closed) return; closed = true; run++; stop(); if (url) URL.revokeObjectURL(url); document.removeEventListener('visibilitychange', hid); w.remove(); if (!back && window.Back) Back.pop('selfie'); done(v || null); }
    function hid() { if (document.hidden && stream) { run++; stop(); intro(); } } // طلع من التطبيق بنص التصوير: بيعيد من الأول
    document.addEventListener('visibilitychange', hid);
    if (window.Back) Back.push('selfie', function () { end(null, true); });
    btn(no, T('رجوع', 'Back'), function () { end(null); });

    function intro() {
      shots = []; box.classList.remove('on'); box.innerHTML = '<svg viewBox="0 0 300 300" style="width:78%;max-height:88%" aria-hidden="true"><circle cx="120" cy="112" r="56" fill="#F2C9A5"/><path d="M64 104c0-44 26-66 56-66s56 22 56 66c-10-22-30-34-56-34s-46 12-56 34z" fill="#3A2A20"/><circle cx="100" cy="112" r="5" fill="#171717"/><circle cx="140" cy="112" r="5" fill="#171717"/><path d="M102 138q18 12 36 0" stroke="#171717" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 290c4-66 38-104 90-104s86 38 90 104z" fill="#E50920"/><rect x="186" y="112" width="100" height="66" rx="8" fill="#fff" stroke="#087443" stroke-width="4"/><rect x="196" y="124" width="26" height="34" rx="4" fill="#C9CED8"/><path d="M230 130h44M230 143h44M230 156h28" stroke="#8A90A0" stroke-width="5" stroke-linecap="round"/><path d="M206 262c12-22 20-46 22-78" stroke="#F2C9A5" stroke-width="22" stroke-linecap="round" fill="none"/></svg>';
      say(T('صورتك مع هويتك', 'Your photo with your ID'), T('امسك هويتك جنب وجهك، والكتابة عليها واضحة.\nمكان مضوي، بلا نظارة شمس ولا كمامة.', 'Hold your ID next to your face with the text readable.\nGood light, no sunglasses or mask.'));
      btn(go, T('افتح الكاميرا', 'Open camera'), open);
    }
    // إذن الكاميرا: أندرويد بيسأل من جوّا التطبيق. الإعدادات بس إذا كان ممنوع من قبل المحاولة وضل ممنوع
    var CAM = window.rrPerm && rrPerm.can && Capacitor.Plugins.Camera;
    async function camShut() { try { return (await CAM.checkPermissions()).camera === 'denied'; } catch (e) { return false; } }
    function fail(e, shut) {
      stop(); var n = e && e.name; box.classList.remove('on'); box.innerHTML = '<div style="color:#fff;padding:24px;text-align:center;font-weight:700"></div>';
      box.firstChild.textContent = /NotAllowed|Security/.test(n) && CAM ? (shut ? T('اكبس الزر، وبعدها: الأذونات ← الكاميرا ← السماح.', 'Tap the button, then: Permissions → Camera → Allow.') : T('لازم تسمح بالكاميرا لتتصوّر. اكبس وجرّب كمان مرة.', 'Allow the camera to take your photo. Tap to try again.'))
        : /NotAllowed|Security/.test(n) ? T('الكاميرا مش مسموحة. افتح إعدادات الموبايل ← التطبيقات ← RooRide Captain ← الأذونات ← الكاميرا، واسمح فيها.', 'Camera is blocked. Open phone Settings → Apps → RooRide Captain → Permissions → Camera and allow it.')
        : /NotReadable|Abort/.test(n) ? T('الكاميرا مشغولة بتطبيق ثاني. سكّره وجرّب.', 'Another app is using the camera. Close it and try again.') : T('ما لقينا كاميرا أمامية. جرّب من موبايلك.', 'No front camera found. Try on your phone.');
      say(T('ما فتحت الكاميرا', 'Camera did not open'), ''); if (shut && CAM) btn(go, T('افتح إعدادات التطبيق', 'Open app settings'), function () { rrPerm.settings(function () { if (!closed) open(); }); });
      else btn(go, T('جرّب كمان مرة', 'Try again'), open);
    }
    async function open() {
      var my = ++run, was = false; go.disabled = true; shots = [];
      if (CAM) was = await camShut();
      if (my !== run) return;
      try {
        var s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } } });
        if (my !== run) { s.getTracks().forEach(function (k) { k.stop(); }); return; }
        stream = s; box.classList.add('on'); box.innerHTML = '<div class="f"><video playsinline muted></video><svg class="g" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><ellipse cx="120" cy="150" rx="76" ry="100" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 7"/><rect x="176" y="252" width="112" height="74" rx="9" fill="none" stroke="#2FBF71" stroke-width="3" stroke-dasharray="9 7"/></svg><div class="n"></div></div>';
        video = box.querySelector('video'); video.srcObject = s; await video.play();
        s.getVideoTracks()[0].onended = function () { if (my === run) fail({ name: 'AbortError' }); };
        step(my);
      } catch (e) { var shut = was && await camShut(); if (my === run) fail(e, shut); }
    }
    function step(my) {
      var first = !shots.length;
      say(first ? T('الصورة 1 من 2', 'Photo 1 of 2') : T('الصورة 2 من 2', 'Photo 2 of 2'), first ? T('وجهك بالدائرة، والهوية بالمستطيل الأخضر.', 'Face in the oval, ID in the green box.') : T('خليك ماسك الهوية، و', 'Keep holding the ID, and ') + T(act[0], act[1].toLowerCase()) + '.');
      btn(go, T('صوّر', 'Take photo'), function () { count(my); });
    }
    function count(my) {
      go.disabled = true; var n = 3, el = box.querySelector('.n'); el.textContent = n;
      var t = setInterval(function () {
        if (my !== run) return clearInterval(t);
        if (--n) { el.textContent = n; return; }
        clearInterval(t); el.textContent = '';
        var c = document.createElement('canvas'), vw = video.videoWidth, vh = video.videoHeight, k = Math.min(vw / 3, vh / 4), W = k * 3, H = k * 4;
        c.width = 900; c.height = 1200; c.getContext('2d').drawImage(video, (vw - W) / 2, (vh - H) / 2, W, H, 0, 0, 900, 1200); shots.push(c);
        if (shots.length < 2) step(my); else preview();
      }, 1000);
    }
    function preview() {
      run++; stop();
      var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1810; c.height = 1300; x.fillStyle = '#fff'; x.fillRect(0, 0, 1810, 1300); x.drawImage(shots[0], 0, 0); x.drawImage(shots[1], 910, 0);
      x.fillStyle = '#171717'; x.font = '700 38px Cairo,sans-serif'; x.textAlign = 'center'; x.direction = 'rtl';
      x.fillText(new Date().toLocaleString('ar-JO-u-nu-latn', { timeZone: 'Asia/Amman', dateStyle: 'medium', timeStyle: 'medium' }), 450, 1264); x.fillText('المطلوب: ' + act[0], 1360, 1264);
      c.toBlob(function (b) {
        if (closed) return; if (!b) return fail({}); url = URL.createObjectURL(b); box.classList.remove('on'); box.innerHTML = '<img alt="">'; box.firstChild.src = url;
        say(T('تأكد من الصورة', 'Check your photo'), T('وجهك واضح؟ والكتابة على الهوية بتنقرا؟', 'Is your face clear? Can the ID text be read?'));
        btn(go, T('واضحة، اعتمدها', 'Looks good'), function () { end(b); });
        btn(no, T('إعادة', 'Retake'), function () { URL.revokeObjectURL(url); url = null; btn(no, T('رجوع', 'Back'), function () { end(null); }); open(); });
      }, 'image/jpeg', 0.86);
    }
    intro();
  });
};
