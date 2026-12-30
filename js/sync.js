/**
 * ฉ.ส. 35 — ส่งเฉพาะส่วนที่เปลี่ยน และทำความสะอาดข้อมูลก่อนแสดงผล
 * รูปแบบ patch ต้องตรงกับ public.chs35_apply ใน supabase/security_lockdown.sql
 */
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isIdList = (l) => l.length > 0 && l.every((x) => isObj(x) && x.id !== undefined);

export function diff(base, next) {
  if (same(base, next)) return null;
  if (isObj(base) && isObj(next)) {
    const k = {};
    for (const key of Object.keys(next)) {
      const d = next[key] === undefined ? null : diff(base[key], next[key]);
      if (d) k[key] = d;
    }
    return Object.keys(k).length ? { t: 'o', k } : null;
  }
  if (Array.isArray(base) && Array.isArray(next)) {
    if (isIdList(next.length ? next : base) && (!base.length || isIdList(base))) {
      const old = new Map(base.map((x) => [String(x.id), x]));
      const now = new Set(next.map((x) => String(x.id)));
      const out = { t: 'l', up: {}, front: [], back: [], del: [...old.keys()].filter((id) => !now.has(id)) };
      let seenOld = false;
      for (const item of next) {
        const prev = old.get(String(item.id));
        if (!prev) (seenOld || !base.length ? out.back : out.front).push(item);
        else {
          seenOld = true;
          const d = diff(prev, item);
          if (d) out.up[item.id] = d;
        }
      }
      return Object.keys(out.up).length || out.front.length || out.back.length || out.del.length ? out : null;
    }
    if ([...base, ...next].every((x) => !isObj(x) && !Array.isArray(x))) {
      const add = next.filter((x) => !base.includes(x));
      const rm = base.filter((x) => !next.includes(x));
      return add.length || rm.length ? { t: 'l', add, rm } : null;
    }
  }
  return next === undefined ? null : { t: 'v', v: next };
}

export function apply(old, n) {
  if (!n) return old;
  if (n.t === 'v') return n.v;
  if (n.t === 'o') {
    const res = isObj(old) ? { ...old } : {};
    for (const key of Object.keys(n.k)) res[key] = apply(res[key], n.k[key]);
    return res;
  }
  const list = Array.isArray(old) ? old : [];
  const ids = new Set(list.filter(isObj).map((x) => String(x.id)));
  const fresh = (l) => (l || []).filter((x) => !ids.has(String(x.id)));
  return [
    ...fresh(n.front),
    ...list
      .filter((x) => (isObj(x) ? !(n.del || []).includes(String(x.id)) : !(n.rm || []).includes(x)))
      .map((x) => (isObj(x) && n.up?.[x.id] ? apply(x, n.up[x.id]) : x)),
    ...fresh(n.back),
    ...(n.add || []).filter((x) => !list.includes(x))
  ];
}

// ค่าเหล่านี้ถูกวางลงใน HTML ตรงๆ จึงต้องเป็นตัวเลข/รหัส/ลิงก์ที่ถูกต้องเท่านั้น
const NUMERIC = new Set([
  'heartsCount', 'hearts', 'guestCount', 'slipKb', 'audioKb', 'totalAmount', 'feeMember', 'feeGuest', 'amount',
  'chatRetentionDays', 'targetMembers', 'maxSeats', 'targetVolunteers', 'buddhistYear', 'roomId', 'targetRoomId',
  'createdAtMs', 'count', 'heart', 'laugh', 'fire', 'teacher'
]);
const SAFE_URL =
  /^(https:\/\/[^\s"<>]+|face:[0-9a-f]{64}|\.\/public\/[\w./-]+|data:(image\/(png|jpe?g|webp|gif)|audio\/(webm|mp4|ogg)[^,"<>]*);base64,[A-Za-z0-9+/=]+)$/;

export function sanitize(value, key = '') {
  if (Array.isArray(value)) return value.map((x) => sanitize(x)).filter((x) => x !== undefined);
  if (isObj(value)) {
    const out = {};
    for (const k of Object.keys(value)) out[k] = sanitize(value[k], k);
    return 'id' in out && out.id === '' ? undefined : out;
  }
  if (NUMERIC.has(key)) return Number(value) || 0;
  if (typeof value !== 'string') return value;
  if (key === 'id') return /^[\w-]{1,64}$/.test(value) ? value : '';
  if (/Url$/.test(key)) return SAFE_URL.test(value) ? value : '';
  if (key === 'avatarTone') return /^#[0-9a-f]{3,8}$/i.test(value) ? value : '#123370';
  return value.replace(/</g, '‹');
}
