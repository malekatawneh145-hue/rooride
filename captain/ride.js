window.rideHome = async function (sb, driver) {
  if (document.getElementById('ride')) return;
  function load(tag, attr) {
    return new Promise(function (ok, no) {
      var e = document.createElement(tag);
      Object.assign(e, attr);
      e.onload = ok; e.onerror = no;
      document.head.appendChild(e);
    });
  }
  var root = document.createElement('div');
  root.id = 'ride';
  root.dir = 'rtl';
  root.innerHTML =
    '<style>' +
    // ألوان فاتحة متل تطبيق الزبون، والخريطة لآخر الشاشة
    '#ride{--bg:#F4F5F7;--card:#fff;--card2:#F4F5F7;--line:#E6E8EC;--ink:#171717;--muted:#5B606A;--brand:#E50920;--gold:#E50920;--ok:#087443}' +
    '#ride{position:fixed;inset:0;z-index:9999;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;font-family:Cairo,sans-serif}' +
    '#rtop{display:none}' +
    '#rmap{flex:1;min-height:0;background:#EEF1EF;position:relative}#rmapc{position:absolute!important;inset:0}#rmapc .maplibregl-canvas{outline:none}#rattr{position:absolute;right:12px;bottom:24px;font:9px/1 sans-serif;color:rgba(0,0,0,.45);direction:ltr}' +
    '#ride.trip #rfoot{display:none}#ride.trip #rpanel{padding-bottom:calc(16px + env(safe-area-inset-bottom))}#rpanel{padding:16px 16px 14px;max-height:58%;overflow:auto;position:relative;z-index:601;margin-top:-22px;background:var(--card);border-radius:22px 22px 0 0;box-shadow:0 -4px 20px rgba(0,0,0,.12)}' +
    '#ride button,#ride a.b{width:auto;margin:0;border:0;border-radius:14px;padding:10px 14px;background:var(--card2);color:var(--ink);font:700 15px Cairo,sans-serif;text-decoration:none;display:inline-flex;align-items:center;gap:6px}' +
    // زر الاتصال تحت، قريب من الإبهام. وقت الرحلة بيختفي
    '#rfoot{position:relative;z-index:601;background:var(--card);padding:0 16px calc(16px + env(safe-area-inset-bottom))}#ride #ronline{width:100%;min-height:54px;justify-content:center;border-radius:16px;font-size:17px;font-weight:800;background:#E50920;color:#fff}' +
    '#ride #ronline.on{background:#fff;color:#171717;border:1.5px solid var(--line)}#ride #ronline.bad{background:#FFF3E8;color:#B54708;border:1.5px solid #F3C9A5}' +
    // أزرار الخريطة: نطاق الاستقبال وأماكن الطلبات بصف واحد، وزر موقعي عالطرف التاني
    '#rtools{position:absolute;left:12px;right:12px;bottom:34px;z-index:500;display:flex;gap:8px;align-items:center;direction:rtl}' +
    '#ride #rtools button{min-height:44px;padding:0 14px;border-radius:999px;background:#fff;color:#171717;font-size:14px;box-shadow:0 2px 10px rgba(0,0,0,.18)}#rtools svg{width:18px;height:18px;flex:none;stroke:#E50920;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '#ride #rtools #rme{width:44px;padding:0;justify-content:center;margin-inline-start:auto}#ride #rtools #rheat.on{background:#E50920;color:#fff}#rheat.on svg{stroke:#fff}' +
    // البوصلة: فوق زر موقعي (وقت الرحلة بتنزل مكانه). الإبرة الحمرا عالشمال
    '#ride #rcomp{position:absolute;bottom:88px;left:12px;z-index:500;width:44px;height:44px;padding:0;justify-content:center;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.18)}#ride.trip #rcomp{bottom:34px}#rcomp svg{width:30px;height:30px}#ride #rcomp.on{background:#E50920}#rcomp .s{fill:#B9C4BE}#ride #rcomp.on .s{fill:#fff}' +
    '#ride.trip #rtools>:not(#rme){display:none}#ride.trip #rcomp{bottom:88px}#ride.trip #rme.on{background:#E50920;color:#fff}#ride.trip #rme.on svg{stroke:#fff}' +
    '.carIc>div{position:relative;width:64px;height:64px;display:grid;place-items:center;border-radius:50%;background:rgba(206,17,38,.13)}.carIc .dir{position:relative;width:64px;height:64px;display:grid;place-items:center;transition:transform .25s linear}.carIc .dir>svg{filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))}@media (prefers-reduced-motion:reduce){.carIc .dir{transition:none}}' +
    '.rgps{text-align:center}.rgps>span{display:grid;place-items:center;width:76px;height:76px;margin:2px auto 10px;border-radius:50%;background:#FDECEA}.rgps svg{width:40px;height:40px;fill:none;stroke:#B3372B;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.rgps b{display:block;font-size:20px;font-weight:800;margin-bottom:2px}' +
    '.rwait{display:flex;align-items:center;gap:14px}.rwait>span{flex:none;width:44px;height:44px;border-radius:50%;background:rgba(18,161,80,.12);display:grid;place-items:center}.rwait>span:before{content:"";width:12px;height:12px;border-radius:50%;background:#087443;animation:rpulse 1.8s ease-out infinite}' +
    '.rwait.off>span{background:#EDF0EE}.rwait.off>span:before{background:#98A39D;animation:none}@keyframes rpulse{0%{box-shadow:0 0 0 0 rgba(18,161,80,.45)}100%{box-shadow:0 0 0 16px rgba(18,161,80,0)}}@media (prefers-reduced-motion:reduce){.rwait>span:before{animation:none}}' +
    '#ride button.big{width:100%;justify-content:center;background:var(--brand);color:#fff;padding:18px;margin-top:12px;font-size:18px}' +
    '.rrow{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.rh{font-size:18px;margin-bottom:4px}' +
    '.rbox{flex:1;background:var(--card2);border-radius:16px;padding:10px;text-align:center;color:var(--muted);font-size:13px}' +
    '.rbox b{display:block;color:var(--gold);font-size:22px;margin-top:2px}' +
    '.rcard{background:var(--card2);border:1px solid var(--line);border-radius:18px;padding:14px;margin-top:12px;line-height:1.9}' +
    '.rprice{font-size:26px;font-weight:700;color:var(--gold)}' +
    '.rmut{color:var(--muted);font-size:14px}' +
    '.rnote{margin-top:6px;padding:8px 10px;border-radius:12px;background:rgba(61,220,132,.10);color:var(--ink);font-size:14px;font-weight:700;white-space:pre-wrap}' +
    '.rmeter{margin-top:12px;padding:14px;border-radius:18px;background:var(--card2);border:1px solid var(--line)}' +
    '.rfare{font:800 44px Cairo,sans-serif;color:var(--ink);line-height:1.2}' +
    '.rbar{height:6px;border-radius:6px;background:var(--line);margin:8px 0 6px;overflow:hidden}.rbar i{display:block;height:100%;width:0;background:#087443;transition:width .6s}' +
    '.rns{display:block;width:100%;margin-top:10px;padding:14px;border-radius:14px;border:1.5px solid var(--brand);background:transparent;color:var(--brand);font:800 15px Cairo,sans-serif}.rns:disabled{opacity:.5;border-color:var(--line);color:var(--muted)}' +
    '#ylChat{--chat-bg:#fff;--chat-ink:#171717;--chat-line:#E6E8EC;--chat-soft:#F4F5F7;--brand:#E50920}' +
    '.rpt{display:flex;gap:10px;align-items:flex-start}.rpt i{width:10px;height:10px;border-radius:50%;margin-top:10px;flex:none}' +
    '.rpt.a i{background:var(--ok)}.rpt.b i{background:var(--brand)}' +
    '#ride a.wa{background:#1FA855;color:#fff}' +
    '</style>' +
    '<div id="rtop"><b id="rname"></b><button id="rout">تسجيل الخروج</button></div>' +
    '<div id="rmap"><div id="rmapc"></div></div><div id="rpanel">جاري التحميل...</div><div id="rfoot"><button type="button" id="ronline"></button></div>';
  document.body.appendChild(root);
  var q = function (id) { return document.getElementById(id); };
  q('rname').textContent = 'أهلاً ' + (driver.first_name || driver.name || '') + ' 🚕';

  // تحديث فوري: لما كابتن يقبل طلب أو زبون يطلب/يلغي، الكل بيحدّث قائمته بنفس اللحظة
  // (الرسالة بس بتقول "حدّث"، والقائمة نفسها دايماً بتيجي من السيرفر)
  // قناة الكابتن: 'drivers' للطلبات الجديدة، و'u:' + حسابه لرحلته
  var lastLive = 0, liveT = null;
  function hit() { var now = Date.now(), go = function () { lastLive = Date.now(); liveT = null; shown = null; refresh(); };
    if (liveT) return; if (now - lastLive < 2000) { liveT = setTimeout(go, 2000 - (now - lastLive)); return; } go(); }
  (async function () {
    var u = (await sb.auth.getUser()).data.user; if (!u) return;
    sb.channel('drivers', { config: { private: true } }).on('broadcast', { event: 'orders' }, hit).subscribe();
    sb.channel('u:' + u.id, { config: { private: true } }).on('broadcast', { event: 'ride' }, hit).subscribe();
  })();
  window.ylPing = function () {}; function ping() {} // السيرفر بيبعت الإشارة، التطبيق ما بيبعت

  var timer, watch, map, meMark, goalMark, line, me, shown, routed, busy, alive = true, lastSent = 0, curTrip = null;

  // ===== النت الضعيف: الرحلة بتكمّل والكبسات بتنحفظ وبتنبعت لما يرجع النت =====
  window.YL_CHAT_QUICK = ['أنا بالطريق', 'وصلت، أنا ناطرك', 'دقيقتين وبكون عندك', 'وين بالضبط؟'];
  load('script', { src: 'chat.js?v=4.99' }).catch(function () {});
  function isNet(e) { var m = String((e && (e.message || e)) || ''); return !navigator.onLine || /fetch|network|load failed|timeout|ERR_|offline/i.test(m); }
  function withTimeout(pr, ms) { return Promise.race([pr, new Promise(function (ok) { setTimeout(function () { ok({ error: { message: 'timeout' } }); }, ms); })]); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var NEXT = { coming: 'arrived', arrived: 'started', started: 'finished' };
  function queue() { return lsGet('rr_cap_q') || []; }
  function net(ok) { if (window.ylNet) ylNet(ok); }
  var flushing = false;
  function qRemove(trip, status, at) {
    var qq = queue(), out = [], found = false;
    for (var i = 0; i < qq.length; i++) {
      if (!found && qq[i].trip === trip && qq[i].status === status && qq[i].at === at) { found = true; continue; }
      out.push(qq[i]);
    }
    if (!found) return null;
    lsSet('rr_cap_q', out.length ? out : null);
    var check = queue();
    if (check.length && check[0].trip === trip && check[0].status === status && check[0].at === at) return null;
    return out;
  }
  function qRemoveTrip(trip) {
    var qq = queue(), out = qq.filter(function (a) { return a.trip !== trip; });
    lsSet('rr_cap_q', out.length ? out : null);
    var ride = lsGet('rr_cap_ride');
    if (ride && ride.trip_id === trip) lsSet('rr_cap_ride', null);
    var check = queue();
    if (check.some(function (a) { return a.trip === trip; })) return null;
    return out;
  }
  async function flush() {
    if (flushing) return !queue().length;
    flushing = true;
    try {
      var a;
      while ((a = queue()[0])) {
        var r = await withTimeout(sb.rpc('set_trip_status', { p_trip: a.trip, p_status: a.status, p_wait_seconds: 0, p_km: a.km, p_at: a.at }), 15000);
        if (r.error && isNet(r.error)) { net(false); return false; }
        var rest = qRemove(a.trip, a.status, a.at);
        if (rest == null) return !queue().length;
        if (r.error) {
          if (window.logErr) logErr('queued set_trip_status ' + a.status + ': ' + r.error.message);
          if (/trip_not_found/.test(r.error.message)) { if (qRemoveTrip(a.trip) == null) return !queue().length; showBill('الرحلة كانت انلغت أو انتهت قبل ما يرجع النت'); }
          continue;
        }
        ping('ride');
        if (a.status === 'finished' && window.sendPath) sendPath(a.trip);
        if (a.status === 'finished' && r.data != null && rr2(r.data) !== rr2(a.shown))
          showBill('رجع النت ✅\nالمبلغ النهائي من الزبون: ' + rrMoney(r.data) + '\nبالدينار الأردني');
      }
      return true;
    } finally { flushing = false; }
  }
  window.addEventListener('online', function () { flush().then(function () { shown = null; refresh(); }); });
  // متصل / غير متصل: غير المتصل ما بيستلم طلبات وما بيطلع للزبائن
  var online = localStorage.getItem('rr_cap_online') !== '0';
  // التحديث الصامت (netbar.js) بيستنى الكابتن يصير غير متصل قبل ما يعيد التحميل
  Object.defineProperty(window, 'capOnline', { get: function () { return online; } });
  // الزر بيبيّن الحالة الحقيقية: متصل بس إذا السيرفر سجّلها (srvOn)
  var srvOn = null;
  function goOnline() {
    function done(ok) { var ch = (srvOn === false) !== !ok; srvOn = ok; paintOnline(); if (ch && map) { shown = null; refresh(); } }
    return sb.rpc('set_my_online', { p_online: online }).then(function (r) { done(!r.error); }, function () { done(false); });
  }
  function paintOnline() {
    var b = q('ronline'), bad = online && srvOn === false && !(window.capGpsOff && capGpsOff()); // الموقع مطفي: زر الموقع لحاله، بلا زر النت
    b.className = !online ? '' : bad ? 'bad' : 'on'; b.textContent = !online ? 'ابدأ استقبال الطلبات' : bad ? 'جرّب الاتصال كمان مرة' : 'وقّف استقبال الطلبات';
  }
  paintOnline();
  goOnline();
  // الشاشة بتضل شغّالة وهو متصل، مشان يوصله الطلب ويرن
  var lock = null;
  function keepAwake() {
    if (!online || document.hidden || !navigator.wakeLock || lock) return;
    navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () {});
  }
  document.addEventListener('visibilitychange', keepAwake);
  // رجع عالتطبيق (من الخرائط أو بعد ما سكّر الشاشة): منرجع نقول للسيرفر إنه متصل ومنبعت موقعه فوراً
  document.addEventListener('visibilitychange', function () {
    if (document.hidden || !alive) return;
    walAt = 0;
    if (online && !curTrip) goOnline();
    if (!curTrip || capPosAge() < 15000) sendLoc(0); else capFresh(8000).then(function (ok) { if (ok) sendLoc(0); });
    if (curTrip && !linePts) { routed = null; shown = null; }
    if (map && map.resize) { map.resize(); map.redraw && map.redraw(); setTimeout(function () { if (map && map.resize) { map.resize(); map.redraw && map.redraw(); } }, 300); setTimeout(function () { if (map && map.resize) { map.resize(); map.redraw && map.redraw(); } }, 1000); }
  });
  window.addEventListener('pageshow', function () { if (map && map.resize) { map.resize(); map.redraw && map.redraw(); } });
  keepAwake();
  var bgGate = false;
  q('ronline').onclick = async function () {
    if (online && srvOn === false) { goOnline(); sendLoc(0); shown = null; refresh(); return; } // إعادة محاولة
    if (!online && window.capBgNeed && capBgNeed()) { if (await capBgAsk()) setOnline(true); return; }
    setOnline(!online);
  };
  function setOnline(y) {
    online = y;
    if (online) { window.ylAskNotify && ylAskNotify(); keepAwake(); window.capLocEnable && capLocEnable(); window.capBatteryWarn && capBatteryWarn(); }
    else if (lock) { lock.release(); lock = null; }
    localStorage.setItem('rr_cap_online', online ? '1' : '0');
    if (window.ylPushDuty) ylPushDuty(online);
    paintOnline();
    goOnline();
    shown = null; refresh();
  };

  q('rout').onclick = async function () {
    if (window.ylAsk && !(await ylAsk('هل أنت متأكد أنك تريد تسجيل خروج؟', 'نعم', 'لا'))) return;
    try { await Promise.race([sb.rpc('set_my_online', { p_online: false }), new Promise(function(r){setTimeout(r,5000)})]); } catch(e){}
    try { if (window.ylPushOff) await Promise.race([ylPushOff(), new Promise(function(r){setTimeout(r,5000)})]); } catch(e){}
    alive = false;
    clearInterval(timer);
    var so; try { so = await Promise.race([sb.auth.signOut({scope:'local'}), new Promise(function(r){setTimeout(r,5000)})]); } catch(e){ so={error:e}; }
    if(!so||so.error) try { await Promise.race([sb.auth.signOut({scope:'local'}), new Promise(function(r){setTimeout(r,3000)})]); } catch(e2){}
    try { localStorage.removeItem('rr-captain-auth'); } catch(e){}
    location.reload();
  };

  try { await load('script', { src: 'map.js?v=7.03' }); } catch (e) {
    q('rpanel').textContent = 'ما تحملت الخريطة، افحص النت وحدّث الصفحة';
    return;
  }
  map = capMap(q('rmapc'), load);
  if (window.ResizeObserver) new ResizeObserver(function () { if (map) map.resize(); }).observe(q('rmap'));
  setTimeout(function () { capLeaflet(load).catch(function () {}); }, 6000);
  // تنبيه قبل ما تنتهي الرخصة أو أوراق السيارة (مرة باليوم)
  sb.rpc('my_car').then(function (r) {
    var c = r.data || {}, msgs = [];
    [['license_expires', 'رخصتك'], ['papers_expires', 'أوراق سيارتك']].forEach(function (f) {
      if (!c[f[0]]) return; var d = Math.ceil((new Date(c[f[0]]) - Date.now()) / 864e5);
      if (d <= 30) msgs.push(f[1] + (d < 0 ? ' منتهية' : ' بتنتهي بعد ' + d + ' يوم'));
    });
    var k = 'rr_cap_exp_' + new Date().toDateString();
    if (msgs.length && !localStorage.getItem(k)) { try { localStorage.setItem(k, '1'); } catch (e) {} showBill('⚠️ ' + msgs.join('\n') + '\nجدّدها وارفعها من "المستندات" مشان ما يتوقف حسابك.'); }
  });
  // خريطة أماكن الطلبات (آخر 7 أيام): أحمر = طلبات كثيرة، برتقالي = وسط، أصفر = قليلة
  var heat = null, heatBtn = document.createElement('button');
  function ico(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  heatBtn.id = 'rheat'; heatBtn.type = 'button'; heatBtn.innerHTML = ico('<path d="M12 3c.6 3.4 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.2 1-3.7 2.2-4.9.2 1.5.9 2.4 1.8 2.7C10.2 8.6 10.3 5.4 12 3z"/>');
  add(heatBtn, 'span', 'أماكن الطلبات');
  heatBtn.setAttribute('aria-label', 'عرض أماكن الطلبات الكثيرة على الخريطة');
  var tools = add(q('rmap'), 'div'); tools.id = 'rtools'; tools.appendChild(heatBtn);
  add(q('rmap'), 'div', '© OpenStreetMap').id = 'rattr';
  var meBtn = add(tools, 'button'); meBtn.id = 'rme'; meBtn.type = 'button'; meBtn.setAttribute('aria-label', 'رجّعني لموقعي');
  meBtn.innerHTML = ico('<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>');
  meBtn.onclick = function () { if (curTrip && me) return goNear(true); if (me) map.setView(me, 16); };
  // البوصلة. الخريطة ملفوفة: كبسة بترجّعها للشمال. الخريطة عالشمال: كبسة بتخلّيها تلفّ مع اتجاه السيارة (الطريق اللي قدامه لفوق)
  var follow = false, comp = add(q('rmap'), 'button'); comp.id = 'rcomp'; comp.type = 'button'; comp.setAttribute('aria-label', 'بوصلة');
  comp.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l5 13H11z" fill="#E5322D"/><path class="s" d="M16 29l5-13H11z"/></svg>';
  function setFollow(on) { follow = on; comp.className = on ? 'on' : ''; }
  comp.onclick = function () {
    if (near && map.canRotate) { headUp = !headUp; setFollow(headUp); glide(); return; }
    if (!map.canRotate) return showBill('هالموبايل ما بيدعم لفّ الخريطة. الشمال دايماً لفوق.');
    if (follow || Math.abs(map.bearing()) > 1) { setFollow(false); map.ease({ bearing: 0 }); return; }
    if (dirNow == null || !me) return showBill('لسا ما عرفنا اتجاهك. امشي شوي وجرّب كمان مرة.\nوفيك تلفّ الخريطة بإصبعينك، وهالزر بيرجّعها للشمال.');
    setFollow(true); map.ease({ bearing: dirNow, center: me });
  };
  map.onRotate(function (user) {
    if (user && curTrip) goNear(false); // وبأول 4 ثواني كمان
    if (user && follow) setFollow(false); // لفّها أو حرّكها بإيده
    comp.firstChild.style.transform = 'rotate(' + -map.bearing() + 'deg)';
    paintDir(true);
  });
  // اسم الزر بيطلع جنبه أول 3 مرات بس، وبعدها الشعلة لحالها
  setTimeout(function () {
    var n = 3; try { n = +localStorage.getItem('rr_heat_tip') || 0; } catch (e) {}
    if (n >= 3 || curTrip || heat || !heatBtn.getClientRects().length || document.querySelector('#rpanel [data-oid]')) return;
    try { localStorage.setItem('rr_heat_tip', n + 1); } catch (e) {}
    heatBtn.classList.add('tip'); setTimeout(function () { heatBtn.classList.remove('tip'); }, 8000);
  }, 2500);
  heatBtn.onclick = async function () {
    heatBtn.classList.remove('tip');
    if (heat) { map.remove(heat); heat = null; heatBtn.className = ''; return; }
    var r = await sb.rpc('demand_points');
    if (r.error || !r.data) return showBill('ما قدرنا نجيب أماكن الطلبات');
    if (!r.data.length) return showBill('لسا ما في طلبات كفاية لنرسم الخريطة');
    var mx = r.data[0].n;
    heat = map.circles(r.data.map(function (p) { return [+p.lat, +p.lng, 120 + 280 * p.n / mx, 0.15 + 0.45 * p.n / mx]; }));
    heatBtn.className = 'on';
  };

  // سيارة من فوق (نفس رسمة تطبيق الزبون، بالأخضر)
  var CAR = '<svg width="34" height="66" viewBox="0 0 34 66" style="filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))"><path d="M17 2c8 0 12 3 13 10 1 8 1 34 0 43-1 6-5 9-13 9s-12-3-13-9C3 46 3 20 4 12 5 5 9 2 17 2z" fill="#fff" stroke="#b4b9ba"/><path d="M6 22c3-5 19-5 22 0l-2.500 8h-17z" fill="#2a3134"/><path d="M8 50h18l2 6c-4 3-18 3-22 0z" fill="#2a3134"/><rect x="8.5" y="31" width="17" height="18" rx="3" fill="#eceeee"/><path d="M5 26v24M29 26v24" stroke="#2a3134" stroke-width="2"/><path d="M6 7l5-2M28 7l-5-2" stroke="#f0c95a" stroke-width="2.2" stroke-linecap="round"/><path d="M6 61l5 1M28 61l-5 1" stroke="#CE1126" stroke-width="2.2" stroke-linecap="round"/></svg>';
  // اتجاه السيارة على الخريطة
  var dirPt = null, gpsDirAt = 0, dirNow = null, cmp = null, cmpAt = 0;
  function turn(h) {
    if (!meMark) return;
    // من أقرب جهة (من 350 لـ 10 بتلف 20 درجة، مش 340)
    dirNow = dirNow == null ? h : dirNow + ((h - dirNow) % 360 + 540) % 360 - 180;
    if (follow && !near) map.ease({ bearing: dirNow, center: me });
    if (near) glide(); else paintDir(false);
  }
  // السيارة بتلفّ بالنسبة للخريطة. now: الخريطة عم تلفّ، بدون حركة ناعمة حتى ما تتأخر عنها
  function paintDir(now) {
    var d = meMark && meMark.el.querySelector('.dir'); if (!d || dirNow == null) return;
    d.style.transition = now ? 'none' : ''; d.style.transform = 'rotate(' + Math.round((curTrip && lineDir != null ? dirNow + ((lineDir - dirNow) % 360 + 540) % 360 - 180 : dirNow) - map.bearing()) + 'deg)';
  }
  // وقت الرحلة: السيارة بتمشي بنعومة، والخريطة معها وقريبة، والطريق اللي قدامه لفوق.
  // حرّك الخريطة أو كبّرها بإيده: منتركها، وزر "رجّعني لموقعي" بيرجّعها
  var near = false, headUp = true, linePts = null, shown2 = null, from2 = null, to2 = null, t2 = 0, dur2 = 0, fixAt = 0, camB = null, camZ = 17, wantZ = 17, raf2 = 0, last2 = 0, ovT = 0, fitKey = null, curSt = '';
  function goNear(on) {
    clearTimeout(ovT); near = !!on && !!curTrip && !!me; meBtn.className = near ? 'on' : '';
    if (near) { setFollow(headUp && map.canRotate); camB = null; glide(); }
  }
  // الطريق كامل 4 ثواني أول، وبعدها منقرّب عالسيارة
  function overview() { goNear(false); ovT = setTimeout(function () { goNear(true); }, 4000); }
  // أقرب نقطة عالطريق المرسوم إذا السيارة عليه: عرض بس، الموقع اللي بينبعت ما بيتغيّر
  function onLine(pt) {
    if (!linePts || linePts.length < 3) return null;
    var kx = 111320 * Math.cos(pt[0] * Math.PI / 180), ky = 111320, best = null, bd = Math.min(30, Math.max(15, meAcc));
    for (var i = 1; i < linePts.length; i++) {
      var a = linePts[i - 1], b = linePts[i], ax = (a[1] - pt[1]) * kx, ay = (a[0] - pt[0]) * ky, dx = (b[1] - a[1]) * kx, dy = (b[0] - a[0]) * ky, l2 = dx * dx + dy * dy;
      if (!l2) continue;
      var u = Math.min(1, Math.max(0, -(ax * dx + ay * dy) / l2)), h = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360, d = Math.hypot(ax + u * dx, ay + u * dy);
      if (d >= bd || (dirNow != null && Math.abs(((h - dirNow) % 360 + 540) % 360 - 180) > 50)) continue; // شارع ثاني أو ماشي بالعكس
      bd = d; best = { ll: [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])], dir: h, i: i };
    }
    return best;
  }
  // بين موقعين: السيارة بتلف مع الشارع بدل ما تقص الزاوية (عرض بس)
  var path2 = null, idx2 = null;
  function along(ps, a) {
    var L = [0]; for (var i = 1; i < ps.length; i++) L.push(L[i - 1] + kmTo(ps[i - 1], ps[i]));
    var w = L[L.length - 1] * a; for (i = 1; i < ps.length - 1 && L[i] < w; i++);
    var u = Math.min(1, Math.max(0, (w - L[i - 1]) / ((L[i] - L[i - 1]) || 1)));
    return [ps[i - 1][0] + (ps[i][0] - ps[i - 1][0]) * u, ps[i - 1][1] + (ps[i][1] - ps[i - 1][1]) * u];
  }
  var lineDir = null;
  // أثر السيارة: خط بينرسم وراها من مكانها (عرض بس). فراغ بالموقع بيبلّش خط جديد بدل خط مستقيم
  // محفوظ بالموبايل، لو تسكّر التطبيق وانفتح بيرجع
  var trs = [], trK = null, trP = null, trS = 0;
  // فاصل بالموقع (الشاشة كانت مطفية): منمشي الخط مع الطريق بدل خط مستقيم فوق البيوت، إذا النقطتين عالطريق
  function road(a, b) {
    var c = linePts; if (!c || c.length < 3) return [a, b];
    function near(p) { var bi = -1, bd = .06; for (var i = 0; i < c.length; i++) { var d = kmTo(c[i], p); if (d < bd) { bd = d; bi = i; } } return bi; }
    var i = near(a), j = near(b); return i < 0 || j <= i ? [a, b] : [a].concat(c.slice(i, j + 1), [b]);
  }
  function trail(p, acc) {
    var k = curTrip ? (curTrip.trip_id || curTrip) + (curSt === 'started' ? 's' : 'c') : null;
    if (k !== trK) {
      trs.forEach(function (t) { map.remove(t.l); if (t.dl) map.remove(t.dl); }); trs = []; trP = null;
      try {
        if (!k) localStorage.removeItem('rr_cap_trail');
        else { var o = JSON.parse(localStorage.getItem('rr_cap_trail') || 'null'); if (o && o.k === k) o.s.forEach(function (q, qi) { var pts = q.p || q; var dl = null; if (q.d && qi > 0) { var prev = trs[trs.length - 1]; if (prev && prev.pts.length) dl = map.dashline(road(prev.pts[prev.pts.length - 1], pts[0])); } trs.push({ pts: pts, dash: q.d, l: pts.length > 1 ? map.line(pts) : null, dl: dl }); trP = pts[pts.length - 1]; }); }
      } catch (e) {}
      trK = k;
    }
    if (!k) return;
    if (acc > 30) return;
    var d = trP ? kmTo(trP, p) * 1000 : 0, t = trs[trs.length - 1];
    if (!t || (d > 60 && d < 5000)) {
      if (t && t.pts.length > 0 && d > 60) { var dl = map.dashline(road(t.pts[t.pts.length - 1], p)); trs.push({ pts: [p], l: null, dl: dl, dash: true }); }
      else trs.push({ pts: [p], l: null, dl: null });
    }
    else if (d >= 5000) { trs.push({ pts: [p], l: null, dl: null }); trP = p; return; }
    else if (d < 5) return;
    else {
      t.pts.push(p); if (t.pts.length > 1200) t.pts = t.pts.filter(function (x, n) { return n % 2 === 0 || n > 1190; });
      if (t.l) t.l.set(t.pts); else t.l = map.line(t.pts);
    }
    trP = p;
    if (Date.now() - trS > 5000) saveTrail();
  }
  function saveTrail() {
    if (!trK || !trs.length) return; trS = Date.now();
    try { localStorage.setItem('rr_cap_trail', JSON.stringify({ k: trK, s: trs.map(function (t) { return { p: t.pts.map(function (x) { return [+x[0].toFixed(5), +x[1].toFixed(5)]; }), d: !!t.dash }; }) })); } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) saveTrail(); });
  window.addEventListener('pagehide', saveTrail);
  // طلع عن الطريق المرسوم أكثر من 80 متر، 3 مواقع ورا بعض: منجيب طريق جديد من مكانه (مرة كل 30 ثانية بالكثير)
  var offN = 0, offAt = 0;
  function reroute() {
    if (!me || !linePts || linePts.length < 3 || !curTrip) { offN = 0; return; }
    var kx = 111320 * Math.cos(me[0] * Math.PI / 180), bd = 1e9;
    for (var i = 1; i < linePts.length; i++) {
      var a = linePts[i - 1], b = linePts[i], ax = (a[1] - me[1]) * kx, ay = (a[0] - me[0]) * 111320, dx = (b[1] - a[1]) * kx, dy = (b[0] - a[0]) * 111320, l = dx * dx + dy * dy, u = l ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / l)) : 0;
      bd = Math.min(bd, Math.hypot(ax + u * dx, ay + u * dy));
    }
    offN = bd > 80 && meAcc < 40 ? offN + 1 : 0;
    if (offN >= 3 && Date.now() - offAt > 30000 && routed) { offN = 0; offAt = Date.now(); var g = routed.split(',').map(Number); routed = null; drawRoute(g, true); }
  }
  function moveCar(p) {
    reroute();
    var now = Date.now(), v = Math.max(0, +p.coords.speed || 0) * 3.6, s = onLine(me);
    lineDir = s ? s.dir : null; to2 = s ? s.ll : me;
    wantZ = v < 25 ? 17.5 : v > 90 ? 15.8 : 17.5 - (v - 25) / 65 * 1.7;
    var i0 = idx2; idx2 = s ? s.i : null;
    from2 = shown2 || to2; path2 = [from2].concat(s && i0 != null && s.i > i0 && s.i - i0 < 40 ? linePts.slice(i0, s.i) : [], [to2]); dur2 = Math.min(1500, Math.max(250, now - fixAt)); fixAt = now; t2 = now;
    if (kmTo(from2, to2) > 0.15) path2 = null;
    else if (document.hidden && path2) { for (var n = 1; n <= 10; n++) trail(along(path2, n / 10), meAcc); shown2 = to2; }
    if (document.hidden || !path2) { from2 = to2; path2 = null; dur2 = 1; }
    glide();
  }
  function glide() { if (!raf2 && curTrip && !document.hidden) { last2 = 0; raf2 = requestAnimationFrame(step2); } }
  function step2(ts) {
    raf2 = 0; if (!curTrip || !meMark || !(to2 || me)) return;
    if (last2 && ts - last2 < 30) { raf2 = requestAnimationFrame(step2); return; } // 30 صورة بالثانية بتكفي
    var dt = last2 ? Math.min(200, ts - last2) : 33; last2 = ts;
    var a = to2 ? Math.min(1, (Date.now() - t2) / dur2) : 1, e = to2 || me, f = from2 || e;
    shown2 = path2 && to2 ? along(path2, a) : [f[0] + (e[0] - f[0]) * a, f[1] + (e[1] - f[1]) * a]; meMark.setLatLng(shown2); trail(shown2, meAcc);
    var d = lineDir != null ? lineDir : dirNow, more = a < 1;
    if (near && !map.held()) {
      var tb = headUp && map.canRotate && d != null ? d : 0, k = 1 - Math.exp(-dt / 350); if (camB == null) { camB = map.bearing(); camZ = map.zoom() || wantZ; }
      var db = ((tb - camB) % 360 + 540) % 360 - 180, dz = wantZ - camZ; camB += db * k; camZ += dz * k; more = more || Math.abs(db) > .3 || Math.abs(dz) > .01;
      var bx = q('rmap').getBoundingClientRect(), vis = Math.min(bx.bottom, q('rpanel').getBoundingClientRect().top) - bx.top; // الظاهر فوق اللوحة
      map.cam(shown2, camZ, camB, vis * (tb || headUp && map.canRotate ? .68 : .5) - bx.height / 2);
    } else if (near) more = true;
    paintDir(near);
    if (more) raf2 = requestAnimationFrame(step2);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { from2 = to2; glide(); } });
  // خلصت الرحلة: الخريطة بترجع عادية
  var navOn = false;
  setInterval(function () {
    if (curTrip) { if (!navOn) { navOn = true; if (!linePts) overview(); } return; }
    if (!navOn) return; navOn = false; trail(null); path2 = idx2 = null; fitKey = null; goNear(false); setFollow(false); lineDir = to2 = null; if (me) { shown2 = me; if (meMark) meMark.setLatLng(me); }
    map.ease({ bearing: 0 }); paintDir(false);
  }, 1000);
  // بوصلة الموبايل: وهو نايم من alpha، وهو واقف بالحامل من الجهة اللي ورا الشاشة (معادلة W3C)
  function heading(e) {
    if (e.webkitCompassHeading != null) return e.webkitCompassHeading;
    if (e.alpha == null || !(e.absolute || e.type === 'deviceorientationabsolute')) return null;
    var k = Math.PI / 180, a = e.alpha * k, b = (e.beta || 0) * k, g = (e.gamma || 0) * k, h = 360 - e.alpha;
    if (Math.abs(e.beta || 0) > 30) h = Math.atan2(-Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g), -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g)) / k;
    var o = window.screen && screen.orientation; return (h + (o && o.angle || 0) + 720) % 360;
  }
  function onCompass(e) {
    var h = heading(e); if (h == null || isNaN(h)) return;
    // تنعيم: الحساس بيرجف
    var x = Math.cos(h * Math.PI / 180), y = Math.sin(h * Math.PI / 180);
    cmp = cmp ? [cmp[0] * .8 + x * .2, cmp[1] * .8 + y * .2] : [x, y];
    if (gpsDirAt && curTrip) return; // برحلة: الاتجاه من المشي بس، والواقف بيضل على آخر اتجاه
    var now = Date.now(); if (now - cmpAt < 200 || now - gpsDirAt < 5000) return;
    h = (Math.atan2(cmp[1], cmp[0]) * 180 / Math.PI + 360) % 360;
    if (dirNow != null && Math.abs(((h - dirNow) % 360 + 540) % 360 - 180) < 4) return;
    cmpAt = now; turn(h);
  }
  // بس والشاشة ظاهرة (توفير بطارية)
  var cmpEv = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  function compass() { window.removeEventListener(cmpEv, onCompass); cmp = null; if (alive && !document.hidden) window.addEventListener(cmpEv, onCompass); }
  document.addEventListener('visibilitychange', compass); compass();
  window.capGpsChanged = function () { paintOnline(); if (curTrip) return; shown = null; if (busy) setTimeout(refresh, 500); else refresh(); };
  onCaptainPos(function (p) {
      var first = !me;
      me = [p.coords.latitude, p.coords.longitude]; meAcc = +p.coords.accuracy || 0;
      window.myLatLng = me; // radius.js
      if (!meMark) meMark = map.mark(me, '<div class=carIc><div><div class=dir>' + CAR + '</div></div></div>', 64, 64, 32, 32);
      else if (!curTrip) { meMark.setLatLng(me); shown2 = me; }
      if (follow && !near) map.ease({ center: me });
      // ماشي: الاتجاه من الـ GPS (أدق). واقف: من بوصلة الموبايل
      var hd = p.coords.heading;
      if (hd != null && !isNaN(hd) && p.coords.speed > 1.5) { gpsDirAt = Date.now(); dirPt = me; turn(hd); }
      else if (!dirPt) dirPt = me;
      else if (p.coords.speed != null && p.coords.speed < 0.8) {} // واقف
      else if (p.coords.speed == null || hd == null || isNaN(hd)) { // الموبايل ما أعطى اتجاه: من آخر مكان للجديد
        var dy = (me[0] - dirPt[0]) * 111320, dx = (me[1] - dirPt[1]) * 111320 * Math.cos(me[0] * Math.PI / 180), dd = Math.hypot(dx, dy);
        if (dd >= Math.max(12, Math.min(meAcc, 40))) { gpsDirAt = Date.now(); dirPt = me; turn((Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360); }
      }
      if (curTrip) moveCar(p);
      if (first) { map.setView(me, 15); shown = null; refresh(); }
      sendLoc(10000);
  });

  // بنبعت الموقع كل 10 ثواني وقت الحركة، وكل 30 ثانية لو الكابتن واقف (ليضل ظاهر للزبائن)
  var asking = false, sentPt = null, meAcc = 0, onRoad = false; // onRoad: الرحلة بلّشت
  function sendLoc(gap) {
    if (!me || !(online || curTrip) || Date.now() - lastSent < gap) return;
    if (!curTrip && capGpsOff()) return; // ما منبعت موقع قديم على إنه جديد
    var pt = me;
    if (curTrip) { // برحلة: موقع جديد ودقيق بس، لأن الأجرة عليه. بدون رحلة: زي قبل
      if (capPosAge() > 15000) { // ما أجا جديد: ما منبعت، والسيرفر بيحسبها انقطاع
        if (!asking) { asking = true; capFresh(8000).then(function (ok) { asking = false; if (ok) sendLoc(0); }); }
        return;
      }
      if (onRoad && meAcc > 50) return;
      // حركة أصغر من خطأ القياس: منبعت نفس النقطة (بيضل ظاهر، والمسافة ما بتزيد). المشي البطيء بيتجمّع وبينحسب
      if (onRoad && sentPt && kmTo(sentPt, me) * 1000 < Math.max(15, Math.min(meAcc * 1.5, 60))) pt = sentPt; else sentPt = pt = me.slice();
    } else sentPt = null;
    lastSent = Date.now();
    if (document.hidden && curTrip && window.capBgSend) {
      var bgSend = function (r) { var ss = r && r.data && r.data.session; return ss ? capBgSend(SUPABASE_URL, SUPABASE_KEY, ss.access_token, { p_lat: pt[0], p_lng: pt[1] }) : false; };
      return sb.auth.getSession().then(bgSend).then(function (ok) { return ok === 401 ? sb.auth.refreshSession().then(bgSend) : ok; }).catch(function () { return false; })
        .then(function (ok) { if (ok !== true) return sb.rpc('update_my_location', { p_lat: pt[0], p_lng: pt[1] }); }).then(function () {}, function () {});
    }
    return sb.rpc('update_my_location', { p_lat: pt[0], p_lng: pt[1] }).then(function (r) { if (!r.error) lastSendOk = Date.now(); }, function () {});
  }
  var lastSendOk = 0;

  async function freshLoc() {
    var ok = await capFresh(5000);
    if (!ok || !me) return false;
    var r = await withTimeout(sb.rpc('update_my_location', { p_lat: me[0], p_lng: me[1] }), 6000);
    if (r.error) return false;
    lastSendOk = Date.now();
    return true;
  }

  // المسافة بين الكابتن والزبون: "350 متر" أو "1.2 كم"، ووقت تقريبي (25 كم/س جوا المدينة)
  function distTxt(km) {
    km = Math.max(0, +km || 0);
    var d = km < 1 ? Math.max(10, Math.round(km * 100) * 10) + ' متر' : km.toFixed(1) + ' كم';
    var m = Math.max(1, Math.round(km / 25 * 60));
    return d + (km < 0.15 ? '' : ' · تقريباً ' + (m === 1 ? 'دقيقة' : m) + (m === 1 ? '' : m <= 10 ? ' دقايق' : ' دقيقة'));
  }
  function add(parent, tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    parent.appendChild(e);
    return e;
  }

  // سطر الحالة تحت: دائرة + عنوان + شرح
  function state(p, t, sub, off) {
    var w = add(p, 'div', '', 'rwait' + (off ? ' off' : '')); add(w, 'span');
    var d = add(w, 'div'); add(d, 'b', t).style.cssText = 'display:block;font-size:18px'; add(d, 'div', sub, 'rmut');
  }
  function clearRoute() {
    map.remove(goalMark); map.remove(line);
    goalMark = line = routed = linePts = null;
  }

  async function drawRoute(goal, keep) { // keep: الخط القديم بيضل لحد ما يجي الجديد، بلا رمش
    var key = goal.join();
    if (routed === key) return;
    if (!keep) clearRoute();
    routed = key;
    if (!keep) goalMark = map.mark(goal, '<svg width="30" height="40" viewBox="0 0 28 38"><path d="M14 1C7.4 1 2 6.4 2 13c0 9.2 12 24 12 24s12-14.8 12-24C26 6.4 20.6 1 14 1z" fill="' + (curSt === 'started' ? '#E50920' : '#087443') + '" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13" r="4.5" fill="#fff"/></svg>', 30, 40, 15, 40);
    if (!me) { map.setView(goal, 15); routed = null; return; }
    var pts = [me, goal], km = kmTo(me, goal), min = null;
    try {
      var j = await (await fetch('https://router.project-osrm.org/route/v1/driving/' +
        me[1] + ',' + me[0] + ';' + goal[1] + ',' + goal[0] + '?overview=full&geometries=geojson')).json();
      pts = j.routes[0].geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
      km = j.routes[0].distance / 1000;
      min = Math.ceil(j.routes[0].duration / 60);
    } catch (e) { setTimeout(function () { if (routed === key) routed = null; }, 25000); }
    if (routed !== key) return;
    if (keep && pts.length < 3) return;
    map.remove(line);
    linePts = pts;
    line = pts.length > 2 ? map.line(pts, true) : null; // الطريق للوجهة. إذا الخدمة ما ردت: بلا خط مستقيم
    // الطريق كامل مرة وحدة لكل وجهة أو حالة. إعادة الرسم (مثلاً رجع النت) ما بتحرّك الخريطة
    if (fitKey !== key + curSt) { fitKey = key + curSt; map.fit(pts); overview(); }
    if (q('rpanel')._meter) return; // بالرحلة الخانات للعداد بس
    if (q('rkm')) q('rkm').textContent = km.toFixed(1) + ' كم';
    if (q('rmin')) q('rmin').textContent = min === null ? '-' : (window.fmtMin ? fmtMin(min, min >= 60) : min + ' دقيقة');
  }

  // تفاصيل الطلب: ملاحظة، عدد الركاب، الشنط، وتقييم الزبون
  function extrasLine(o) {
    var bits = [];
    if (o.for_other || o.booked_by) bits.push('طالبها لشخص ثاني' + (o.booked_by ? ' (' + o.booked_by + ')' : ''));
    if (+o.passengers > 1) bits.push(o.passengers + ' ركاب');
    if (+o.bags > 0) bits.push(o.bags + (o.bags > 1 ? ' شنط' : ' شنطة'));
    if (!(o.cust && +o.cust.trips)) bits.push('زبون جديد');
    return bits.join(' · ');
  }
  function addExtras(parent, o) {
    add(parent, 'div', extrasLine(o), 'rmut').style.marginTop = '6px';
    if (o.note) { var n = add(parent, 'div', 'ملاحظة: ' + o.note, 'rnote'); }
  }
  function capFare(t) { return rr2(Math.max(+t.quoted || 0, +t.est_price || 0) * t.rates.cap); }
  // السعر وقت الرحلة: نفس حسبة السيرفر
  function liveFare(est, k, t) {
    var r = t && t.rates;
    if (r) {
      var mn = t.time_s != null ? Math.round((t.time_s + Math.min(180, Math.max(0, (Date.now() - (window._lastRideTs || Date.now())) / 1000))) / 60) : (t.started_at ? Math.min(240, Math.max(0, (Date.parse(capNow()) - Date.parse(t.started_at)) / 60000)) : 0);
      var g = rr2(Math.max(+r.min, +r.open + Math.max(0, k - r.free) * r.km + Math.max(0, (r.mode === 'wait' ? Math.min(mn, (window.rrWait || 0) / 60) : mn) - r.wfree) * r.wmin));
      return g; // الكيلومترات اللي انمشت، بدون سقف
    }
    var f = window.meterFare ? meterFare(k) : 0;
    if (est == null) return f;
    est = +est;
    if (!(k > 0) || f < est * 0.5) return est;
    return Math.min(f, rr2(est * 1.2));
  }
  function kmTo(a, b) {
    var R = 6371, r = Math.PI / 180, x = Math.sin((b[0] - a[0]) * r / 2), y = Math.sin((b[1] - a[1]) * r / 2);
    return 2 * R * Math.asin(Math.sqrt(x * x + Math.cos(a[0] * r) * Math.cos(b[0] * r) * y * y));
  }
  function clock(sec) {
    sec = Math.max(0, Math.floor(sec)); var p = function (n) { return String(n).padStart(2, '0'); };
    return sec >= 3600 ? Math.floor(sec / 3600) + ':' + p(Math.floor(sec / 60) % 60) + ':' + p(sec % 60) : p(Math.floor(sec / 60)) + ':' + p(sec % 60);
  }
  var liveH = null;
  setInterval(function () { if (alive && online && !curTrip && document.visibilityState === 'visible') goOnline(); }, 180000);
  function showRide(t) {
    if (onRoad !== (t.status === 'started')) { onRoad = !onRoad; sentPt = null; }
    clearInterval(liveH); curSt = t.status; goSheet(t);
    var p = q('rpanel');
    p.innerHTML = ''; p._meter = p._t = null;
    var top = add(p, 'div', '', 'rrow');
    var hdr = add(top, 'b', (t.name || 'زبون'), 'rh');
    if (t.cust && t.cust.rating != null) { var rs = document.createElement('span'); rs.textContent = ' ⭐\u00A0' + t.cust.rating; rs.style.cssText = 'font-size:13px;font-weight:400;opacity:.7'; hdr.appendChild(rs); }
    var sosBtn = add(top, 'button', '🚨 طوارئ');
    sosBtn.style.cssText = 'min-width:44px;min-height:44px;background:transparent;border:1.5px solid #d92d20;color:#d92d20;border-radius:10px;font-size:14px;font-weight:700;margin-right:auto;margin-left:12px;cursor:pointer;font-family:Cairo,sans-serif';
    sosBtn.setAttribute('aria-label', 'طوارئ');
    sosBtn.onclick = async function () {
      if (!(await ylAsk('بدك تتصل بالطوارئ (911) وتبعت تنبيه للإدارة مع موقعك؟'))) return;
      sb.rpc('report_sos_captain', { p_lat: me ? me[0] : null, p_lng: me ? me[1] : null }).then(function () {}, function () {});
      location.href = 'tel:911';
    };
    var links = add(top, 'div', '', 'rrow');
    var started = t.status === 'started';
    var phone = String(t.phone || '').replace(/\D/g, '');
    if (phone && !started) {
      var wa = add(links, 'a', '', 'b wa');
      wa.href = 'https://wa.me/' + phone.replace(/^00/, '').replace(/^0/, '962');
      wa.target = '_blank';
      wa.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:17px;height:17px;vertical-align:middle;margin-left:4px"><path d="M3 21l1.7-5A9 9 0 1 1 8 19.3z"/><path d="M9 8.5c0 3.6 2.9 6.5 6.5 6.5l1-1.8-2.2-1.1-1 1a5.5 5.5 0 0 1-2.4-2.4l1-1L10.8 7.5z"/></svg>واتساب';
      var cl = add(links, 'a', '', 'b');
      cl.href = 'tel:' + phone;
      cl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:17px;height:17px;vertical-align:middle;margin-left:4px"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>اتصال';
    }
    waitTrip(started ? t.trip_id : null, t.price == null, t.meter_km);
    // كل معلومة بسطر لحالها (بدل سطر واحد مفصول بـ |)
    var info = add(p, 'div', '', 'rcard');
    add(info, 'div', started ? 'الوجهة: ' + (t.dest_name || '-') : 'مكان الزبون: ' + (t.pickup_name || '-')).style.fontWeight = '800';
    // الأجرة بتطلع بالفاتورة بعد الإنهاء
    if (t.promo_code) add(info, 'div', 'الزبون معه كود خصم (بينحسب بالفاتورة)', 'rmut');
    addExtras(info, t);
    if (t.trip_id && !window.ylChat) { var cw = 0, ch = setInterval(function () { if (!links.isConnected || ++cw > 240) return clearInterval(ch); if (window.ylChat) { clearInterval(ch); chatBtn(); } }, 250); }
    if (window.ylChat && t.trip_id) chatBtn();
    function chatBtn() {
      ylChat.watch(t.trip_id);
      var cb = ylChat.button('رسالة'); cb.className += ' b'; links.insertBefore(cb, links.firstChild);
      cb.onclick = function () { ylChat.open('رسائل مع ' + (t.name || 'الزبون')); };
      ylChat.badge();
    }
    // العداد الداخلي شغّال بس الأجرة ما بتبيّن للكابتن — بتطلع بالفاتورة بعد الإنهاء
    if (started) {
      var est = t.est_price != null ? +t.est_price : (t.price != null ? +t.price : null);
      var st0 = t.started_at ? new Date(t.started_at).getTime() : Date.now();
      var paint = function () {
        var k = meterKm(t.trip_id) || +t.meter_km || 0;
        liveFare(est, k, t);
        var rk = q('rkm'), rm = q('rmin');
        if (rm) rm.textContent = clock(Math.max(0, (Date.parse(capNow()) - st0) / 1000));
        if (rk) rk.textContent = k.toFixed(1) + ' كم';
        var left = q('rleft');
        if (left) left.textContent = me && t.dest_lat != null ? (kmTo(me, [+t.dest_lat, +t.dest_lng]) * 1.3).toFixed(1) + ' كم' : '-';
      };
      p._meter = paint; p._t = t;
    }
    var boxes = add(p, 'div', '', 'rrow rbx');
    (started ? [['المسافة', 'rkm'], ['الوقت', 'rmin'], ['باقي تقريبًا', 'rleft']] : [['الوقت', 'rmin'], ['المسافة', 'rkm']]).forEach(function (x) {
      var b = add(boxes, 'div', x[0], 'rbox');
      add(b, 'b', '-').id = x[1];
    });
    if (p._meter) { p._meter(); liveH = setInterval(p._meter, 1000); }
    var lat = started ? t.dest_lat : t.pickup_lat, lng = started ? t.dest_lng : t.pickup_lng;
    clearRoute();
    if (lat != null && lng != null) {
      var nav = add(boxes, 'a', 'ملاحة', 'b'); // نفس الشكل والمكان بكل الحالات
      nav.href = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng;
      nav.target = '_blank';
      nav.addEventListener('click', function (ev) {
        if (window.capBgOn && capBgOn()) return; // التتبع بالخلفية شغّال: موقعه بيوصل وهو بالخرائط، فما في داعي للتنبيه
        try { if (sessionStorage.getItem('rr_cap_navtip')) return; sessionStorage.setItem('rr_cap_navtip', '1'); } catch (e) {}
        // أول مرة: منبيّن التنبيه قبل ما تنفتح الخرائط (وبعد "تمام" منفتحها)
        if (!window.ylMsg) return;
        ev.preventDefault(); var href = nav.href;
        ylMsg('لما تكون بالخرائط، تطبيقنا ما بيقدر يبعت موقعك. ارجع عالتطبيق كل شوي، وخصوصاً لما توصل.').then(function () { window.open(href, '_blank'); });
      });
      drawRoute([Number(lat), Number(lng)]);
    }
    var step = t.status === 'coming' ? ['وصلت للزبون', 'arrived']
      : t.status === 'arrived' ? ['بدء الرحلة', 'started'] : ['إنهاء الرحلة', 'finished'];
    var btn = add(p, 'button', step[0], 'big'); btn.setAttribute('data-step', step[1]);
    btn.onclick = async function () {
      btn.disabled = true;
      var act = { trip: t.trip_id, status: step[1], km: meterKm(t.trip_id), at: capNow() };
      if (step[1] === 'finished') {
        window._rateTrip = t.trip_id; // لتقييم الزبون بعد الرحلة
        btn.textContent = 'لحظة...';
        // آخر موقع قبل الإنهاء، حتى آخر جزء من الطريق ينحسب. 5 ثواني بالكثير، وبدون نت ما منستنى
        if (navigator.onLine && srvOn !== false && !queue().length) {
          if (capPosAge() > 5000) await capFresh(5000);
          if (capPosAge() < 15000) await withTimeout(Promise.resolve(sendLoc(0)), 4000);
          act.km = meterKm(t.trip_id);
        }
      }
      var r = queue().length ? { error: { message: 'offline' } }
        : await withTimeout(sb.rpc('set_trip_status', { p_trip: t.trip_id, p_status: step[1], p_wait_seconds: waitSecs(t.trip_id), p_km: act.km, p_at: act.at }), 12000);
      if (r.error && isNet(r.error)) {
        // ما في نت: منحفظ الكبسة ومنكمّل الرحلة عادي
        net(false);
        if (step[1] === 'finished') {
          var full = t.rates ? Math.min(liveFare(null, act.km || 0, t), t.quoted == null ? Infinity : capFare(t)) : t.price != null ? +t.price : null;
          // الخصم ما بينزّل المبلغ تحت دينار، متل السيرفر
          var est = full != null ? Math.max(Math.min(full, 1), full - (+t.discount || 0)) : (window.meterFare ? meterFare(act.km) : null);
          act.shown = est;
          lsSet('rr_cap_q', queue().concat([act])); lsSet('rr_cap_ride', null);
          curTrip = null; waitDone(t.trip_id, null, t.promo_code); shown = 'queued'; queuedPanel();
          showBill('ما في نت، بس الرحلة انحفظت ✅' + (est != null ? '\nالمبلغ التقريبي من الزبون: ' + rrMoney(est) + ' (بالدينار الأردني)' : '') + '\nرح تنبعت للسيرفر لحالها لما يرجع النت');
        } else {
          lsSet('rr_cap_q', queue().concat([act]));
          var nt = Object.assign({}, t, { status: step[1] }); lsSet('rr_cap_ride', nt);
          shown = null; showRide(nt);
        }
        return;
      }
      ping('ride');
      if (r.error) { btn.disabled = false; btn.textContent = step[0]; return showBill(/too_far_from_customer/.test(r.error.message) ? 'إنت لسا بعيد عن مكان الزبون (أكتر من 500 متر). لما توصل جرّب كمان مرة' : /location_stale/.test(r.error.message) ? 'موقعك ما وصل للسيرفر من شوي. تأكد إن الموقع (GPS) والنت شغّالين، واستنى ثواني وجرّب كمان مرة' : (window.ylErr ? ylErr(r.error) : 'صار خطأ، جرّب كمان مرة')); }
      net(true);
      if (step[1] === 'finished') { if (window.sendPath) sendPath(t.trip_id); window._billInfo = { trip: t.trip_id, km: act.km, from: t.pickup_name, to: t.dest_name, name: t.name, min: t.started_at ? Math.round((Date.now() - new Date(t.started_at).getTime()) / 60000) : null }; curTrip = null; lsSet('rr_cap_ride', null); waitDone(t.trip_id, r.data != null ? r.data : t.price, t.promo_code); }
      refresh();
    };
    var low = started ? null : add(p, 'div', '', 'rlow');
    if (t.status === 'arrived') {
      // الزبون ما إجا: بيصير متاح بعد 5 دقايق من الوصول
      var ns = add(low, 'button', '', 'rns');
      var at = t.arrived_at ? new Date(t.arrived_at).getTime() : Date.now();
      var tickNs = function () {
        var left = 300 - (Date.now() - at) / 1000;
        ns.disabled = left > 0;
        ns.textContent = left > 0 ? 'الزبون لم يحضر (' + clock(left) + ')' : 'الزبون لم يحضر، إلغاء بدون احتساب'; low.classList.toggle('rdy', left <= 0);
      };
      tickNs(); liveH = setInterval(tickNs, 1000);
      ns.onclick = async function () {
        ns.disabled = true;
        var r = await sb.rpc('driver_cancel_trip', { p_reason: 'no_show' });
        ping('ride');
        if (r.error) { ns.disabled = false; return showBill(/wait_5/.test(r.error.message) ? 'لازم تستنى 5 دقايق من وصولك' : 'ما زبط، جرّب كمان مرة'); }
        curTrip = null; waitTrip(null); lsSet('rr_cap_ride', null); showBill('تم إلغاء الرحلة لأن الزبون لم يحضر ✅'); shown = null; refresh();
      };
    }
    if (t.status === 'coming' || t.status === 'arrived') {
      var cx = add(low, 'button', 'إلغاء الرحلة', 'rcxl');
      cx.onclick = askCancel;
    }
  }

  // تنبيه لما يوصل طلب جديد ما شفناه قبل
  var seenOrders = {};
  function alertNew(list) {
    var fresh = list.filter(function (o) { return !seenOrders[o.id]; });
    list.forEach(function (o) { seenOrders[o.id] = 1; });
    if (fresh.length && window.ylAlert) {
      var o = fresh[0];
      ylAlert({ title: 'طلب جديد 🚕', tag: 'order', body: (o.price == null ? 'بدون وجهة (بالعداد)' : rrMoney(o.price) + ' دينار') + ' · من ' + (o.pickup_name || '-') });
    }
  }

  // الكابتن بيلغي الرحلة مع السبب
  var CANCEL_REASONS = ['عطل أو بنشر', 'حادث أو ظرف طارئ', 'الزبون طلب مني الإلغاء', 'مكان الزبون غلط', 'سبب ثاني'];
  function askCancel() {
    var bg = document.createElement('div');
    bg.id = 'rcx';
    bg.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;direction:rtl;font-family:Cairo,sans-serif';
    var bx = add(bg, 'div');
    bx.style.cssText = 'width:100%;max-height:88vh;overflow:auto;background:var(--card);color:var(--ink);border-radius:24px 24px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom))';
    add(bx, 'b', 'ما سبب الإلغاء؟').style.cssText = 'display:block;font-size:20px';
    add(bx, 'div', 'سيُحوَّل الطلب لكابتن آخر. السبب يصل للإدارة، والعذر المقبول لا يُحسب عليك.', 'rmut').style.marginBottom = '4px';
    var lf = add(bx, 'div', '', 'rmut'); lf.style.cssText = 'color:#B90718;font-weight:800;margin-bottom:10px;min-height:22px';
    sb.rpc('my_drops').then(function (r) { var n = r.data && r.data.left; if (n != null) lf.textContent = n <= 1 ? 'تنبيه: هذا الإلغاء سيوقف الطلبات عنك ساعة' : n === 2 ? 'بعد هذا الإلغاء، يبقى لك إلغاء واحد اليوم' : ''; }, function () {});
    var pick = null, other = document.createElement('textarea'), ok = document.createElement('button');
    CANCEL_REASONS.forEach(function (t) {
      var b = add(bx, 'button', t);
      b.setAttribute('data-r', '1');
      b.style.cssText = 'display:block;width:100%;text-align:right;margin:0 0 8px;padding:14px;border-radius:14px;border:1.5px solid var(--line);background:var(--card2);color:var(--ink);font:700 15px Cairo,sans-serif';
      b.onclick = function () {
        pick = t;
        bx.querySelectorAll('button[data-r]').forEach(function (x) { x.style.borderColor = 'var(--line)'; });
        b.style.borderColor = 'var(--gold)';
        other.style.display = t === 'سبب ثاني' ? 'block' : 'none';
        ok.disabled = false; ok.style.opacity = 1;
      };
    });
    other.placeholder = 'اكتب السبب...'; other.maxLength = 150;
    other.style.cssText = 'display:none;width:100%;box-sizing:border-box;min-height:60px;margin-bottom:8px;padding:10px;border-radius:14px;border:1.5px solid var(--line);background:var(--card2);color:var(--ink);font:600 15px Cairo,sans-serif';
    bx.appendChild(other);
    ok.className = 'rok'; ok.textContent = 'تأكيد إلغاء الرحلة'; ok.disabled = true;
    ok.style.cssText = 'display:block;width:100%;padding:16px;border:0;border-radius:14px;background:var(--brand);color:#fff;font:800 17px Cairo,sans-serif;opacity:.45';
    bx.appendChild(ok);
    var no = add(bx, 'button', 'رجوع');
    no.style.cssText = 'display:block;width:100%;padding:14px;margin-top:8px;border:0;background:none;color:var(--ink);font:800 16px Cairo,sans-serif';
    no.onclick = function () { bg.remove(); };
    ok.onclick = async function () {
      ok.disabled = true; ok.textContent = 'عم نلغي...';
      var reason = pick === 'سبب ثاني' && other.value.trim() ? other.value.trim() : pick;
      var r = await sb.rpc('driver_cancel_trip', { p_reason: reason });
      ping('ride');
      bg.remove();
      if (r.error) { showBill(r.error.message.indexOf('nothing_to_cancel') > -1 ? 'ما بتقدر تلغي، الرحلة بلشت أو خلصت' : 'ما زبط الإلغاء، جرّب كمان مرة'); }
      else { okDone[q('rgo') ? q('rgo')._id : ''] = 1; goSheet(null); curTrip = null; farAt = 0; waitTrip(null); lsSet('rr_cap_ride', null); walAt = 0; ping('orders'); showBill(/^الزبون طلب/.test(reason) ? 'تم إلغاء الرحلة' : 'تم تحويل الطلب لكابتن آخر'); }
      shown = null; refresh();
    };
    document.body.appendChild(bg);
  }

  // القبول التلقائي: الطلب الأول إله 10 ثواني. ما رفض وما كبس: بينقبل لحاله.
  // بيعدّ بس والشاشة قدامه (مش بالخلفية، ومش وهو جوا القائمة أو بنافذة)، وكل طلب بينجرّب مرة وحدة
  // الثواني من الإدارة (my_drops). 0 = مطفي، ولحد ما نعرفها: مطفي
  var AUTO = 0, rejected = {}, auto = null, autoDone = {};
  // الكرت نفسه لازم يكون ظاهر: أي شي فوقه (فاتورة، تقييم، نافذة، قائمة) بيوقف العد لحاله
  function autoSeen(c) {
    if (!AUTO || document.hidden || !online || !alive || curTrip) return false;
    var e = c.querySelector('[data-step=accept] + .sw') || c, r = e.getBoundingClientRect(), g = c.querySelector('.rprice').getBoundingClientRect();
    return [r, g].every(function (k) { var t = k.height && document.elementFromPoint(k.left + k.width / 2, Math.min(innerHeight - 2, k.top + k.height / 2)); return !!t && c.contains(t); });
  }
  setInterval(function () {
    var c = document.querySelector('#rpanel [data-oid]'), id = c && c.getAttribute('data-oid'), now = Date.now();
    if (!c || !autoSeen(c) || autoDone[id]) { auto = null; var b0 = c && c.querySelector('.rauto'); if (b0) b0.style.visibility = 'hidden'; return; }
    if (!auto || auto.id !== id || now - auto.at > 2500) auto = { id: id, end: now + AUTO * 1000 };
    auto.at = now;
    var left = Math.max(0, auto.end - now), bar = c.querySelector('.rauto'), n = Math.ceil(left / 1000);
    if (bar) { bar.style.visibility = ''; bar.lastChild.textContent = n; bar.firstChild.style.transform = 'scaleX(' + (left / (AUTO * 1000)).toFixed(3) + ')'; }
    if (left > 0) return;
    autoDone[id] = 1; auto = null;
    var b = c.querySelector('button[data-step=accept]'); if (b && !b.disabled) { b._auto = true; b.click(); }
  }, 200);
  function autoLoad() { sb.rpc('my_drops').then(function (r) { if (!r.error && r.data) AUTO = +r.data.auto_s || 0; }, function () {}); }
  autoLoad(); setInterval(function () { if (online && !document.hidden) autoLoad(); }, 60000);
  function reject(o) {
    rejected[o.id] = 1; auto = null; shown = null;
    sb.rpc('reject_order', { p_order_id: o.id }).then(function () { ping('orders'); }, function () {});
    refresh();
  }

  // انقبل لحاله: لازم يأكّد إنه رايح. بيرن كل 6 ثواني لحد دقيقة، أو لحد ما يكبس
  var okDone = {}, ringT = null, rideAt = 0;
  function goSheet(t) {
    var o = q('rgo'), want = !!(t && t.trip_id && t.need_ok && !okDone[t.trip_id]);
    if (!want || (o && o._id !== t.trip_id)) { if (o) o.remove(); clearInterval(ringT); ringT = null; o = null; }
    if (o) o._free = !!t.free;
    if (!want || o) return;
    o = add(root, 'div'); o.id = 'rgo'; o._id = t.trip_id; o._free = !!t.free; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    var bx = add(o, 'div', '', 'bx');
    add(bx, 'span', '', 'ck').innerHTML = ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
    add(bx, 'b', 'تم قبول الطلب تلقائياً'); add(bx, 'p', 'الزبون بانتظارك');
    var pl = add(bx, 'div', t.pickup_name || '-', 'pl');
    if (me && t.pickup_lat != null) add(pl, 'small', distTxt(kmTo(me, [+t.pickup_lat, +t.pickup_lng])));
    var ok = add(bx, 'button', 'أنا في الطريق', 'ok'), no = add(bx, 'button', 'لا أستطيع، حوّله لكابتن آخر', 'no'); ok.type = no.type = 'button';
    ok.onclick = async function () {
      ok.disabled = no.disabled = true;
      var r = await withTimeout(sb.rpc('captain_on_way'), 12000).catch(function (e) { return { error: e }; });
      if (r.error) { ok.disabled = no.disabled = false; return showBill('لم يصل التأكيد، حاول مرة أخرى'); }
      okDone[t.trip_id] = 1; goSheet(null);
    };
    // أول دقيقة وما أكّد: بيتحوّل فوراً وما بتنحسب عليه (السيرفر بيقرر). بعدها: السبب متل أي إلغاء
    no.onclick = async function () {
      if (!(q('rgo') || {})._free || Date.now() - rideAt > 8000) return askCancel();
      ok.disabled = no.disabled = true;
      var r = await withTimeout(sb.rpc('driver_cancel_trip', { p_reason: 'لا أستطيع' }), 12000).catch(function (e) { return { error: e }; });
      if (r.error && !/nothing_to_cancel/.test(r.error.message || '')) { ok.disabled = no.disabled = false; return showBill('لم يتم التحويل، حاول مرة أخرى'); }
      okDone[t.trip_id] = 1; goSheet(null); curTrip = null; farAt = farN = 0; waitTrip(null); lsSet('rr_cap_ride', null); shown = null; walAt = 0;
      showBill('تم تحويل الطلب لكابتن آخر'); ping('orders'); refresh();
    };
    var ring = function () { if (window.ylAlert) ylAlert({ title: 'تم قبول الطلب تلقائياً', body: 'الزبون بانتظارك', tag: 'trip' }); }, n = 0;
    ring(); ringT = setInterval(function () { if (++n >= 10) { clearInterval(ringT); ringT = null; return; } ring(); }, 6000);
  }
  // بعيد وما عم يقرّب: سطر فوق اللوحة (بلا نوافذ) وبيرن 3 مرات، والزبون بيقدر يختار كابتن ثاني
  var farAt = 0, farN = 0;
  function farCheck(t) {
    var b = q('rfar'); if (!t || !t.far) { farAt = farN = 0; if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'rfar'; b.textContent = 'الزبون بانتظارك، ولم تقترب منه بعد'; b.setAttribute('role', 'status'); }
    var p = q('rpanel'); if (b.parentNode !== p) p.insertBefore(b, p.firstChild);
    if (farN >= 3 || Date.now() - farAt < 60000) return; farAt = Date.now(); farN++; // 3 رنات بالكثير
    if (window.ylAlert) ylAlert({ title: 'الزبون بانتظارك', body: 'لم تقترب منه بعد', tag: 'trip' });
  }
  // موقوف ساعة: 3 إلغاءات بنفس اليوم
  function pausedPanel(d) {
    waitTrip(null); clearRoute();
    var p = q('rpanel'); p.innerHTML = '';
    add(p, 'b', 'الطلبات متوقفة مؤقتاً', 'rh');
    var c = add(p, 'div', '', 'rcard'), m = Math.max(1, Math.ceil(d.paused_s / 60));
    add(c, 'b', 'تعود بعد ' + (window.fmtMin ? fmtMin(m) : m + ' دقيقة')).style.cssText = 'display:block;font-size:18px';
    add(c, 'div', 'ألغيت 3 طلبات اليوم. إذا كان لديك عذر، تواصل مع خدمة العملاء.');
    var b = add(c, 'button', 'خدمة العملاء', 'big'); b.type = 'button'; b.style.cssText = 'min-height:50px;padding:10px;margin-top:12px';
    b.onclick = function () { var m = window.cmRoot && cmRoot.querySelector('[data-go=support]'); if (m) m.click(); };
  }

  function showOrders(list) {
    goSheet(null); clearInterval(liveH);
    if (window.ylChat) ylChat.stop();
    waitTrip(null);
    alertNew(list);
    var p = q('rpanel');
    p.innerHTML = '';
    clearRoute();
    if (list.length) add(p, 'b', 'طلبات قريبة منك (' + list.length + ')', 'rh');
    else if (srvOn === false) state(p, 'ما في اتصال', 'النت ضعيف أو مقطوع. ما رح توصلك طلبات لحد ما يرجع.', 1);
    else if (me && capGpsState() === 'ok') state(p, 'إنت متصل', 'بانتظار طلبات قريبة، ورح يرن أول ما يجيك طلب.');
    else if (capGpsState() === 'weak') {
      state(p, 'إشارة الموقع ضعيفة', 'موقعك شغّال بس ما عم يلقط. اطلع لمكان مكشوف أو قرّب من الشباك.', 1);
      askBtn(p, 'جرّب كمان مرة', 0);
    } else state(p, 'عم نحدد موقعك...', 'ثواني وبتبلّش توصلك الطلبات.');
    list.forEach(function (o, ix) {
      var c = add(p, 'div', '', 'rcard'); c.setAttribute('data-oid', o.id);
      if (!ix) { var au = add(c, 'div', '', 'rauto'); au.style.visibility = 'hidden'; add(au, 'i'); add(au, 'span', 'القبول التلقائي خلال'); add(au, 'b', ''); }
      var hd = add(c, 'div', '', 'rrow');
      add(hd, 'span', o.price == null ? 'بالعداد' : rrMoney(o.price), 'rprice');
      if (o.km != null) {
        var dk = add(c, 'div', 'الزبون بعيد عنك ' + distTxt(o.km), 'rdist');
        dk.style.cssText = 'font-weight:800;font-size:16px;color:var(--brand);margin:6px 0 2px';
      }
      var pa = add(c, 'div', '', 'rpt a'); add(pa, 'i'); add(pa, 'span', 'من: ' + (o.pickup_name || '-'));
      var pb = add(c, 'div', '', 'rpt b'); add(pb, 'i'); add(pb, 'span', 'إلى: ' + (o.dest_name || '-'));
      addExtras(c, o);
      var btn = add(c, 'button', 'قبول الرحلة', 'big'); btn.setAttribute('data-step', 'accept');
      var rj = add(c, 'button', 'رفض الطلب', 'rrej'); rj.type = 'button'; rj.onclick = function () { if (!accepting) reject(o); };
      var accepting = false;
      btn.onclick = async function () {
        if (accepting) return;
        accepting = true; btn.disabled = true;
        if (Date.now() - lastSendOk > 60000) {
          btn.textContent = 'عم نحدّث موقعك...';
          var sent = await freshLoc();
          if (!sent) {
            btn.textContent = 'قبول الرحلة'; btn.disabled = false; accepting = false;
            showBill(capGpsOff() ? 'الموقع مطفي. شغّله وجرّب كمان مرة' : 'ما وصل الموقع. تأكد إن الموقع (GPS) والنت شغّالين وجرّب كمان مرة');
            shown = null; return;
          }
        }
        var self = btn._auto, fn = self ? 'accept_order_auto' : 'accept_order'; btn._auto = false;
        var r = await withTimeout(sb.rpc(fn, { p_order_id: o.id }), 12000);
        if (r.error && r.error.message && r.error.message.indexOf('location_stale') > -1) {
          btn.textContent = 'عم نحدّث موقعك...';
          var sent2 = await freshLoc();
          if (sent2) r = await withTimeout(sb.rpc(fn, { p_order_id: o.id }), 12000);
        }
        if (r.error && r.error.message === 'timeout') {
          var cr = await withTimeout(sb.rpc('current_ride'), 8000);
          if (cr.data && cr.data.trip_id) { ping('orders'); ping('ride'); refresh(); accepting = false; return; }
        }
        ping('orders'); ping('ride');
        if (r.error) {
          var m = r.error.message;
          if (!self) showBill( // القبول التلقائي: بلا رسالة، هو ما كبس إشي
            m.indexOf('own_order') > -1 ? 'هاد طلبك إنت، ما بتقدر تقبله' : m.indexOf('order_taken') > -1 ? 'الطلب أخده كابتن ثاني' : m.indexOf('order_expired') > -1 ? 'هاد الطلب انتهت مهلته' : m.indexOf('driver_paused') > -1 ? 'الطلبات متوقفة عنك مؤقتاً' : m.indexOf('driver_busy') > -1 ? 'عندك رحلة شغّالة، خلّصها أول' : m.indexOf('no_car') > -1 ? 'ما في سيارة مسجّلة على حسابك، تواصل مع الإدارة' : m.indexOf('driver_offline') > -1 ? 'لازم تكون متصل لتقبل طلبات' : m.indexOf('location_stale') > -1 ? 'موقعك ما وصل للسيرفر من شوي. تأكد إن الموقع والنت شغّالين وجرّب كمان مرة' : m.indexOf('not_your_turn') > -1 ? 'هالطلب لسا لكابتن أقرب منك. إذا ما أخده خلال ثواني بيوصلك' : m.indexOf('too_far') > -1 ? 'إنت بعيد كتير عن هالزبون' : m.indexOf('wallet_low') > -1 ? 'رصيد محفظتك خلص. اشحنها لترجع توصلك الطلبات' : (window.ylErr ? ylErr(m) : 'صار خطأ، جرّب كمان مرة'));
          shown = null; btn.textContent = 'قبول الرحلة'; btn.disabled = false; accepting = false;
        }
        refresh();
      };
    });
  }

  function askBtn(p, t, main) {
    var b = add(p, 'button', t, main ? 'big' : ''); b.type = 'button';
    b.style.cssText = main ? 'min-height:54px;padding:12px;margin-top:14px;font-weight:800' : 'width:100%;justify-content:center;min-height:48px;margin-top:12px;border:1.5px solid var(--line)';
    b.onclick = async function () {
      b.disabled = true; b.textContent = 'عم نجرّب...';
      var before = capGpsState(), now = await capGpsAsk();
      if (b.isConnected) { b.disabled = false; b.textContent = t; }
      // لسا مطفي أو ممنوع: ما بيقدر التطبيق يفعّله لحاله، فمندلّه وين
      if (now === before && capGpsOff()) { gpsHelp = true; shown = null; refresh(); }
    };
    return b;
  }
  // الموقع مطفي أو ممنوع: ما بتوصله طلبات (الطلب بيروح لأقرب كابتن)
  var gpsHelp = false;
  function gpsPanel(st) {
    waitTrip(null); clearRoute();
    var p = q('rpanel'); p.innerHTML = '';
    var w = add(p, 'div', '', 'rgps'); w.setAttribute('role', 'alert');
    var ic = add(w, 'span'); ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/><path d="M3 3l18 18"/></svg>';
    var apx = st === 'denied' && window.capGpsWhy === 'approx';
    add(w, 'b', st === 'off' ? 'موقعك مطفي' : apx ? 'موقعك تقريبي' : 'التطبيق ممنوع من الموقع');
    add(w, 'div', apx ? 'اختار "الموقع الدقيق" لما يسألك الموبايل. بالتقريبي ما منقدر نحسب المسافة صح.' : 'فعّله لتستلم الطلبات. الطلب بيروح لأقرب كابتن، وبدون موقعك ما منعرف وينك.', 'rmut');
    if (window.rrPerm && rrPerm.can) {
      if (st === 'denied' && window.capGpsWhy === 'blocked') {
        add(p, 'div', 'اكبس الزر، وبعدها: الأذونات ← الموقع ← السماح، وشغّل "الموقع الدقيق".', 'rmut').style.textAlign = 'center';
        var sb2 = add(p, 'button', 'افتح إعدادات التطبيق', 'big'); sb2.type = 'button'; sb2.style.cssText = 'min-height:54px;padding:12px;margin-top:14px;font-weight:800';
        sb2.onclick = function () { rrPerm.settings(function () { window.capGpsWhy = null; window.capGpsErr = 0; capGpsProbe(true); }); };
      } else askBtn(p, 'فعّل الموقع', 1);
      return;
    }
    askBtn(p, 'فعّل الموقع', 1);
    if (!gpsHelp) return;
    var h = add(p, 'div', '', 'rcard'); add(h, 'b', 'كيف بفعّله؟');
    var apk = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
    var o = add(h, 'ol'); o.style.cssText = 'margin:4px 0 0;padding-inline-start:20px';
    (st === 'off' ? ['انزل بإصبعك من فوق الشاشة لتحت', 'اكبس على "الموقع" أو "Location" ليصير شغّال', 'ارجع للتطبيق، وبيكمّل لحاله']
      : apk ? ['افتح إعدادات الموبايل ← التطبيقات', 'اختار RooRide Captain ← الأذونات ← الموقع', 'اختار "السماح أثناء استخدام التطبيق"، وارجع لهون']
      : ['اكبس على العلامة جنب عنوان الموقع فوق', 'الأذونات ← الموقع ← سماح', 'حدّث الصفحة']).forEach(function (t) { add(o, 'li', t); });
  }
  // الرحلة خلصت بلا نت: شاشة واضحة بدل ما تضل شاشة الرحلة القديمة
  function queuedPanel() {
    waitTrip(null); clearRoute();
    var p = q('rpanel'); p.innerHTML = '';
    var c = add(p, 'div', '', 'rcard'); c.id = 'rrQueued';
    add(c, 'b', '✅ انحفظت نهاية الرحلة').style.cssText = 'display:block;font-size:17px';
    add(c, 'div', 'ناطرين يرجع النت لنبعتها للسيرفر. ما بتوصلك طلبات جديدة لحد ما تنبعت. 📶');
    var b = add(c, 'button', 'جرّب ابعتها هلأ');
    b.type = 'button';
    b.style.cssText = 'display:block;width:100%;margin-top:10px;padding:12px;border:0;border-radius:14px;background:var(--brand);color:#fff;font:800 15px Cairo,sans-serif';
    b.onclick = function () { shown = null; refresh(); };
  }
  // رصيده وصل لحد التوقيف: ما بيوصله طلبات لحد ما يشحن
  var wal = null, walAt = 0, paus = null;
  function walletLow(w) {
    waitTrip(null); clearRoute();
    var p = q('rpanel'); p.innerHTML = '';
    add(p, 'b', 'ما رح توصلك طلبات هلأ', 'rh');
    var c = add(p, 'div', '', 'rcard');
    add(c, 'b', 'رصيد محفظتك خلص').style.cssText = 'display:block;font-size:17px';
    var r = add(c, 'div', '', 'rrow'); add(r, 'span', 'رصيدك هلأ'); add(r, 'b', rrMoney(+w.balance || 0)).dir = 'ltr';
    add(c, 'div', 'اشحن محفظتك لترجع توصلك الطلبات. لازم يصير رصيدك أكتر من ' + rrMoney(+w.stop || 0) + '.');
    [['تواصل معنا للشحن', 'support', 1], ['عندي كود شحن', 'wallet', 0]].forEach(function (x) {
      var b = add(c, 'button', x[0]); b.type = 'button';
      b.style.cssText = 'display:block;width:100%;margin-top:10px;padding:12px;min-height:48px;border-radius:14px;font:800 15px Cairo,sans-serif;' + (x[2] ? 'border:0;background:var(--brand);color:#fff' : 'border:1.5px solid var(--line);background:none;color:var(--ink)');
      b.onclick = function () { var m = window.cmRoot && cmRoot.querySelector('[data-go=' + x[1] + ']'); if (m) m.click(); };
    });
  }
  var adopted = {};
  function adoptOld(id) {
    if (!id || adopted[id]) return false; adopted[id] = 1;
    try {
      ['km' + '_', 'path' + '_', 'wait' + '_'].forEach(function (p) {
        var v = localStorage.getItem(p + id); if (v == null) return;
        if (localStorage.getItem('rr_' + p + id) == null) localStorage.setItem('rr_' + p + id, v);
        localStorage.removeItem(p + id);
      });
      var K = 'cap' + '_q', q = JSON.parse(localStorage.getItem(K) || '[]') || [], mine = q.filter(function (a) { return a && a.trip === id; });
      if (!mine.length) return false;
      lsSet('rr_cap_q', queue().concat(mine)); q = q.filter(function (a) { return !a || a.trip !== id; });
      if (q.length) localStorage.setItem(K, JSON.stringify(q)); else localStorage.removeItem(K);
      return true;
    } catch (e) { return false; }
  }
  async function refresh() {
    if (!alive || busy) return;
    busy = true;
    try {
      if (!(await flush())) throw { message: 'offline' };
      var r = await withTimeout(sb.rpc('current_ride'), 15000);
      if (r.error) throw r.error;
      net(true);
      var data = r.data, render = showRide;
      if (data) try { sessionStorage.removeItem('rr_stopped'); } catch(e2){}
      if (data && adoptOld(data.trip_id)) { setTimeout(refresh, 0); return; }
      lsSet('rr_cap_ride', data || null);
      window.capOnTrip = !!data;
      if (window.capGps) capGps(online || !!data);
      if (online && !data) capGpsProbe(); // بيكشف إذا طفّى الموقع وهو متصل
      if (data) rideAt = Date.now();
      var waited = q('rgo') && q('rgo')._id === curTrip; if (!data) goSheet(null);
      if (data) curTrip = data.trip_id;
      else if (curTrip && (waited || farAt)) { curTrip = null; farAt = 0; showBill('لم يعد هذا الطلب معك'); window.ylAlert && ylAlert({ title: 'لم يعد هذا الطلب معك', tones: [660, 440], tag: 'trip' }); }
      else if (curTrip) { curTrip = null; showBill('الزبون ألغى الرحلة ❌'); window.ylAlert && ylAlert({ title: 'الزبون ألغى الرحلة', tones: [660, 440], tag: 'trip' }); }
      if (!data && !online) {
        data = 'offline';
        render = function () {
          waitTrip(null); clearRoute();
          var p = q('rpanel'); p.innerHTML = '';
          state(p, 'إنت غير متصل', 'ما بتوصلك طلبات لحد ما تتصل.', 1);
        };
      } else if (!data && capGpsOff()) {
        data = 'gps:' + capGpsState() + gpsHelp + (window.capGpsWhy || ''); render = function () { gpsPanel(capGpsState()); };
      } else if (!data) {
        gpsHelp = false;
        var o = await withTimeout(sb.rpc('available_orders', { p_lat: me ? me[0] : null, p_lng: me ? me[1] : null }), 15000);
        if (o.error) throw o.error;
        try { sessionStorage.removeItem('rr_stopped'); } catch(e2){}
        data = (o.data || []).filter(function (x) { return !rejected[x.id]; });
        render = showOrders;
        // ما في طلبات: يمكن لأنو رصيده خلص (السيرفر ما بيبعتله). منسأل كل 20 ثانية مش كل مرة
        if (data.length) wal = paus = null;
        else if (Date.now() - walAt > 20000) {
          walAt = Date.now();
          var ws = await withTimeout(sb.rpc('my_wallet_state'), 15000).catch(function () { return {}; });
          if (!ws.error && ws.data) wal = ws.data.ok ? null : ws.data;
          var dp = await withTimeout(sb.rpc('my_drops'), 15000).catch(function () { return {}; });
          if (!dp.error && dp.data) AUTO = +dp.data.auto_s || 0;
          paus = !dp.error && dp.data && dp.data.paused_s > 0 ? dp.data : null;
        }
        if (wal) { data = wal; render = walletLow; }
        else if (paus) { data = paus; render = pausedPanel; }
        // تسجيل العرض (للإحصائيات) بدون انتظار
        // بس لما يبيّن فعلاً على الشاشة، ومرة لكل طلب. (رصيد خلص: data مش قائمة) ما وصل للسيرفر: بينعاد
        var offSent = window._offSent || (window._offSent = {}), offNew = document.hidden || !Array.isArray(data) ? [] : data.map(function (x) { return x.id; }).filter(function (i) { return !offSent[i]; });
        if (offNew.length) {
          var offFail = function () { offNew.forEach(function (i) { delete offSent[i]; }); };
          offNew.forEach(function (i) { offSent[i] = 1; });
          sb.rpc('mark_offers_shown', { p_order_ids: offNew }).then(function (r) { if (r.error) offFail(); }, offFail);
        }
      }
      var farD = data && data.trip_id ? data : null;
      // قائمة الطلبات: المسافة لحالها ما بتعيد رسم الكروت (كانت تنرسم تحت الإصبع كل ما يتحرك الكابتن)
      var isList = render === showOrders;
      var sign = isList ? 'L' + JSON.stringify(data.map(function (o) { var c = Object.assign({}, o); delete c.km; return c; })) : JSON.stringify(data && data.trip_id && data.status === 'started' ? (function(d){var c=Object.assign({},d);delete c.meter_km;delete c.time_s;delete c.wait_s;return c})(data) : data);
      if (sign !== shown) { shown = sign; if (data && data.time_s != null) window._lastRideTs = Date.now(); render(data); map.resize(); }
      else if (q('rpanel')._t && data && data.trip_id === q('rpanel')._t.trip_id) { q('rpanel')._t.meter_km = data.meter_km; if (data.time_s != null) { q('rpanel')._t.time_s = data.time_s; window._lastRideTs = Date.now(); } if (data.wait_s != null) q('rpanel')._t.wait_s = data.wait_s; }
      else if (isList) data.forEach(function (o) {
        var e = o.km != null && document.querySelector('[data-oid="' + o.id + '"] .rdist');
        if (e) e.textContent = 'الزبون بعيد عنك ' + distTxt(o.km);
      });
      farCheck(farD);
    } catch (e) {
      if (isNet(e)) {
        net(false);
        // الرحلة بتضل على الشاشة (من آخر نسخة محفوظة بالموبايل)
        var saved = lsGet('rr_cap_ride');
        if (saved && shown !== 'saved:' + JSON.stringify(saved)) { curTrip = saved.trip_id; shown = 'saved:' + JSON.stringify(saved); showRide(saved); }
        else if (!saved && queue().length) { if (shown !== 'queued') { shown = 'queued'; queuedPanel(); } }
        else if (!saved && !curTrip && !shown) q('rpanel').textContent = queue().length ? 'نهاية الرحلة محفوظة، ورح تنبعت لما يرجع النت 📶' : 'ما في نت هلأ 📶 رح نجيب الطلبات لما يرجع';
        return;
      }
      shown = null;
      var em = e && (e.message || '');
      if (em.indexOf('driver_not_approved') > -1 && !sessionStorage.getItem('rr_stopped')) {
        sessionStorage.setItem('rr_stopped', '1');
        try { localStorage.removeItem('rr_cap_driver'); } catch(e2){}
        alive = false; clearInterval(timer); location.reload(); return;
      }
      q('rpanel').textContent = window.ylErr ? ylErr(e) : 'صار خطأ، جرّب كمان مرة';
    } finally {
      busy = false;
      // وقت الرحلة زر "أماكن الطلبات" بيختفي (كان يغطي على السيارة والطريق)
      heatBtn.style.display = curTrip ? 'none' : ''; if ((root.className === 'trip') !== !!curTrip) { root.className = curTrip ? 'trip' : ''; if (map) map.resize(); }
      if (curTrip && heat) { map.remove(heat); heat = null; heatBtn.className = ''; }
    }
  }
  refresh();
  // الشاشة ظاهرة: كل 5 ثواني. بالخلفية: كل 15 ثانية (أوفر للنت والبطارية)
  var lastRef = 0;
  setInterval(function () {
    if (!window.capBgTrip) return;
    capBgTrip(!!curTrip);
    // بدون موافقة الموقع ما في استقبال طلبات. shown: أول جواب من السيرفر وصل، يعني أكيد ما في رحلة
    if (online && alive && shown && !curTrip && !document.hidden && !bgGate && capBgNeed()) { bgGate = true; capBgAsk().then(function (y) { bgGate = false; if (!y && online && !curTrip) setOnline(false); }, function () { bgGate = false; }); }
  }, 1000);
  setInterval(function () { if (window.rrDiag) rrDiag.trip(curTrip); }, 1000);
  timer = setInterval(function () { if (!document.hidden || Date.now() - lastRef >= 15000) { lastRef = Date.now(); refresh(); } sendLoc(30000); }, 5000);
};

(function () {
  var id = null, pos = null, anchor = null, still = 0, total = 0, last = Date.now();
  var box = document.createElement('div');
  box.style.cssText = 'position:fixed;top:60px;left:10px;z-index:9999;background:#222;color:#fff;padding:8px 12px;border-radius:10px;display:none;white-space:pre-line';
  document.body.appendChild(box);
  function load(i, k) { try { return +localStorage.getItem((k || 'rr_wait_') + i) || 0; } catch (e) { return 0; } }
  function save() { try { localStorage.setItem('rr_wait_' + id, total); localStorage.setItem('rr_km_' + id, km); } catch (e) {} }
  // العداد: كيلومترات من الـ GPS وقت الرحلة (لطلبات بدون وجهة بينحسب السعر منها)
  var km = 0, meter = false, kmPt = null, reportedKm = -1;
  // طريق الرحلة: نقطة كل 30 متر تقريبًا، بتنحفظ بالموبايل وبتنبعت آخر الرحلة (حتى لو بعد ما يرجع النت)
  var path = [];
  function loadPath(i) { try { return JSON.parse(localStorage.getItem('rr_path_' + i) || '[]'); } catch (e) { return []; } }
  function addPt(la, lo) {
    var l = path[path.length - 1];
    if (l && Math.hypot((la - l[0]) * 111320, (lo - l[1]) * 111320 * Math.cos(la * Math.PI / 180)) < 30) return;
    path.push([+la.toFixed(5), +lo.toFixed(5)]);
    if (path.length > 2500) path = path.filter(function (p, k) { return k % 2 === 0 || k === path.length - 1; });
    try { localStorage.setItem('rr_path_' + id, JSON.stringify(path)); } catch (e) {}
  }
  window.sendPath = function (i) {
    var pts = i === id ? path : loadPath(i);
    if (!pts.length || !window._sb) return;
    _sb.rpc('save_trip_path', { p_trip: i, p_path: pts }).then(function (r) {
      if (!r.error || !/fetch|network|Failed/i.test(r.error.message || '')) { try { localStorage.removeItem('rr_path_' + i); } catch (e) {} }
    }, function () {});
  };
  // مسارات علقت بالموبايل (النت انقطع وقت الإرسال): منبعتها مرة لما يفتح التطبيق، والسيرفر بيرفض القديم فبتنمسح
  setTimeout(function () {
    if (!navigator.onLine) return;
    try {
      // ما منلمس الرحلة الحالية ولا رحلة لسا إنهاؤها مستني النت
      var busy = {}, r = JSON.parse(localStorage.getItem('rr_cap_ride') || 'null'), q = JSON.parse(localStorage.getItem('rr_cap_q') || '[]') || [];
      if (r && r.trip_id) busy[r.trip_id] = 1;
      q.forEach(function (a) { if (a && a.trip) busy[a.trip] = 1; });
      if (id) busy[id] = 1;
      var ids = Object.keys(localStorage).filter(function (k) { return k.indexOf('rr_path_') === 0 && !busy[k.slice(8)]; }).map(function (k) { return k.slice(8); });
      if (!ids.length || !window._sb) return;
      // بنسأل السيرفر: المخلّصة منبعت مسارها، والملغية منمسحها، والشغّالة منتركها
      _sb.from('trips').select('id,status').in('id', ids).then(function (res) {
        (res.data || []).forEach(function (t) {
          if (t.status === 'finished') window.sendPath(t.id);
          else if (t.status === 'cancelled') { try { localStorage.removeItem('rr_path_' + t.id); } catch (e) {} }
        });
      }, function () {});
    } catch (e) {}
  }, 20000);
  var F = lsF();
  function lsF() { try { return JSON.parse(localStorage.getItem('rr_fare')); } catch (e) { return null; } }
  function fare(k) { return !F ? null : rr2(Math.max(F.min_fare, F.opening_fee + Math.max(0, k - F.free_km) * F.per_km)); }
  window.meterFare = function (k) { return fare(+k || 0); };
  window.meterKm = function (i) { return i === id ? Math.round(km * 1000) / 1000 : load(i, 'rr_km_'); };
  function track(p) {
    if (!id) return;
    var c = p.coords;
    if (c.accuracy && c.accuracy > 50) return;
    if (!kmPt) { kmPt = { la: c.latitude, lo: c.longitude, t: p.timestamp }; if (started) addPt(c.latitude, c.longitude); return; }
    var d = Math.hypot((c.latitude - kmPt.la) * 111320, (c.longitude - kmPt.lo) * 111320 * Math.cos(c.latitude * Math.PI / 180));
    if (d < Math.max(20, (c.accuracy || 0) * 1.5)) return;
    var dt = Math.max(1, (p.timestamp - kmPt.t) / 1000);
    if (d / dt < 55) { km += d / 1000; save(); if (started) addPt(c.latitude, c.longitude); }
    kmPt = { la: c.latitude, lo: c.longitude, t: p.timestamp };
  }
  var rate = 0, reported = 0, reportedAt = 0;
  setTimeout(function loadF() { if (!window._sb) return setTimeout(loadF, 2000); _sb.from('fare_settings').select('*').limit(1).maybeSingle().then(function (r) { setTimeout(loadF, r.data ? 300000 : 5000); if (r.data) { F = F || {}; if (r.data.wait_per_minute != null) rate = r.data.wait_per_minute; ['opening_fee', 'min_fare', 'free_km', 'per_km'].forEach(function (k) { if (r.data[k] != null) F[k] = +r.data[k]; }); try { localStorage.setItem('rr_fare', JSON.stringify(F)); } catch (e) {} } }, function () { setTimeout(loadF, 5000); }); }, 2000);
  function fee(s) { return Math.floor(s / 60) * rate; }
  // بنبعت عداد الانتظار للسيرفر مشان الزبون يشوفه
  function report() {
    var s = Math.floor(total);
    var k = Math.round(km * 1000) / 1000;
    if (!id || !window._sb || (s === reported && k === reportedKm) || Date.now() - reportedAt < 20000) return;
    reported = s; reportedKm = k; reportedAt = Date.now();
    _sb.rpc('report_wait', { p_trip: id, p_seconds: s, p_km: k }).then(function () {});
  }
  function awake() { if (id && navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); }
  window.waitSecs = function (i) { return Math.floor(i === id ? total : load(i)); };
  var started = false;
  window.waitTrip = function (i, m, serverKm) {
    if (i === id) return;
    started = !!i; path = i ? loadPath(i) : [];
    id = i; anchor = null; still = 0; total = i ? load(i) : 0;
    meter = !!m; reportedKm = -1;
    kmPt = i && lastPos ? { la: lastPos.coords.latitude, lo: lastPos.coords.longitude, t: lastPos.timestamp } : null; km = i ? Math.max(load(i, 'rr_km_'), +serverKm || 0) : 0;
    box.style.display = 'none'; // العداد صار بلوحة الرحلة
    awake();
  };
  window.waitDone = function (i, price, promo) {
    waitTrip(null);
    try { localStorage.removeItem('rr_wait_' + i); localStorage.removeItem('rr_km_' + i); } catch (e) {}
    // السعر النهائي من السيرفر (فيه الوقوف، ولطلبات العداد فيه الكيلومترات)
    if (price != null) finalBill(Number(price), promo, window._billInfo);
    window._billInfo = null;
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) awake(); });
  // متابعة موقع وحدة للتطبيق كله (متابعتين بنفس الوقت ممكن الثانية ما يوصلها موقع إذا الكابتن واقف)
  var posListeners = [], lastPos = null;
  window.onCaptainPos = function (f) { posListeners.push(f); if (lastPos) f(lastPos); };
  // ساعة الموبايل ممكن تكون غلط، فما منقارنها بوقت الـ GPS مباشرة: clk هو الفرق العادي بينهم، وبس الزيادة عليه معناها موقع قديم
  var lastAt = 0, clk = 0, odd = null;
  try { clk = +localStorage.getItem('rr_clk') || 0; } catch (e) {}
  function clkSet(v) { if (Math.abs(v - clk) > 1000) try { localStorage.setItem('rr_clk', v); } catch (e) {} clk = v; odd = null; }
  function clkSee(p) {
    var n = Date.now(), ts = +p.timestamp || 0, off = n - ts;
    if (!ts) return;
    if (off < clk) return clkSet(off);
    if (off - clk <= 15000) { odd = null; return; }
    // فرق كبير: يا موقع قديم، يا الساعة تغيّرت. الساعة: مواقع جديدة ورا بعض بنفس الفرق
    if (odd && ts > odd.ts && Math.abs(off - odd.off) < 3000) { odd.ts = ts; if (++odd.n >= 3 && n - odd.at >= 3000) clkSet(off); }
    else if (!odd || ts !== odd.ts) odd = { ts: ts, off: off, at: n, n: 1 };
  }
  function gotPos(p) {
    clkSee(p);
    pos = p.coords; lastPos = p; lastAt = Date.now(); if (window.rrDiag) rrDiag.got(p); track(p); window.capGpsErr = 0; if ((window.capGpsWhy !== 'approx' && window.capGpsWhy !== 'blocked') || window.capOnTrip) setGps('ok'); // تقريبي ورافض الدقيق: مش جاهز للطلبات
    posListeners.forEach(function (f) { try { f(p); } catch (e) {} });
  }
  window.capNow = function () { return new Date(Date.now() - clk).toISOString(); }; // الوقت الصح حتى لو ساعة الموبايل غلط
  window.capGot = function (p) { p.bg = 1; gotPos(p); };
  window.capBgNote = function () { sb.rpc('trip_note').then(function () {}, function () {}); };
  window.capBgEnded = function () { refresh(); };
  window.capBgFresh = function () { sb.auth.getSession().then(function (r) { var ss = r.data && r.data.session; if (ss && ss.expires_at * 1000 - Date.now() < 50 * 60000) return sb.auth.refreshSession(); }).catch(function () {}); };
  // قديش عمر آخر موقع بالملّي ثانية: من وقت وصوله أو من وقت قياسه، الأكبر
  window.capPosAge = function () {
    if (!lastPos) return Infinity;
    var n = Date.now(), ts = +lastPos.timestamp || 0;
    return Math.max(n - lastAt, ts ? n - ts - clk : 0);
  };
  // موقع جديد هلأ. بيرجّع true إذا وصل قبل المهلة
  window.capFresh = function (ms) {
    return new Promise(function (ok) {
      if (!navigator.geolocation) return ok(false);
      var t = setTimeout(function () { ok(false); }, ms + 300);
      navigator.geolocation.getCurrentPosition(function (p) { clearTimeout(t); gotPos(p); ok(capPosAge() < 15000); }, function () { clearTimeout(t); ok(false); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: ms });
    });
  };
  // توفير البطارية: GPS دقيق بس وهو متصل أو برحلة، وغير هيك موقع تقريبي
  var gpsId = null, gpsHigh = null;
  window.capGps = function (high, force) {
    if (!navigator.geolocation || (high === gpsHigh && !force)) return;
    gpsHigh = high;
    if (gpsId != null) navigator.geolocation.clearWatch(gpsId);
    gpsId = navigator.geolocation.watchPosition(gotPos, function (e) {
      window.capGpsErr = e && e.code; capGpsProbe(true);
    }, high ? { enableHighAccuracy: true, maximumAge: 5000 } : { enableHighAccuracy: false, maximumAge: 120000 });
  };
  // حالة الموقع: ok شغّال · wait عم ندوّر · weak إشارة ضعيفة · off الـ GPS مطفي بالموبايل · denied التطبيق ممنوع
  var gps = 'wait', gpsAt = Date.now(), probeAt = 0;
  window.capGpsState = function () { return gps; };
  window.capGpsOff = function () { return gps === 'off' || gps === 'denied'; };
  function setGps(v) {
    if (v === gps) return;
    var back = capGpsOff() && v !== 'ok' && v !== 'off' && v !== 'denied';
    gps = v; if (v === 'wait') gpsAt = Date.now();
    if (back) capGps(gpsHigh, true); // رجع فعّله: المتابعة القديمة ممكن تكون ماتت
    if (window.capGpsChanged) capGpsChanged();
  }
  // بالـ APK: إضافة الموقع بتعرف بالزبط إذا الـ GPS مطفي. بالمتصفح: من الإذن ورقم الخطأ
  var plug = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins && Capacitor.Plugins.Geolocation;
  function granted(x) { return x && (x.location === 'granted' || x.coarseLocation === 'granted'); }
  // الموقع مسموح وشغّال: يا وصل، يا لسا عم ندوّر (15 ثانية)، يا الإشارة ضعيفة
  function searching() { setGps(lastPos && !capGpsOff() && gps === 'ok' ? 'ok' : gps === 'weak' || (gps === 'wait' && Date.now() - gpsAt > 15000) ? 'weak' : 'wait'); }
  window.capGpsProbe = async function (now) {
    if (!now && Date.now() - probeAt < 4500) return; probeAt = Date.now();
    var err = window.capGpsErr;
    if (plug) {
      try { var c = await plug.checkPermissions();
        // تقريبي بس: ما بياخد طلبات لحتى يختار الدقيق. برحلة شغّالة ما منوقفه
        if (window.rrPerm && rrPerm.can) { if (c && c.location === 'granted') window.capGpsWhy = null; else if (c && c.coarseLocation === 'granted' && !window.capOnTrip) { if (window.capGpsWhy !== 'blocked') window.capGpsWhy = 'approx'; setGps('denied'); return; } }
        if (granted(c) || (c && c.location === 'prompt' && err !== 1)) searching(); else setGps('denied'); } // prompt: السؤال لسا طالع قدامه
      catch (e) { if (/not enabled|disabled/i.test(e && e.message || '')) setGps('off'); else searching(); }
      return;
    }
    if (!navigator.geolocation) return setGps('denied');
    var st = null; try { st = (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (e) {}
    if (st === 'denied') return setGps('denied');
    // مسموح للموقع، والموبايل بيرفض (1) أو ما في مزوّد موقع (2): الـ GPS مطفي
    if (err === 1) return setGps(st === 'granted' ? 'off' : 'denied');
    if (err === 2) return setGps('off');
    searching();
  };
  // زر "فعّل الموقع": بيطلب الإذن من جديد وبيجرّب. بيرجّع الحالة بعد المحاولة
  window.capGpsAsk = async function () {
    if (window.rrPerm && rrPerm.can) { // نافذة أندرويد بضغطة وحدة، بلا إعدادات
      var why = await rrPerm.loc();
      if (why !== 'ok') { window.capGpsWhy = why; setGps(why === 'off' ? 'off' : 'denied'); return gps; }
      window.capGpsWhy = null; if (capGpsOff()) setGps('wait'); // اشتغل: منكتب "عم ندوّر" مش "مطفي" لحد ما يوصل أول موقع
    } else if (plug) try { await plug.requestPermissions(); } catch (e) {}
    await new Promise(function (ok) {
      if (!navigator.geolocation) return ok();
      var t = setTimeout(ok, 6000);
      navigator.geolocation.getCurrentPosition(function (p) { clearTimeout(t); window.capGpsErr = 0; ok(); }, function (e) { clearTimeout(t); window.capGpsErr = e && e.code !== 3 ? e.code : 0; ok(); }, { enableHighAccuracy: true, timeout: 5500, maximumAge: 0 });
    });
    await capGpsProbe(true);
    if (!capGpsOff()) { gps = 'wait'; gpsAt = Date.now(); capGps(gpsHigh, true); if (window.capGpsChanged) capGpsChanged(); }
    return gps;
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (gps !== 'ok') window.capGpsErr = 0, capGps(gpsHigh, true); setTimeout(function () { capGpsProbe(true); }, 600); } });
  capGps(true); capGpsProbe(true);
  setInterval(function () {
    var now = Date.now(), dt = (now - last) / 1000;
    last = now;
    if (!id || !pos) return;
    if (dt > 10) { anchor = null; still = 0; return; }
    var far = !anchor || Math.hypot((pos.latitude - anchor.latitude) * 111320,
      (pos.longitude - anchor.longitude) * 111320 * Math.cos(pos.latitude * Math.PI / 180)) > 25;
    if (far) { anchor = pos; still = 0; }
    else { still += dt; } // ما في أجرة على الوقف
    report();
    if (meter) box.textContent = '🚕 العداد: ' + km.toFixed(1) + ' كم · ' + (F ? rrMoney(fare(km)) : '...')
  }, 1000);
})();

// فاتورة آخر الرحلة: المبلغ كبير بالنص مع المسافة والوقت
function finalBill(price, promo, info) {
  if (window.rrCapInvoice) return rrCapInvoice(price, promo, info);
  info = info || {};
  window._lastBill = price;
  var old = document.getElementById('capBill'); if (old) old.remove();
  var bg = document.createElement('div'); bg.id = 'capBill';
  bg.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:Cairo,sans-serif';
  var c = document.createElement('div');
  c.style.cssText = 'width:100%;max-width:380px;background:var(--card,#1B1C1C);color:var(--ink,#F5F5F3);border:1px solid var(--line,#303131);border-radius:22px;padding:22px 18px;text-align:center';
  function row(k, v) { if (v == null || v === '') return; var r = document.createElement('div'); r.style.cssText = 'display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid var(--line,#303131);font-weight:700'; var a = document.createElement('span'); a.textContent = k; a.style.color = 'var(--muted,#A2A29E)'; var b = document.createElement('b'); b.textContent = v; r.append(a, b); c.appendChild(r); }
  var ic = document.createElement('div'); ic.textContent = '✓'; ic.style.cssText = 'width:54px;height:54px;margin:0 auto 8px;border-radius:50%;background:rgba(18,161,80,.18);color:#3DDC84;display:grid;place-items:center;font:800 26px Cairo,sans-serif';
  var l = document.createElement('div'); l.textContent = 'المبلغ المطلوب من الزبون'; l.style.cssText = 'color:var(--muted,#A2A29E);font-weight:600';
  var n = document.createElement('div'); n.textContent = rrMoney(price); n.style.cssText = 'font:800 44px Cairo,sans-serif;margin:2px 0';
  var k = document.createElement('div'); k.textContent = 'كاش · بالدينار الأردني'; k.style.cssText = 'color:var(--muted,#A2A29E);margin-bottom:12px;font-weight:600';
  c.append(ic, l, n, k);
  row('المسافة', info.km != null ? (+info.km).toFixed(1) + ' كم' : null);
  var dist = c.lastChild;
  row('الوقت', info.min != null ? (window.fmtMin ? fmtMin(info.min) : info.min + ' دقيقة') : null);
  var timeRow = c.lastChild;
  if (info.trip) sb.rpc('my_driver_trips').then(function (r) {
    var t = (r.data || []).filter(function (x) { return x.id === info.trip; })[0], b = t && t.bill;
    if (!b || !dist.isConnected) return;
    if (b.by === 'quoted') { dist.firstChild.textContent = 'الموقع انقطع'; dist.lastChild.textContent = 'السعر اللي شافه الزبون وقت الطلب'; }
    else if (info.km != null) dist.lastChild.textContent = (+b.km).toFixed(2) + ' كم';
    if (b.mins != null) timeRow.lastChild.textContent = window.fmtMin ? fmtMin(Math.round(b.mins)) : Math.round(b.mins) + ' دقيقة';
  }, function () {});
  row('من ← إلى', info.from ? info.from + ' ← ' + (info.to || 'بدون وجهة') : null);
  if (promo) row('كود خصم', 'الفرق على حساب التطبيق');
  var ok = document.createElement('button'); ok.textContent = 'استلمت المبلغ';
  ok.style.cssText = 'width:100%;margin-top:14px;padding:14px;border:0;border-radius:16px;background:#E50920;color:#fff;font:800 17px Cairo,sans-serif';
  ok.onclick = function () { bg.remove(); var f = window._afterBill; window._afterBill = null; if (f) f(); };
  c.appendChild(ok); bg.appendChild(c); document.body.appendChild(bg);
}

function showBill(text) {
  var bg = document.createElement('div');
  bg.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center';
  var card = document.createElement('div');
  card.style.cssText = 'font:600 17px Cairo,sans-serif;background:#fff;color:#222;border-radius:16px;padding:24px;width:80%;text-align:center;direction:rtl';
  var p = document.createElement('p');
  p.textContent = text; p.style.whiteSpace = 'pre-line';
  var ok = document.createElement('button');
  ok.textContent = 'تم';
  ok.style.cssText = 'width:100%;padding:12px;border:0;border-radius:10px;background:#E50920;color:#fff;font:700 16px Cairo,sans-serif';
  ok.onclick = function () { bg.remove(); };
  card.append(p, ok);
  bg.appendChild(card);
  document.body.appendChild(bg);
}

function makeSwipe(btn) {
  var box = document.createElement('div');
  box.style.cssText = 'background:#BD5F5F;color:#fff;border-radius:12px;padding:12px;text-align:center';
  var label = document.createElement('div');
  label.textContent = 'اسحب: ' + btn.textContent;
  var s = document.createElement('input');
  s.type = 'range'; s.value = 0;
  s.style.cssText = 'width:100%;direction:ltr;accent-color:#fff';
  var from = null;
  s.oninput = function () { if (from === null) from = +s.value; };
  s.onchange = function () {
    if (from !== null && from < 30 && +s.value >= 90 && !btn.disabled) btn.click();
    from = null; s.value = 0;
  };
  box.append(label, s);
  btn.style.display = 'none';
  btn.after(box);
}
