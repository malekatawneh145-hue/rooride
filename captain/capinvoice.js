// شاشة نهاية الرحلة عند الكابتن: نفس فاتورة الزبون، بتفاصيل الكابتن. finalBill بـ ride.js بيناديها
(function () {
  function en() { return window.ylLang === 'en'; } // اللغة بتتحدد بعد هالملف
  function T(a, e) { return en() ? e : a; }
  var st = document.createElement('style');
  st.textContent = '#capBill{--r:#CE1126;--bg:#F3F3F0;--cd:#fff;--tx:#161716;--mu:#63635F;--ln:#DEDED9;position:fixed;inset:0;z-index:2147480000;background:var(--bg);color:var(--tx);overflow:auto;font-family:Cairo,sans-serif;outline:0}'
    + 'html.yl-dark #capBill{--bg:#101111;--cd:#1F2020;--tx:#F4F4F2;--mu:#B4B4AF;--ln:#3A3B3B}'
    + '#capBill .in{box-sizing:border-box;min-height:100%;max-width:440px;margin:0 auto;padding:calc(20px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column}'
    + '#capBill .tk{background:var(--cd);border-radius:28px;box-shadow:0 10px 34px rgba(0,0,0,.1);overflow:hidden}'
    + '#capBill .hd{background:var(--r);color:#fff;padding:18px 20px 24px;text-align:center}#capBill .br{display:flex;align-items:center;gap:12px;text-align:start}#capBill .br img{width:46px;height:46px;border-radius:13px;flex:none}#capBill .br b{display:block;font-size:18px;font-weight:800;line-height:1.4}#capBill .br bdi{font-size:13px;font-weight:700}'
    + '#capBill .lb{margin-top:20px;font-size:16px;font-weight:700}#capBill .amt{font-size:60px;font-weight:800;line-height:1.2}#capBill .amt small{font-size:20px;font-weight:700;margin-inline-start:8px}#capBill .amt.w{font-size:32px;line-height:1.7}'
    + '#capBill .dc{display:inline-block;margin-top:8px;padding:5px 16px;border-radius:99px;background:#fff;color:#A50D1E;font-size:14px;font-weight:800}'
    + '#capBill .cut{position:relative;height:26px}#capBill .cut:before,#capBill .cut:after{content:"";position:absolute;top:0;width:26px;height:26px;border-radius:50%;background:var(--bg)}#capBill .cut:before{left:-13px}#capBill .cut:after{right:-13px}#capBill .cut i{position:absolute;top:12px;left:24px;right:24px;border-top:2px dashed var(--ln)}'
    + '#capBill .bd{padding:8px 20px 20px}#capBill .rt{position:relative;padding-inline-start:30px}#capBill .rt p{margin:0;font-size:17px;font-weight:800;line-height:1.5}#capBill .rt p+p{margin-top:12px}#capBill .rt span{display:block;font-size:13px;font-weight:700;color:var(--mu)}'
    + '#capBill .rt p:before{content:"";position:absolute;inset-inline-start:4px;margin-top:26px;width:12px;height:12px;border-radius:50%;background:var(--tx)}#capBill .rt p+p:before{background:var(--r);border-radius:3px}#capBill .rt.two:after{content:"";position:absolute;inset-inline-start:9px;top:42px;bottom:26px;border-inline-start:2px dotted var(--mu)}'
    + '#capBill .ln{display:flex;justify-content:space-between;gap:16px;padding:11px 0;border-top:1px solid var(--ln);font-size:16px;font-weight:800}#capBill .ln:first-child{margin-top:16px}#capBill .ln span:first-child{color:var(--mu);font-weight:700;flex:none}#capBill .ln span:last-child{text-align:end}'
    + '#capBill .go{width:100%;min-height:56px;margin-top:auto;border:0;border-radius:18px;background:#CE1126;color:#fff;font:800 18px Cairo,sans-serif;cursor:pointer;flex:none;position:sticky;bottom:calc(14px + env(safe-area-inset-bottom));box-shadow:0 0 0 8px var(--bg)}#capBill .sp{height:20px;flex:none}#capBill .go:active{background:#A50D1E}'
    + '#capBill [hidden]{display:none}#capBill .ls{margin-top:16px}#capBill .ln:first-child{margin-top:0}';
  st.textContent += "html #capBill{--r:#E50920;--g:#087443;--bg:#fff;--cd:#fff;--tx:#171717;--mu:#5B606A;--ln:#E6E8EC}html.yl-dark #capBill{--bg:#121417;--cd:#121417;--tx:#EDEFF2;--mu:#A9AEB8;--ln:#30343A;--g:#3DBE7B}html #capBill .in{padding:calc(20px + env(safe-area-inset-top)) 20px calc(18px + env(safe-area-inset-bottom))}html #capBill .tk{background:none;border-radius:0;box-shadow:none;overflow:visible}html #capBill .hd{background:none;color:var(--tx);padding:0;text-align:start}html #capBill .br img{width:44px;height:44px;border-radius:12px}html #capBill .br>div{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}html #capBill .br b{font-size:17px}html #capBill .br bdi{font-size:13px;font-weight:600;color:var(--mu)}html #capBill .lb{margin-top:30px;font-size:17px;font-weight:600;color:var(--mu)}html #capBill .amt{font-size:64px;line-height:1.25;letter-spacing:-1px}html #capBill .amt small{font-size:22px;letter-spacing:0}html #capBill .amt.w{font-size:36px;letter-spacing:0}html #capBill .dc{background:#E7F5EE;color:#087443;margin-top:4px}html.yl-dark #capBill .dc{background:#15301F;color:#7BD9A6}html #capBill .cut{height:4px;margin:18px 0 20px;border-radius:2px;background:linear-gradient(to left,#E50920 14%,var(--tx) 14% 57%,var(--g) 57%)}html #capBill[dir=ltr] .cut{background:linear-gradient(to right,#E50920 14%,var(--tx) 14% 57%,var(--g) 57%)}html #capBill .cut:before,html #capBill .cut:after,html #capBill .cut i{display:none}html #capBill .bd{padding:0}html #capBill .rt p{font-size:17px;font-weight:700}html #capBill .rt p+p{margin-top:14px}html #capBill .rt span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}html #capBill .rt p:before{margin-top:7px;box-sizing:border-box;width:13px;height:13px;background:none;border:3.5px solid var(--tx)}html #capBill .rt p+p:before{background:var(--r);border:0;border-radius:2px}html #capBill .rt.two:after{inset-inline-start:9.5px;top:25px;bottom:25px;border-inline-start:2px solid var(--ln)}html #capBill .ln{padding:13px 0;font-weight:700}html #capBill .ln span:first-child{font-weight:600}html #capBill .ls,html #capBill .bd>div:last-child{margin-top:18px;border-bottom:1px solid var(--ln)}html #capBill .ln:first-child{margin-top:0}html #capBill .go{background:#E50920;border-radius:14px;box-shadow:0 0 0 8px var(--bg)}@media(max-height:680px){html #capBill .lb{margin-top:18px}html #capBill .amt{font-size:54px}html #capBill .cut{margin:12px 0 14px}html #capBill .ln{padding:10px 0}html #capBill .sp{height:14px}}"; // الفاتورة البيضا: نفس فاتورة الزبون (customer/newui.css)
  document.head.appendChild(st);
  function el(p, t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; p.appendChild(e); return e; }
  function mins(m) { return en() ? m + ' min' : window.fmtMin ? fmtMin(m) : m + ' دقيقة'; }
  function kmTxt(k) { return Number(k) > 0 ? (Math.round(k * 100) / 100).toFixed(2) + T(' كم', ' km') : ''; }
  // نفس رقم فاتورة الزبون
  function num(id, at) { var d = new Date(at || Date.now()), s; try { s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Amman', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); } catch (e) { s = d.toISOString().slice(0, 10); } return 'RR-' + s.replace(/\D/g, '') + '-' + String(id || '').replace(/\W/g, '').slice(-6).toUpperCase(); }
  window.rrCapInvoice = function (price, promo, info) {
    info = info || {}; window._lastBill = price;
    var old = document.getElementById('capBill'); if (old) old.remove();
    var w = document.createElement('div'); w.id = 'capBill'; w.dir = en() ? 'ltr' : 'rtl'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'capBillT');
    var c = el(w, 'div', 'in'), k = el(c, 'div', 'tk'), hd = el(k, 'div', 'hd'), br = el(hd, 'div', 'br'), im = el(br, 'img'), bx = el(br, 'div'); im.src = 'icon-192.png'; im.alt = 'RooRide';
    el(bx, 'b', '', T('فاتورة المشوار', 'Trip bill')).id = 'capBillT'; var no = el(bx, 'bdi', '', num(info.trip)); no.dir = 'ltr';
    el(hd, 'div', 'lb', T('كاش من الزبون', 'Cash from the customer'));
    var a = el(hd, 'div', 'amt'); el(a, 'bdi', '', rrMoney(price)); el(a, 'small', '', T('دينار', 'JOD'));
    var dc = el(hd, 'div', 'dc', T('الخصم على حساب التطبيق', 'The app covers the discount')); dc.hidden = !promo;
    el(el(k, 'div', 'cut'), 'i');
    var bd = el(k, 'div', 'bd'), pts = [[T('من', 'From'), info.from], [T('إلى', 'To'), info.to || T('بدون وجهة', 'No destination')]].filter(function (p) { return p[1]; });
    var rt = el(bd, 'div', 'rt' + (pts.length > 1 ? ' two' : '')); pts.forEach(function (p) { var q = el(rt, 'p'); el(q, 'span', '', p[0]); q.appendChild(document.createTextNode(p[1])); });
    var ls = el(bd, 'div', 'ls'), rows = {};
    [['km', T('المسافة', 'Distance'), info.trip ? '…' : kmTxt(info.km)], ['note', T('السعر', 'Price'), ''], ['min', T('الوقت', 'Time'), info.min != null ? mins(info.min) : ''], ['name', T('الزبون', 'Customer'), info.name]].forEach(function (p) {
      var l = el(ls, 'div', 'ln'); el(l, 'span', '', p[1]); el(l, 'span'); rows[p[0]] = l; set(p[0], p[2]);
    });
    function set(r, v) { rows[r].lastChild.textContent = v || ''; rows[r].style.display = v ? '' : 'none'; }
    // المسافة اللي انحسبت عليها الأجرة من السيرفر، نفس فاتورة الزبون
    function again(n) { if (!w.isConnected) return; if (n < 5) setTimeout(final, 1500 * n, n + 1); else set('km', ''); }
    function final(n) { sb.rpc('my_driver_trips').then(function (r) {
      var t = (r.data || []).filter(function (x) { return x.id === info.trip; })[0], b = t && t.bill; if (!t) return again(n); if (!w.isConnected) return;
      no.textContent = num(info.trip, t.at); if (!info.name) set('name', t.customer);
      if (b && b.by === 'quoted') { set('km', ''); set('note', T('اللي شافه الزبون وقت الطلب', 'As shown to the customer when ordering')); }
      else set('km', kmTxt(b ? b.km : t.km));
      var cut = Number(t.price) - price; if (cut > .004) { dc.hidden = false; dc.textContent = T('الأجرة ', 'Fare ') + rrMoney(Number(t.price)) + T('، والخصم ', ', discount ') + rrMoney(cut) + T(' على التطبيق', ' paid by the app'); }
    }, function () { again(n); }); }
    if (info.trip) final(1);
    el(c, 'div', 'sp'); var ok = el(c, 'button', 'go', T('استلمت المبلغ', 'I got the money')); ok.type = 'button';
    ok.onclick = function () { w.remove(); var f = window._afterBill; window._afterBill = null; if (f) f(); };
    document.body.appendChild(w); w.tabIndex = -1; w.style.outline = 'none'; w.focus({ preventScroll: true });
  };
})();
