/**
 * ฉ.ส. 35 — ส่งแจ้งเตือนแชทเข้ามือถือที่ปิดแอพอยู่ (คู่กับ supabase/live_chat.sql)
 * ตั้ง verify_jwt = false เพราะฟังก์ชันตรวจบัตรผ่านของผู้ส่งเองใน chs35_push_due
 * ข้อความเข้ารหัสตาม RFC 8291 บริการของ Google/Apple อ่านไม่ได้ และบอกแค่ว่าใครส่งในห้องไหน ไม่ส่งเนื้อข้อความ
 */
const enc = new TextEncoder();
const cat = (...a: Uint8Array[]) => {
  const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of a) out.set(x, i), (i += x.length);
  return out;
};
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, len * 8));
}

export async function encrypt(text: string, p256dh: string, auth: string) {
  const theirs = un64(p256dh);
  const pair = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])) as CryptoKeyPair;
  const mine = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const pub = await crypto.subtle.importKey('raw', theirs, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, pair.privateKey, 256));
  const ikm = await hkdf(un64(auth), shared, cat(enc.encode('WebPush: info\0'), theirs, mine), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await crypto.subtle.importKey('raw', await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const iv = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cek, cat(enc.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, body);
}

export async function sign(endpoint: string, pub: string, priv: JsonWebKey, contact: string) {
  const key = await crypto.subtle.importKey('jwk', priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const part = (x: unknown) => b64(enc.encode(JSON.stringify(x)));
  const head = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contact })}`;
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head)));
  return `vapid t=${head}.${b64(sig)}, k=${pub}`;
}

export async function newKey() {
  const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign'])) as CryptoKeyPair;
  return { p_pub: b64(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey))), p_priv: await crypto.subtle.exportKey('jwk', pair.privateKey) };
}

const APP = 'https://offthiti-byte.github.io/chs35-reunion/';
const roomName = (r: number) => (r === 0 ? 'ห้องรวม ฉ.ส. 35' : r === 13 ? 'ห้องเพื่อนเก่า ม.ต้น' : `ห้อง ม.6.${r}`);

export function handler(env: { url: string; secret: string }, send: typeof fetch = fetch) {
  const rpc = async (name: string, body: unknown) => {
    const res = await fetch(`${env.url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: env.secret, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`${name} ${res.status}`);
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  };
  return async (req: Request) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, content-type', 'Content-Type': 'application/json' };
    const reply = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers });
    if (req.method === 'OPTIONS') return new Response('ok', { headers });
    try {
      const { init, token, id } = await req.json();
      if (init) return reply({ ok: true, key: await rpc('chs35_push_init', await newKey()) }); // เรียกครั้งแรกตอนเปิดใช้ เรียกซ้ำได้กุญแจเดิม
      const due = await rpc('chs35_push_due', { p_token: String(token || ''), p_id: Number(id) || 0 });
      if (!due?.ok || !due.key) return reply({ ok: false });
      const dead: string[] = [];
      let sent = 0;
      const one = async (s: { endpoint: string; p256dh: string; auth: string; n: number }) => {
        try {
          const text = JSON.stringify({ title: roomName(due.room), body: `${due.name} ส่งข้อความใหม่`, room: due.room, n: s.n });
          const res = await send(s.endpoint, {
            method: 'POST',
            headers: { Authorization: await sign(s.endpoint, due.key.pub, due.key.priv, APP), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high', Topic: `room${due.room}` },
            body: await encrypt(text, s.p256dh, s.auth)
          });
          if (res.status === 404 || res.status === 410) dead.push(s.endpoint);
          else if (res.ok) sent += 1;
          await res.body?.cancel();
        } catch {}
      };
      for (let i = 0; i < due.subs.length; i += 25) await Promise.all(due.subs.slice(i, i + 25).map(one));
      if (dead.length) await rpc('chs35_push_dead', { p_endpoints: dead });
      return reply({ ok: true, sent });
    } catch {
      return reply({ ok: false }, 500);
    }
  };
}

const deno = (globalThis as any).Deno;
if (deno) deno.serve(handler({ url: deno.env.get('SUPABASE_URL')!, secret: JSON.parse(deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || deno.env.get('SUPABASE_SERVICE_ROLE_KEY')! }));
