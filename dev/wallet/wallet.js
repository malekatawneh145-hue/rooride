(function () {
  var D = { com: 13, cg: 5, ug: 5, disc: .25, over: 1, min: 1, warn: 2 }, P = Object.assign({}, D), S;
  var $ = function (i) { return document.getElementById(i); }, r2 = function (x) { return Math.round((x + (x < 0 ? -1e-9 : 1e-9)) * 100) / 100; }, m = function (x) { x = r2(x); return (x < 0 ? '\u200e−' : '') + Math.abs(x).toFixed(2); };
  function reset() { S = { u: P.ug, gift: P.cg, due: 0, fee: 0, spent: 0, n: 0, giftUsed: 0, last: null, req: 0 }; $('msg').textContent = ''; paint(); }
  function tot() { return r2(S.gift + S.due); }
  // نفس ترتيب السيرفر: الأجرة، خصم الزبون، تعويض الكابتن، العمولة من الهدية أول
  function ride() {
    if (tot() < P.min) { $('msg').textContent = 'الكابتن موقوف: رصيده تحت ' + m(P.min) + '. اشحنله.'; return false; }
    var km = +$('km').value, f = r2(Math.max(1, .47 + km * .34)), d = f > P.over && S.u >= P.disc && P.disc > 0 ? P.disc : 0, fee = r2(f * P.com / 100), g = Math.min(fee, S.gift);
    S.u = r2(S.u - d); S.gift = r2(S.gift - g); S.due = r2(S.due + d - (fee - g)); S.fee = r2(S.fee + fee); S.spent = r2(S.spent + d); S.giftUsed = r2(S.giftUsed + g); S.n++;
    S.last = { km: km, f: f, d: d, fee: fee, g: g }; return true;
  }
  function ln(p, a, b, c) { var e = document.createElement('div'); e.className = 'ln'; [a, b].forEach(function (x) { var s = document.createElement('span'); s.textContent = x; e.appendChild(s); }); if (c) e.lastChild.className = c; p.appendChild(e); }
  function paint() {
    $('kmv').textContent = $('km').value + ' كم';
    var l = $('last'); l.textContent = '';
    if (!S.last) ln(l, 'لسا ما نفّذت مشوار', ''); else { var x = S.last; ln(l, 'الأجرة (' + x.km + ' كم)', m(x.f)); ln(l, 'خصم من هدية الزبون', x.d ? m(-x.d) : 'ما في'); ln(l, 'الزبون بيدفع كاش', m(x.f - x.d)); ln(l, 'عمولتك ' + P.com + '%', m(x.fee)); if (x.g) ln(l, 'منها من هدية الكابتن', m(x.g)); }
    var u = $('cu'); u.textContent = ''; ln(u, 'رصيد الهدية', m(S.u)); ln(u, 'مشاوير باقي عليها خصم', P.disc > 0 ? String(Math.floor((S.u + 1e-9) / P.disc)) : '0');
    var c = $('ca'); c.textContent = ''; ln(c, 'هدية (للعمولة بس)', m(S.gift)); ln(c, 'مستحق إله', m(S.due)); ln(c, 'المجموع', m(tot())); var off = tot() < P.min; ln(c, 'الحالة', off ? 'موقوف، لازم يشحن' : tot() < P.warn ? 'شغّال، ⚠️ رصيده قليل' : 'شغّال ✅', off ? 'off' : '');
    $('cliq').textContent = S.req ? 'وافق على CliQ' : 'شحن CliQ 5';
    $('me').textContent = m(S.fee - S.giftUsed - S.spent); $('mex').textContent = S.n + ' مشوار · عمولة ' + m(S.fee) + ' · هدية كابتن ' + m(S.giftUsed) + ' · خصم زباين ' + m(S.spent);
  }
  function grid() {
    var g = $('g'); g.textContent = '';
    [['com', 'العمولة %'], ['cg', 'هدية الكابتن'], ['ug', 'هدية الزبون'], ['disc', 'خصم كل مشوار'], ['over', 'إذا الأجرة فوق'], ['min', 'بيوقف الكابتن تحت'], ['warn', 'تنبيه تحت']].forEach(function (x) {
      var s = document.createElement('span'); s.textContent = x[1]; g.appendChild(s); var i = document.createElement('input'); i.className = 'w'; i.inputMode = 'decimal'; i.value = P[x[0]]; i.setAttribute('aria-label', x[1]);
      i.oninput = function () { var n = parseFloat(i.value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/[٫,]/g, '.')); if (n >= 0) { P[x[0]] = n; reset(); } }; g.appendChild(i);
    });
  }
  $('km').oninput = paint; $('one').onclick = function () { $('msg').textContent = ''; ride(); paint(); }; $('ten').onclick = function () { $('msg').textContent = ''; for (var i = 0; i < 10 && ride(); i++); paint(); };
  $('cash').onclick = function () { S.due = r2(S.due + 5); $('msg').textContent = 'انشحن 5.00 كاش ✅'; paint(); };
  $('cliq').onclick = function () { if (!S.req) { S.req = 1; $('msg').textContent = 'الكابتن بعت طلب شحن برقم المرجع. الرصيد ما بيزيد لحد ما توافق إنت، بعد ما يبيّن المبلغ بالبنك.'; } else { S.req = 0; S.due = r2(S.due + 5); $('msg').textContent = 'وافقت، وانشحن 5.00 ✅'; } paint(); };
  $('rs').onclick = function () { P = Object.assign({}, D); grid(); reset(); };
  window.rrW = function () { return S; }; grid(); reset();
})();
