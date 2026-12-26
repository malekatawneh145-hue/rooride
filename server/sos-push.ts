// Edge Function: إشعار Web Push لبلاغات الطوارئ (مستقلة عن push الأساسية)
// بتنادى من DB trigger (AFTER INSERT على sos_reports) أو من زر التجربة باللوحة
// بلا اسم، بلا رقم، بلا موقع
const env = (k: string) => Deno.env.get(k) || '';
function svcHeaders(): Record<string, string> {
  let key = env('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!key) { try { key = Object.values(JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}'))[0] as string || ''; } catch { /* */ } }
  return key.startsWith('eyJ') ? { apikey: key, authorization: 'Bearer ' + key } : { apikey: key };
}
async function rpc(fn: string, args: unknown, headers: Record<string, string>) {
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(args) });
  const t = await r.text(), d = t ? JSON.parse(t) : null;
  if (!r.ok) throw new Error(d?.message || 'db ' + r.status);
  return d;
}
// Web Push crypto (RFC 8291 / aes128gcm + VAPID ES256)
const te = new TextEncoder();
type Bytes = Uint8Array<ArrayBuffer>;
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string): Bytes => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const cat = (...a: Uint8Array[]): Bytes => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; };
async function hkdf(salt: Bytes, ikm: Bytes, info: Bytes, len: number): Promise<Bytes> {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
async function encrypt(msg: string, p256dh: string, auth: string): Promise<Bytes> {
  const ua = unb64(p256dh), salt = crypto.getRandomValues(new Uint8Array(16));
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) as CryptoKeyPair;
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, kp.privateKey, 256));
  const ikm = await hkdf(unb64(auth), shared, cat(te.encode('WebPush: info\0'), ua, pub), 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const iv = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, cat(te.encode(msg), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, ct);
}
async function vapid(endpoint: string): Promise<string> {
  const pub = unb64(env('VAPID_PUBLIC'));
  const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), d: env('VAPID_PRIVATE') },
    { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const head = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://malekatawneh145-hue.github.io/rooride/' })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(head + '.' + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${env('VAPID_PUBLIC')}`;
}

type Sub = { id: number; endpoint: string; p256dh: string; auth: string };
async function sendPush(sub: Sub, tag: string, test: boolean): Promise<'ok' | 'dead' | 'fail'> {
  try {
    const payload = JSON.stringify({
      title: test ? 'تجربة إشعار' : '🚨 بلاغ طوارئ',
      body: test ? 'هاد إشعار تجربة، الإشعارات شغّالة' : 'بلاغ طوارئ جديد، افتح اللوحة',
      tag, url: 'admin.html', requireInteraction: !test
    });
    const r = await fetch(sub.endpoint, { method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { authorization: await vapid(sub.endpoint), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'high' },
      body: await encrypt(payload, sub.p256dh, sub.auth) });
    await r.body?.cancel();
    return r.ok ? 'ok' : r.status === 404 || r.status === 410 ? 'dead' : 'fail';
  } catch (e) { console.error('sos push', (e as Error).message); return 'fail'; }
}

Deno.serve(async (req) => {
  const allowed = new Set(['https://malekatawneh145-hue.github.io', 'https://rooridejo.com', 'https://admin.rooridejo.com']);
  const origin = req.headers.get('origin') || '';
  const acao = allowed.has(origin) ? origin : '';
  const cors: Record<string, string> = { 'access-control-allow-headers': 'authorization, x-client-info, apikey, content-type, x-sos-secret', 'access-control-allow-methods': 'POST', vary: 'origin' };
  if (acao) cors['access-control-allow-origin'] = acao;
  const out = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...cors, 'content-type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return out({ error: 'method' }, 405);

  const b = await req.json().catch(() => ({}));
  const svc = svcHeaders();

  const secret = req.headers.get('x-sos-secret');
  if (secret !== null) {
    const expected = env('SOS_PUSH_SECRET');
    if (!expected || secret !== expected) return out({ error: 'forbidden' }, 403);
    const subs: Sub[] = await rpc('sos_push_subs', {}, svc);
    if (!subs || !subs.length) {
      await rpc('sos_push_log', { p_msg: 'ما في أدمن مشترك بالإشعارات' }, svc).catch(() => {});
      return out({ sent: 0, dead: 0, failed: 0, no_admin: true });
    }
    const tag = 'sos-' + (b.sos_id || Date.now());
    let sent = 0, dead = 0, failed = 0;
    const deadIds: number[] = [];
    for (const s of subs) {
      const r = await sendPush(s, tag, false);
      if (r === 'ok') sent++;
      else if (r === 'dead') { dead++; deadIds.push(s.id); }
      else failed++;
    }
    if (deadIds.length) await rpc('push_drop_dead', { p_ids: deadIds }, svc).catch(() => {});
    if (!sent && failed) await rpc('sos_push_log', { p_msg: 'فشل إرسال الإشعار لكل الأدمنز (' + subs.length + ')' }, svc).catch(() => {});
    return out({ sent, dead, failed });
  }

  if (b.test) {
    try {
      const uid = await rpc('sos_push_test_check', {}, { apikey: req.headers.get('apikey') || '', authorization: req.headers.get('authorization') || '' });
      if (!uid) return out({ error: 'not admin' }, 403);
      const subs: Sub[] = await rpc('sos_push_my_sub', { p_uid: uid }, svc);
      if (!subs || !subs.length) return out({ error: 'لازم تفعّل الإشعارات أول' }, 400);
      const r = await sendPush(subs[0], 'sos-test-' + Date.now(), true);
      return out({ result: r });
    } catch (e) { return out({ error: (e as Error).message }, 400); }
  }

  return out({ error: 'bad request' }, 400);
});
