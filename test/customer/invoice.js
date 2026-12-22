// تجربة (test/ بس): "فاتورتك المُفصلة" بعد المشوار، وبعدها شاشة التقييم. rate.js بيناديها
(function () {
  var EN = window.ylLang === 'en';
  function T(a, e) { return EN ? e : a; }
  var st = document.createElement('style');
  st.textContent = '#rrInv{--r:#CE1126;--bg:#fff;--cd:#F1F1EF;--tx:#161716;--mu:#63635F;position:fixed;inset:0;z-index:2147480000;background:var(--bg);color:var(--tx);overflow:auto;font-family:Cairo,sans-serif;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}'
    + 'html.yl-dark #rrInv{--r:#FF7A86;--bg:#161716;--cd:#262726;--tx:#F4F4F2;--mu:#B4B4AF}'
    + '#rrInv .top{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;max-width:520px;margin:0 auto}'
    + '#rrInv .top h1{margin:0;font-size:20px;font-weight:800}#rrInv .top button{width:48px;height:48px;border:0;border-radius:14px;background:none;color:var(--tx);display:grid;place-items:center;cursor:pointer}#rrInv .top .ok{color:var(--r)}#rrInv button:active{background:var(--cd)}'
    + '#rrInv .in{max-width:520px;margin:0 auto;padding:10px 16px 24px;box-sizing:border-box}'
    + '#rrInv .cols{display:flex;background:var(--cd);border-radius:22px;padding:20px 6px}#rrInv .cols>div{flex:1 1 0;min-width:0;text-align:center;font-size:16px;font-weight:700;line-height:1.5;padding:0 4px}#rrInv .cols svg{display:block;margin:0 auto 8px;color:var(--r)}'
    + '#rrInv .no{text-align:center;color:var(--r);font-size:13px;font-weight:700;margin:12px 0 0}'
    + '#rrInv h2{text-align:center;font-size:26px;font-weight:800;margin:40px 0 0}#rrInv .amt{text-align:center;font-size:52px;font-weight:800;line-height:1.35}#rrInv .amt small{font-size:20px;font-weight:700;margin-inline-start:8px}#rrInv .amt.w{font-size:32px}'
    + '#rrInv .ln{display:flex;justify-content:space-between;gap:14px;max-width:300px;margin:4px auto 0;font-size:15px;font-weight:700;color:var(--mu)}'
    + '#rrInv .dt{margin-top:28px;border-top:1px solid var(--cd)}#rrInv .dt div{display:flex;justify-content:space-between;gap:16px;padding:12px 2px;border-bottom:1px solid var(--cd);font-size:15px;font-weight:700}#rrInv .dt span:first-child{color:var(--mu);flex:none}#rrInv .dt span:last-child{text-align:end}';
  document.head.appendChild(st);
  function svg(d, s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I = { menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', ok: '<path d="M4 12.500l5.500 5.500L20 6.500"/>', road: '<circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="6" r="2.500"/><path d="M8.500 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.500"/>', cash: '<rect x="2.500" y="6" width="19" height="12" rx="2.500"/><circle cx="12" cy="12" r="2.800"/><path d="M6 12h.01M18 12h.01"/>', time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>' };
  function el(p, t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; p.appendChild(e); return e; }
  function mins(m) { return EN ? m + ' min' : window.fmtMin ? fmtMin(m) : m + ' دقيقة'; }
  function num(x) { var d = new Date(x.at || Date.now()), s; try { s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Amman', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); } catch (e) { s = d.toISOString().slice(0, 10); } return 'RR-' + s.replace(/\D/g, '') + '-' + String(x.trip || '').replace(/\W/g, '').slice(-6).toUpperCase(); }
  window.rrInvoice = async function (x, next) {
    // المسافة وتاريخ الرحلة من "رحلاتي". إذا ما وصلوا، العمود بيختفي
    if (!x.demo) try {
      var r = await Promise.race([sb.rpc('my_customer_trips'), new Promise(function (k) { setTimeout(k, 4000, {}); })]);
      var t = (r.data || []).filter(function (q) { return q.trip_id === x.trip; })[0]; if (t) { x.km = t.km; x.at = t.at; }
    } catch (e) {}
    var w = document.createElement('div'); w.id = 'rrInv'; w.dir = EN ? 'ltr' : 'rtl'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'rrInvT');
    if (x.demo) w.style.zIndex = 2147483646;
    var top = el(w, 'div', 'top'), mb = el(top, 'button'), h = el(top, 'h1', '', T('فاتورتك المُفصلة', 'Your detailed bill')), ok = el(top, 'button', 'ok'); h.id = 'rrInvT';
    mb.type = ok.type = 'button'; mb.innerHTML = svg(I.menu, 26); ok.innerHTML = svg(I.ok, 30); mb.setAttribute('aria-label', T('تفاصيل المشوار', 'Trip details')); mb.setAttribute('aria-expanded', 'false'); ok.setAttribute('aria-label', T('تمام', 'Done'));
    var c = el(w, 'div', 'in'), cols = el(c, 'div', 'cols');
    function col(i, t) { var d = el(cols, 'div'); d.innerHTML = svg(I[i], 34); el(d, 'span', '', t); }
    if (Number(x.km) > 0) col('road', (Math.round(x.km * 100) / 100).toFixed(2) + T(' كم', ' km'));
    col('cash', T('الدفع نقداً', 'Cash')); if (x.min != null) col('time', mins(x.min));
    var no = el(c, 'p', 'no'); el(no, 'bdi', '', num(x)).dir = 'ltr';
    var disc = Number(x.discount) || 0; el(c, 'h2', '', T('قيمة الفاتورة', 'Bill amount'));
    if (x.total == null) el(c, 'div', 'amt w', T('حسب العداد', 'By the meter'));
    else {
      var a = el(c, 'div', 'amt'); el(a, 'bdi', '', rrMoney(Math.max(0, Number(x.total) - disc))); el(a, 'small', '', T('دينار', 'JOD'));
      if (disc) [[T('سعر المشوار', 'Trip price'), rrMoney(Number(x.total))], [T('الخصم', 'Discount') + (x.promo_code ? ' (' + x.promo_code + ')' : ''), '- ' + rrMoney(disc)]].forEach(function (p) { var l = el(c, 'div', 'ln'); el(l, 'span', '', p[0]); el(l, 'bdi', '', p[1]).dir = 'ltr'; });
    }
    var dt = null;
    mb.onclick = function () {
      if (dt) { dt.remove(); dt = null; } else { dt = el(c, 'div', 'dt'); [[T('من', 'From'), x.pickup_name], [T('إلى', 'To'), x.dest_name], [T('الكابتن', 'Captain'), x.name], [T('السيارة', 'Car'), x.car]].forEach(function (p) { if (p[1]) { var l = el(dt, 'div'); el(l, 'span', '', p[0]); el(l, 'span', '', p[1]); } }); }
      mb.setAttribute('aria-expanded', String(!!dt));
    };
    ok.onclick = function () { w.remove(); next(); };
    document.body.appendChild(w); w.tabIndex = -1; w.style.outline = 'none'; w.focus({ preventScroll: true });
  };
  // رابط العرض: ?invoice=1 (عادي) أو ?invoice=2 (مع خصم)، ببيانات وهمية وما بيحكي مع السيرفر
  var m = /[?&]invoice=([12])/.exec(location.search);
  if (m) window.rrInvDemo = { demo: 1, trip: 'demo-000123', name: 'كابتن تجربة', car: 'كيا فضي 20-12345', min: 9, km: 3.01, pickup_name: 'دوار الجامعة', dest_name: 'مجمع عمان', total: m[1] === '2' ? 2.09 : 1.09, discount: m[1] === '2' ? 1 : 0, promo_code: m[1] === '2' ? 'ROO1' : '' };
})();
