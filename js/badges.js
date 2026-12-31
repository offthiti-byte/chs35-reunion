/**
 * ฉ.ส. 35 — เหรียญตราสะสม: นับจากสิ่งที่เพื่อนทำในแอพอยู่แล้ว ไม่ส่งและไม่เก็บอะไรเพิ่มบนเซิร์ฟเวอร์
 * เหรียญที่ได้แล้วจำไว้ในเครื่องนี้ แชทเก่าถูกล้างหรือลบโพสต์ไปเหรียญก็ไม่หาย เปลี่ยนเครื่องก็นับใหม่ให้เอง
 * (ยกเว้นเกมกับอวดภาพ ซึ่งไม่อยู่ในข้อมูลหลัก จะได้คืนเมื่อเล่นจบหรือเปิดมุมอวดภาพอีกครั้ง)
 * เห็นเฉพาะเจ้าของเครื่อง ไม่จัดอันดับและไม่บอกว่าใครได้น้อย
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง css เก่าจะได้แสดงถูกต้อง
 */
import { IS_DEMO } from './store.js';
import { icon } from './icons.js';
import { WISH_KEY, wishSeason, fireworks } from './newyear.js';
import { SONG_POLL_ID } from './songs.js';

const KEY = 'chs35_badges_v1';

const PATHS = {
  star: '<path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 3.8Z"/>',
  wave: '<path d="M8 13.5 5.8 9.7a1.4 1.4 0 0 1 2.4-1.4l2 3.4-3-5.2a1.4 1.4 0 0 1 2.4-1.4l3 5.2-2.2-3.8a1.4 1.4 0 0 1 2.4-1.4l3.4 5.9.3-2.2a1.5 1.5 0 0 1 2.9.3c.3 3.6-.3 6.9-3.2 8.6-3 1.7-6 .5-7.7-2.5L8 13.5Z"/><path d="M3.5 14.5c.3 1.8 1.2 3.3 2.6 4.4M18 3.5c1.3.6 2.3 1.5 3 2.8"/>',
  mail: '<rect x="3.5" y="6" width="17" height="12.5" rx="2.5"/><path d="M12 15s-3.6-2-3.6-4.4A1.9 1.9 0 0 1 12 9.7a1.9 1.9 0 0 1 3.6.9C15.6 13 12 15 12 15Z"/>',
  bulb: '<path d="M9 16.5c0-1.8-3-3.2-3-6.7a6 6 0 0 1 12 0c0 3.5-3 4.9-3 6.7H9ZM9.7 19.5h4.6M12 16v-4.5"/>',
  reply: '<path d="M9.5 6 4 11.5 9.5 17M4.5 11.5H14a6 6 0 0 1 6 6v1"/>',
  crown: '<path d="m3.5 8 4.5 4 4-7 4 7 4.5-4-1.8 10H5.3L3.5 8ZM6 21h12"/>',
  spark: '<path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M18.4 5.6l-3.2 3.2M8.8 15.2l-3.2 3.2"/>'
};
const draw = (name, size) =>
  (PATHS[name]
    ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${PATHS[name]}</svg>`
    : icon(name, size)
  ).replace(' aria-hidden="true"', ''); // premium.css ใส่กรอบทองให้ของที่มี aria-hidden บนบัตรสมาชิก

const mine = (list, me) => (list || []).filter((x) => x.authorId === me.id);
const own = (c, list) => mine(c.state[list], c.me);
const polls = (c) => (c.state.polls || []).filter((p) => p.id !== SONG_POLL_ID);
const voted = (poll, me) => (poll?.options || []).filter((o) => (o.votes || []).includes(me.id)).length;

// จำนวนครั้งที่เข้าแอพ เซิร์ฟเวอร์เป็นผู้นับ (js/regulars.js ส่งมาให้) ถ้ายังไม่เปิดใช้ เหรียญขาประจำจะยังไม่แสดง
let visits = null; // { id, mine }
const visitCount = (c) => (visits?.id === c.me.id ? visits.mine : 0);
const visitStep = (goal, glyph, tone, name, cheer) => ({
  id: `visit${goal}`, icon: glyph, tone, name, cheer, goal,
  how: `แวะเข้าแอพ ${goal} ครั้งในรอบ 30 วัน เข้าห่างกันเกิน 1 ชั่วโมงนับเป็น 1 ครั้ง`,
  count: visitCount, open: (c) => visits?.id === c.me.id
});

/**
 * count = ทำไปแล้วเท่าไร, goal = ครบเท่าไรถึงได้เหรียญ, act = คำสั่งใน badgeContext ที่พาไปทำ
 * ไม่มี count = ได้จากเหตุการณ์ (awardBadge); open = ยังทำได้อยู่ไหม ถ้าไม่ได้แล้วจะแสดงเฉพาะคนที่มี
 */
export const BADGES = [
  { id: 'home', icon: 'star', tone: '#1D4ED8', name: 'ลูกเฉลิมขวัญ', how: 'ลงทะเบียนและกรรมการยืนยันแล้ว', cheer: 'ยินดีต้อนรับกลับบ้านเรา', goal: 1, count: () => 1 },
  { id: 'hello', icon: 'wave', tone: '#0E7490', name: 'ขาทักทาย', how: 'เขียนทักทายเพื่อนขึ้นเวทีหน้าแรก', cheer: 'เวทีคึกคักขึ้นทันตา', goal: 1, count: (c) => (c.me.friendshipNotes || []).filter((n) => n.hello === true && n.authorId === c.me.id).length, act: 'hello', go: 'ไปทักทายเพื่อน' },
  { id: 'kind', icon: 'mail', tone: '#BE185D', name: 'ขวัญใจเพื่อน', how: 'เขียนข้อความถึงเพื่อน 3 คน', cheer: 'ข้อความเดียวก็ทำให้เพื่อนยิ้มได้ทั้งวัน', goal: 3, count: (c) => c.state.profiles.filter((p) => p.id !== c.me.id && mine(p.friendshipNotes, c.me).length).length, act: 'friends', go: 'ไปหาเพื่อนในหนังสือรุ่น' },
  { id: 'chatty', icon: 'chat', tone: '#6D28D9', name: 'ขาเมาท์', how: 'คุยในแชทรวมหรือแชทห้อง 5 ข้อความ', cheer: 'มีเธออยู่ วงไม่มีเงียบ', goal: 5, count: (c) => [...own(c, 'globalChat'), ...own(c, 'roomMessages')].filter((m) => !m.gameTotal).length + (c.liveChats || 0), act: 'chat', go: 'ไปเมาท์ในแชทรวม' },
  { id: 'story', icon: 'book', tone: '#B45309', name: 'นักเล่าเรื่อง', how: 'เล่าเรื่องให้เพื่อนฟัง 1 เรื่อง', cheer: 'เรื่องของเธอคือความทรงจำของพวกเรา', goal: 1, count: (c) => own(c, 'stories').filter((s) => !s.questionId && !s.replyTo).length, act: 'stories', go: 'ไปเล่าเรื่อง' },
  { id: 'answer', icon: 'bulb', tone: '#A16207', name: 'ช่างคิดช่างตอบ', how: 'ตอบคำถามวันนี้ให้ครบ 3 วัน', cheer: 'อ่านคำตอบของเธอแล้วอมยิ้มทุกที', goal: 3, count: (c) => new Set(own(c, 'stories').map((s) => s.questionId).filter((q) => /^dq-/.test(q || ''))).size, act: 'play', go: 'ไปตอบคำถามวันนี้' },
  { id: 'reply', icon: 'reply', tone: '#0F766E', name: 'เพื่อนรู้ใจ', how: 'ตอบเรื่องเล่าหรือคำถามของเพื่อน 3 ครั้ง', cheer: 'มีคนรับฟัง ก็อุ่นใจแล้ว', goal: 3, count: (c) => own(c, 'stories').filter((s) => s.replyTo).length + (c.state.healthQA || []).reduce((n, q) => n + mine(q.answers, c.me).length, 0), act: 'stories', go: 'ไปอ่านเรื่องของเพื่อน' },
  { id: 'game', icon: 'game', tone: '#C2185B', name: 'เซียนชื่อเล่น', how: 'เล่นเกมทายชื่อเล่นเพื่อนจบ 1 รอบ', cheer: 'กี่ปีก็ยังจำกันได้', goal: 1, count: (c) => own(c, 'globalChat').filter((m) => m.gameTotal).length, act: 'game', go: 'เล่นเกมเลย' },
  { id: 'photo', icon: 'camera', tone: '#A21CAF', name: 'ดาวหน้ากล้อง', how: 'ลงภาพในมุมอวดภาพ 1 ภาพ', cheer: 'สวยไม่สร่างจริงๆ', goal: 1, act: 'photos', go: 'ไปอวดภาพ' },
  { id: 'song', icon: 'music', tone: '#4338CA', name: 'ดีเจประจำรุ่น', how: 'โหวตเพลงรุ่นเรา 3 เพลง', cheer: 'งานนี้มีเต้นแน่นอน', goal: 3, count: (c) => voted((c.state.polls || []).find((p) => p.id === SONG_POLL_ID), c.me), act: 'songs', go: 'ไปเลือกเพลง' },
  { id: 'vote', icon: 'vote', tone: '#047857', name: 'เสียงนี้มีค่า', how: 'ร่วมโหวตเรื่องของรุ่น 1 เรื่อง', cheer: 'รุ่นเราไปต่อได้เพราะทุกเสียง', goal: 1, count: (c) => polls(c).filter((p) => voted(p, c.me)).length, open: (c) => polls(c).length > 0, act: 'polls', go: 'ไปโหวต' },
  { id: 'rsvp', icon: 'ticket', tone: '#C8193C', name: 'แล้วเจอกันนะ', how: 'ลงทะเบียนว่าจะไปงานเลี้ยงรุ่น', cheer: 'จองที่นั่งข้างๆ ไว้ให้แล้ว', goal: 1, count: (c) => (c.state.registrations || []).filter((r) => r.profileId === c.me.id && r.rsvpStatus === 'going').length, act: 'rsvp', go: 'ไปลงทะเบียนงาน' },
  { id: 'ny2570', icon: 'spark', tone: '#7C2FD6', name: 'ปีใหม่ 2570', how: 'เขียนคำอวยพรปีใหม่ เหรียญนี้มีถึง 15 มกราคมเท่านั้น', cheer: 'ขอให้พรดีๆ ย้อนกลับมาหาเธอด้วย', goal: 1, special: true, count: (c) => own(c, 'stories').filter((s) => s.questionId === WISH_KEY).length, open: () => wishSeason(), act: 'wish', go: 'ไปเขียนคำอวยพร' },
  visitStep(3, 'calendar', '#9A5B2E', 'แขกคนโปรด', 'แวะมาอีกนะ เพื่อนๆ รออยู่'),
  visitStep(10, 'flower', '#52637F', 'ขาประจำ', 'เห็นหน้าเธอแล้วอุ่นใจ'),
  visitStep(25, 'heart', '#A97400', 'ขาประจำตัวจริง', 'บ้านนี้มีเธอ ไม่เคยเหงา'),
  visitStep(50, 'crown', '#0B1A3E', 'ตำนานขาประจำ', 'ขาดเธอไป แอพนี้คงเงียบน่าดู')
];

// ---------------------------------------------------------------------------
// ความจำในเครื่อง: { รหัสสมาชิก: { got: [เหรียญเรียงตามที่ได้], shown: [ที่ฉลองไปแล้ว] } }
// ---------------------------------------------------------------------------
const known = new Set(BADGES.map((b) => b.id));
const ids = (list) => (Array.isArray(list) ? [...new Set(list)].filter((id) => known.has(id)) : []);
let book = {};
try {
  book = (!IS_DEMO && JSON.parse(localStorage.getItem(KEY) || '{}')) || {};
} catch {}
const keep = () => {
  if (IS_DEMO) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(book));
  } catch {}
};
export const forgetBadges = () => {
  book = {};
  try {
    localStorage.removeItem(KEY);
  } catch {}
};
const recordOf = (id) => ({ got: ids(book[id]?.got), shown: ids(book[id]?.shown) });

/** นับเหรียญของเจ้าของเครื่องจากข้อมูลล่าสุด คืน null ถ้ายังไม่ได้รับการยืนยัน */
function tally(c) {
  if (c.status !== 'confirmed') return null;
  const first = !book[c.me.id];
  const rec = recordOf(c.me.id);
  const before = rec.got.length;
  const all = BADGES.map((b) => {
    const n = Math.min(b.goal, b.count ? b.count(c) : 0);
    if (n >= b.goal && !rec.got.includes(b.id)) rec.got.push(b.id);
    const got = rec.got.includes(b.id);
    return { ...b, got, n: got ? b.goal : n };
  }).filter((b) => b.got || !b.open || b.open(c));
  // โหมดสาธิตมีของตัวอย่างอยู่แล้ว ฉลองเฉพาะเหรียญที่เพิ่งได้ระหว่างลองเล่น
  if (first && IS_DEMO) rec.shown = [...rec.got];
  if (first || rec.got.length !== before) {
    book[c.me.id] = rec;
    keep();
  }
  return { all, rec, got: rec.got.map((id) => all.find((b) => b.id === id)), fresh: rec.got.filter((id) => !rec.shown.includes(id)).map((id) => all.find((b) => b.id === id)) };
}

// ---------------------------------------------------------------------------
// ตัวเหรียญ
// ---------------------------------------------------------------------------
const EDGE = (() => {
  const at = (r, i, n) => `${(50 + r * Math.sin((i / n) * 2 * Math.PI)).toFixed(1)} ${(50 - r * Math.cos((i / n) * 2 * Math.PI)).toFixed(1)}`;
  let d = `M${at(44, 0, 16)}`;
  for (let i = 1; i <= 16; i++) d += `Q${at(52.5, i - 0.5, 16)} ${at(44, i, 16)}`;
  return `${d}Z`;
})();
let serial = 0;

export function medal(b, size, got = b.got) {
  const g = `bdg${(serial += 1)}`;
  const face = got
    ? `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".45" stop-color="#D9B871"/><stop offset=".7" stop-color="#F6E7C1"/><stop offset="1" stop-color="#A97E32"/></linearGradient></defs>
       <path d="${EDGE}" fill="url(#${g})"/><circle cx="50" cy="50" r="37" fill="${b.tone}"/><circle cx="50" cy="50" r="37" fill="none" stroke="#FFF" stroke-opacity=".5" stroke-width="1.5"/>
       <path d="M17 44A34 34 0 0 1 83 44Q50 30 17 44Z" fill="#FFF" opacity=".2"/>`
    : `<path d="${EDGE}" fill="#DDE3EF"/><circle cx="50" cy="50" r="37" fill="#F3F5FA"/><circle cx="50" cy="50" r="37" fill="none" stroke="#A9B4CB" stroke-width="1.8" stroke-dasharray="4 5"/>`;
  return `<span class="bdg" style="position:relative;display:inline-grid;place-items:center;flex:0 0 auto;width:${size}px;height:${size}px;color:${got ? '#FFFFFF' : '#5F6B87'};">
      <svg width="${size}" height="${size}" viewBox="0 0 100 100" style="position:absolute;inset:0;">${face}</svg>
      <span style="position:relative;display:grid;">${draw(b.icon, Math.round(size * 0.44))}</span></span>`;
}

/** แถวเหรียญในบัตรสมาชิกหน้าแรก */
export function renderBadgeRow(c) {
  const t = tally(c);
  if (!t) return '';
  return `<button type="button" data-badges aria-label="เหรียญของฉัน ได้แล้ว ${t.got.length} จาก ${t.all.length} เหรียญ" style="display:flex;align-items:center;gap:10px;width:100%;min-height:52px;margin-top:12px;padding:6px 12px 6px 8px;border:1px solid rgba(246,231,193,0.45);border-radius:16px;background:rgba(255,255,255,0.08);color:#FFFFFF;font:inherit;text-align:left;cursor:pointer;">
      <span style="display:flex;flex:0 0 auto;">${t.got.slice(-4).reverse().map((b, i) => `<span style="display:flex;${i ? 'margin-left:-9px;' : ''}">${medal(b, 38)}</span>`).join('')}</span>
      <span style="flex:1 1 0;min-width:0;font-size:0.92rem;font-weight:600;line-height:1.35;">เหรียญของฉัน</span>
      <span style="flex:0 0 auto;font-weight:700;color:#F6E7C1;white-space:nowrap;">${t.got.length}/${t.all.length} ›</span>
    </button>`;
}

export function bindBadgeRow(make) {
  const row = document.querySelector('#appMain [data-badges]');
  if (row) row.onclick = () => openBadges(make);
}

/** ปุ่มในหน้าบัญชีของฉัน */
export function badgeButton(c) {
  const t = tally(c);
  return t ? `<button type="button" class="btn btn-outline" data-badges>🏅 เหรียญของฉัน (${t.got.length}/${t.all.length})</button>` : '';
}

const bar = (b) =>
  `<span style="display:block;height:8px;border-radius:8px;background:#DDE3EF;overflow:hidden;"><span style="display:block;height:100%;width:${Math.round((b.n / b.goal) * 100)}%;border-radius:8px;background:#C8193C;"></span></span>`;

/** เหรียญที่ใกล้ได้ที่สุด */
const nextOf = (all) => all.filter((b) => !b.got && b.act).sort((a, b) => b.n / b.goal - a.n / a.goal || Boolean(b.special) - Boolean(a.special))[0];

export function openBadges(makeCtx) {
  const c = makeCtx();
  const t = tally(c);
  if (!t) return;
  const next = nextOf(t.all);
  c.openModal(`
    <h3 style="margin-bottom:2px;">🏅 เหรียญของฉัน</h3>
    <p style="margin:0 0 14px;">${t.got.length < t.all.length ? `สะสมแล้ว <strong>${t.got.length}</strong> จาก ${t.all.length} เหรียญ แตะดูวิธีสะสมได้เลย` : `ครบทั้ง ${t.all.length} เหรียญ ตำนานรุ่น 35 ตัวจริง! 🎉`}</p>
    ${
      next
        ? `<button type="button" data-badge="${next.id}" style="display:flex;align-items:center;gap:12px;width:100%;padding:12px;margin-bottom:16px;border:1.5px solid #D9B871;border-radius:18px;background:#FFF9EA;color:#1B2440;font:inherit;text-align:left;cursor:pointer;">
        ${medal(next, 56, true)}
        <span style="flex:1 1 0;min-width:0;line-height:1.45;"><small>${next.n ? 'อีกนิดเดียวก็ได้แล้ว' : 'ลองเหรียญนี้ดูไหม'}</small><br/><strong>${c.esc(next.name)}</strong><br/><span style="font-size:0.92rem;">${c.esc(next.how)}</span>${next.goal > 1 ? `<br/><small>${next.n}/${next.goal}</small>${bar(next)}` : ''}</span>
      </button>`
        : ''
    }
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 6px;">
      ${t.all
        .map(
          (b) => `<button type="button" data-badge="${b.id}" aria-label="${c.esc(b.name)} ${b.got ? 'ได้แล้ว' : `ทำไปแล้ว ${b.n} จาก ${b.goal}`}" style="display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:4px 0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;">
        ${medal(b, 76)}
        <strong style="font-size:0.9rem;line-height:1.35;">${c.esc(b.name)}</strong>
        <small style="line-height:1.3;">${b.got ? '✓ ได้แล้ว' : b.goal > 1 ? `${b.n}/${b.goal}` : 'รออยู่'}</small></button>`
        )
        .join('')}
    </div>
    <p style="margin:16px 0 12px;font-size:0.9rem;">เหรียญนี้เห็นเฉพาะคุณ ค่อยๆ สะสมตามสบายนะคะ</p>
    <button type="button" class="btn btn-outline" id="bdgClose" style="width:100%;">ปิด</button>`);
  document.getElementById('bdgClose').onclick = c.closeModal;
  document.querySelectorAll('#modalRoot [data-badge]').forEach((el) => {
    el.onclick = () => openBadge(makeCtx, el.dataset.badge);
  });
}

function openBadge(makeCtx, id) {
  const c = makeCtx();
  const b = tally(c)?.all.find((x) => x.id === id);
  if (!b) return;
  c.openModal(`
    <div style="text-align:center;">
      ${medal(b, 132)}
      <h3 style="margin:10px 0 4px;">${c.esc(b.name)}</h3>
      <p style="margin:0 0 8px;">${c.esc(b.how)}</p>
      ${b.got ? `<p style="margin:0 0 14px;font-weight:600;">✓ ได้แล้ว ${c.esc(b.cheer)}</p>` : b.goal > 1 ? `<div style="max-width:240px;margin:0 auto 16px;">${bar(b)}<small>ทำไปแล้ว ${b.n} จาก ${b.goal}</small></div>` : ''}
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${b.got ? shareLink(c, [b]) : b.act ? `<button type="button" class="btn btn-primary" id="bdgGo">${c.esc(b.go)}</button>` : ''}
        <button type="button" class="btn btn-outline" id="bdgBack">‹ เหรียญทั้งหมด</button>
      </div>
    </div>`);
  document.getElementById('bdgBack').onclick = () => openBadges(makeCtx);
  const go = document.getElementById('bdgGo');
  if (go) {
    go.onclick = () => {
      c.closeModal();
      c.acts[b.act]();
    };
  }
}

const shareLink = (c, list) => {
  const text = `🏅 ฉันได้เหรียญ ${list.slice(0, 3).map((b) => `“${b.name}”`).join(' ')} ในแอพ ฉ.ส. 35 มาสะสมด้วยกันนะ\n👉 ${c.url}`;
  return `<a class="btn btn-line" href="https://line.me/R/share?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">💬 อวดเพื่อนใน LINE</a>`;
};

// ---------------------------------------------------------------------------
// ฉลองเหรียญใหม่
// ---------------------------------------------------------------------------
let makeCtx = null;
let timer = 0;

/** ไม่แทรกตอนมีหน้าต่างอื่นเปิดอยู่ กำลังพิมพ์ หรือพับแอพ */
const busy = () =>
  document.hidden || document.getElementById('storyView') || document.getElementById('scBig') || document.getElementById('modalRoot')?.childElementCount || document.getElementById('gateRoot')?.childElementCount || document.activeElement?.matches?.('input, textarea, select');

/** เรียกหลังวาดหน้าทุกครั้ง */
export function watchBadges(make) {
  makeCtx = make;
  if (window.self !== window.top) return; // คลิปสาธิตในหน้าคู่มือ
  if (timer || !tally(make())?.fresh.length) return;
  timer = setTimeout(party, 1200);
}

function party() {
  timer = 0;
  const c = makeCtx();
  const t = tally(c);
  if (!t?.fresh.length) return;
  if (busy()) {
    timer = setTimeout(party, 2000);
    return;
  }
  const list = t.fresh;
  book[c.me.id] = { got: t.rec.got, shown: [...t.rec.got] };
  keep();
  const one = list.length === 1 ? list[0] : null;
  c.openModal(`
    <div style="text-align:center;overflow:hidden;">
      <p style="margin:0;font-weight:600;">${one ? '🎉 ได้เหรียญใหม่แล้ว!' : `🎉 คุณได้แล้ว ${list.length} เหรียญ!`}</p>
      <div style="position:relative;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;min-height:${one ? 190 : 120}px;margin:6px 0;perspective:700px;">
        ${one ? '<span id="bdgRays" style="position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;background:repeating-conic-gradient(rgba(217,184,113,0.38) 0 10deg,transparent 10deg 20deg);-webkit-mask-image:radial-gradient(circle,#000 25%,transparent 68%);mask-image:radial-gradient(circle,#000 25%,transparent 68%);"></span>' : ''}
        ${list.map((b) => `<span data-spin style="position:relative;display:flex;">${medal(b, one ? 150 : 68)}</span>`).join('')}
      </div>
      <h3 style="margin:0 0 4px;font-size:1.45rem;">${one ? c.esc(one.name) : 'จากที่คุณทำไว้ในแอพ'}</h3>
      <p style="margin:0 0 16px;">${one ? c.esc(one.cheer) : list.map((b) => c.esc(b.name)).join(' • ')}</p>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <button type="button" class="btn btn-primary" id="bdgAll">ดูเหรียญทั้งหมด</button>
        ${shareLink(c, list)}
        <button type="button" class="btn btn-outline" id="bdgOk">ปิด</button>
      </div>
    </div>`);
  document.getElementById('bdgAll').onclick = () => openBadges(makeCtx);
  document.getElementById('bdgOk').onclick = c.closeModal;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('#modalRoot [data-spin]').forEach((el, i) =>
    el.animate?.([{ transform: 'rotateY(-540deg) scale(.2)', opacity: 0 }, { transform: 'rotateY(20deg) scale(1.12)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: i * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })
  );
  document.getElementById('bdgRays')?.animate?.([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 24000, iterations: Infinity });
  fireworks(document.body, 5);
}

document.addEventListener('chs35:myphoto', () => awardBadge('photo'));

document.addEventListener('chs35:visits', ({ detail }) => {
  const c = makeCtx?.();
  if (!c || !detail) return;
  visits = detail.staff || detail.hidden ? null : { id: c.me.id, mine: Number(detail.mine) || 0 };
  const row = document.querySelector('#appMain [data-badges]');
  if (row) {
    row.outerHTML = renderBadgeRow(c);
    bindBadgeRow(makeCtx);
  }
  watchBadges(makeCtx);
});

/** เหรียญที่ได้จากเหตุการณ์ซึ่งไม่อยู่ในข้อมูลหลัก (เล่นเกมจบ ลงภาพ) */
export function awardBadge(id) {
  const c = makeCtx?.();
  if (!c || !tally(c)) return;
  const rec = recordOf(c.me.id);
  if (rec.got.includes(id)) return;
  rec.got.push(id);
  book[c.me.id] = rec;
  keep();
  watchBadges(makeCtx);
}
