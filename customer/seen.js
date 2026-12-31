// "التطبيق مفتوح هلأ": نبضة كل كم ثانية وهو ظاهر، وخبر فوري لما ينزل أو يتسكّر. نفس الملف بالتطبيقات الأربعة
// ما بينبعت غير اسم التطبيق. إذا فشلت، ما بيصير إشي
window.rrSeen = function (sb, app) {
  var t = 0, up = false, tok = '', wait = 12, busy = false;
  sb.auth.onAuthStateChange(function (e, s) { tok = (s && s.access_token) || ''; if (!tok) { up = false; clearTimeout(t); } else if (!up) beat(); });
  function next(s) { clearTimeout(t); t = setTimeout(beat, s * 1000); }
  async function beat() {
    if (document.hidden || busy) return; busy = true;
    try {
      if (!tok) { var s = await sb.auth.getSession(); tok = (s.data.session && s.data.session.access_token) || ''; }
      if (tok) { var r = await sb.rpc('ping_app', { p_app: app }); if (r.error) wait = /PGRST202|could not find/i.test((r.error.code || '') + ' ' + r.error.message) ? 600 : 30; else { wait = +r.data || 12; up = true; if (document.hidden) bye(); } }
      else wait = 20;
    } catch (e) { wait = 20; }
    busy = false; if (!document.hidden) next(wait);
  }
  function bye() {
    clearTimeout(t); if (!up || !tok) return; up = false;
    try { fetch(sb.supabaseUrl + '/rest/v1/rpc/ping_app', { method: 'POST', keepalive: true, headers: { apikey: sb.supabaseKey, authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify({ p_app: app, p_open: false }) }).catch(function () {}); } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) bye(); else beat(); });
  window.addEventListener('pagehide', bye);
  beat();
};
(function () {
  var me = document.currentScript, app = me && me.getAttribute('data-app'), n = 0; if (!app) return;
  var w = setInterval(function () { if (window.sb && sb.auth) { clearInterval(w); rrSeen(sb, app); } else if (++n > 60) clearInterval(w); }, 500);
})();
