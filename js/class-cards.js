/**
 * ฉ.ส. 35 — การ์ด "ฉันคือ ฉ.ส. 35" ที่เพื่อนโพสต์ในแอพ (คู่กับ supabase/class_cards.sql)
 * ใบใหม่ขึ้นหน้าแรก 1 วัน และรวมทุกใบของสัปดาห์ไว้ในหน้าอวดภาพ เซิร์ฟเวอร์ลบทิ้งจริงเมื่อขึ้นสัปดาห์ใหม่
 * ส่งขึ้นระบบเฉพาะตัวเลือก (แบบ ภาพ คำคม) แต่ละเครื่องวาดเองเมื่อเลื่อนมาเห็น คนละ 1 ใบ โพสต์ใหม่แทนใบเดิม
 * รายการอยู่ในหน่วยความจำเท่านั้น ห้ามเก็บลงเครื่องหรือใส่ใน state เพราะการ์ดต้องหายไปจริงเมื่อถูกลบ
 */
import { IS_DEMO, callServer } from './store.js';
import { CAPTIONS, STYLES, cardFonts, drawPicture } from './card-art.js';
import { AVATARS, realPhoto } from './avatars.js';
import { REACTIONS, scatter } from './reactions.js';

const DAY = 86400000;
const pack = (p) => [p.style, p.pic, p.caption, p.real ? 1 : 0, p.room ? 1 : 0].join('|');
function unpack(body) {
  const [style, pic, caption, real, room] = String(body || '').split('|');
  if (!STYLES.some((s) => s.id === style) || !(pic === 'photo' || AVATARS.some((a) => a.id === pic)) || !CAPTIONS[caption]) return null;
  return { style, pic, caption: Number(caption), real: real === '1', room: room === '1' };
}
const timeOf = (id) => Number(String(id).match(/^card-(\d{13})/)?.[1]) || 0;

let cards = null; // [{ id, owner, body, n: { heart: 2 } }] ใหม่สุดก่อน
let askedAt = 0;
const sent = new Set(); // แตะรัวๆ อิโมจิกระจายทุกครั้ง แต่ส่งขึ้นเซิร์ฟเวอร์ครั้งเดียว

/** โหมดสาธิต: อยู่ในหน่วยความจำ ไม่ส่งไปไหน */
function demoCall(ctx, { p_act: act, p_id: id, p_text: text }) {
  cards ||= ctx.state.profiles.filter((p) => p.isVerified && p.id !== ctx.me.id).slice(0, 4)
    .map((p, i) => ({ id: `card-${Date.now() - (i * 9 + 1) * 3600000}-demo${i}`, owner: p.id, body: [STYLES[i % 3].id, ['shades', 'cat', 'dance', 'curly'][i], i, 0, 1].join('|'), n: { heart: 5 - i } }));
  if (act === 'post') cards = [{ id: `card-${Date.now()}-me`, owner: ctx.me.id, body: text, n: {} }, ...cards.filter((c) => c.owner !== ctx.me.id)];
  if (act === 'delete') cards = cards.filter((c) => c.id !== id);
  if (act === 'react') cards = cards.map((c) => (c.id === id ? { ...c, n: { ...c.n, [text]: (c.n[text] || 0) + 1 } } : c));
  return { cards };
}
async function call(ctx, body = {}) {
  cards = (IS_DEMO ? demoCall(ctx, body) : await callServer('chs35_card', body)).cards;
  askedAt = Date.now();
}

export const myCard = (id) => {
  const c = (cards || []).find((x) => x.owner === id);
  const pick = c && unpack(c.body);
  return pick ? { id: c.id, pick } : null;
};

/** การ์ดของเพื่อนที่กรรมการยืนยันแล้ว ใหม่สุดก่อน */
function collectCards(ctx) {
  if (!ctx.trusted || !cards) return [];
  const people = new Map(ctx.state.profiles.filter((p) => p.isVerified).map((p) => [p.id, p]));
  return cards.map((c) => ({ id: String(c.id), owner: people.get(c.owner), pick: unpack(c.body) })).filter((c) => c.owner && c.pick);
}
/** ใบที่โพสต์ไม่เกิน 1 วัน */
export const newCards = (ctx) => collectCards(ctx).filter((c) => Date.now() - timeOf(c.id) < DAY);
const countOf = (id, kind) => Number(cards?.find((c) => c.id === id)?.n?.[kind]) || 0;

const nameOf = ({ owner, pick }) => (pick.real && (owner.currentName || owner.maidenName)) || owner.nickname;
const roomOf = ({ owner, pick }, ctx) => (pick.room && Number(owner.roomId) ? ctx.roomCode(owner.roomId) : '');

// ---------------------------------------------------------------------------
// วาดเมื่อเห็น ทีละใบ และจำไว้ใช้ซ้ำ หน้าเว็บถูกวาดใหม่บ่อยจะได้ไม่กะพริบ
// ---------------------------------------------------------------------------
const made = new Map();
const keyOf = (c, ctx) => JSON.stringify([pack(c.pick), nameOf(c), roomOf(c, ctx), c.pick.pic === 'photo' ? c.owner.photoNowUrl : '']);
let line = Promise.resolve();

function cardPicture(c, ctx, photoImg) {
  const key = keyOf(c, ctx);
  const job = line.then(async () => {
    if (made.has(key)) return made.get(key);
    const name = nameOf(c);
    const room = roomOf(c, ctx);
    const { late } = await cardFonts(`${name} ${room}`);
    const { src, photoMissing } = await drawPicture(c.pick, { name, room, photoImg, scale: 0.5, quality: 0.86 });
    if (!photoMissing && !late) made.set(key, src);
    return src;
  });
  line = job.catch(() => {});
  return job;
}

const photoTag = (c, esc) => (c.pick.pic === 'photo' && realPhoto(c.owner.photoNowUrl) ? `<img data-card-photo src="${esc(realPhoto(c.owner.photoNowUrl))}" alt="" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;" />` : '');
const FRAME = 'display:block;width:100%;height:auto;aspect-ratio:4/5;border-radius:14px;background:#14285A;';
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const total = (id) => REACTIONS.reduce((n, r) => n + countOf(id, r.kind), 0);

const strip = (list, ctx) => `<div data-cc-row style="display:flex;gap:12px;overflow-x:auto;padding:12px 2px 6px;-webkit-overflow-scrolling:touch;">
        ${list
          .map((c) => `<button type="button" data-card-open="${ctx.esc(c.id)}" aria-label="ดูการ์ดของ ${ctx.esc(c.owner.nickname)}" style="position:relative;flex:0 0 150px;width:150px;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:center;cursor:pointer;">
            ${photoTag(c, ctx.esc)}
            <img data-card-pic src="${made.get(keyOf(c, ctx)) || BLANK}" alt="" style="position:relative;${FRAME}" />
            <span data-card-count="${ctx.esc(c.id)}" style="display:block;margin-top:6px;font-weight:700;">❤️ ${total(c.id)}</span>
          </button>`)
          .join('')}
      </div>`;
const BOX = 'margin:0 0 14px;padding:14px;';
const HEAD = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;';

/** หน้าแรก: เฉพาะการ์ดที่โพสต์ใน 1 วัน ไม่มีก็ไม่แสดงอะไร */
function homeHtml(ctx) {
  const list = newCards(ctx);
  if (!list.length) return '';
  return `<section class="card" aria-label="การ์ดใหม่จากเพื่อน" style="${BOX}">
      <div style="${HEAD}">
        <h2 style="flex:1 1 150px;margin:0;font-size:1.2rem;">💌 การ์ดใหม่</h2>
        <button type="button" class="btn btn-outline btn-sm" data-cc-all style="min-height:44px;">ดูทั้งสัปดาห์ (${collectCards(ctx).length})</button>
      </div>
      ${strip(list, ctx)}
    </section>`;
}

/** หน้าอวดภาพ: ทุกใบของสัปดาห์นี้ */
function weekHtml(ctx) {
  if (!ctx.trusted || !cards) return '';
  const list = collectCards(ctx);
  return `<section class="card" aria-label="การ์ดเพื่อนสัปดาห์นี้" style="${BOX}">
      <div style="${HEAD}">
        <h3 style="flex:1 1 170px;margin:0;font-size:1.2rem;">💌 การ์ดเพื่อนสัปดาห์นี้${list.length ? ` (${list.length})` : ''}</h3>
        <button type="button" class="btn btn-primary btn-sm" data-cc-make style="min-height:46px;" hidden>${myCard(ctx.me.id) ? 'แก้การ์ดของฉัน' : 'ทำการ์ดของฉัน'}</button>
      </div>
      ${list.length ? strip(list, ctx) : '<p style="margin:10px 0 0;">ยังไม่มีใครโพสต์การ์ด มาเป็นคนแรกกันค่ะ</p>'}
      <p style="margin:6px 0 0;font-size:0.92rem;">ลบออกจากระบบเมื่อขึ้นสัปดาห์ใหม่ทุกวันจันทร์</p>
    </section>`;
}

const HTML = { home: homeHtml, week: weekHtml };
export const renderNewCards = (ctx) => `<div data-cc-slot="home">${homeHtml(ctx)}</div>`;
export const renderClassCards = (ctx) => `<div data-cc-slot="week">${weekHtml(ctx)}</div>`;

let watcher = null;
const scrolled = {};
let again = () => {}; // วาดเฉพาะช่องการ์ด ไม่วาดทั้งหน้าใหม่

/** เรียกทุกครั้งที่วาดหน้า แต่ถามเซิร์ฟเวอร์ไม่เกินนาทีละครั้ง */
export function bindClassCards(getCtx, make, canMake) {
  watcher?.disconnect();
  const slot = document.querySelector('[data-cc-slot]');
  if (!slot) return;
  again = () => {
    if (!slot.isConnected) return;
    slot.innerHTML = HTML[slot.dataset.ccSlot](getCtx());
    wire(slot, getCtx, make, canMake);
  };
  wire(slot, getCtx, make, canMake);
  const ctx = getCtx();
  if (!ctx.trusted || document.hidden || Date.now() - askedAt < 60000) return;
  askedAt = Date.now();
  call(ctx).then(again, () => {}); // เซิร์ฟเวอร์ยังไม่พร้อม: ไม่แสดงอะไร ลองใหม่ครั้งหน้า
}

function wire(slot, getCtx, make, canMake) {
  watcher?.disconnect();
  const btn = slot.querySelector('[data-cc-make]');
  if (btn) {
    btn.hidden = !canMake;
    btn.onclick = make;
  }
  const more = slot.querySelector('[data-cc-all]');
  if (more) more.onclick = () => getCtx().go('stories', { stories: 'photos' });
  const row = slot.querySelector('[data-cc-row]');
  if (!row) return;
  const place = slot.dataset.ccSlot;
  row.scrollLeft = scrolled[place] || 0;
  row.onscroll = () => (scrolled[place] = row.scrollLeft);
  const ctx = getCtx();
  const known = new Map(collectCards(ctx).map((c) => [c.id, c]));
  const fill = (b) => {
    const c = known.get(b.dataset.cardOpen);
    const pic = b.querySelector('[data-card-pic]');
    if (!c || !pic.src.startsWith('data:image/gif')) return;
    cardPicture(c, ctx, b.querySelector('[data-card-photo]')).then((src) => (pic.src = src)).catch(() => {});
  };
  const all = [...row.querySelectorAll('[data-card-open]')];
  if ('IntersectionObserver' in window) {
    watcher = new IntersectionObserver((seen, me) => seen.forEach((e) => {
      if (!e.isIntersecting) return;
      me.unobserve(e.target);
      fill(e.target);
    }), { rootMargin: '200px' });
    all.forEach((b) => watcher.observe(b));
  } else all.forEach(fill);
  all.forEach((b) => (b.onclick = () => openCard(getCtx, b.dataset.cardOpen)));
}

function refreshCounts() {
  document.querySelectorAll('[data-card-count]').forEach((el) => (el.textContent = `❤️ ${total(el.dataset.cardCount)}`));
  document.querySelectorAll('[data-card-react]').forEach((b) => (b.lastElementChild.textContent = countOf(b.dataset.note, b.dataset.cardReact)));
}

function openCard(getCtx, id) {
  const ctx = getCtx();
  const { esc } = ctx;
  const c = collectCards(ctx).find((x) => x.id === id);
  if (!c) return ctx.toast('การ์ดนี้ถูกลบแล้วค่ะ');
  const own = c.owner.id === ctx.me.id;
  const canDelete = own || ctx.committee;
  ctx.openModal(`<div id="ccView" style="text-align:center;">
      <div style="position:relative;width:min(100%,calc(58vh * 0.8));margin:0 auto;">${photoTag(c, esc)}<img id="ccBig" src="${made.get(keyOf(c, ctx)) || BLANK}" alt="การ์ดฉันคือ ฉ.ส. 35 ของ ${esc(c.owner.nickname)}" style="position:relative;${FRAME}" /></div>
      <div role="group" aria-label="ส่งใจให้เพื่อน" style="display:flex;gap:8px;margin:14px 0 10px;">
        ${REACTIONS.map((r) => `<button type="button" data-card-react="${r.kind}" data-note="${esc(id)}" aria-label="${r.label}" style="flex:1 1 0;min-width:0;min-height:52px;border-radius:16px;border:2px solid #D5DEEE;background:#FFFFFF;color:#132038;font:inherit;font-size:1.15rem;font-weight:700;cursor:pointer;">${r.emoji} <span>${countOf(id, r.kind)}</span></button>`).join('')}
      </div>
      <div style="display:flex;gap:8px;">
        ${canDelete ? `<button type="button" class="btn btn-outline" id="ccDelete" style="flex:1 1 0;min-width:0;color:#B3261E;">🗑️ ลบ${own ? 'การ์ดของฉัน' : ' (กรรมการ)'}</button>` : ''}
        <button type="button" class="btn btn-outline" id="ccClose" style="flex:1 1 0;min-width:0;">ปิด</button>
      </div>
    </div>`);
  const view = document.getElementById('ccView');
  cardPicture(c, ctx, view.querySelector('[data-card-photo]')).then((src) => view.isConnected && (view.querySelector('#ccBig').src = src)).catch(() => {});
  view.querySelectorAll('[data-card-react]').forEach((b) => {
    b.onclick = () => {
      const box = b.getBoundingClientRect();
      scatter(REACTIONS.find((r) => r.kind === b.dataset.cardReact).emoji, box.left + box.width / 2, box.top);
      const kind = b.dataset.cardReact;
      if (sent.has(`${id}/${kind}`)) return;
      sent.add(`${id}/${kind}`);
      call(ctx, { p_act: 'react', p_id: id, p_text: kind }).then(refreshCounts, () => {
        sent.delete(`${id}/${kind}`);
        ctx.toast('ยังส่งไม่ได้ ลองแตะอีกครั้งค่ะ');
      });
    };
  });
  view.querySelector('#ccClose').onclick = ctx.closeModal;
  const del = view.querySelector('#ccDelete');
  if (del) del.onclick = async () => {
    // กันแตะพลาด: ต้องแตะยืนยันอีกครั้ง
    if (!del.dataset.sure) {
      del.dataset.sure = '1';
      del.textContent = 'แตะอีกครั้งเพื่อลบ';
      return;
    }
    del.disabled = true;
    try {
      await call(ctx, { p_act: 'delete', p_id: id });
    } catch {
      del.disabled = false;
      return ctx.toast('ยังลบไม่ได้ ลองใหม่อีกครั้งค่ะ');
    }
    if (view.isConnected) ctx.closeModal();
    again();
    ctx.toast('ลบการ์ดออกจากระบบแล้วค่ะ');
  };
}

/** โพสต์การ์ดให้เพื่อนทั้งรุ่นเห็น แล้วพาไปดูที่หน้าแรก คืน true เมื่อสำเร็จ */
export async function postCard(getCtx, pick) {
  const ctx = getCtx();
  try {
    await call(ctx, { p_act: 'post', p_text: pack(pick) });
  } catch (err) {
    ctx.toast(err?.message === 'wait' ? 'โพสต์ได้เมื่อกรรมการยืนยันคุณแล้วค่ะ' : 'ยังโพสต์ไม่ได้ ลองใหม่อีกครั้งค่ะ');
    return false;
  }
  scrolled.home = 0;
  ctx.closeModal();
  ctx.go('home', {});
  const slot = document.querySelector('[data-cc-slot="home"]');
  if (slot) {
    slot.style.scrollMarginTop = '130px'; // เว้นแถบหัวแอพที่ลอยอยู่
    slot.scrollIntoView();
  }
  ctx.toast('โพสต์การ์ดแล้ว เพื่อนทุกคนจะเห็นเมื่อเปิดแอพค่ะ 🎉');
  return true;
}
