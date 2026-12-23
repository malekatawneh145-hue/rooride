// RooRide شحن: لصاحب التطبيق فقط. كل الفحوصات الحقيقية بالسيرفر (is_owner)، الشاشة بس بتعرض.
(function () {
  var sb = supabase.createClient('https://mdeelwztmnwrgvkuhtlr.supabase.co', 'sb_publishable_cjWSVroTHQaInEBMCcwkOQ_K4z619IJ', { auth: { storageKey: 'rr-topup-auth' } });
  var app = document.getElementById('app'), toastEl = document.getElementById('toast'), tt, PEND = 'rr_topup_pending', body, tab = 'charge';
  function h(tag, p) {
    var e = document.createElement(tag); p = p || {};
    Object.keys(p).forEach(function (k) { if (p[k] == null || p[k] === false) return; if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), p[k]); else if (k in e) e[k] = p[k]; else e.setAttribute(k, p[k]); });
    [].slice.call(arguments, 2).flat().forEach(function (c) { if (c != null && c !== false) e.append(c); }); return e;
  }
  function toast(t) { clearTimeout(tt); toastEl.textContent = t; toastEl.className = 'on'; tt = setTimeout(function () { toastEl.className = ''; }, 3500); }
  var E = { min_topup: 'المبلغ أقل من الحد الأدنى للشحن',  owner_only: 'هالتطبيق لصاحب التطبيق بس.', bad_amount: 'المبلغ لازم يكون بين قرش و500 دينار، وبخانتين بعد الفاصلة.', no_captain: 'هالكابتن مش موجود أو مش موافق عليه.', op_reused: 'هالعملية انسجلت من قبل بمبلغ ثاني. ابدأ من جديد.', code_used: 'الكود انصرف، ما بينلغى.' };
  function isNet(e) { return /fetch|network|timeout|load failed|abort/i.test((e && e.message) || '') || !navigator.onLine; }
  function err(e) { var m = (e && e.message) || ''; for (var k in E) if (m.indexOf(k) > -1) return E[k]; return isNet(e) ? 'ما في اتصال. تأكد من النت.' : 'صار خطأ. جرّب مرة ثانية.'; }
  async function rpc(n, a) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 15000);
    try { var r = await sb.rpc(n, a || {}).abortSignal(c.signal); if (r.error) throw r.error; return r.data; } finally { clearTimeout(t); }
  }
  // رقم زي 5 أو 5.25 أو ٥٫٢٥. غير هيك null
  function amount(s) { s = String(s).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[٫,]/g, '.').trim(); if (!/^\d{1,3}(\.\d{1,2})?$/.test(s)) return null; var n = Number(s); return n > 0 && n <= 500 ? n : null; }
  function uid() { return crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16); }); }
  function pend(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(PEND)); if (v) localStorage.setItem(PEND, JSON.stringify(v)); else localStorage.removeItem(PEND); } catch (e) {} return null; }
  function bal(n) { return h('span', { className: 'bal' + (n < 0 ? ' neg' : '') }, rrMoney(n)); }
  function busy(b, on, t) { b.disabled = on; b.textContent = t; }

  // ===== الدخول =====
  function login(msg) {
    var e = h('p', { className: 'err', role: 'alert' }, msg || ''), em = h('input', { className: 'in', type: 'email', placeholder: 'الإيميل', 'aria-label': 'الإيميل', autocomplete: 'username', dir: 'ltr' }), pw = h('input', { className: 'in', type: 'password', placeholder: 'كلمة السر', 'aria-label': 'كلمة السر', autocomplete: 'current-password', dir: 'ltr' }), b = h('button', { className: 'go' }, 'دخول');
    app.replaceChildren(h('form', { className: 'login', noValidate: true, onsubmit: async function (ev) {
      ev.preventDefault(); if (!em.value.trim() || !pw.value) { e.textContent = 'اكتب الإيميل وكلمة السر'; return; }
      busy(b, true, 'لحظة...'); e.textContent = '';
      var r = await sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value });
      if (r.error) { busy(b, false, 'دخول'); e.textContent = isNet(r.error) ? 'ما في اتصال. تأكد من النت.' : 'الإيميل أو كلمة السر غلط'; return; }
      gate();
    } }, h('img', { src: 'icon-192.png', alt: '' }), h('h1', {}, 'RooRide شحن'), h('p', { className: 'mut', style: 'margin:0' }, 'لصاحب التطبيق فقط'), em, pw, e, b));
  }
  function mfa(f) {
    var e = h('p', { className: 'err', role: 'alert' }), c = h('input', { className: 'in', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, placeholder: '6 أرقام', 'aria-label': 'رمز التحقق', style: 'text-align:center;font-size:26px;letter-spacing:6px', dir: 'ltr' }), b = h('button', { className: 'go' }, 'تأكيد');
    app.replaceChildren(h('form', { className: 'login', noValidate: true, onsubmit: async function (ev) {
      ev.preventDefault(); busy(b, true, 'لحظة...');
      var r = await sb.auth.mfa.challengeAndVerify({ factorId: f, code: c.value.replace(/[٠-٩]/g, function (x) { return x.charCodeAt(0) - 1632; }).trim() });
      if (r.error) { busy(b, false, 'تأكيد'); e.textContent = isNet(r.error) ? 'ما في اتصال. تأكد من النت.' : 'الرمز غلط. جرّب الرمز الجديد.'; c.value = ''; c.focus(); return; }
      gate();
    } }, h('h1', {}, 'رمز التحقق'), h('p', { className: 'mut', style: 'margin:0' }, 'افتح تطبيق المصادقة واكتب رمز RooRide'), c, e, b, h('button', { type: 'button', className: 'sec', onclick: out }, 'رجوع')));
    c.focus();
  }
  async function out() { await sb.auth.signOut({ scope: 'local' }); login(); }
  async function gate() {
    try {
      var s = await sb.auth.getSession(); if (!s.data.session) return login();
      var l = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (l.data && l.data.nextLevel === 'aal2' && l.data.currentLevel !== 'aal2') { var f = await sb.auth.mfa.listFactors(), t = f.data && f.data.totp && f.data.totp[0]; if (t) return mfa(t.id); }
      if (!(await rpc('is_owner'))) { await sb.auth.signOut({ scope: 'local' }); return login('هالحساب ما إله صلاحية على تطبيق الشحن'); }
      home();
    } catch (x) { app.replaceChildren(h('div', { className: 'login' }, h('h1', {}, 'ما قدرنا نفتح'), h('p', { className: 'err' }, err(x)), h('button', { className: 'go', onclick: gate }, 'جرّب كمان مرة'), h('button', { className: 'sec', onclick: out }, 'خروج'))); }
  }

  // ===== الرئيسية =====
  function home() {
    var nav = h('nav', { 'aria-label': 'الأقسام' });
    [['charge', 'شحن'], ['cliq', 'طلبات CliQ'], ['code', 'كود كليك'], ['log', 'السجل']].forEach(function (t) { nav.append(h('button', { type: 'button', 'data-t': t[0], onclick: function () { go(t[0]); } }, t[1])); });
    body = h('div', { className: 'body' });
    app.replaceChildren(h('header', {}, h('b', {}, 'RooRide شحن'), h('button', { type: 'button', onclick: out }, 'خروج')), nav, body); go(tab); count();
  }
  // عدد الطلبات المستنية على الزر. القاعدة القديمة ما فيها طلبات: القسم بيختفي
  function count() { rpc('topup_requests_list', { p_all: false }).then(function (r) { var b = app.querySelector('[data-t=cliq]'); if (b) b.textContent = 'طلبات CliQ' + (r.length ? ' · ' + r.length : ''); }, function (x) { var b = app.querySelector('[data-t=cliq]'); if (b && /topup_requests_list|PGRST202/.test(((x && x.code) || '') + ((x && x.message) || ''))) b.remove(); }); }
  function go(t) { tab = t; app.querySelectorAll('nav button').forEach(function (b) { if (b.dataset.t === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); ({ charge: find, cliq: cliq, code: codes, log: log })[t](); }
  function show() { body.replaceChildren.apply(body, [].slice.call(arguments).flat().filter(Boolean)); scrollTo(0, 0); }

  // عملية انبعتت وما وصل ردها: نفس الرقم بينعاد، فما بتنشحن مرتين
  function pendCard() {
    var p = pend(); if (!p) return null;
    var b = h('button', { type: 'button', className: 'go' }, 'تأكد منها هلأ'); b.onclick = function () { send(p, b); };
    return h('div', { className: 'card warn' }, h('b', {}, 'في عملية ما وصلنا ردها'), h('p', { style: 'margin:4px 0 12px' }, (p.kind === 'code' ? 'كود بقيمة ' : p.amount > 0 ? 'شحن ' : 'خصم ') + rrMoney(Math.abs(p.amount)) + ' د.أ' + (p.name ? ' · ' + p.name : '') + '. اضغط لنتأكد. ما رح تتسجّل مرتين.'), b);
  }
  // بترجّع true إذا في عملية معلّقة غير هاي، وبتعرض شاشة حسمها
  function blocked(op) {
    var q = pend(); if (!q || q.op === op) return false;
    show(pendCard(), h('p', { className: 'mut', style: 'text-align:center' }, 'لازم نتأكد منها قبل أي شحن أو كود جديد.')); return true;
  }
  var KNOWN = ['min_topup', 'owner_only', 'bad_amount', 'bad_op', 'no_captain', 'op_reused'], sending = false;
  async function send(p, b, e) {
    if (sending || blocked(p.op)) return; sending = true;
    var t = b.textContent; pend(p); busy(b, true, 'لحظة...'); if (e) e.textContent = '';
    try {
      if (p.kind === 'code') { var c = await rpc('topup_code_new', { p_op: p.op, p_amount: p.amount, p_note: p.note || null }); pend(null); codeDone(c); }
      else { var r = await rpc('topup_charge', { p_op: p.op, p_captain: p.captain, p_amount: p.amount, p_note: p.note || null }); pend(null); done(p, +r.balance); }
    } catch (x) {
      busy(b, false, t);
      // بس رفض صريح من القاعدة معناه إنها ما تسجّلت. أي إشي ثاني (نت، 502، جلسة خلصت) بتضل معلّقة
      var no = KNOWN.some(function (k) { return ((x && x.message) || '').indexOf(k) > -1; });
      if (no) { pend(null); if (e) e.textContent = err(x); else { toast(err(x)); go(tab); } }
      else if (e) e.textContent = 'ما وصلنا رد. اضغط كمان مرة، ما رح تنشحن مرتين.'; else toast('ما وصلنا رد. جرّب كمان مرة.');
    } finally { sending = false; }
  }

  // ===== شحن مباشر =====
  function find() {
    if (blocked()) return;
    var list = h('div', { style: 'display:grid;gap:10px' }), tm, n = 0;
    async function load(q) {
      var me = ++n; list.setAttribute('aria-busy', 'true');
      try {
        var r = await rpc('topup_captains', { p_q: q }); if (me !== n) return;
        list.replaceChildren.apply(list, r.length ? r.map(function (c) {
          return h('button', { type: 'button', className: 'card cap', onclick: function () { form(c); } }, h('span', {}, h('b', {}, c.name || 'كابتن'), h('span', { className: 'mut' }, h('bdi', { dir: 'ltr' }, c.phone || ''), c.car_type && ' · ' + c.car_type, c.plate && ' · ', c.plate && h('bdi', { dir: 'ltr' }, c.plate), (c.approval === 'suspended' ? ' · موقوف' : ''))), bal(+c.balance));
        }) : [h('p', { className: 'mut', style: 'text-align:center;padding:24px 0' }, q ? 'ما لقينا كابتن بهالاسم أو الرقم' : 'لسا ما في كباتن موافق عليهم')]);
      } catch (x) { if (me === n) list.replaceChildren(h('p', { className: 'err' }, err(x)), h('button', { type: 'button', className: 'sec', onclick: function () { load(q); } }, 'جرّب كمان مرة')); }
      list.removeAttribute('aria-busy');
    }
    show(h('h1', {}, 'لمين بدك تشحن؟'), h('input', { className: 'in', type: 'search', placeholder: 'رقم الموبايل أو الاسم أو اللوحة', 'aria-label': 'ابحث عن كابتن', oninput: function (e) { clearTimeout(tm); var v = e.target.value; tm = setTimeout(function () { load(v); }, 300); } }), list); load('');
  }
  function form(c, minus) {
    if (blocked()) return;
    var e = h('p', { className: 'err', role: 'alert' }), a = h('input', { className: 'in amt', inputMode: 'decimal', placeholder: '0.00', oninput: function () { e.textContent = ''; }, 'aria-label': 'المبلغ بالدينار', autocomplete: 'off' }), n = minus && h('input', { className: 'in', placeholder: 'سبب الخصم', 'aria-label': 'سبب الخصم', maxLength: 100 });
    show(h('div', { className: 'card cap' }, h('span', {}, h('b', {}, c.name || 'كابتن'), h('span', { className: 'mut' }, h('bdi', { dir: 'ltr' }, c.phone || ''), c.car_type && ' · ' + c.car_type, c.plate && ' · ', c.plate && h('bdi', { dir: 'ltr' }, c.plate))), bal(+c.balance)),
      h('h1', {}, minus ? 'قديش بدك تخصم؟' : 'قديش دفعلك؟'), a,
      !minus && h('div', { className: 'quick' }, [5, 10, 20, 50].map(function (v) { return h('button', { type: 'button', onclick: function () { a.value = v; e.textContent = ''; } }, String(v)); })), n, e,
      h('button', { type: 'button', className: 'go', onclick: function () { var v = amount(a.value); if (!v) { e.textContent = E.bad_amount; return; } if (minus && !n.value.trim()) { e.textContent = 'اكتب سبب الخصم'; return; } confirm(c, minus ? -v : v, n && n.value.trim()); } }, 'التالي'),
      h('div', { className: 'two' }, h('button', { type: 'button', className: 'sec', onclick: find }, 'رجوع'), !minus ? h('button', { type: 'button', className: 'sec', onclick: function () { form(c, true); } }, 'خصم لتصحيح غلط') : h('button', { type: 'button', className: 'sec', onclick: function () { form(c); } }, 'رجوع للشحن')));
    a.focus();
  }
  function confirm(c, v, note) {
    if (blocked()) return;
    var e = h('p', { className: 'err', role: 'alert' }), b = h('button', { type: 'button', className: 'go' }, v > 0 ? 'أكيد، اشحن' : 'أكيد، اخصم'), p = { kind: 'charge', op: uid(), captain: c.captain_id, amount: v, note: note, name: c.name, old: +c.balance };
    b.onclick = function () { send(p, b, e); };
    show(h('div', { className: 'card done' }, h('div', { className: 'mut' }, v > 0 ? 'شحن لـ' : 'خصم من'), h('h1', {}, c.name || 'كابتن'), h('div', { className: 'mut' }, h('bdi', { dir: 'ltr' }, c.phone || '')), h('div', { className: 'big' + (v < 0 ? ' neg' : ''), style: 'margin:14px 0 2px' }, rrMoney(v)), h('div', { className: 'mut' }, 'دينار أردني' + (note ? ' · ' + note : '')), h('p', { style: 'margin:14px 0 0' }, 'الرصيد بيصير ', bal(rr2(+c.balance + v)))), e, b, h('button', { type: 'button', className: 'sec', onclick: function () { form(c, v < 0); } }, 'رجوع'));
  }
  function done(p, b) {
    show(h('div', { className: 'card done', role: 'status' }, h('div', { className: 'tick', 'aria-hidden': 'true' }, '✓'), h('h1', {}, p.amount > 0 ? 'انشحن' : 'انخصم'), h('div', { className: 'big' }, rrMoney(p.amount)), h('div', { className: 'mut' }, 'دينار · ' + (p.name || '')), h('p', { style: 'margin:16px 0 0' }, 'رصيده الجديد ', bal(b))), h('button', { type: 'button', className: 'go', onclick: find }, 'شحن لكابتن ثاني'), h('button', { type: 'button', className: 'sec', onclick: function () { go('log'); } }, 'السجل'));
  }

  // ===== كود كليك =====
  function codes() {
    if (blocked()) return;
    var e = h('p', { className: 'err', role: 'alert' }), a = h('input', { className: 'in amt', inputMode: 'decimal', placeholder: '0.00', oninput: function () { e.textContent = ''; }, 'aria-label': 'قيمة الكود بالدينار', autocomplete: 'off' }), n = h('input', { className: 'in', placeholder: 'اسم اللي حوّل (اختياري)', 'aria-label': 'اسم اللي حوّل', maxLength: 80 }), b = h('button', { type: 'button', className: 'go' }, 'اعمل الكود'), op = null, last = null;
    b.onclick = function () { var v = amount(a.value); if (!v) { e.textContent = E.bad_amount; return; } var k = v + '|' + n.value.trim(); if (k !== last) { op = uid(); last = k; } send({ kind: 'code', op: op, amount: v, note: n.value.trim() ? 'كليك · ' + n.value.trim() : null }, b, e); };
    show(h('h1', {}, 'كود لواحد حوّلك كليك'), h('p', { className: 'mut', style: 'margin:0' }, 'تأكد إن الحوالة وصلت أول. الكود بينصرف مرة وحدة، وبيخلص بعد 7 أيام.'), a, h('div', { className: 'quick' }, [5, 10, 20, 50].map(function (v) { return h('button', { type: 'button', onclick: function () { a.value = v; e.textContent = ''; } }, String(v)); })), n, e, b);
  }
  function codeDone(c) {
    var msg = 'كود شحن RooRide بقيمة ' + rrMoney(c.amount) + ' دينار:\n' + c.code + '\nافتح تطبيق الكابتن ← المحفظة ← عندك كود شحن؟ واكتبه. بينصرف مرة وحدة وبيخلص بعد 7 أيام.';
    show(h('div', { className: 'card done', role: 'status' }, h('div', { className: 'mut' }, 'كود بقيمة ' + rrMoney(c.amount) + ' دينار'), h('div', { className: 'code', style: 'margin-top:12px' }, c.code)),
      h('button', { type: 'button', className: 'go', onclick: function () { window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank'); } }, 'ابعته واتساب'),
      h('button', { type: 'button', className: 'sec', onclick: async function () { try { await navigator.clipboard.writeText(c.code); toast('انتسخ الكود'); } catch (x) { toast('اضغط طويل على الكود لتنسخه'); } } }, 'نسخ الكود'), h('button', { type: 'button', className: 'sec', onclick: codes }, 'كود جديد'));
  }

  // ===== طلبات CliQ من الكباتن =====
  function cliq(all) {
    var box = h('div', { style: 'display:grid;gap:12px' }, h('p', { className: 'mut' }, 'لحظة...')), ST = { pending: 'بانتظارك', approved: 'انقبل', rejected: 'انرفض' };
    show(h('h1', {}, 'طلبات شحن CliQ'), h('p', { className: 'mut', style: 'margin:0' }, 'اقبل بس بعد ما تشوف المبلغ ورقم المرجع بحساب البنك. لا تعتمد على صورة.'), box, h('button', { type: 'button', className: 'sec', onclick: function () { cliq(!all); } }, all ? 'اللي بانتظاري بس' : 'كل الطلبات'));
    rpc('topup_requests_list', { p_all: !!all }).then(function (r) {
      box.replaceChildren.apply(box, r.length ? r.map(function (q) {
        var e = h('p', { className: 'err', role: 'alert' }), ok = h('button', { type: 'button', className: 'go' }, 'وصل المبلغ، اشحن'), no = h('button', { type: 'button', className: 'sec', style: 'margin-top:10px' }, 'ما وصل، ارفض'), sure = 0;
        async function decide(v, b) {
          if (sure !== b) { sure = b; e.textContent = v ? 'أكيد شفت ' + rrMoney(q.amount) + ' ومرجع ' + q.ref + ' بالبنك؟ اضغط كمان مرة.' : 'اضغط كمان مرة لترفض.'; return; }
          ok.disabled = no.disabled = true; e.textContent = '';
          try { var d = await rpc('topup_request_decide', { p_id: q.id, p_ok: v, p_note: v ? null : 'المبلغ ما بيّن بحسابنا. تأكد من رقم المرجع' }); toast(v ? 'انشحن. رصيده هلأ ' + rrMoney(+d.balance) : 'انرفض'); cliq(all); count(); }
          catch (x) { ok.disabled = no.disabled = false; sure = 0; e.textContent = /already_decided/.test((x && x.message) || '') ? 'هالطلب انحسم قبل. حدّث الصفحة.' : KNOWN.some(function (k) { return ((x && x.message) || '').indexOf(k) > -1; }) ? err(x) : 'ما وصلنا رد. اضغط كمان مرة، ما رح تنشحن مرتين.'; }
        }
        ok.onclick = function () { decide(true, ok); }; no.onclick = function () { decide(false, no); };
        return h('div', { className: 'card' }, h('div', { style: 'display:flex;justify-content:space-between;gap:10px' }, h('b', {}, q.name || 'كابتن'), h('b', { style: 'font-size:22px' }, rrMoney(q.amount))), h('div', { className: 'mut' }, 'المرجع: ', h('bdi', { dir: 'ltr', style: 'font-weight:800' }, q.ref)), h('div', { className: 'mut' }, h('bdi', { dir: 'ltr' }, q.phone || ''), ' · رصيده ' + rrMoney(+q.balance) + ' · ' + new Date(q.created_at).toLocaleString('ar-JO-u-nu-latn', { timeZone: 'Asia/Amman', dateStyle: 'short', timeStyle: 'short' })),
          q.status === 'pending' ? [e, ok, no] : h('div', { className: 'mut' }, ST[q.status] + (q.note ? ' · ' + q.note : '')));
      }) : [h('p', { className: 'mut', style: 'text-align:center;padding:24px 0' }, 'ما في طلبات')]);
    }, function (x) { box.replaceChildren(h('p', { className: 'err' }, err(x)), h('button', { type: 'button', className: 'sec', onclick: function () { cliq(all); } }, 'جرّب كمان مرة')); });
  }

  // ===== السجل =====
  function log(day) {
    var K = { topup: 'شحن مباشر', adjust: 'خصم', code: 'كود كليك' }, S = { open: 'لسا ما انصرف', used: 'انصرف', cancelled: 'ملغي', expired: 'خلصت مدته' }, today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Amman' });
    day = day || today; var box = h('div', { style: 'display:grid;gap:12px' }, h('p', { className: 'mut' }, 'لحظة...'));
    show(h('div', { className: 'day' }, h('input', { className: 'in', type: 'date', value: day, max: today, 'aria-label': 'اليوم', onchange: function (e) { log(e.target.value || today); } }), day !== today && h('button', { type: 'button', className: 'lnk', onclick: function () { log(); } }, 'اليوم')), box);
    rpc('topup_log', { p_day: day }).then(function (r) {
      box.replaceChildren(h('div', { className: 'card done', style: 'padding:18px' }, h('div', { className: 'mut' }, day === today ? 'مجموع اليوم' : 'المجموع'), h('div', { className: 'big' }, rrMoney(rr2(+r.charged + +r.coded - +r.deducted))), h('div', { className: 'mut' }, 'دينار')),
        h('div', { className: 'sum' }, [['شحن مباشر', r.charged], ['أكواد كليك', r.coded], ['خصم', r.deducted]].map(function (x) { return h('div', { className: 'card' }, h('b', {}, rrMoney(x[1])), h('span', { className: 'mut' }, x[0])); })),
        r.items.length ? h('div', { className: 'card', style: 'padding-block:4px' }, r.items.map(function (i) {
          return h('div', { className: 'it' }, h('span', {}, h('b', {}, i.name || (i.kind === 'code' ? 'كود ' : 'كابتن')), i.code && h('span', { className: 'mut' }, h('bdi', { dir: 'ltr' }, i.code), ' '), h('span', { className: 'mut' }, K[i.kind] + ' · ' + new Date(i.at).toLocaleTimeString('ar-JO-u-nu-latn', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Amman' }) + (i.kind !== 'topup' && i.note ? ' · ' + i.note : '')),
            i.state && h('div', {}, h('span', { className: 'tag ' + i.state }, S[i.state]), i.state === 'open' && h('button', { type: 'button', className: 'lnk', onclick: function (ev) { var b = ev.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'أكيد؟ اضغط كمان مرة'; return; } b.disabled = true; rpc('topup_code_cancel', { p_code: i.code }).then(function () { toast('انلغى الكود'); log(day); }, function (x) { toast(err(x)); log(day); }); } }, 'إلغاء الكود'))), bal(+i.amount));
        })) : h('p', { className: 'mut', style: 'text-align:center;padding:20px 0' }, 'ما في عمليات بهاليوم'));
    }, function (x) { box.replaceChildren(h('p', { className: 'err' }, err(x)), h('button', { type: 'button', className: 'sec', onclick: function () { log(day); } }, 'جرّب كمان مرة')); });
  }
  gate();
})();
