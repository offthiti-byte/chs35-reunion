/**
 * ฉ.ส. 35 — บัญชีของฉัน: ชื่อที่ให้แอพเรียก คำทักทายหน้าแรก โพสต์ของฉัน และการหาชื่อเดิม
 * ชื่อที่เลือกจำไว้ในเครื่องนี้เท่านั้น ส่วนชื่อใต้โพสต์เซิร์ฟเวอร์ใส่ให้เป็นชื่อเล่น (ห้อง) เสมอ
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง styles.css เก่าจะได้แสดงถูกต้อง
 */
import { IS_DEMO } from './store.js';
import { isShop } from './shops.js';
import { WISH_KEY } from './newyear.js';

const NAME_KEY = 'chs35_call_me';
let useReal = (() => {
  try {
    return !IS_DEMO && localStorage.getItem(NAME_KEY) === 'real';
  } catch {
    return false;
  }
})();

export const usesRealName = () => useReal;
export function setNameChoice(real) {
  useReal = real;
  if (IS_DEMO) return;
  try {
    if (real) localStorage.setItem(NAME_KEY, 'real');
    else localStorage.removeItem(NAME_KEY);
  } catch {}
}

export const realNameOf = (p) => String(p.currentName || p.maidenName || p.nickname || '').trim();
const noTitle = (name) => name.replace(/^(นางสาว|นาง|น\.\s?ส\.|ดร\.|คุณ(?=\s))\s*/, '');

/** ชื่อเต็มที่ใช้ทักทาย */
export const callName = (p) => (useReal && p.id !== 'guest' && realNameOf(p)) || p.nickname;
/** ชื่อสั้นสำหรับปุ่มมุมบน ชื่อจริงใช้เฉพาะชื่อตัว ไม่เอานามสกุล */
export const shortName = (p) => {
  const name = callName(p);
  return name === p.nickname ? name : noTitle(name).split(/\s+/)[0] || p.nickname;
};

export const STATUS_BADGE = {
  confirmed: '<span class="badge-soft badge-green">✅ กรรมการยืนยันแล้ว</span>',
  new: '<span class="badge-soft badge-coral">⏳ รอกรรมการยืนยัน</span>',
  claiming: '<span class="badge-soft badge-coral">⏳ รอกรรมการยืนยันเครื่องนี้</span>'
};

export const facePic = (p, esc, size = 52) =>
  p.photoNowUrl
    ? `<img src="${esc(p.photoNowUrl)}" alt="" style="flex:0 0 auto;width:${size}px;height:${Math.round(size * 1.3)}px;object-fit:contain;border-radius:12px;background:#F3F5FA;" />`
    : `<span aria-hidden="true" style="flex:0 0 auto;width:${size}px;height:${size}px;border-radius:50%;background:#123370;color:#FFF;display:flex;align-items:center;justify-content:center;font-weight:700;">${esc([...(p.nickname || '?')].slice(0, 2).join(''))}</span>`;

/**
 * ปุ่มชื่อเจ้าของบัญชีบนหัวแอพ เห็นทุกหน้า รูปกับชื่อตัวใหญ่ จอกว้างบอกห้องด้วย
 * สีกำหนดผ่าน .role-pill-btn.has-owner ชุดสีของแอพเขียนทับได้
 */
const CHIP_CSS = `.role-pill-btn.has-owner{background:#FFFFFF;color:#123370;border:2px solid #FFC93C}
.role-pill-btn.has-owner small{color:#46536E}
@media(max-width:680px){.role-pill-btn .owner-room{display:none}}
@media(max-width:350px){.role-pill-btn .owner-rank{display:none}}`;

export function paintOwner(btn, { me, status, room, icon, esc }) {
  if (!document.getElementById('ownerChipCss')) document.head.insertAdjacentHTML('beforeend', `<style id="ownerChipCss">${CHIP_CSS}</style>`);
  const guest = status === 'guest';
  const face = me.photoNowUrl
    ? `<img src="${esc(me.photoNowUrl)}" alt="" class="owner-face" style="flex:0 0 auto;width:30px;height:34px;object-fit:contain;border-radius:8px;background:#F3F5FA;" />`
    : `<span aria-hidden="true" class="owner-face" style="flex:0 0 auto;width:30px;height:30px;border-radius:50%;background:#123370;color:#FFF;display:flex;align-items:center;justify-content:center;font-size:0.8rem;">${esc([...(me.nickname || '?')].slice(0, 2).join(''))}</span>`;
  const name = guest ? icon : `${icon ? `<span${status === 'confirmed' ? ' class="owner-rank"' : ''}>${icon} </span>` : ''}${esc(shortName(me))}`;
  const html = `${guest ? '' : face}<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${name}${guest ? '' : ` <small class="owner-room" style="font-weight:500;">${esc(room)}</small>`}</span>`;
  btn.classList.toggle('has-owner', !guest);
  btn.style.cssText = 'display:flex;align-items:center;gap:7px;flex:1 1 0;min-width:0;max-width:300px;height:44px;padding:2px 10px 2px 5px;font-size:1rem;font-weight:700;line-height:1.6;overflow:hidden;';
  if (guest) btn.style.justifyContent = 'center';
  btn.setAttribute('aria-label', guest ? 'บัญชีของฉัน' : `บัญชีของฉัน ${callName(me)}`);
  btn.title = btn.getAttribute('aria-label');
  if (btn.dataset.html === html) return; // ไม่วาดซ้ำ รูปจะได้ไม่กะพริบ
  btn.dataset.html = html;
  btn.innerHTML = html;
}

/** แถบทักทายบนหน้าแรก ขึ้นเฉพาะเครื่องที่เป็นเจ้าของชื่อ ไม่ขึ้นตอนที่เพิ่งขอใช้ชื่อเดิม */
export function renderHello({ me, status, room, esc, extra = '' }) {
  if (status !== 'confirmed' && status !== 'new') return '';
  const ok = status === 'confirmed';
  return `<section class="member-card" aria-label="บัญชีของฉัน" style="position:relative;background:#122B62;color:#FFFFFF;border-radius:22px;padding:16px;margin:0 0 14px;overflow:hidden;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:0.82rem;">
        <span class="member-card-brand">เฉลิมขวัญสตรี • รุ่น 35</span>
        <button type="button" class="btn btn-sm member-card-btn" id="helloAccount" style="flex:0 0 auto;min-height:44px;background:#FFFFFF;color:#122B62;">บัญชีของฉัน ›</button>
      </div>
      <div style="display:flex;align-items:center;gap:14px;margin-top:10px;">
        ${facePic(me, esc, 54)}
        <div style="flex:1 1 0;min-width:0;overflow-wrap:anywhere;line-height:1.35;">
          <div style="font-size:0.88rem;">สวัสดีค่ะ</div>
          <strong class="member-card-name" style="display:block;font-size:1.4rem;">${esc(callName(me))}</strong>
          <div style="font-size:0.95rem;">${esc(room)} • ${ok ? '✓ ยืนยันแล้ว' : '⏳ รอกรรมการยืนยัน'}</div>
        </div>
      </div>
      ${ok ? '<button type="button" class="btn btn-sm member-card-btn" id="helloShareCard" style="width:100%;min-height:46px;margin-top:12px;background:#FFFFFF;color:#122B62;">💌 การ์ดของฉัน ส่งให้เพื่อนดู</button>' : ''}
      ${extra}
    </section>`;
}

/** ปุ่มเลือกชื่อที่ให้แอพเรียก */
export function nameChoice(me, esc) {
  const real = realNameOf(me);
  const row = (on, value, label, name) =>
    `<button type="button" data-call="${value}" aria-pressed="${on}" style="flex:1 1 140px;min-width:0;min-height:56px;padding:8px 12px;border-radius:14px;border:3px solid ${on ? '#D62828' : '#D5DEEE'};background:${on ? '#FFF1F1' : '#FFFFFF'};color:#123370;font:inherit;text-align:left;cursor:pointer;overflow-wrap:anywhere;">${on ? '✓ ' : ''}${label}<br/><strong>${esc(name)}</strong></button>`;
  return `<div role="group" aria-label="ชื่อที่ให้แอพเรียก" style="margin:14px 0;">
      <strong>ให้แอพเรียกคุณว่า</strong>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin:6px 0;">
        ${row(!useReal, 'nick', 'ชื่อเล่น', me.nickname)}
        ${real ? row(useReal, 'real', 'ชื่อจริง', real) : ''}
      </div>
      <small>ใช้ในคำทักทายและปุ่มชื่อมุมบนของเครื่องนี้ ส่วนใต้โพสต์ใช้ชื่อเล่นกับห้องเสมอ เพื่อนจะได้จำได้</small>
    </div>`;
}

const KINDS = [
  { list: 'announcements', icon: '📣', label: 'ประกาศ', text: (x) => x.title, tab: 'home', view: { allAnnouncements: true } },
  { list: 'polls', icon: '🗳️', label: 'โหวต', text: (x) => x.question, tab: 'polls', view: {} },
  { list: 'stories', when: (x) => x.questionId === WISH_KEY, icon: '🎆', label: 'คำอวยพรปีใหม่', text: (x) => x.body, tab: 'home', view: {} },
  { list: 'stories', when: (x) => x.questionId && x.questionId !== WISH_KEY, icon: '💡', label: 'คำตอบคำถามวันนี้', text: (x) => x.body, tab: 'home', view: {} },
  { list: 'stories', when: (x) => !x.questionId && x.replyTo, icon: '↩️', label: 'ตอบเรื่องเล่า', text: (x) => x.body || x.title, tab: 'stories', view: { stories: 'stories' } },
  { list: 'stories', when: (x) => !x.questionId && !x.replyTo, icon: '📖', label: 'เรื่องเล่า', text: (x) => x.title || x.body, tab: 'stories', view: { stories: 'stories' } },
  { list: 'healthQA', icon: '🌿', label: 'วัยเรา คุยกันได้', text: (x) => x.question, tab: 'stories', view: { stories: 'health_qa' } },
  { list: 'carePosts', when: (x) => !isShop(x), icon: '💝', label: 'ข่าวเพื่อน', text: (x) => x.title, tab: 'register', view: { register: 'travel' } },
  // แก้ไขร้านแล้วได้โพสต์ใหม่แทนอันเก่า จึงแสดงเฉพาะอันล่าสุด
  { list: 'carePosts', when: (x, all) => isShop(x) && !all.some((q) => q.replaces === x.id && q.authorId === x.authorId), icon: '🛍️', label: 'ร้านของฉัน', text: (x) => x.title, tab: 'register', view: { register: 'shops' } },
  { list: 'globalChat', icon: '💬', label: 'แชทรวม', text: (x) => x.content || 'ข้อความเสียงหรือรูป', tab: 'stories', view: { stories: 'global_chat' } }
];
const timeOf = (x) => Number(String(x.id).match(/-(\d{13})(?=-|$)/)?.[1]) || Number(x.createdAtMs) || 0;

export function myPosts(state, id) {
  if (!id || id === 'guest') return [];
  // คำทักทายบนเวทีอยู่ในสมุดของตัวเอง แสดงเฉพาะข้อความล่าสุดเหมือนบนเวที
  const hello = (state.profiles.find((p) => p.id === id)?.friendshipNotes || []).filter((n) => n.hello === true && n.authorId === id).slice(-1);
  const helloKind = { icon: '👋', label: 'คำทักทายบนเวที', tab: 'home', view: {} };
  const posts = KINDS.flatMap((kind) => {
    const all = state[kind.list] || [];
    return all.filter((x) => x.authorId === id && (!kind.when || kind.when(x, all))).map((x) => ({ kind, id: String(x.id), at: timeOf(x), text: String(kind.text(x) || '').trim() }));
  });
  return [...posts, ...hello.map((n) => ({ kind: helloKind, id: String(n.id), at: timeOf(n), text: String(n.text || '') }))].sort((a, b) => b.at - a.at);
}

export function renderMyPosts(posts, { esc, formatTime }) {
  if (!posts.length) return '<p>คุณยังไม่ได้โพสต์อะไร ลองเล่าเรื่องแรกให้เพื่อนฟังดูนะคะ</p>';
  return posts
    .map(
      (p, i) => `<button type="button" data-my-post="${i}" style="display:block;width:100%;text-align:left;font:inherit;color:#132038;background:#FFFFFF;border:1.5px solid #D5DEEE;border-radius:14px;padding:10px 12px;margin:0 0 8px;cursor:pointer;overflow-wrap:anywhere;">
        <small>${p.kind.icon} ${p.kind.label}${p.at ? ` • ${esc(formatTime(new Date(p.at).toISOString()))}` : ''}</small><br/>
        <strong>${esc(p.text.length > 90 ? `${[...p.text].slice(0, 88).join('')}…` : p.text)}</strong></button>`
    )
    .join('');
}

// ---------------------------------------------------------------------------
// หาชื่อเดิม เพื่อไม่ให้ลงทะเบียนซ้ำเมื่อเปลี่ยนเครื่องหรือล้างข้อมูลเบราว์เซอร์
// ---------------------------------------------------------------------------
const norm = (s) => noTitle(String(s || '').trim()).replace(/\s+/g, '').toLowerCase();

export function findByName(profiles, query) {
  const q = norm(query);
  if (q.length < 2) return [];
  return profiles.filter((p) => [p.nickname, p.maidenName, p.currentName].some((n) => norm(n).includes(q))).slice(0, 30);
}

/** คนที่น่าจะเป็นคนเดียวกัน: ชื่อ-สกุลเดิมตรงกัน หรือห้อง ชื่อเล่น และชื่อตัวตรงกัน */
export function findSamePerson(profiles, { nickname, maidenName, roomId }) {
  const full = norm(maidenName);
  const first = (s) => noTitle(String(s || '').trim()).split(/\s+/)[0];
  return profiles.find(
    (p) =>
      (full && [p.maidenName, p.currentName].some((n) => norm(n) === full)) ||
      (Number(p.roomId) === Number(roomId) && norm(p.nickname) === norm(nickname) && first(maidenName) && first(p.maidenName) === first(maidenName))
  );
}
