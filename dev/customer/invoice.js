// فاتورة المشوار بشكل تذكرة، وبعدها شاشة التقييم. rate.js بيناديها
(function () {
  var EN = window.ylLang === 'en';
  function T(a, e) { return EN ? e : a; }
  var st = document.createElement('style');
  st.textContent = '#rrInv{--r:#CE1126;--bg:#F3F3F0;--cd:#fff;--tx:#161716;--mu:#63635F;--ln:#DEDED9;position:fixed;inset:0;z-index:2147480000;background:var(--bg);color:var(--tx);overflow:auto;font-family:Cairo,sans-serif;outline:0}'
    + 'html.yl-dark #rrInv{--bg:#101111;--cd:#1F2020;--tx:#F4F4F2;--mu:#B4B4AF;--ln:#3A3B3B}'
    + '#rrInv .in{box-sizing:border-box;min-height:100%;max-width:440px;margin:0 auto;padding:calc(20px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column}'
    + '#rrInv .tk{background:var(--cd);border-radius:28px;box-shadow:0 10px 34px rgba(0,0,0,.1);overflow:hidden}'
    + '#rrInv .hd{background:var(--r);color:#fff;padding:18px 20px 24px;text-align:center}#rrInv .br{display:flex;align-items:center;gap:12px;text-align:start}#rrInv .br img{width:46px;height:46px;border-radius:13px;flex:none}#rrInv .br b{display:block;font-size:18px;font-weight:800;line-height:1.4}#rrInv .br bdi{font-size:13px;font-weight:700}'
    + '#rrInv .lb{margin-top:20px;font-size:16px;font-weight:700}#rrInv .amt{font-size:60px;font-weight:800;line-height:1.2}#rrInv .amt small{font-size:20px;font-weight:700;margin-inline-start:8px}#rrInv .amt.w{font-size:32px;line-height:1.7}'
    + '#rrInv .dc{display:inline-block;margin-top:8px;padding:5px 16px;border-radius:99px;background:#fff;color:#A50D1E;font-size:14px;font-weight:800}'
    + '#rrInv .cut{position:relative;height:26px}#rrInv .cut:before,#rrInv .cut:after{content:"";position:absolute;top:0;width:26px;height:26px;border-radius:50%;background:var(--bg)}#rrInv .cut:before{left:-13px}#rrInv .cut:after{right:-13px}#rrInv .cut i{position:absolute;top:12px;left:24px;right:24px;border-top:2px dashed var(--ln)}'
    + '#rrInv .bd{padding:8px 20px 20px}#rrInv .rt{position:relative;padding-inline-start:30px}#rrInv .rt p{margin:0;font-size:17px;font-weight:800;line-height:1.5}#rrInv .rt p+p{margin-top:12px}#rrInv .rt span{display:block;font-size:13px;font-weight:700;color:var(--mu)}'
    + '#rrInv .rt p:before{content:"";position:absolute;inset-inline-start:4px;margin-top:26px;width:12px;height:12px;border-radius:50%;background:var(--tx)}#rrInv .rt p+p:before{background:var(--r);border-radius:3px}#rrInv .rt.two:after{content:"";position:absolute;inset-inline-start:9px;top:42px;bottom:26px;border-inline-start:2px dotted var(--mu)}'
    + '#rrInv .ln{display:flex;justify-content:space-between;gap:16px;padding:11px 0;border-top:1px solid var(--ln);font-size:16px;font-weight:800}#rrInv .ln:first-child{margin-top:16px}#rrInv .ln span:first-child{color:var(--mu);font-weight:700;flex:none}#rrInv .ln span:last-child{text-align:end}'
    + '#rrInv .go{width:100%;min-height:56px;margin-top:auto;border:0;border-radius:18px;background:#CE1126;color:#fff;font:800 18px Cairo,sans-serif;cursor:pointer;flex:none;position:sticky;bottom:calc(14px + env(safe-area-inset-bottom));box-shadow:0 0 0 8px var(--bg)}#rrInv .sp{height:20px;flex:none}#rrInv .go:active{background:#A50D1E}';
  document.head.appendChild(st);
  function el(p, t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; p.appendChild(e); return e; }
  function mins(m) { return EN ? m + ' min' : window.fmtMin ? fmtMin(m) : m + ' دقيقة'; }
  function num(x) { var d = new Date(x.at || Date.now()), s; try { s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Amman', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); } catch (e) { s = d.toISOString().slice(0, 10); } return 'RR-' + s.replace(/\D/g, '') + '-' + String(x.trip || '').replace(/\W/g, '').slice(-6).toUpperCase(); }
  window.rrInvoice = async function (x, next) {
    // المسافة وتاريخ الرحلة من "رحلاتي". إذا ما وصلوا، العمود بيختفي
    if (!x.demo) try {
      var r = await Promise.race([sb.rpc('my_customer_trips'), new Promise(function (k) { setTimeout(k, 4000, {}); })]);
      var t = (r.data || []).filter(function (q) { return q.trip_id === x.trip; })[0]; if (t) { x.km = t.km; x.at = t.at; x.bill = t.bill; }
    } catch (e) {}
    var w = document.createElement('div'); w.id = 'rrInv'; w.dir = EN ? 'ltr' : 'rtl'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'rrInvT');
    if (x.demo) w.style.zIndex = 2147483646;
    var c = el(w, 'div', 'in'), k = el(c, 'div', 'tk'), hd = el(k, 'div', 'hd'), br = el(hd, 'div', 'br'), im = el(br, 'img'), bx = el(br, 'div'); im.src = 'icon-192.png'; im.alt = 'RooRide';
    el(bx, 'b', '', T('فاتورة مشوارك', 'Your trip bill')).id = 'rrInvT'; el(bx, 'bdi', '', num(x)).dir = 'ltr';
    var disc = Number(x.discount) || 0; el(hd, 'div', 'lb', T('كاش للكابتن', 'Cash to the captain'));
    if (x.total == null) el(hd, 'div', 'amt w', T('حسب العداد', 'By the meter'));
    else {
      var a = el(hd, 'div', 'amt'); el(a, 'bdi', '', rrMoney(Math.max(0, Number(x.total) - disc))); el(a, 'small', '', T('دينار', 'JOD'));
      if (disc) el(hd, 'div', 'dc', T('السعر ', 'Price ') + rrMoney(Number(x.total)) + T('، ووفّرت ', ', you saved ') + rrMoney(Math.min(disc, Number(x.total))));
    }
    el(el(k, 'div', 'cut'), 'i');
    var bd = el(k, 'div', 'bd'), pts = [[T('من', 'From'), x.pickup_name], [T('إلى', 'To'), x.dest_name]].filter(function (p) { return p[1]; });
    if (pts.length) { var rt = el(bd, 'div', 'rt' + (pts.length > 1 ? ' two' : '')); pts.forEach(function (p) { var q = el(rt, 'p'); el(q, 'span', '', p[0]); q.appendChild(document.createTextNode(p[1])); }); }
    var ls = el(bd, 'div'), b = x.bill, calc = [];
    if (b && b.night) calc.push([T('التعرفة', 'Tariff'), T('🌙 ليلية', '🌙 Night')]);
    if (b && b.by === 'km') { // نفس حسبة السيرفر
      var pk = Math.max(0, b.km - b.free), sum = Number(x.total);
      if (sum > +b.min + .001 || +b.open >= +b.min) {
        calc.push([+b.free > 0 ? T('فتحة، مع أول ' + +b.free + ' كم', 'Opening, first ' + +b.free + ' km') : T('فتحة العداد', 'Opening fare'), rrMoney(+b.open)]);
        if (pk > 0) calc.push([(Math.round(pk * 100) / 100).toFixed(2) + T(' كم × ', ' km × ') + rrMoney(+b.per), rrMoney(sum - b.open - (+b.time || 0))]);
        if (+b.time > 0) calc.push([b.mode === 'wait' ? T('وقوف ' + (+b.mins).toFixed(1) + ' د', 'Stopped ' + (+b.mins).toFixed(1) + ' min') : T('أجرة الوقت', 'Time fare'), rrMoney(+b.time)]);
      } else calc.push([T('أقل أجرة', 'Minimum fare'), rrMoney(+b.min)]);
    } else if (b) calc.push([T('ملاحظة', 'Note'), b.by === 'quoted' ? T('الموقع انقطع بالطريق، فالأجرة هي السعر اللي شفته وقت الطلب', 'GPS was lost on the way, so you pay the price shown when you ordered') : T('الموقع انقطع بالطريق، فالمسافة تقريبية', 'GPS was lost on the way, so the distance is approximate')]);
    [[T('المسافة', 'Distance'), Number(x.km) > 0 && !(b && b.by === 'quoted') ? (Math.round(x.km * 100) / 100).toFixed(2) + T(' كم', ' km') : '']].concat(calc, [[T('الوقت', 'Time'), x.min != null ? mins(x.min) : ''], [T('الكابتن', 'Captain'), String(x.name || '').replace(/^\s*(ال)?كابتن\s*/, '').trim()], [T('السيارة', 'Car'), x.car]]).forEach(function (p) { if (p[1]) { var l = el(ls, 'div', 'ln'); el(l, 'span', '', p[0]); el(l, 'span', '', p[1]); } });
    el(c, 'div', 'sp'); var ok = el(c, 'button', 'go', T('تمام، قيّم الكابتن', 'Done, rate the captain')); ok.type = 'button';
    ok.onclick = function () { w.remove(); next(); };
    document.body.appendChild(w); w.tabIndex = -1; w.style.outline = 'none'; w.focus({ preventScroll: true });
  };
  // رابط العرض: ?invoice=1 (عادي) أو ?invoice=2 (مع خصم)، ببيانات وهمية وما بيحكي مع السيرفر
  var m = /[?&]invoice=([12])/.exec(location.search);
  if (m) window.rrInvDemo = { demo: 1, trip: 'demo-000123', name: 'كابتن تجربة', car: 'كيا فضي 20-12345', min: 9, km: m[1] === '2' ? 6.3 : 3, bill: { km: m[1] === '2' ? 6.3 : 3, by: 'km', open: .5, min: 1, free: 1, per: .3 }, pickup_name: 'دوار الجامعة', dest_name: 'مجمع عمان', total: m[1] === '2' ? 2.09 : 1.1, discount: m[1] === '2' ? 1 : 0, promo_code: m[1] === '2' ? 'ROO1' : '' };
})();
