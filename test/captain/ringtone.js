// نغمة الطلب (الكابتن): 3 نغمات من عملنا، بترن لحد ما يقبل أو يروح الطلب، و30 ثانية بالكثير لكل طلب
(function () {
  var EN = window.ylLang === 'en', KEY = 'rr_ring', MAX = 30000;
  function T(a, e) { return EN ? e : a; }
  // كل نغمة: طول الدورة بالثواني، ونوتات [وقت، تردد، طول، قوة]، وشكل الصوت
  var TONES = [
    { name: T('جرس', 'Bell'), sub: T('هادي وواضح', 'Soft and clear'), len: 2.5, kind: 'bell', n: [[0, 1319, .9, .8], [.16, 1661, .9, .8], [.32, 1976, .9, .8], [.48, 2637, 1.2, .9], [1.0, 1976, .7, .7], [1.16, 2637, 1.2, .9]] },
    { name: T('لحن شرقي', 'Oriental tune'), sub: T('نغمة قريبة من العود', 'Oud-like melody'), len: 3, kind: 'pluck', n: [[0, 587, .5, .9], [.18, 622, .4, .8], [.36, 740, .4, .9], [.54, 784, .5, .9], [.8, 880, .7, 1], [1.16, 784, .4, .8], [1.34, 740, .4, .9], [1.52, 622, .4, .8], [1.7, 587, .9, 1]] },
    { name: T('تنبيه قوي', 'Loud alert'), sub: T('للشوارع والزحمة', 'For noisy streets'), len: 1.7, kind: 'buzz', n: [[0, 988, .1, 1], [.13, 1319, .1, 1], [.26, 988, .1, 1], [.39, 1319, .1, 1], [.75, 988, .1, 1], [.88, 1319, .1, 1], [1.01, 988, .1, 1], [1.14, 1319, .1, 1]] }];
  function voice(c, out, k, t, f, d, g) {
    // نسب الترددات وقوتها ومدتها لكل شكل
    ({ bell: [['sine', 1, 1, 1], ['sine', 2.76, .3, .5], ['sine', 5.4, .12, .25]], pluck: [['triangle', 1, 1, 1], ['sawtooth', 1.003, .22, .45], ['sine', 2, .3, .6]], buzz: [['square', 1, .55, 1], ['sine', 2, .4, 1]] })[k].forEach(function (p) {
      var o = c.createOscillator(), a = c.createGain(), l = d * p[3]; o.type = p[0]; o.frequency.value = f * p[1];
      a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g * p[2] * .55, t + .008);
      if (k === 'buzz') a.gain.setValueAtTime(g * p[2] * .55, t + l - .015);
      a.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(a); a.connect(out); o.start(t); o.stop(t + l + .02);
    });
  }
  // مسار صوت لحاله لكل تشغيلة، حتى الإيقاف يكون فوري. بيشتغل كمان على OfflineAudioContext (لملفات الـ APK بعدين)
  function play(c, i, t) {
    var m = c.createGain(), z = c.createDynamicsCompressor(); m.gain.value = .9; var v = c.createGain(); v.gain.value = 1.4; m.connect(z); z.connect(v); v.connect(c.destination);
    TONES[i].n.forEach(function (n) { voice(c, m, TONES[i].kind, t + n[0], n[1], n[2], n[3]); });
    return m;
  }
  var ctx = null, out = null;
  function unlock() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume().catch(function () {}); } catch (e) {} }
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (e) { document.addEventListener(e, unlock, { passive: true, capture: true }); });
  function cut() { if (!out) return; var m = out; out = null; try { m.gain.cancelScheduledValues(0); m.gain.setTargetAtTime(0, ctx.currentTime, .01); setTimeout(function () { m.disconnect(); }, 120); } catch (e) {} }
  function get() { var i = 0; try { i = +localStorage.getItem(KEY) || 0; } catch (e) {} return TONES[i] ? i : 0; }
  function set(i) { try { localStorage.setItem(KEY, i); } catch (e) {} }

  // الرنة: ids = الطلبات اللي بترن ووقت نهايتها. كل دورة قصيرة، فإذا الموبايل جمّد التطبيق الصوت بيوقف لحاله
  var ids = {}, on = false, loopH = null, watchH = null, pill = null, rings = 0;
  function live() {
    var n = Date.now(), any = false;
    Object.keys(ids).forEach(function (k) { var o = ids[k]; if (n > o.end || n > o.born + 700 && !o.fake && !document.querySelector('[data-oid="' + k + '"]')) delete ids[k]; else any = true; });
    return any;
  }
  function loop() {
    clearTimeout(loopH); if (!on) return; if (!live()) return stop();
    unlock();
    if (!ctx || ctx.state !== 'running') { loopH = setTimeout(loop, 400); return; } // الصوت لسا مقفول من المتصفح
    var i = get(); cut(); out = play(ctx, i, ctx.currentTime + .03); rings++;
    try { navigator.vibrate && navigator.vibrate([400, 150, 400]); } catch (e) {}
    loopH = setTimeout(loop, TONES[i].len * 1000);
  }
  function stop() {
    ids = {}; if (!on) return; on = false; clearTimeout(loopH); clearInterval(watchH); cut();
    try { navigator.vibrate && navigator.vibrate(0); } catch (e) {}
    if (pill) { pill.remove(); pill = null; }
  }
  function start(list, fake) {
    var n = Date.now(); list.forEach(function (k) { ids[k] = { born: n, end: n + MAX, fake: fake }; });
    if (on || !list.length) return; on = true; closeSheet(); cut();
    pill = document.createElement('button'); pill.type = 'button'; pill.id = 'rrMute'; pill.textContent = T('سكّت الرنة', 'Silence');
    pill.style.cssText = 'position:fixed;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2147483646;min-height:48px;padding:0 24px;border:2px solid #fff;border-radius:99px;background:#CE1126;color:#fff;font:800 16px Cairo,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer';
    pill.onclick = stop; document.body.appendChild(pill);
    watchH = setInterval(function () { if (!live()) stop(); }, 250); loop();
  }
  window.addEventListener('offline', stop);

  // شاشة الاختيار
  var box = null, prevH = null;
  function closeSheet(byBack) { if (!box) return; clearTimeout(prevH); if (!on) cut(); box.remove(); box = null; if (byBack !== true && window.Back) Back.pop('rrRing'); }
  function svg(d) { return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var SPK = '<path d="M5 9.500h3l4-3.500v12l-4-3.500H5zM15.500 9.500a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10"/>', NOTE = '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>';
  function sheet(demo) {
    if (box) return; stop();
    var w = box = document.createElement('div'); w.id = 'rrRingBox'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'rrRingT');
    w.style.cssText = 'position:fixed;inset:0;z-index:' + (demo ? 2147483645 : 2147481000) + ';background:rgba(16,17,17,.6);display:flex;align-items:center;justify-content:center;padding:20px;direction:' + (EN ? 'ltr' : 'rtl') + ';font-family:Cairo,sans-serif';
    if (!demo) w.onclick = function (e) { if (e.target === w) closeSheet(); };
    function add(p, t, x, css) { var e = document.createElement(t); if (x) e.textContent = x; e.style.cssText = css || ''; p.appendChild(e); return e; }
    var c = add(w, 'div', '', 'background:#fff;color:#161716;width:100%;max-width:400px;box-sizing:border-box;border-radius:26px;padding:24px 18px 16px;max-height:92vh;overflow:auto');
    add(c, 'h2', T('نغمة الطلب', 'Order ringtone'), 'margin:0;text-align:center;font-size:22px;font-weight:800').id = 'rrRingT';
    add(c, 'p', T('اضغط على النغمة لتسمعها وتختارها.', 'Tap a tone to hear and choose it.'), 'margin:4px 0 14px;text-align:center;color:#63635F;font-size:15px;font-weight:600');
    var g = add(c, 'div'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-labelledby', 'rrRingT');
    var rows = TONES.map(function (t, i) {
      var b = add(g, 'button', '', 'display:flex;align-items:center;gap:12px;width:100%;min-height:68px;margin-top:8px;padding:10px 12px;border-radius:18px;border:2px solid;color:#161716;text-align:start;cursor:pointer;font-family:inherit'); b.type = 'button'; b.setAttribute('role', 'radio');
      add(b, 'span', '', 'width:46px;height:46px;border-radius:14px;display:grid;place-items:center;flex:none;background:#CE1126;color:#fff').innerHTML = svg(SPK);
      var x = add(b, 'span', '', 'flex:1'); add(x, 'b', t.name, 'display:block;font-size:17px;font-weight:800;line-height:1.5'); add(x, 'span', t.sub, 'font-size:14px;font-weight:600;color:#63635F');
      add(b, 'i', '', 'width:26px;height:26px;border-radius:50%;box-sizing:border-box;flex:none');
      b.onclick = function () { set(i); mark(); stop(); unlock(); cut(); clearTimeout(prevH); (function go(n) { if (!box) return; if (ctx && ctx.state === 'running') out = play(ctx, i, ctx.currentTime + .03); else if (n < 20) prevH = setTimeout(go, 100, n + 1); })(0); };
      return b;
    });
    function mark() { rows.forEach(function (b, i) { var s = i === get(); b.setAttribute('aria-checked', String(s)); b.style.borderColor = s ? '#CE1126' : '#E5E5E1'; b.style.background = s ? '#FCEBED' : '#fff'; b.lastChild.style.border = s ? '8px solid #CE1126' : '2px solid #8E8E89'; }); }
    mark();
    add(c, 'p', T('ما سمعت؟ علّي صوت الوسائط (الموسيقى) بموبايلك.', "Can't hear it? Turn up your phone's media volume."), 'margin:14px 0 0;text-align:center;color:#63635F;font-size:14px;font-weight:600');
    var B = 'width:100%;min-height:54px;margin-top:12px;border:0;border-radius:16px;font:800 17px Cairo,sans-serif;cursor:pointer;';
    var ok = add(c, 'button', demo ? T('جرّب كأنه إجا طلب', 'Try a full order ring') : T('تم', 'Done'), B + 'background:#CE1126;color:#fff'); ok.type = 'button';
    ok.onclick = demo ? function () { start(['demo'], true); var h = setInterval(function () { if (!on) { clearInterval(h); sheet(true); } }, 300); } : function () { closeSheet(); };
    document.body.appendChild(w); if (!demo && window.Back) Back.push('rrRing', function () { closeSheet(true); });
    w.tabIndex = -1; w.style.outline = 'none'; w.focus({ preventScroll: true });
  }
  window.rrRing = { start: start, stop: stop, open: sheet, tones: TONES, play: play, info: function () { return { on: on, rings: rings, tone: get(), ids: Object.keys(ids) }; } };

  (function hook(n) {
    var nav = document.querySelector('#cm nav'); if (!nav || !nav.children.length) { if (n < 100) setTimeout(hook, 200, n + 1); return; }
    var b = document.createElement('button'); b.type = 'button'; b.id = 'mRing'; b.className = 'item'; b.innerHTML = '<span class="ic">' + svg(NOTE) + '</span><span></span>'; b.lastChild.textContent = T('نغمة الطلب', 'Order ringtone');
    b.onclick = function () { sheet(); }; nav.insertBefore(b, document.getElementById('mInstall')); // "نزّل/حدّث التطبيق" بيضل آخر بند
  })(0);
  if (/[?&]ring=1/.test(location.search)) sheet(true); // رابط السماع بدون دخول (تجربة بس)
})();
