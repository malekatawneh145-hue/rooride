// كلام الشاشات اللي عدّله المدير: منبدّل النص المطابق بالكامل بس. محفوظ بالموبايل، فبيطلع من أول رسمة
(function () {
  var M = {}, KEY = 'rr_txt', on = false, en = window.ylLang === 'en', AT = ['placeholder', 'aria-label', 'title'];
  try { M = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  // للنصوص اللي فيها كلمات متغيّرة (رسالة الدعوة)
  window.rrTxt = function (k, def, vars) { var s = !en && M[k] || def; for (var v in vars || {}) s = s.split('{' + v + '}').join(vars[v]); return s; };
  if (en) return;
  // حماية: إذا كود ثاني عم يرجّع نفس السطر ورانا، منتركه إله. ولا مرة بيعلّق التطبيق
  var C = new WeakMap();
  function calm(e) { var t = Date.now(), c = C.get(e); if (!c || (!c.off && t - c.t > 1000)) C.set(e, c = { t: t, n: 0 }); if (++c.n > 5) c.off = true; return !c.off; }
  function node(n) {
    var cur = n.nodeValue; if (!cur) return;
    var src = n._rrN === cur ? n._rrO : cur, t = src.trim(); if (!t || t.length > 120) return;
    var to = M['ui.' + t], p = n.parentElement; if (to == null && n._rrN == null) return;
    if (p && p.closest('script,style,textarea,#ylChat .m,.sw,[data-nolang]')) return;
    var v = to == null ? src : src.replace(t, function () { return to; }); n._rrO = src; n._rrN = v; if (v !== cur && calm(p || n)) n.nodeValue = v;
  }
  function attrs(e) { AT.forEach(function (a) { var cur = e.getAttribute(a); if (!cur) return; var o = e._rrA || (e._rrA = {}), src = o[a] && o[a][1] === cur ? o[a][0] : cur, to = M['ui.' + src.trim()]; if (to == null && !o[a]) return; var v = to == null ? src : to; o[a] = [src, v]; if (v !== cur && calm(e)) e.setAttribute(a, v); }); }
  function walk(r) {
    if (r.nodeType === 3) return node(r); if (r.nodeType !== 1) return;
    var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) node(n);
    attrs(r); r.querySelectorAll('[placeholder],[aria-label],[title]').forEach(attrs);
  }
  function start() {
    if (!on) { on = true; new MutationObserver(function (L) { L.forEach(function (m) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') node(m.target); else attrs(m.target); }); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT }); }
    walk(document.documentElement);
  }
  if (Object.keys(M).length) start();
  var last = 0;
  async function load() {
    if (Date.now() - last < 60000) return; last = Date.now();
    try {
      var r = await sb.rpc('app_texts_ui'); if (r.error || !r.data) return; var s = JSON.stringify(r.data); if (s === JSON.stringify(M)) return;
      M = r.data; try { localStorage.setItem(KEY, s); } catch (e) {} start(); var c = document.createComment(''); document.body.append(c); c.remove(); // زر السحب عند الكابتن بيعيد قراءة نصه
    } catch (e) {}
  }
  var n = 0, w = setInterval(function () { if (window.sb && sb.rpc) { clearInterval(w); load(); document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); }); } else if (++n > 60) clearInterval(w); }, 500);
})();
