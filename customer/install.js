// آخر بند بقائمة ☰ بالتطبيقين: "نزّل التطبيق الآن"، وإذا التطبيق نازل أصلاً بيصير "حدّث التطبيق الآن"
(function () {
  var UA = navigator.userAgent, CAP = (document.currentScript && document.currentScript.getAttribute('data-app')) === 'captain';
  var EN = window.ylLang === 'en', LINK = location.origin + location.pathname.replace(/index\.html$/, '');
  var PLAY = /RooPlay/.test(UA);
  var APK = !!(window.androidBridge || window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()), MINE = +(/RooApp\/(\d+)/.exec(UA) || [])[1] || 0;
  var HOME = navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches), HAVE = APK || HOME;
  var IOS = /iPhone|iPad|iPod/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1, AND = /Android/.test(UA);
  // متصفح جوّا تطبيق ثاني (واتساب، فيسبوك، انستا...): ما بينزّل ولا بيضيف عالشاشة
  var INAPP = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Snapchat|musical_ly|TikTok|BytedanceWebview|Line\/|Twitter|; wv\)/.test(UA) || IOS && !/Safari\//.test(UA);
  var ask = null; // عرض التثبيت تبع Chrome
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; });
  window.addEventListener('appinstalled', function () { ask = null; });
  function T(ar, en) { return EN ? en : ar; }
  function svg(d, s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var D = { down: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>', share: '<path d="M12 15V3M8 6.500l4-4 4 4M8 10H6v11h12V10h-2"/>', plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>', ok: '<path d="M5 13l4.500 4.500L19 7"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>', file: '<path d="M7 3h7l5 5v13H7zM14 3v5h5"/>' };
  var box = null;
  function hide() { if (box) { box.remove(); box = null; } }
  function close() { if (!box) return; hide(); window.Back && Back.pop('rrInst'); }
  function add(p, tag, text, css) { var e = document.createElement(tag); if (text) e.textContent = text; if (css) e.style.cssText = css; p.appendChild(e); return e; }
  // نافذة: عنوان، شرح، خطوات مرقّمة بأيقونة، وأزرار
  function sheet(icon, title, sub, steps, btns) {
    var first = !box; if (box) box.remove();
    var w = box = document.createElement('div'); w.id = 'rrInst'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'rrInstT');
    w.style.cssText = 'position:fixed;inset:0;z-index:2147481000;background:rgba(16,17,17,.6);display:flex;align-items:center;justify-content:center;padding:20px;direction:' + (EN ? 'ltr' : 'rtl') + ';font-family:Cairo,sans-serif';
    w.onclick = function (e) { if (e.target === w) close(); };
    var c = add(w, 'div', '', 'background:#fff;color:#171717;width:100%;max-width:400px;box-sizing:border-box;border-radius:26px;padding:26px 20px 12px;text-align:center;max-height:92vh;overflow:auto');
    add(c, 'div', '', 'width:76px;height:76px;border-radius:24px;display:grid;place-items:center;margin:0 auto 14px;background:#FFF0F1;color:#E50920').innerHTML = svg(D[icon], 38);
    add(c, 'h2', title, 'margin:0;font-size:22px;font-weight:800').id = 'rrInstT';
    if (sub) add(c, 'p', sub, 'margin:6px 0 0;color:#5B606A;font-size:15px;font-weight:600;line-height:1.7');
    var ol = steps && steps.length ? add(c, 'ol', '', 'list-style:none;margin:16px 0 0;padding:0;text-align:start') : null;
    (steps || []).forEach(function (s, i) {
      var li = add(ol, 'li', '', 'display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid #E5E5E1');
      add(li, 'b', String(i + 1), 'width:28px;height:28px;border-radius:50%;background:#E50920;color:#fff;display:grid;place-items:center;font-size:15px;flex:none');
      var t = add(li, 'div', '', 'flex:1;min-width:0'); add(t, 'b', s[1], 'display:block;font-size:16px;font-weight:800;line-height:1.5'); if (s[2]) add(t, 'span', s[2], 'font-size:14px;color:#5B606A;font-weight:600;line-height:1.5');
      if (s[0]) add(li, 'span', '', 'width:46px;height:46px;border-radius:14px;background:#EFEFED;color:#171717;display:grid;place-items:center;flex:none').innerHTML = svg(D[s[0]], 26);
    });
    var r = add(c, 'div', '', 'margin-top:18px');
    (btns || []).concat([[T('إغلاق', 'Close'), close, 2]]).forEach(function (b) {
      var k = b[2] || 0, e = add(r, typeof b[1] === 'string' ? 'a' : 'button', b[0], 'display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:' + (k === 2 ? 46 : 54) + 'px;margin-top:8px;border:0;border-radius:16px;text-decoration:none;cursor:pointer;font:800 ' + (k === 2 ? 15 : 17) + 'px Cairo,sans-serif;' + ['background:#E50920;color:#fff', 'background:#FFF0F1;color:#B90718', 'background:none;color:#5B606A'][k]);
      if (typeof b[1] === 'string') e.href = b[1]; else { e.type = 'button'; e.onclick = function () { b[1](e); }; }
    });
    document.body.appendChild(w);
    if (first && window.Back) Back.push('rrInst', hide);
    var f = r.firstChild; if (f && f.focus) f.focus();
  }
  async function copy(b) {
    var ok = false;
    try { await navigator.clipboard.writeText(LINK); ok = true; } catch (e) {
      var i = add(box || document.body, 'input', '', 'position:fixed;opacity:0;top:0'); i.value = LINK; i.readOnly = true; i.focus(); i.setSelectionRange(0, 999);
      try { ok = document.execCommand('copy'); } catch (x) {} i.remove();
    }
    b.textContent = ok ? T('انتسخ الرابط ✓', 'Link copied ✓') : LINK;
  }
  var COPY = [T('انسخ الرابط', 'Copy link'), copy, 1], NAME = CAP ? 'RooRide Captain' : 'RooRide';
  async function apk() { var r = await fetch('apk.json', { cache: 'no-store' }), j = await r.json(); return /^https:\/\/raw\.githubusercontent\.com\/malekatawneh145-hue\/rooride\/main\/apk\//.test(j.url) ? j : { v: 0, url: '' }; }

  function iphone() {
    if (INAPP) return sheet('web', T('افتحه بـ Safari أول', 'Open it in Safari first'), T('من جوّا هالتطبيق الآيفون ما بيخليك تنزّله.', "iPhone can't install it from inside this app."), [
      ['', T('انسخ الرابط من الزر تحت', 'Copy the link with the button below')],
      ['web', T('افتح تطبيق Safari', 'Open the Safari app'), T('والصق الرابط فوق', 'and paste the link in the address bar')],
      ['down', T('ارجع لهالقائمة ☰', 'Come back to this menu ☰'), T('واضغط "نزّل التطبيق الآن"', 'and tap "Install the app now"')]], [[COPY[0], copy, 0]]);
    sheet('down', T('نزّله على الآيفون', 'Install on iPhone'), T('3 خطوات، وبيصير تطبيق على شاشتك.', '3 steps and it sits on your home screen.'), [
      ['share', T('اضغط زر المشاركة', 'Tap the Share button'), T('تحت بـ Safari. إذا ما لقيته اضغط ••• أول', "At the bottom of Safari. If you don't see it, tap ••• first")],
      ['plus', T('انزل واختار "إضافة إلى الشاشة الرئيسية"', 'Scroll and choose "Add to Home Screen"')],
      ['ok', T('اضغط "إضافة"', 'Tap "Add"'), T('وافتح ' + NAME + ' من شاشتك', 'then open ' + NAME + ' from your home screen')]], [COPY]);
  }
  async function android() {
    var j = null; try { j = await apk(); } catch (e) {}
    if (!j || !j.url) return sheet('web', T('ما في اتصال', 'No connection'), T('تأكد من النت وجرّب كمان مرة.', 'Check your internet and try again.'), null, [[T('جرّب كمان مرة', 'Try again'), android]]);
    var b = [[T('نزّل ملف التطبيق', 'Download the app file'), j.url]];
    if (ask) b.push([T('أو ثبّته من المتصفح', 'Or install from the browser'), async function () { var a = ask; ask = null; close(); try { await a.prompt(); } catch (e) {} }, 1]);
    if (INAPP) b.push(COPY);
    sheet('down', T('نزّله على الأندرويد', 'Install on Android'), INAPP ? T('إذا ما نزل من هون، انسخ الرابط وافتحه بـ Chrome.', "If it doesn't download here, copy the link and open it in Chrome.") : '', [
      ['down', T('اضغط "نزّل ملف التطبيق"', 'Tap "Download the app file"')],
      ['file', T('افتح الملف لما يخلص', 'Open the file when it finishes'), T('إذا سألك، اسمح بالتثبيت من هالمصدر', 'If asked, allow installing from this source')],
      ['ok', T('اضغط "تثبيت"', 'Tap "Install"')]], b);
  }
  async function update() {
    if (window.activeRide || window.capOnTrip || document.body.classList.contains('ride-on')) return sheet('ok', T('خلّص المشوار أول', 'Finish the trip first'), T('التحديث بيستنى لبعد المشوار حتى ما ينقطع عليك.', "The update waits until the trip ends so it isn't interrupted."));
    sheet('down', T('عم نفحص...', 'Checking...'), T('لحظة وحدة.', 'One moment.'));
    var j = null, fresh = false;
    try { if (APK) j = await apk(); fresh = await rrUpd.newer(); } catch (e) { if (box) sheet('web', T('ما في اتصال', 'No connection'), T('تأكد من النت وجرّب كمان مرة.', 'Check your internet and try again.'), null, [[T('جرّب كمان مرة', 'Try again'), update]]); return; }
    if (!box) return; // سكّرها وهي عم تفحص
    if (!PLAY && j && j.v > MINE) return sheet('down', T('في نسخة جديدة', 'New version available'), T('نزّلها وثبّتها فوق القديمة، بدون ما تحذفها.', "Install it over the old one, don't delete it."), null, [[T('نزّل النسخة الجديدة', 'Download the new version'), j.url]]);
    if (fresh) { sheet('down', T('عم نحدّث...', 'Updating...'), T('بيفتح من جديد لحاله.', 'It reopens by itself.')); try { sessionStorage.setItem('rr_upd_ok', '1'); } catch (e) {} return rrUpd.reload(); }
    sheet('ok', T('عندك آخر نسخة', 'You have the latest version'), T('ما في إشي جديد هلأ.', 'Nothing new right now.'));
  }
  function open() { if (PLAY) return update(); if (HAVE) update(); else if (IOS) iphone(); else if (AND) android(); else sheet('web', T('نزّله على موبايلك', 'Install on your phone'), T('افتح هالرابط من الموبايل، ومن القائمة ☰ اضغط "نزّل التطبيق الآن".', 'Open this link on your phone, then tap "Install the app now" in the ☰ menu.'), null, [[COPY[0], copy, 0]].concat(ask ? [[T('أو ثبّته على هالجهاز', 'Or install on this device'), async function () { var a = ask; ask = null; close(); try { await a.prompt(); } catch (e) {} }, 1]] : [])); }

  (function hook(n) {
    var list = document.querySelector(CAP ? '#cm nav' : '#mp .ls');
    if (!list || !list.children.length) { if (n < 100) setTimeout(hook, 200, n + 1); return; }
    var b = document.createElement('button'), t = PLAY ? T('حدّث التطبيق', 'Update the app') : HAVE ? T('حدّث التطبيق الآن', 'Update the app now') : T('نزّل التطبيق الآن', 'Install the app now'); b.type = 'button'; b.id = 'mInstall';
    if (CAP) { b.className = 'item'; b.innerHTML = '<span class="ic">' + svg(D.down, 21) + '</span><span></span>'; b.lastChild.textContent = t; }
    else { b.className = 'it'; b.innerHTML = '<span class="i">' + svg(D.down, 22) + '</span><span class="t"></span><span class="ch">‹</span>'; b.children[1].textContent = t; }
    b.onclick = open; list.appendChild(b);
    try { if (sessionStorage.getItem('rr_upd_ok')) { sessionStorage.removeItem('rr_upd_ok'); sheet('ok', T('تحدّث التطبيق', 'App updated'), T('صار عندك آخر نسخة.', 'You now have the latest version.')); } } catch (e) {}
  })(0);
})();
