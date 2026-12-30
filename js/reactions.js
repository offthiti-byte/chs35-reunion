/**
 * ฉ.ส. 35 — กดรักบนเวทีทักทาย: อิโมจิกระจายเต็มจอ และนับจำนวนแยกจากข้อมูลหลัก (supabase/reactions.sql)
 * ถ้ายังไม่ได้รัน SQL อิโมจิยังกระจายได้ แค่ไม่มีตัวเลขรวมของเพื่อน
 */
import { IS_DEMO, access, loadCloudConfig } from './store.js';

export const REACTIONS = [
  { kind: 'heart', emoji: '❤️', label: 'รัก' },
  { kind: 'like', emoji: '👍', label: 'ถูกใจ' },
  { kind: 'laugh', emoji: '😂', label: 'หัวเราะ' },
  { kind: 'party', emoji: '🎉', label: 'ฉลอง' }
];

let counts = {};
let loadedAt = 0;
const sent = new Set(); // แตะรัวๆ อิโมจิกระจายทุกครั้ง แต่ส่งขึ้นเซิร์ฟเวอร์ครั้งเดียว

export const countOf = (noteId, kind) => Number(counts[noteId]?.[kind]) || 0;

async function call(body = {}) {
  const cfg = loadCloudConfig();
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/chs35_react`, {
    method: 'POST',
    headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_code: access.code, p_device: access.device, ...body })
  });
  const out = res.ok ? await res.json() : null;
  if (!out?.ok) throw new Error(out?.error || `server ${res.status}`);
  counts = out.counts || {};
}

/** โหลดจำนวนล่าสุด ไม่ถี่กว่าทุก 30 วินาที */
export async function loadReactions(done) {
  if (IS_DEMO || !access.code || Date.now() - loadedAt < 30000) return;
  loadedAt = Date.now();
  try {
    await call();
    done();
  } catch {}
}

export async function react(noteId, kind, done) {
  const key = `${noteId}/${kind}`;
  if (sent.has(key)) return;
  sent.add(key);
  counts = { ...counts, [noteId]: { ...counts[noteId], [kind]: countOf(noteId, kind) + 1 } };
  done();
  if (IS_DEMO) return;
  try {
    await call({ p_note: noteId, p_kind: kind });
  } catch {
    sent.delete(key);
    counts = { ...counts, [noteId]: { ...counts[noteId], [kind]: Math.max(0, countOf(noteId, kind) - 1) } };
  }
  done();
}

const MAX_FLYING = 120;
let flying = 0;

/** กระจายทั่วจอประมาณ 2 วินาที กดปุ่มอื่นทะลุได้ และไม่แสดงเมื่อเครื่องตั้งค่าลดการเคลื่อนไหว */
export function scatter(emoji, x, y) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !document.body.animate) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < 34 && flying < MAX_FLYING; i++) {
    const el = document.createElement('span');
    el.textContent = emoji;
    el.setAttribute('aria-hidden', 'true');
    el.dataset.fly = '';
    el.style.cssText = `position:fixed;left:0;top:0;z-index:140;pointer-events:none;font-size:${22 + Math.random() * 26}px;line-height:1;will-change:transform;`;
    document.body.appendChild(el);
    flying += 1;
    const tx = Math.random() * (w - 40);
    const ty = Math.random() * (h - 40);
    const spin = Math.random() * 80 - 40;
    const flight = el.animate(
      [
        { transform: `translate(${x}px,${y}px) scale(0.4)`, opacity: 1 },
        { transform: `translate(${tx}px,${ty}px) rotate(${spin}deg) scale(1.15)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
        { transform: `translate(${tx}px,${ty + 60}px) rotate(${-spin}deg) scale(0.9)`, opacity: 0 }
      ],
      { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'both' }
    );
    flight.onfinish = flight.oncancel = () => {
      el.remove();
      flying -= 1;
    };
  }
}
