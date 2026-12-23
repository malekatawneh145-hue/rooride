(function () {
  var D = { open: [.47, .48], km: [.34, .4], wait: [.058, .068], min: 1, free: 0 }, P = JSON.parse(JSON.stringify(D)), night = 0;
  var $ = function (i) { return document.getElementById(i); }, m = function (x) { return (Math.round((x + 1e-9) * 100) / 100).toFixed(2); };
  // نفس حسبة السيرفر (_rate_price)
  function fare(n, km, w) { return Math.max(P.min, P.open[n] + Math.max(0, km - P.free) * P.km[n] + w * P.wait[n]); }
  function ln(p, a, b) { var d = document.createElement('div'); d.className = 'ln'; [a, b].forEach(function (x) { var s = document.createElement('span'); s.textContent = x; d.appendChild(s); }); p.appendChild(d); }
  function paint() {
    var km = +$('km').value, w = +$('ws').value, f = fare(night, km, w), raw = P.open[night] + Math.max(0, km - P.free) * P.km[night] + w * P.wait[night];
    $('bd').setAttribute('aria-pressed', !night); $('bn').setAttribute('aria-pressed', !!night);
    $('kmv').textContent = km + ' كم'; $('wsv').textContent = w + ' د'; $('t').textContent = m(f);
    $('k').textContent = (night ? '🌙 تعرفة ليلية' : '☀️ تعرفة نهارية') + ' · ' + km + ' كم' + (w ? ' · وقوف ' + w + ' د' : '');
    var b = $('bill'); b.textContent = '';
    ln(b, P.free > 0 ? 'فتحة العداد، مع أول ' + P.free + ' كم' : 'فتحة العداد', m(P.open[night])); ln(b, Math.max(0, km - P.free) + ' كم × ' + P.km[night], m(Math.max(0, km - P.free) * P.km[night]));
    if (w) ln(b, 'وقوف ' + w + ' د × ' + P.wait[night], m(w * P.wait[night]));
    if (raw < P.min) ln(b, 'أقل أجرة', m(P.min)); ln(b, 'المجموع', m(f));
    var e = $('ex'); e.textContent = ''; [[1, 0], [3, 0], [3, 5], [5, 0], [5, 5], [10, 0], [10, 10]].forEach(function (x) { ln(e, x[0] + ' كم' + (x[1] ? ' + وقوف ' + x[1] + ' د' : ''), 'نهار ' + m(fare(0, x[0], x[1])) + ' · ليل ' + m(fare(1, x[0], x[1]))); });
  }
  function grid() {
    var g = $('g'); g.textContent = ''; var t = function (x, tag) { var e = document.createElement(tag || 'span'); e.textContent = x; g.appendChild(e); };
    t(''); t('نهار', 'i'); t('ليل', 'i');
    function inp(v, set, lab, wide) { var i = document.createElement('input'); i.type = 'text'; i.inputMode = 'decimal'; i.value = v; i.setAttribute('aria-label', lab); if (wide) i.className = 'w'; i.oninput = function () { var n = parseFloat(i.value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/[٫,]/g, '.')); if (n >= 0) { set(n); paint(); } }; g.appendChild(i); }
    [['open', 'فتحة العداد'], ['km', 'سعر الكيلو'], ['wait', 'دقيقة الوقوف']].forEach(function (x) { t(x[1]); [0, 1].forEach(function (n) { inp(P[x[0]][n], function (v) { P[x[0]][n] = v; }, x[1] + (n ? ' ليل' : ' نهار')); }); });
    t('أقل أجرة'); inp(P.min, function (v) { P.min = v; }, 'أقل أجرة', 1); t('كيلومترات مع الفتحة'); inp(P.free, function (v) { P.free = v; }, 'كيلومترات مع الفتحة', 1);
  }
  $('bd').onclick = function () { night = 0; paint(); }; $('bn').onclick = function () { night = 1; paint(); }; $('km').oninput = $('ws').oninput = paint;
  $('rs').onclick = function () { P = JSON.parse(JSON.stringify(D)); grid(); paint(); };
  window.rrFare = fare; grid(); paint();
})();
