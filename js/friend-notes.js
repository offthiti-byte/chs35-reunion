/**
 * ฉ.ส. 35 — "ฝากข้อความถึงเพื่อน" (ทั้งอยู่ห้องเดียวกันและข้ามห้อง)
 * 1. Profile Modal: แตะชื่อหรือรูปเพื่อนจากที่ไหนก็ได้ → ดูข้อมูล + ป้ายห้อง
 * 2. Public Guestbook (โพสต์อิท): เขียนข้อความแซว/แปะสติกเกอร์โชว์ไว้บนหน้าโปรไฟล์เพื่อน
 * 3. Private Note (โน้ตลับ): ส่งข้อความส่วนตัวเห็นกันแค่ 2 คน ไปขึ้นในกล่องจดหมาย (Inbox) พร้อมตัวเลขสีแดงแจ้งเตือน
 * เก็บในตาราง public.chs35_friend_notes แยกจากข้อมูลหลัก — ล็อกสิทธิ์ที่เซิร์ฟเวอร์ โน้ตลับแม้แอดมินก็อ่านของคนอื่นไม่ได้
 */
import { IS_DEMO, access, callServer } from './store.js';
import { avatarUrl } from './avatars.js';

const STICKERS = [
  { id: 'hi', pic: 'student', say: 'สวัสดีจ้า' },
  { id: 'miss', pic: 'cat', say: 'คิดถึงนะ' },
  { id: 'hug', pic: 'bear', say: 'กอดๆ นะ' },
  { id: 'cheer', pic: 'dance', say: 'สู้ๆ เด้อ' },
  { id: 'join', pic: 'brave', say: 'เจอกันนะ!' },
  { id: 'coffee', pic: 'chef', say: 'ชวนกินข้าว' },
  { id: 'love', pic: 'merit', say: 'รักเพื่อน' },
  { id: 'laugh', pic: 'shades', say: 'ฮ่าๆ แซวๆ' }
];
const stickerById = (id) => STICKERS.find((s) => s.id === id) || null;

const COLORS = [
  { id: 'yellow', label: 'เหลือง', bg: '#FEF3C7', border: '#F59E0B', ink: '#451A03' },
  { id: 'pink', label: 'ชมพู', bg: '#FCE7F3', border: '#EC4899', ink: '#500724' },
  { id: 'blue', label: 'ฟ้า', bg: '#DBEAFE', border: '#3B82F6', ink: '#172554' },
  { id: 'mint', label: 'มิ้นต์', bg: '#D1FAE5', border: '#10B981', ink: '#064E3B' },
  { id: 'lavender', label: 'ม่วง', bg: '#EDE9FE', border: '#8B5CF6', ink: '#2E1065' }
];
const colorOf = (id) => COLORS.find((c) => c.id === id) || COLORS[0];

const CSS = `
.fn-head{display:flex;gap:14px;align-items:center;padding:14px;border-radius:20px;background:linear-gradient(135deg,rgba(79,70,229,.12),rgba(236,72,153,.12));border:1px solid var(--border);margin-bottom:12px}
.fn-ava{position:relative;flex:0 0 auto;width:72px;height:72px;border-radius:22px;overflow:hidden;background:var(--cream-warm);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.5rem;color:#fff;box-shadow:0 6px 16px -6px rgba(15,23,42,.35)}
.fn-ava img{width:100%;height:100%;object-fit:contain}
.fn-ava-dot{position:absolute;right:4px;bottom:4px;width:13px;height:13px;border-radius:50%;background:#16A34A;border:2.5px solid #fff}
.fn-room-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 10px;border-radius:999px;background:var(--navy);color:#fff;font-size:.82rem;font-weight:700;line-height:1.45}
.fn-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;border-radius:18px;background:var(--cream-warm);margin-bottom:12px}
.fn-tabs button{min-height:44px;border:0;border-radius:14px;background:transparent;color:var(--ink-muted);font:inherit;font-weight:700;font-size:.94rem;cursor:pointer;transition:transform .2s}
.fn-tabs button.on{background:var(--surface);color:var(--navy);box-shadow:0 4px 12px -4px rgba(20,40,90,.2)}
.fn-tabs button.on.priv{background:linear-gradient(135deg,#7C3AED,#EC4899);color:#fff}
.fn-board{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:10px;margin:10px 0 14px;max-height:38dvh;overflow-y:auto;padding:4px 2px}
.fn-postit{position:relative;border-radius:16px;padding:12px 11px 10px;border:1.5px solid;box-shadow:0 6px 14px -8px rgba(15,23,42,.28);overflow-wrap:anywhere;display:flex;flex-direction:column;gap:5px;font-size:.92rem;line-height:1.45}
.fn-postit:nth-child(odd){transform:rotate(-1.2deg)}
.fn-postit:nth-child(even){transform:rotate(1deg)}
.fn-postit:hover{transform:rotate(0) scale(1.01)}
.fn-postit::before{content:'';position:absolute;top:5px;left:50%;transform:translateX(-50%);width:28px;height:6px;border-radius:4px;background:rgba(0,0,0,.12)}
.fn-stk-show{display:flex;flex-direction:column;align-items:center;margin:2px 0}
.fn-stk-show img{width:68px;height:80px;object-fit:contain;margin-bottom:-6px}
.fn-stk-show span{background:#fff;color:#BE123C;border:1.5px solid #BE123C;border-radius:12px;padding:0 9px;font-size:.78rem;font-weight:700}
.fn-del{position:absolute;top:4px;right:6px;border:0;background:rgba(255,255,255,.7);color:#B91C1C;border-radius:50%;width:24px;height:24px;font-size:.82rem;cursor:pointer;display:grid;place-items:center}
.fn-colors{display:flex;gap:8px;align-items:center;margin:6px 0 8px}
.fn-colors button{width:30px;height:30px;border-radius:50%;border:2.5px solid rgba(0,0,0,.12);cursor:pointer;padding:0}
.fn-colors button.on{border-color:#1E1B4B;box-shadow:0 0 0 2px #fff inset;transform:scale(1.12)}
.fn-stks{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:none}
.fn-stks::-webkit-scrollbar{display:none}
.fn-stks button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;width:64px;padding:4px 2px;border-radius:14px;border:2px solid var(--border);background:var(--surface);color:var(--ink);font:inherit;font-size:.72rem;font-weight:600;cursor:pointer}
.fn-stks button.on{border-color:#EC4899;background:#FDF2F8;color:#9D174D}
.fn-stks img{width:42px;height:50px;object-fit:contain}
.fn-priv-list{display:flex;flex-direction:column;gap:8px;max-height:36dvh;overflow-y:auto;padding:6px 2px;margin-bottom:10px}
.fn-priv-item{max-width:86%;padding:9px 12px;border-radius:16px;font-size:.94rem;line-height:1.45;overflow-wrap:anywhere;position:relative}
.fn-priv-item.in{align-self:flex-start;background:var(--cream-warm);color:var(--ink);border-top-left-radius:5px}
.fn-priv-item.out{align-self:flex-end;background:linear-gradient(135deg,#6366F1,#EC4899);color:#fff;border-top-right-radius:5px}
.fn-priv-item small{display:block;font-size:.74rem;opacity:.78;margin-top:3px}
.fn-priv-note-pill{display:block;padding:9px 12px;border-radius:12px;border:2px solid #111;background:#FFD670;color:#111;font-size:.86rem;font-weight:600;line-height:1.5;margin-bottom:10px;box-shadow:2px 2px 0 #111}
.fn-inbox-row{display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:16px;border:1.5px solid var(--border);background:var(--surface);margin-bottom:9px;overflow-wrap:anywhere}
.fn-inbox-row.unread{background:#FFF1F5;border-color:#F43F5E;box-shadow:0 4px 12px -6px rgba(244,63,94,.4)}
.fn-red-badge{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:#E11D48;color:#fff;font-size:.78rem;font-weight:800;line-height:1;box-shadow:0 2px 6px rgba(225,29,72,.45)}
.fn-ac-dot{position:absolute;top:-3px;right:-3px;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#E11D48;color:#fff;font-size:.7rem;font-weight:800;display:inline-flex;align-items:center;justify-content:center;border:2px solid #fff;line-height:1}
.fn-clickable{cursor:pointer}
`;

function ensureCss() {
  if (!document.getElementById('friendNotesCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="friendNotesCss">${CSS}</style>`);
  }
}

let unreadCount = 0;
let badgeListeners = new Set();
let demoNotes = null;

function ensureDemo(ctx) {
  if (demoNotes) return demoNotes;
  const profiles = ctx.getState().profiles.filter((p) => p.id !== ctx.me.id);
  const a = profiles[0] || { id: 'p-102', nickname: 'เอ๋', roomId: 1 };
  const b = profiles[3] || { id: 'p-201', nickname: 'ตุ๊กตา', roomId: 2 };
  const c = profiles[5] || { id: 'p-501', nickname: 'นก', roomId: 5 };
  const now = Date.now();
  demoNotes = [
    { id: 'd-pub-1', authorId: a.id, authorName: `${a.nickname} (${ctx.roomCode(a.roomId)})`, targetId: ctx.me.id, kind: 'public', body: 'คิดถึงมาก เจอกันวันงานเลี้ยงรุ่นนะเพื่อน!', color: 'yellow', sticker: 'hug', readAt: now, at: now - 3600000 * 5 },
    { id: 'd-pub-2', authorId: b.id, authorName: `${b.nickname} (${ctx.roomCode(b.roomId)})`, targetId: a.id, kind: 'public', body: 'สมัยเรียนชอบแอบกินขนมใต้โต๊ะด้วยกัน จำได้ไหม ฮ่าๆ', color: 'pink', sticker: 'laugh', readAt: now, at: now - 3600000 * 3 },
    { id: 'd-pub-3', authorId: c.id, authorName: `${c.nickname} (${ctx.roomCode(c.roomId)})`, targetId: a.id, kind: 'public', body: 'ผ่านเชียงใหม่แวะดื่มกาแฟด้วยกันนะ!', color: 'mint', sticker: 'coffee', readAt: now, at: now - 3600000 * 2 },
    { id: 'd-prv-1', authorId: b.id, authorName: `${b.nickname} (${ctx.roomCode(b.roomId)})`, targetId: ctx.me.id, kind: 'private', body: 'ส่งข้อความลับมาถามว่าวันงานจะใส่ชุดสีไหนดี นัดแต่งเหมือนกันไหม?', color: 'lavender', sticker: 'miss', readAt: null, at: now - 1800000 },
    { id: 'd-prv-2', authorId: c.id, authorName: `${c.nickname} (${ctx.roomCode(c.roomId)})`, targetId: ctx.me.id, kind: 'private', body: 'ไว้เจอกันหน้างานนะ อยากฝากรูปเก่าสมัย ม.6 ให้ดู!', color: 'blue', sticker: 'join', readAt: null, at: now - 600000 }
  ];
  return demoNotes;
}

function demoCall(ctx, body) {
  const list = ensureDemo(ctx);
  const myId = ctx.me.id;
  const act = body.p_act || 'summary';
  const unread = () => list.filter((n) => n.kind === 'private' && n.targetId === myId && !n.readAt).length;
  if (act === 'summary') return { ok: true, unread: unread() };
  if (act === 'profile') {
    const t = body.p_target;
    return {
      ok: true,
      publicNotes: list.filter((n) => n.kind === 'public' && n.targetId === t).sort((a, b) => b.at - a.at),
      privateNotes: list.filter((n) => n.kind === 'private' && ((n.authorId === myId && n.targetId === t) || (n.authorId === t && n.targetId === myId))).sort((a, b) => a.at - b.at),
      unread: unread()
    };
  }
  if (act === 'inbox') {
    return {
      ok: true,
      received: list.filter((n) => n.kind === 'private' && n.targetId === myId).sort((a, b) => b.at - a.at),
      sent: list.filter((n) => n.kind === 'private' && n.authorId === myId).sort((a, b) => b.at - a.at),
      unread: unread()
    };
  }
  if (act === 'send_public' || act === 'send_private') {
    const note = {
      id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorId: myId,
      authorName: `${ctx.me.nickname} (${ctx.roomCode(ctx.me.roomId)})`,
      targetId: body.p_target,
      kind: act === 'send_private' ? 'private' : 'public',
      body: String(body.p_text || '').trim(),
      color: body.p_color || 'yellow',
      sticker: body.p_sticker || null,
      readAt: null,
      at: Date.now()
    };
    list.push(note);
    return { ok: true, id: note.id, note, unread: unread() };
  }
  if (act === 'mark_read') {
    list.forEach((n) => {
      if (n.kind === 'private' && n.targetId === myId && !n.readAt && (!body.p_target || n.authorId === body.p_target)) n.readAt = Date.now();
    });
    return { ok: true, unread: unread() };
  }
  if (act === 'delete') {
    const idx = list.findIndex((n) => n.id === body.p_id);
    if (idx >= 0) list.splice(idx, 1);
    return { ok: true, unread: unread() };
  }
  return { ok: true, unread: unread() };
}

async function rpc(ctx, body) {
  const res = IS_DEMO ? demoCall(ctx, body) : await callServer('chs35_friend_note', body);
  if (typeof res?.unread === 'number') setUnread(res.unread);
  return res;
}

function setUnread(n) {
  unreadCount = Math.max(0, Number(n) || 0);
  paintBadges();
  badgeListeners.forEach((fn) => fn(unreadCount));
}

export const getUnreadNoteCount = () => unreadCount;
export const onUnreadChange = (fn) => badgeListeners.add(fn);

function paintBadges() {
  const btn = document.getElementById('roleSwitchBtn');
  if (!btn) return;
  btn.style.position = 'relative';
  let dot = btn.querySelector('.fn-ac-dot');
  if (unreadCount > 0) {
    if (!dot) {
      dot = document.createElement('span');
      dot.className = 'fn-ac-dot';
      btn.appendChild(dot);
    }
    dot.textContent = unreadCount > 99 ? '99+' : String(unreadCount);
    dot.title = `โน้ตลับยังไม่อ่าน ${unreadCount} ฉบับ`;
  } else if (dot) {
    dot.remove();
  }
}

export async function refreshNoteBadge(getCtx) {
  ensureCss();
  const ctx = getCtx();
  if (!ctx?.trusted || (!IS_DEMO && !access.code)) return setUnread(0);
  try {
    await rpc(ctx, { p_act: 'summary' });
  } catch {
    // ตารางอาจยังไม่ถูกติดตั้งบนฐานข้อมูล หรือเน็ตขัดข้อง
  }
}

const fmtAt = (ms) => {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

function stickerHtml(id) {
  const s = stickerById(id);
  if (!s) return '';
  return `<div class="fn-stk-show"><img src="${avatarUrl(s.pic)}" alt="${s.say}" /><span>${s.say}</span></div>`;
}

function avatarHtml(p, esc, online = false) {
  const pic = p.photoNowUrl || p.photoThenUrl || '';
  const isCart = /\/public\/avatars\//.test(pic);
  const fit = isCart ? 'object-fit:contain;object-position:center;' : 'object-fit:cover;object-position:center 18%;';
  const ini = esc([...(p.nickname || '?')].slice(0, 2).join(''));
  const img = pic ? `<img src="${esc(pic)}" alt="" style="${fit}" />` : `<span>${ini}</span>`;
  return `<div class="fn-ava" style="border-radius:50%;background:${pic ? 'var(--cream-warm)' : p.avatarTone || '#4F46E5'};">${img}${online ? '<span class="fn-ava-dot" title="ออนไลน์อยู่"></span>' : ''}</div>`;
}

/** เปิดหน้าต่างโปรไฟล์เพื่อน (ดูได้ทั้งห้องเดียวกันและข้ามห้อง) */
export async function openFriendModal(getCtx, profileId, startTab = 'public', onlineIds = new Set()) {
  ensureCss();
  const ctx = getCtx();
  const target = ctx.getState().profiles.find((p) => p.id === profileId);
  if (!target) return ctx.toast('ไม่พบข้อมูลเพื่อนคนนี้ค่ะ');
  const isSelf = target.id === ctx.me.id;
  const { esc } = ctx;
  const roomLabel = Number(target.roomId) ? ctx.roomCode(target.roomId) : 'เพื่อนเก่า / หาห้องอยู่';
  let tab = startTab === 'private' && !isSelf ? 'private' : 'public';
  let color = 'yellow';
  let pickedStk = '';
  let data = { publicNotes: [], privateNotes: [] };
  let loading = true;

  const paint = () => {
    const canPost = Boolean(ctx.trusted);
    const pubHtml = loading
      ? '<p style="text-align:center;color:var(--ink-muted);padding:18px 0;">กำลังโหลดโพสต์อิท...</p>'
      : data.publicNotes.length
      ? `<div class="fn-board">${data.publicNotes
          .map((n) => {
            const c = colorOf(n.color);
            const canDel = n.authorId === ctx.me.id || target.id === ctx.me.id || ctx.committee;
            return `<div class="fn-postit" style="background:${c.bg};border-color:${c.border};color:${c.ink};">
              ${canDel ? `<button type="button" class="fn-del" data-fn-del="${esc(n.id)}" aria-label="ลบโพสต์อิท">✕</button>` : ''}
              ${stickerHtml(n.sticker)}
              ${n.body ? `<div style="margin-top:4px;white-space:pre-wrap;">${esc(n.body)}</div>` : ''}
              <small style="opacity:.78;margin-top:auto;font-size:.76rem;">— ${esc(n.authorName)}<br/>${esc(fmtAt(n.at))}</small>
            </div>`;
          })
          .join('')}</div>`
      : '<p style="text-align:center;color:var(--ink-muted);padding:14px 0;background:var(--cream);border-radius:14px;">ยังไม่มีโพสต์อิทบนหน้าเพื่อนคนนี้ มาแปะใบแรกกันเลยค่ะ</p>';

    const privHtml = loading
      ? '<p style="text-align:center;color:var(--ink-muted);padding:18px 0;">กำลังเปิดโน้ตลับ...</p>'
      : `<div class="fn-priv-note-pill">🔒 เห็นได้แค่คุณกับ <strong>${esc(target.nickname)}</strong> เท่านั้น คนอื่นและแอดมินอ่านไม่ได้ค่ะ</div>
         ${
           data.privateNotes.length
             ? `<div class="fn-priv-list" id="fnPrivList">${data.privateNotes
                 .map((n) => {
                   const out = n.authorId === ctx.me.id;
                   return `<div class="fn-priv-item ${out ? 'out' : 'in'}">
                     ${stickerHtml(n.sticker)}
                     ${n.body ? `<div style="white-space:pre-wrap;">${esc(n.body)}</div>` : ''}
                     <small>${esc(fmtAt(n.at))}${out ? (n.readAt ? ' • อ่านแล้ว ✓' : ' • ส่งแล้ว') : ''}
                       <button type="button" data-fn-del="${esc(n.id)}" style="border:0;background:none;color:inherit;text-decoration:underline;font-size:.74rem;cursor:pointer;margin-left:6px;">ลบ</button>
                     </small>
                   </div>`;
                 })
                 .join('')}</div>`
             : `<p style="text-align:center;color:var(--ink-muted);padding:14px 0;background:var(--cream);border-radius:14px;">ยังไม่มีโน้ตลับกับ ${esc(target.nickname)} ลองส่งข้อความส่วนตัวทักไปได้เลยค่ะ</p>`
         }`;

    const composer = canPost
      ? `<form id="fnForm" style="margin-top:8px;padding-top:10px;border-top:1px solid var(--border);">
          ${
            tab === 'public'
              ? `<div class="fn-colors"><span style="font-size:.82rem;font-weight:700;color:var(--ink-muted);">สีโพสต์อิท:</span>${COLORS.map((c) => `<button type="button" data-fn-col="${c.id}" class="${c.id === color ? 'on' : ''}" style="background:${c.bg};" aria-label="สี${c.label}" title="สี${c.label}"></button>`).join('')}</div>`
              : ''
          }
          <div class="fn-stks" aria-label="เลือกสติกเกอร์">${STICKERS.map((s) => `<button type="button" data-fn-stk="${s.id}" class="${s.id === pickedStk ? 'on' : ''}"><img src="${avatarUrl(s.pic)}" alt="" /><span>${s.say}</span></button>`).join('')}</div>
          <div style="display:flex;gap:8px;align-items:flex-end;">
            <textarea id="fnText" class="input" rows="2" maxlength="400" placeholder="${tab === 'public' ? `เขียนข้อความแซวหรือฝากโพสต์อิทให้ ${esc(target.nickname)}...` : `เขียนโน้ตลับถึง ${esc(target.nickname)} (เห็นแค่ 2 คน)...`}" style="flex:1;min-width:0;min-height:48px;resize:none;"></textarea>
            <button type="submit" class="btn btn-primary" style="min-height:48px;white-space:nowrap;">${tab === 'public' ? 'แปะเลย' : 'ส่งลับ'}</button>
          </div>
        </form>`
      : '<p style="margin:10px 0 0;color:var(--ink-muted);text-align:center;">🔒 ลงทะเบียนและให้กรรมการยืนยันก่อน จึงจะฝากข้อความถึงเพื่อนได้ค่ะ</p>';

    ctx.openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <h3 style="margin:0;font-size:1.1rem;">โปรไฟล์เพื่อน ฉ.ส. 35</h3>
        <button type="button" class="icon-circle-btn" id="fnClose" aria-label="ปิด" style="width:auto;padding:0 12px;border-radius:999px;font-size:.86rem;">✕ ปิด</button>
      </div>
      <div class="fn-head">
        ${avatarHtml(target, esc, onlineIds.has(target.id))}
        <div style="min-width:0;flex:1;line-height:1.45;overflow-wrap:anywhere;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:1.25rem;color:var(--navy);">“${esc(target.nickname)}”</strong>
            <span class="fn-room-pill">${esc(roomLabel)}</span>
          </div>
          ${target.currentName || target.maidenName ? `<div style="font-size:.92rem;font-weight:600;">${esc(target.currentName || target.maidenName)}</div>` : ''}
          <div style="font-size:.82rem;color:var(--ink-muted);">
            ${target.province ? `📍 ${esc(target.province)}` : ''}${target.province && target.occupation ? ' • ' : ''}${target.occupation ? esc(target.occupation) : ''}
          </div>
          ${target.bioQuote ? `<div style="font-size:.84rem;color:var(--coral);margin-top:2px;">“${esc(target.bioQuote)}”</div>` : ''}
        </div>
      </div>
      ${
        isSelf
          ? '<div style="font-size:.92rem;font-weight:700;color:var(--navy);margin:6px 0;">📌 โพสต์อิทที่เพื่อนแปะไว้ให้คุณ</div>'
          : `<div class="fn-tabs" role="tablist">
              <button type="button" role="tab" data-fn-tab="public" class="${tab === 'public' ? 'on' : ''}">📌 โพสต์อิท (${data.publicNotes.length})</button>
              <button type="button" role="tab" data-fn-tab="private" class="${tab === 'private' ? 'on priv' : ''}">💌 โน้ตลับ (${data.privateNotes.length})</button>
            </div>`
      }
      ${tab === 'public' ? pubHtml : privHtml}
      ${composer}
    `);

    const closeBtn = document.getElementById('fnClose');
    if (closeBtn) closeBtn.onclick = ctx.closeModal;
    document.querySelectorAll('[data-fn-tab]').forEach((b) => {
      b.onclick = async () => {
        tab = b.dataset.fnTab;
        if (tab === 'private' && data.privateNotes.some((n) => n.targetId === ctx.me.id && !n.readAt)) {
          try {
            await rpc(ctx, { p_act: 'mark_read', p_target: target.id });
            data.privateNotes.forEach((n) => {
              if (n.targetId === ctx.me.id && !n.readAt) n.readAt = Date.now();
            });
          } catch {}
        }
        paint();
      };
    });
    document.querySelectorAll('[data-fn-col]').forEach((b) => {
      b.onclick = () => {
        color = b.dataset.fnCol;
        paint();
      };
    });
    document.querySelectorAll('[data-fn-stk]').forEach((b) => {
      b.onclick = () => {
        pickedStk = pickedStk === b.dataset.fnStk ? '' : b.dataset.fnStk;
        document.querySelectorAll('[data-fn-stk]').forEach((x) => x.classList.toggle('on', x.dataset.fnStk === pickedStk));
      };
    });
    document.querySelectorAll('[data-fn-del]').forEach((b) => {
      b.onclick = async () => {
        try {
          await rpc(ctx, { p_act: 'delete', p_id: b.dataset.fnDel });
          data.publicNotes = data.publicNotes.filter((n) => n.id !== b.dataset.fnDel);
          data.privateNotes = data.privateNotes.filter((n) => n.id !== b.dataset.fnDel);
          ctx.toast('ลบข้อความแล้วค่ะ');
          paint();
        } catch {
          ctx.toast('ลบไม่สำเร็จ ลองใหม่อีกครั้งนะคะ');
        }
      };
    });
    const form = document.getElementById('fnForm');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const textEl = document.getElementById('fnText');
        const text = textEl.value.trim();
        if (!text && !pickedStk) return ctx.toast('พิมพ์ข้อความหรือเลือกสติกเกอร์ก่อนนะคะ');
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        try {
          const out = await rpc(ctx, {
            p_act: tab === 'private' ? 'send_private' : 'send_public',
            p_target: target.id,
            p_text: text,
            p_color: color,
            p_sticker: pickedStk || null
          });
          if (out?.note) {
            if (tab === 'private') data.privateNotes.push(out.note);
            else data.publicNotes.unshift(out.note);
          }
          pickedStk = '';
          ctx.toast(tab === 'private' ? `ส่งโน้ตลับถึง ${target.nickname} แล้วค่ะ 💌` : `แปะโพสต์อิทให้ ${target.nickname} แล้วค่ะ 📌`);
          paint();
          const pl = document.getElementById('fnPrivList');
          if (pl) pl.scrollTop = pl.scrollHeight;
        } catch (err) {
          btn.disabled = false;
          ctx.toast(err.message === 'slow' ? 'ส่งเร็วมากเลยค่ะ พักสักครู่แล้วส่งใหม่นะคะ' : 'ส่งยังไม่สำเร็จ กรุณาลองอีกครั้งค่ะ');
        }
      };
    }
    const pl = document.getElementById('fnPrivList');
    if (pl) pl.scrollTop = pl.scrollHeight;
  };

  paint();
  try {
    const res = await rpc(ctx, { p_act: 'profile', p_target: target.id });
    data = { publicNotes: res.publicNotes || [], privateNotes: res.privateNotes || [] };
    if (tab === 'private' && data.privateNotes.some((n) => n.targetId === ctx.me.id && !n.readAt)) {
      await rpc(ctx, { p_act: 'mark_read', p_target: target.id });
      data.privateNotes.forEach((n) => {
        if (n.targetId === ctx.me.id && !n.readAt) n.readAt = Date.now();
      });
    }
  } catch {
    ctx.toast('ยังโหลดโพสต์อิทไม่ได้ (โปรดติดตั้ง friend_notes.sql บน Supabase)');
  }
  loading = false;
  if (document.getElementById('fnClose')) paint();
}

/** เปิดกล่องจดหมายส่วนตัว (Inbox) แสดงโน้ตลับที่ได้รับและส่งแล้ว */
export async function openInboxModal(getCtx) {
  ensureCss();
  const ctx = getCtx();
  if (!ctx?.trusted) return ctx.toast('ลงทะเบียนและให้กรรมการยืนยันก่อน จึงจะเปิดกล่องจดหมายได้ค่ะ');
  const { esc } = ctx;
  let tab = 'received';
  let loading = true;
  let box = { received: [], sent: [] };

  const paint = () => {
    const list = tab === 'received' ? box.received : box.sent;
    const html = loading
      ? '<p style="text-align:center;color:var(--ink-muted);padding:24px 0;">กำลังเปิดกล่องจดหมาย...</p>'
      : list.length
      ? `<div style="max-height:56dvh;overflow-y:auto;padding-right:2px;">${list
          .map((n) => {
            const otherId = tab === 'received' ? n.authorId : n.targetId;
            const other = ctx.getState().profiles.find((p) => p.id === otherId);
            const otherRoom = other && Number(other.roomId) ? ctx.roomCode(other.roomId) : '';
            const label = other ? `${other.nickname}${otherRoom ? ` (${otherRoom})` : ''}` : n.authorName;
            const isUnread = tab === 'received' && !n.readAt;
            return `<div class="fn-inbox-row${isUnread ? ' unread' : ''}">
              ${other ? avatarHtml(other, esc, false) : `<div class="fn-ava" style="width:48px;height:48px;background:#6366F1;">💌</div>`}
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong>${tab === 'received' ? 'จาก' : 'ถึง'} ${esc(label)}</strong>
                  ${isUnread ? '<span class="fn-red-badge" style="font-size:.7rem;min-width:auto;padding:0 7px;height:19px;">ใหม่</span>' : ''}
                </div>
                ${stickerHtml(n.sticker)}
                ${n.body ? `<div style="margin:4px 0;white-space:pre-wrap;">${esc(n.body)}</div>` : ''}
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;">
                  <small style="color:var(--ink-muted);">${esc(fmtAt(n.at))}${tab === 'sent' ? (n.readAt ? ' • อ่านแล้ว ✓' : ' • รออ่าน') : ''}</small>
                  ${other ? `<button type="button" class="btn btn-primary btn-sm" data-fn-reply="${esc(otherId)}" style="min-height:34px;padding:2px 12px;margin-left:auto;">ตอบกลับ</button>` : ''}
                  <button type="button" class="btn btn-outline btn-sm" data-fn-idel="${esc(n.id)}" style="min-height:34px;padding:2px 10px;">ลบ</button>
                </div>
              </div>
            </div>`;
          })
          .join('')}</div>`
      : `<p style="text-align:center;color:var(--ink-muted);padding:28px 12px;background:var(--cream);border-radius:16px;">${tab === 'received' ? 'ยังไม่มีโน้ตลับเข้ามาค่ะ' : 'คุณยังไม่เคยส่งโน้ตลับหาใคร ลองแตะชื่อเพื่อนแล้วฝากโน้ตลับดูนะคะ'}</p>`;

    ctx.openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;display:flex;align-items:center;gap:8px;">💌 กล่องจดหมายส่วนตัว ${unreadCount ? `<span class="fn-red-badge">${unreadCount}</span>` : ''}</h3>
        <button type="button" class="icon-circle-btn" id="fnInboxClose" aria-label="ปิด">✕</button>
      </div>
      <div class="fn-priv-note-pill">🔒 โน้ตลับในกล่องนี้เห็นได้แค่คุณกับคู่สนทนา 2 คนเท่านั้น</div>
      <div class="fn-tabs">
        <button type="button" data-fn-itab="received" class="${tab === 'received' ? 'on priv' : ''}">ได้รับ (${box.received.length})</button>
        <button type="button" data-fn-itab="sent" class="${tab === 'sent' ? 'on' : ''}">ที่ส่งแล้ว (${box.sent.length})</button>
      </div>
      ${html}
    `);
    document.getElementById('fnInboxClose').onclick = ctx.closeModal;
    document.querySelectorAll('[data-fn-itab]').forEach((b) => {
      b.onclick = () => {
        tab = b.dataset.fnItab;
        paint();
      };
    });
    document.querySelectorAll('[data-fn-reply]').forEach((b) => {
      b.onclick = () => openFriendModal(getCtx, b.dataset.fnReply, 'private');
    });
    document.querySelectorAll('[data-fn-idel]').forEach((b) => {
      b.onclick = async () => {
        try {
          await rpc(ctx, { p_act: 'delete', p_id: b.dataset.fnIdel });
          box.received = box.received.filter((n) => n.id !== b.dataset.fnIdel);
          box.sent = box.sent.filter((n) => n.id !== b.dataset.fnIdel);
          paint();
        } catch {
          ctx.toast('ลบไม่สำเร็จค่ะ');
        }
      };
    });
  };

  paint();
  try {
    const res = await rpc(ctx, { p_act: 'inbox' });
    box = { received: res.received || [], sent: res.sent || [] };
    if (box.received.some((n) => !n.readAt)) {
      await rpc(ctx, { p_act: 'mark_read' });
      box.received.forEach((n) => {
        if (!n.readAt) n.readAt = Date.now();
      });
    }
  } catch {
    ctx.toast('ยังเปิดกล่องจดหมายไม่ได้ (โปรดติดตั้ง friend_notes.sql บน Supabase)');
  }
  loading = false;
  if (document.getElementById('fnInboxClose')) paint();
}

/** ฟังการคลิกที่ชื่อหรือรูปเพื่อนทั่วทั้งแอพ (ใช้ data-open-profile="<profileId>") */
let bound = false;
export function bindFriendProfileClicks(getCtx) {
  ensureCss();
  if (bound) return;
  bound = true;
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('[data-open-profile]');
    if (!el) return;
    const id = el.dataset.openProfile;
    if (!id || id === 'guest' || id.startsWith('staff-')) return;
    e.stopPropagation();
    openFriendModal(getCtx, id, el.dataset.openTab || 'public');
  });
}
