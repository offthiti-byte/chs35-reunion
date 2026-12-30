/**
 * ฉ.ส. 35 — "ฉันอยู่ไหน?" ชวนทุกห้องช่วยเพื่อนที่จำห้อง ม.ปลาย ไม่ได้
 *
 * คำทายเก็บเป็นข้อความในสมุดเฟรนด์ชิป (friendshipNotes) ของเพื่อนคนนั้น พร้อมเลขห้อง guessRoom
 * เพราะเซิร์ฟเวอร์ยอมให้เพื่อนที่ยืนยันแล้วเพิ่มส่วนนี้ได้อยู่แล้ว และเป็นผู้ใส่ authorId ให้เอง จึงสวมชื่อกันทายไม่ได้
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง styles.css เก่าจะได้แสดงถูกต้อง
 */
import { avatarOf, realPhoto } from './avatars.js';

export const isLost = (p) => Number(p.roomId) === 0;
const FOUND_DAYS = 14;
// ข้อความที่ระบบใส่ให้ตอนลงทะเบียน ไม่ใช่คำใบ้
const hintOf = (p) => (/^เพิ่งลงทะเบียนเข้าบ้าน/.test(p.bioQuote || '') ? '' : p.bioQuote || '');

/** คำทายล่าสุดของแต่ละคน (ทายใหม่ = เปลี่ยนใจ) ไม่นับของเจ้าตัว */
export function tally(p, validRooms) {
  const latest = new Map();
  let self = 0;
  for (const n of p.friendshipNotes || []) {
    const room = Number(n.guessRoom);
    if (!n.authorId || !validRooms.has(room)) continue;
    if (n.authorId === p.id) self = room;
    else latest.set(n.authorId, { room, name: n.authorName, text: n.guessWhy || '' });
  }
  const byRoom = new Map();
  for (const g of latest.values()) byRoom.set(g.room, (byRoom.get(g.room) || 0) + 1);
  return { latest, self, total: latest.size, ranked: [...byRoom].sort((a, b) => b[1] - a[1] || a[0] - b[0]) };
}

const BOX = 'background:linear-gradient(150deg,#FFF6D6 0%,#FFE3E3 100%);color:#132038;border:3px solid #D62828;border-radius:22px;padding:16px;margin:0 0 18px;box-shadow:0 10px 28px rgba(18,51,112,0.14);box-sizing:border-box;max-width:100%;overflow:hidden;';
const PERSON = 'background:#FFFFFF;border:1.5px solid #F2C9C9;border-radius:16px;padding:12px;margin-top:12px;';

/**
 * ctx: { state, me, trusted, committee, esc, roomCode }
 * trusted = เพื่อนที่กรรมการยืนยันแล้ว จึงจะเห็นรูปและทายได้
 */
export function renderLostRoom(ctx, { compact = false } = {}) {
  const { state, me, trusted, committee, esc } = ctx;
  const lost = state.profiles.filter(isLost);
  const shown = lost.filter((p) => p.isVerified || committee || p.id === me.id);
  const meLost = lost.some((p) => p.id === me.id);
  const count = lost.filter((p) => p.isVerified).length;

  if (compact) {
    if (!count) return '';
    return `
      <button type="button" data-lost-go style="${BOX}width:100%;display:flex;align-items:center;gap:12px;text-align:left;cursor:pointer;font:inherit;padding:12px 14px;">
        <span style="font-size:2rem;" aria-hidden="true">🙋‍♀️</span>
        <span style="flex:1;min-width:0;"><strong style="font-size:1.15rem;color:#B51D1D;">ฉันอยู่ไหน?</strong><br/>เพื่อน ${count} คนจำห้องไม่ได้ แตะไปช่วยกันทาย</span>
        <span aria-hidden="true" style="font-size:1.5rem;">›</span>
      </button>`;
  }

  const rooms = new Set(state.rooms.map((r) => Number(r.id)));
  const now = Date.now();
  const found = state.profiles.filter((p) => !isLost(p) && now - Number(p.foundAtMs || 0) < FOUND_DAYS * 86400000);

  return `
    <section id="sec-lost" aria-label="ฉันอยู่ไหน ช่วยเพื่อนหาห้อง" style="${BOX}scroll-margin-top:130px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div aria-hidden="true" style="font-size:3rem;line-height:1;">🙋‍♀️</div>
        <div style="min-width:0;">
          <h2 style="margin:0;font-size:1.7rem;line-height:1.25;color:#B51D1D;">ฉันอยู่ไหน?</h2>
          <p style="margin:2px 0 0;">${
            count
              ? `เพื่อน <strong>${count} คน</strong> จำห้อง ม.ปลาย ตัวเองไม่ได้ ใครเคยนั่งเรียนด้วยกัน ช่วยเรียกกลับห้องที!`
              : 'จำห้อง ม.ปลาย ตัวเองไม่ได้ใช่ไหม? ไม่เป็นไรเลย มาให้เพื่อนทั้งรุ่นช่วยกันทาย'
          }</p>
        </div>
      </div>
      ${trusted || meLost ? shown.map((p) => personCard(p, ctx, rooms)).join('') : count ? `<p style="${PERSON}margin-bottom:0;">🔒 ลงทะเบียนและให้กรรมการยืนยันก่อน จึงจะเห็นรูปเพื่อนและช่วยทายได้ค่ะ</p>` : ''}
      ${found.map((p) => foundCard(p, ctx, rooms)).join('')}
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
        ${meLost ? '' : '<button type="button" class="btn btn-primary btn-sm" data-lost-join>🤔 ฉันก็จำห้องไม่ได้</button>'}
        <button type="button" class="btn btn-line btn-sm" data-lost-share>💬 ชวนเพื่อนใน LINE มาช่วย</button>
      </div>
    </section>`;

  function foundCard(p) {
    const winners = [...tally(p, rooms).latest.values()].filter((g) => g.room === Number(p.roomId)).map((g) => esc(g.name));
    return `<div style="${PERSON}background:#E4F5EE;border-color:#1F7A5C;">🎉 <strong>เจอห้องแล้ว!</strong> “${esc(p.nickname)}” กลับบ้าน <strong>${esc(ctx.roomCode(p.roomId))}</strong> เรียบร้อย${winners.length ? `<br/>🏅 คนทายถูก: ${winners.join(', ')}` : ''}</div>`;
  }
}

function personCard(p, { me, trusted, committee, esc, state, roomCode }, rooms) {
  const t = tally(p, rooms);
  const own = p.id === me.id;
  const mine = t.latest.get(me.id);
  const photos = [[p.photoThenUrl, 'สมัยเรียน'], [p.photoNowUrl, avatarOf(p.photoNowUrl) ? 'การ์ตูนแทนตัว' : 'วันนี้']].filter(([url]) => url);
  const pics = photos.length
    ? photos
        .map(([url, label]) => `<figure style="margin:0;flex:1 1 0;min-width:0;max-width:190px;text-align:center;"><img src="${esc(url)}" alt="รูป${label}ของ ${esc(p.nickname)}" style="display:block;width:100%;height:170px;object-fit:contain;background:#F6F8FC;border-radius:12px;" /><figcaption style="font-size:0.85rem;">${label}</figcaption></figure>`)
        .join('')
    : `<div aria-hidden="true" style="width:96px;height:96px;border-radius:50%;background:#123370;color:#FFF;display:flex;align-items:center;justify-content:center;font-size:2.6rem;">?</div>`;
  const pick = t.self || t.ranked[0]?.[0] || 1;

  return `
    <article data-lost-person="${esc(p.id)}" style="${PERSON}">
      <div style="display:flex;gap:10px;justify-content:center;">${pics}</div>
      <div style="text-align:center;margin-top:8px;">
        <strong style="font-size:1.3rem;">“${esc(p.nickname)}”</strong> ${p.isVerified ? '' : '<span class="badge-soft badge-coral">⏳ รอกรรมการยืนยัน</span>'}
        <div>ชื่อสมัยเรียน: ${esc(p.maidenName)}${p.schoolAlias ? ` • ฉายา ${esc(p.schoolAlias)}` : ''}</div>
      </div>
      ${hintOf(p) ? `<div style="background:#FFF6D6;border-radius:12px;padding:8px 12px;margin-top:8px;overflow-wrap:anywhere;">💡 ${esc(hintOf(p))}</div>` : ''}
      <div style="margin-top:10px;">
        ${
          t.total
            ? t.ranked
                .slice(0, 3)
                .map(([room, n]) => `
          <div style="position:relative;background:#EBF0FA;border-radius:10px;margin-top:5px;overflow:hidden;">
            <div style="position:absolute;inset:0 auto 0 0;width:${Math.round((n / t.total) * 100)}%;background:#BFD3F5;"></div>
            <div style="position:relative;display:flex;justify-content:space-between;padding:5px 10px;"><strong>${esc(roomCode(room))}</strong><span>${n} คน</span></div>
          </div>`)
                .join('')
            : '<p style="margin:0;text-align:center;">ยังไม่มีใครทาย เป็นคนแรกเลยไหม?</p>'
        }
        ${[...t.latest.values()].filter((g) => g.text).slice(-3).map((g) => `<div style="margin-top:6px;overflow-wrap:anywhere;">💬 <strong>${esc(g.name)}:</strong> ${esc(g.text)}</div>`).join('')}
        ${t.self ? `<p style="margin:8px 0 0;font-weight:700;color:#14532D;">✅ เจ้าตัวบอกว่าใช่ ${esc(roomCode(t.self))} รอกรรมการย้ายเข้าห้อง</p>` : ''}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px;">
        ${own ? `<button type="button" class="btn btn-outline btn-sm" data-lost-hint>✏️ ใส่รูปและคำใบ้</button>${trusted ? '<button type="button" class="btn btn-primary btn-sm" data-lost-guess="' + esc(p.id) + '">💡 นึกออกแล้ว!</button>' : ''}` : ''}
        ${!own && trusted && me.id !== 'guest' ? `<button type="button" class="btn btn-primary btn-sm" data-lost-guess="${esc(p.id)}">${mine ? `✓ ทาย ${esc(roomCode(mine.room))} แล้ว (เปลี่ยนใจ)` : '🔍 ฉันรู้! อยู่ห้อง...'}</button>` : ''}
      </div>
      ${
        committee && p.isVerified
          ? `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin-top:10px;padding-top:10px;border-top:1px dashed #D9E2F2;">
        <span>👑 กรรมการ:</span>
        <select class="input" data-lost-room="${esc(p.id)}" aria-label="เลือกห้องให้ ${esc(p.nickname)}" style="width:auto;min-height:44px;padding:4px 10px;">${state.rooms.map((r) => `<option value="${Number(r.id)}" ${Number(r.id) === pick ? 'selected' : ''}>${esc(r.code)}</option>`).join('')}</select>
        <button type="button" class="btn btn-navy btn-sm" data-lost-move="${esc(p.id)}">ย้ายเข้าห้อง</button>
      </div>`
          : ''
      }
    </article>`;
}

/** hooks: { getState, getMe, roomCode, esc, openModal, closeModal, save, toast, celebrate, join, share, go, pickPhoto } */
export function bindLostRoom(h) {
  const all = (sel, fn) => document.querySelectorAll(sel).forEach((el) => (el.onclick = () => fn(el)));
  const person = (id) => h.getState().profiles.find((p) => p.id === id);
  all('[data-lost-go]', h.go);
  all('[data-lost-join]', h.join);
  all('[data-lost-share]', h.share);
  all('[data-lost-guess]', (el) => openGuess(el.dataset.lostGuess));
  all('[data-lost-hint]', openHint);
  all('[data-lost-move]', (el) => {
    const p = person(el.dataset.lostMove);
    const sel = [...document.querySelectorAll('[data-lost-room]')].find((s) => s.dataset.lostRoom === p?.id);
    if (!p || !sel) return;
    p.roomId = Number(sel.value);
    p.foundAtMs = Date.now();
    h.save();
    h.celebrate();
    h.toast(`🎉 “${p.nickname}” กลับบ้าน ${h.roomCode(p.roomId)} แล้ว!`);
  });

  function openGuess(id) {
    const p = person(id);
    if (!p) return;
    const own = p.id === h.getMe().id;
    h.openModal(`
      <h3>${own ? '💡 นึกออกแล้ว! ฉันอยู่ห้อง...' : `🔍 “${h.esc(p.nickname)}” อยู่ห้องไหนนะ?`}</h3>
      ${own ? '' : '<label for="lostWhy">จำอะไรเกี่ยวกับเพื่อนได้บ้าง (ไม่บังคับ)</label><input class="input" id="lostWhy" maxlength="140" placeholder="เช่น นั่งโต๊ะหลังฉัน ครูประจำชั้นคนเดียวกัน" style="margin-bottom:12px;" />'}
      <p style="margin:0 0 8px;"><strong>แตะเลือกห้อง</strong></p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px;">
        ${h.getState().rooms.map((r) => `<button type="button" class="btn btn-outline" data-lost-pick="${Number(r.id)}" style="padding:10px 6px;">${h.esc(r.code)}</button>`).join('')}
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="lostCancel" style="width:100%;margin-top:14px;">ปิด</button>`);
    document.getElementById('lostCancel').onclick = h.closeModal;
    all('[data-lost-pick]', (el) => {
      // หาใหม่ทุกครั้ง เพราะข้อมูลอาจถูกโหลดใหม่ระหว่างที่หน้าต่างเปิดอยู่
      const target = person(id);
      const me = h.getMe();
      const room = Number(el.dataset.lostPick);
      const why = document.getElementById('lostWhy')?.value.trim() || '';
      h.closeModal();
      if (!target) return;
      if (!isLost(target)) return h.toast('เพื่อนคนนี้เจอห้องแล้วค่ะ');
      const code = h.roomCode(room);
      target.friendshipNotes = [
        ...(target.friendshipNotes || []),
        {
          id: `fn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          authorId: me.id,
          authorName: `${me.nickname} (${h.roomCode(me.roomId)})`,
          text: own ? `นึกออกแล้ว ฉันอยู่ห้อง ${code}` : `🔍 ทายว่าอยู่ห้อง ${code}${why ? ` • ${why}` : ''}`,
          guessRoom: room,
          guessWhy: why,
          createdAt: new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
        }
      ];
      h.save();
      h.toast(own ? 'บอกกรรมการแล้ว รอย้ายเข้าห้องนะคะ' : `ทายว่า ${code} แล้ว ขอบคุณที่ช่วยเพื่อนค่ะ`);
    });
  }

  function openHint() {
    const me = h.getMe();
    const photos = {};
    h.openModal(`
      <h3>✏️ ช่วยให้เพื่อนจำฉันได้</h3>
      <form id="lostHintForm">
        <label for="lostHint"><strong>คำใบ้</strong> ครูประจำชั้น เพื่อนที่นั่งใกล้ หรือเรื่องที่จำได้</label>
        <textarea class="input" id="lostHint" maxlength="400" rows="3">${h.esc(hintOf(me))}</textarea>
        <label for="lostThen" style="display:block;margin-top:12px;"><strong>รูปสมัยเรียน</strong> ${me.photoThenUrl ? '(มีแล้ว เลือกใหม่เพื่อเปลี่ยน)' : ''}</label>
        <input type="file" accept="image/*" class="input" id="lostThen" />
        <label for="lostNow" style="display:block;margin-top:12px;"><strong>รูปวันนี้</strong> ${realPhoto(me.photoNowUrl) ? '(มีแล้ว เลือกใหม่เพื่อเปลี่ยน)' : ''}</label>
        <input type="file" accept="image/*" class="input" id="lostNow" />
        <button type="submit" class="btn btn-primary" style="width:100%;margin-top:16px;">บันทึก</button>
        <button type="button" class="btn btn-outline btn-sm" id="lostCancel" style="width:100%;margin-top:8px;">ยกเลิก</button>
      </form>`);
    document.getElementById('lostCancel').onclick = h.closeModal;
    const wire = (id, key) =>
      (document.getElementById(id).onchange = (e) => {
        if (e.target.files?.[0]) photos[key] = h.pickPhoto(e.target.files[0]);
      });
    wire('lostThen', 'photoThenUrl');
    wire('lostNow', 'photoNowUrl');
    document.getElementById('lostHintForm').onsubmit = async (e) => {
      e.preventDefault();
      const bioQuote = document.getElementById('lostHint').value.trim();
      const ready = {};
      try {
        for (const key of Object.keys(photos)) ready[key] = await photos[key];
      } catch {
        return h.toast('เปิดรูปนี้ไม่ได้ ลองเลือกรูปอื่นนะคะ');
      }
      const target = person(me.id);
      h.closeModal();
      if (!target) return;
      Object.assign(target, bioQuote ? { bioQuote } : {}, ready);
      h.save();
      h.toast('บันทึกคำใบ้แล้ว');
    };
  }
}
