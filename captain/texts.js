// نصوص التطبيق: المدير بيعدّل الكلام من هون، والأصلي بيضل محفوظ وبيرجع بكبسة
// [المفتاح، وين بيطلع، النص الأصلي، أطول حد (كلام شاشة) أو نص الإشعار]
window.rrTextList = {
  passenger: [
    ['إشعارات الزبون', [
      ['push.coming', 'لما كابتن يقبل الطلب', 'لقينالك كابتن 🚕', '{الكابتن} جاي عليك'],
      ['push.arrived', 'لما الكابتن يوصل', 'الكابتن وصل 📍', 'الكابتن ناطرك بمكانك'],
      ['push.nobody', 'لما ما حدا يقبل الطلب', 'ما لقينا كابتن فاضي', 'كل الكباتن القريبين مشغولين هلأ. جرّب اطلب كمان مرة.'],
      ['push.cap_cancel', 'لما الكابتن يلغي', 'انلغت الرحلة', 'الكابتن ما قدر يكمّل. فيك تطلب سيارة تانية.']
    ]],
    ['الشاشة الرئيسية', [['ui', 'خانة الوجهة', 'إلى أين تريد الذهاب؟', 28], ['ui', 'الزر الأحمر', 'اطلب سيارة', 22]]],
    ['شاشة الوجهة', [['ui', 'العنوان فوق', 'الوجهة', 20], ['ui', 'زر الخريطة', 'اختار من الخريطة', 20], ['ui', 'تحت زر الخريطة', 'حدد الموقع بدقة', 18], ['ui', 'زر بدون وجهة', 'بدون وجهة', 18], ['ui', 'تحت البيت والشغل', 'أضف المكان', 14], ['ui', 'عنوان القائمة', 'آخر الأماكن', 28]]],
    ['تفاصيل الرحلة والطلب', [['ui', 'خانة الكود', 'عندك كود خصم؟', 28], ['ui', 'بعد ما ينقبل الكود', 'تم تطبيق كود الخصم', 28], ['ui', 'الزر الأحمر', 'تأكيد الطلب', 22], ['ui', 'وهو بيستنى', 'عم ندوّر على كابتن...', 28], ['ui', 'تحتها', 'بعتنا طلبك لأقرب الكباتن', 45], ['ui', 'لما ينقبل الطلب', 'لقينالك كابتن', 20]]]
  ],
  captain: [
    ['إشعارات الكابتن', [
      ['push.order', 'طلب جديد', 'طلب جديد 🚕', 'من {من} لـ {إلى} · {السعر}'],
      ['push.order_open', 'طلب جديد بدون وجهة', 'طلب جديد 🚕', 'من {من} · بدون وجهة (بالعداد)'],
      ['push.cust_cancel', 'لما الزبون يلغي', 'انلغت الرحلة', 'رحلة {من} انلغت، لا تكمّل عليها.'],
      ['push.approved', 'لما تقبله الإدارة', 'تم قبولك ككابتن ✅', 'بلّش الشغل الآن. افتح التطبيق واستقبل الطلبات.'],
      ['push.docs', 'لما أوراقه بدها تصليح', 'أوراقك بدها تصليح', '{السبب}افتح التطبيق وابعتها من جديد.']
    ]],
    ['أزرار الرحلة', [['ui', 'لما يجيه طلب', 'اسحب: قبول الرحلة', 24], ['ui', 'لما يوصل للزبون', 'اسحب: وصلت للزبون', 24], ['ui', 'لما يركب الزبون', 'اسحب: بدء الرحلة', 24], ['ui', 'آخر الرحلة', 'اسحب: إنهاء الرحلة', 24], ['ui', 'وهو بيستنى طلبات', 'بانتظار طلبات قريبة، ورح يرن أول ما يجيك طلب.', 70]]]
  ],
  invite: [
    ['ادعُ أصحابك', [['ui', 'اسم الصفحة', 'ادعُ أصحابك', 20], ['invite.text', 'الشرح فوق الكود', 'ابعت كودك لأصحابك. صاحبك بياخد خصم على أول رحلة، وإنت بتاخد خصم لما يخلّص رحلته الأولى.'], ['ui', 'زر المشاركة', 'شارك كودي', 20], ['invite.share', 'الرسالة اللي بتنبعت للصاحب', 'جرّب RooRide، وادخل كود الدعوة {الكود} من القائمة ← "ادعُ أصحابك" وبتاخد خصم {النسبة}% على أول رحلة']]]
  ]
};
window.rrTexts = async function (sb, root, h, ask) {
  var cur = {}, tab = 'passenger', q = '', open = null;
  var EX = { 'الكابتن': 'أحمد', 'من': 'شارع الجامعة', 'إلى': 'مجمع عمّان', 'السعر': '1.85 د.أ', 'السبب': 'السبب: الصورة مش واضحة. ', 'الكود': 'ROO123', 'النسبة': '20' };
  var vars = function (s) { return (s.match(/\{[^{}]*\}/g) || []).filter(function (x, i, a) { return a.indexOf(x) === i; }); };
  var ex = function (s) { return s.replace(/\{([^{}]*)\}/g, function (m, k) { return EX[k] || m; }); };
  var top = h('div', null, 'seg3', root), sr = h('input', null, null, root), list = h('div', null, null, root);
  sr.type = 'search'; sr.placeholder = 'دوّر على كلمة...'; sr.setAttribute('aria-label', sr.placeholder); sr.oninput = function () { q = sr.value.trim(); draw(); };
  var B = {}; [['passenger', 'الزبون'], ['captain', 'الكابتن'], ['invite', 'الدعوة']].forEach(function (x) { var b = B[x[0]] = h('button', x[1], null, top); b.type = 'button'; b.onclick = function () { tab = x[0]; open = null; draw(); }; });
  // كل بند: خانة وحدة (كلام شاشة) أو خانتين (عنوان الإشعار ونصه)
  function parts(x) { return typeof x[3] === 'string' ? [[x[0] + '.t', x[2], 'العنوان', 45], [x[0] + '.b', x[3], 'النص', 180]] : [[x[0] === 'ui' ? 'ui.' + x[2] : x[0], x[2], '', x[3] || 300]]; }
  function one(s) { return s.replace(/\s+/g, ' ').trim(); }
  function val(p) { return cur[p[0]] != null ? cur[p[0]] : p[1]; }
  function draw() {
    Object.keys(B).forEach(function (k) { B[k].setAttribute('aria-pressed', String(k === tab && !q)); }); list.innerHTML = ''; var n = 0;
    Object.keys(rrTextList).forEach(function (t) { if (!q && t !== tab) return; rrTextList[t].forEach(function (g) {
      var it = g[1].filter(function (x) { return !q || (x[1] + ' ' + parts(x).map(val).join(' ')).indexOf(q) >= 0; }); if (!it.length) return; n += it.length;
      h('h3', g[0], null, list); it.forEach(function (x) { item(x, h('div', null, 'card txi', list)); });
    }); });
    if (!n) h('p', 'ما في كلام فيه هالكلمة', 'mut', list);
  }
  function item(x, c) {
    var P = parts(x), id = P[0][0], ch = P.some(function (p) { return cur[p[0]] != null; });
    var b = h('button', null, 'txh', c); b.type = 'button'; b.setAttribute('aria-expanded', String(open === id));
    var s = h('span', null, null, b); h('small', x[1] + (ch ? ' · معدّل' : ''), ch ? 'chg' : null, s); P.forEach(function (p, i) { h(i || P.length < 2 ? 'span' : 'b', ex(val(p)), 'tx', s); }); h('i', '✎', null, b);
    b.onclick = function () { open = open === id ? null : id; draw(); };
    if (open !== id) return;
    var f = h('div', null, 'txf', c), I = P.map(function (p) {
      if (p[2]) h('label', p[2], 'f', f); var e = document.createElement('textarea'); e.value = val(p); e.maxLength = p[3]; e.rows = p[3] > 60 ? 3 : 1; e.setAttribute('aria-label', p[2] || x[1]); f.appendChild(e);
      var V = vars(p[1]); if (V.length) h('p', 'خلّي هدول متل ما هم، لأنهم بيتغيّروا لحالهم: ' + V.join(' '), 'mut', f); e.onkeydown = function (k) { if (k.key === 'Enter') k.preventDefault(); }; e.oninput = live; return e; });
    h('small', 'هيك بيطلع:', 'mut', f); var pv = h('div', null, 'txp', f), er = h('p', '', 'txe', f), row = h('div', null, 'row', f), sv = h('button', 'حفظ', 'p', row), rs = h('button', 'رجّع الأصلي', null, row); rs.type = sv.type = 'button'; rs.disabled = !ch;
    function bad() { for (var i = 0; i < P.length; i++) { var v = one(I[i].value), A = vars(P[i][1]), N = vars(v); if (!v) return 'ما بيصير تضل فاضية'; for (var k = 0; k < A.length; k++) if (N.indexOf(A[k]) < 0) return 'ناقص ' + A[k] + '. رجّعها بالنص'; for (k = 0; k < N.length; k++) if (A.indexOf(N[k]) < 0) return N[k] + ' مش معروفة، شيلها'; } return ''; }
    function live() { pv.innerHTML = ''; I.forEach(function (e, i) { h(i || I.length < 2 ? 'span' : 'b', ex(e.value), null, pv); }); er.textContent = bad(); sv.disabled = !!er.textContent || !I.some(function (e, i) { return one(e.value) !== val(P[i]); }); }
    async function put(get) { sv.disabled = rs.disabled = true; for (var i = 0; i < P.length; i++) { var v = get(i), r = await sb.rpc('app_text_set', { p_key: P[i][0], p_val: v }); if (r.error) { er.textContent = 'ما انحفظ، جرّب كمان مرة'; sv.disabled = false; rs.disabled = !ch; return; } if (v == null) delete cur[P[i][0]]; else cur[P[i][0]] = v; } open = null; draw(); if (window.ylToast) ylToast('انحفظ ✅'); }
    sv.onclick = function () { put(function (i) { var v = one(I[i].value); return v === P[i][1] ? null : v; }); };
    rs.onclick = async function () { if (await ask('ترجّع الكلام الأصلي؟')) put(function () { return null; }); };
    live();
  }
  var r = await sb.rpc('app_texts_all'); if (r.error) throw r.error; cur = r.data || {}; draw();
};
