/**
 * ฉ.ส. 35 — สตอรี่เพื่อน: วงกลมบนสุดของหน้าแรก แตะแล้วดูเต็มจอทีละเรื่อง
 * ไม่มีข้อมูลชุดใหม่ ทำจากของที่เพื่อนโพสต์อยู่แล้ว: คำอวยพรปีใหม่ คำทักทาย ภาพในมุมอวดภาพ และเพื่อนใหม่
 * หน้าแรกโหลดแค่รายชื่อภาพ (supabase/story_feed.sql) ตัวภาพโหลดเมื่อเปิดดูถึง ถ้ายังไม่ได้รัน SQL สตอรี่แสดงครบยกเว้นภาพ
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง css เก่าจะได้แสดงถูกต้อง
 */
import { IS_DEMO, access } from './store.js';
import { AVATARS, avatarOf, avatarStageSvg, realPhoto } from './avatars.js';
import { collectMessages, collectNews, openGreet, openHello, ago } from './news.js';
import { fireworks, openWall, wishSeason, wishSky } from './newyear.js';
import { REACTIONS, countOf, loadReactions, react, scatter } from './reactions.js';
import { openAddPhoto, photoApi, photoError } from './photos.js';

const DAY = 86400000;
const TEXT_DAYS = 14;
const MAX_PEOPLE = 30;
const FEED_EVERY = 5 * 60000;
const SEEN_KEY = 'chs35_story_seen';
const HINT_KEY = 'chs35_story_hint';
const HELLO_SKY = 'radial-gradient(circle at 85% 8%,rgba(253,224,71,.5),transparent 32%),linear-gradient(165deg,#0E7490 0%,#6D28D9 55%,#BE185D 100%)';
const NEW_SKY = 'radial-gradient(120% 70% at 50% 20%,#2B4E9C 0%,#14285A 48%,#0B1A3E 100%)';
const LABEL = { wish: '🎆 อวยพรปีใหม่ 2570', hello: '👋 ทักทายเพื่อนทั้งรุ่น', member: '🌸 เพื่อนใหม่มาแล้ว', photo: '📸 อวดภาพ' };

const CSS = `
#storySlot .st-row{display:flex;gap:12px;overflow-x:auto;padding:4px 2px 6px;margin:0 0 14px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#storySlot .st-row::-webkit-scrollbar{display:none}
.st-dot{flex:0 0 auto;width:88px;padding:0;border:0;background:none;color:var(--ink,#1B2440);font:inherit;cursor:pointer;text-align:center;-webkit-tap-highlight-color:transparent}
.st-dot:active .st-ring{transform:scale(.93)}
.st-ring{display:block;width:86px;height:86px;margin:0 auto 5px;padding:3.5px;box-sizing:border-box;border-radius:50%;background:conic-gradient(from 210deg,#F6E7C1,#D9B871,#C8193C,#A21CAF,#D9B871,#F6E7C1);transition:transform .25s}
.st-dot.seen .st-ring{background:#C3CCDF}
.st-dot.add .st-ring{background:none;border:2px dashed #B58B34}
.st-face{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;overflow:hidden;border:2.5px solid #FFF;box-sizing:border-box;background:linear-gradient(150deg,#24438A,#0B1A3E);color:#F6E7C1;font-weight:700;font-size:1.25rem}
.st-face img{position:absolute;max-width:none;border-radius:0}
.st-face .b{inset:0;width:100%;height:100%;object-fit:cover;filter:blur(7px) brightness(.85);transform:scale(1.25)}
.st-face .f{left:15%;top:9%;width:70%;height:82%;object-fit:contain}
.st-name{display:block;font-size:.86rem;font-weight:600;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#storyView{position:fixed;inset:0;z-index:110;background:#050B1C;color:#FFF;display:flex;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#storyView .sv{position:relative;width:100%;max-width:480px;height:100%;height:100dvh;display:flex;flex-direction:column;overflow:hidden;background:#0B1A3E}
#storyView .sv-bg{position:absolute;inset:0}
#storyView .sv-bg img{width:100%;height:100%;max-width:none;object-fit:cover;filter:blur(26px) brightness(.5);transform:scale(1.2)}
#storyView .sv-top{position:relative;z-index:3;padding:calc(10px + env(safe-area-inset-top,0px)) 12px 8px;background:linear-gradient(rgba(5,11,28,.6),transparent)}
#storyView .sv-bars{display:flex;gap:4px;margin-bottom:10px}
#storyView .sv-bars i{flex:1;height:4px;border-radius:4px;background:rgba(255,255,255,.35);overflow:hidden}
#storyView .sv-bars b{display:block;height:100%;border-radius:4px;background:#F6E7C1;transform:scaleX(0);transform-origin:0 50%}
#storyView .sv-bars .done b{transform:none}
#storyView .sv-who{display:flex;align-items:center;gap:8px}
#storyView .sv-who .st-face{flex:0 0 50px;width:50px;height:50px;font-size:.95rem;border-width:2px;border-color:#D9B871}
#storyView .sv-who strong,#storyView .sv-who small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.4}
#storyView .sv-who strong{font-size:1.05rem}#storyView .sv-who small{font-size:.86rem;color:#E1E6F0}
#storyView .sv-ico{flex:0 0 48px;width:48px;height:48px;padding:0;border:0;border-radius:50%;background:rgba(5,11,28,.5);color:#FFF;font:inherit;font-size:1.25rem;line-height:1;cursor:pointer}
#storyView .sv-stage{position:relative;z-index:2;flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:6px 46px;text-align:center;cursor:pointer}
#storyView .sv-stage>*{pointer-events:none}
#storyView .sv-tag{flex:0 0 auto;padding:6px 16px;border-radius:999px;border:1px solid rgba(246,231,193,.7);background:rgba(5,11,28,.35);color:#F6E7C1;font-weight:600}
#storyView .sv-text{flex:0 1 auto;min-height:0;overflow:hidden;margin:0;color:#FFF;font-family:'Noto Serif Thai','Prompt',serif;font-weight:600;line-height:1.6;overflow-wrap:anywhere;white-space:pre-line;text-shadow:0 2px 10px rgba(5,11,28,.55)}
#storyView .sv-pic{flex:0 1 auto;min-height:90px;max-width:78%;max-height:42%;object-fit:contain;border-radius:18px;border:3px solid #F6E7C1;box-shadow:0 20px 44px -14px rgba(0,0,0,.7)}
#storyView .sv-full{flex:1 1 0;min-height:0;width:calc(100% + 84px);max-width:none;margin:0 -42px;object-fit:contain;border-radius:0}
#storyView .sv-pal{flex:0 1 190px;min-height:80px}
#storyView .sv-pal svg{height:100%;width:auto;overflow:visible}
#storyView .sv-arrow{position:absolute;top:50%;z-index:3;margin-top:-24px;width:34px;height:48px;border:0;border-radius:14px;padding:0;background:rgba(5,11,28,.35);color:#FFF;font-size:1.6rem;line-height:1;cursor:pointer}
#storyView .sv-foot{position:relative;z-index:3;display:flex;gap:8px;padding:10px 12px calc(14px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,rgba(5,11,28,.6))}
#storyView .sv-foot button{flex:1 1 0;min-width:0;min-height:54px;padding:4px 8px;border:1px solid rgba(255,255,255,.45);border-radius:18px;background:rgba(5,11,28,.45);color:#FFF;font:inherit;font-weight:700;cursor:pointer;touch-action:manipulation}
#storyView .sv-foot .gold{background:linear-gradient(180deg,#FBF0D4,#EBD198);color:#3C2E0D;border-color:transparent}
#storyView .sv-foot .on{background:#C8193C;border-color:#C8193C}
#storyView .sv-hint{position:absolute;left:50%;bottom:92px;z-index:4;transform:translateX(-50%);width:max-content;max-width:88%;box-sizing:border-box;padding:10px 18px;border-radius:18px;background:rgba(5,11,28,.85);border:1px solid #D9B871;pointer-events:none;text-align:center}
#storyView :focus-visible{outline:3px solid #F6E7C1;outline-offset:2px}
@media (prefers-reduced-motion:no-preference){
#storyView.open .sv{animation:svOpen .32s cubic-bezier(.2,.8,.2,1)}
#storyView .sv-in>*{animation:svIn .5s cubic-bezier(.2,.8,.2,1) backwards}
#storyView .sv-in>:nth-child(2){animation-delay:.08s}#storyView .sv-in>:nth-child(3){animation-delay:.16s}
#storyView .sv-pal svg{transform-origin:50% 100%;animation:svHop 1.1s ease-in-out infinite}
#storyView .hs-arm{transform-box:fill-box;transform-origin:0 100%;animation:svWave .8s ease-in-out infinite}
.st-dot:not(.seen):not(.add) .st-ring{animation:svGlow 3.2s ease-in-out infinite}}
#storyView .hs-talk{opacity:0}
@keyframes svOpen{from{transform:scale(.86);opacity:0}}
@keyframes svIn{from{transform:translateY(22px);opacity:0}}
@keyframes svHop{0%,100%{transform:rotate(-2deg)}50%{transform:translateY(-9px) rotate(2deg)}}
@keyframes svWave{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(-40deg)}}
@keyframes svGlow{0%,100%{transform:none}50%{transform:scale(1.035)}}`;

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const read = (key) => {
  try {
    return IS_DEMO ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  if (IS_DEMO) return;
  try {
    localStorage.setItem(key, value);
  } catch {}
};

let seen = (() => {
  try {
    const ids = JSON.parse(read(SEEN_KEY) || '[]');
    return new Set(Array.isArray(ids) ? ids : []);
  } catch {
    return new Set();
  }
})();
const markSeen = (key) => {
  if (seen.has(key)) return;
  seen = new Set([...seen, key].slice(-400));
  write(SEEN_KEY, JSON.stringify([...seen]));
};

// ---------------------------------------------------------------------------
// รวมเรื่องของแต่ละคน
// ---------------------------------------------------------------------------
let feed = [];
let feedAt = 0;
let feedOf = ''; // รหัสที่ใช้โหลด ถ้าเปลี่ยนบัญชีต้องโหลดใหม่
let scrolled = 0;
let hinted = Boolean(read(HINT_KEY));

async function loadFeed(makeCtx, force = false) {
  if (!force && feedOf === access.code && Date.now() - feedAt < FEED_EVERY) return;
  feedAt = Date.now();
  feedOf = access.code;
  try {
    feed = (await photoApi.feed()).items || [];
  } catch (err) {
    if (['wait', 'code', 'blocked'].includes(err.message)) feed = []; // หมดสิทธิ์ดูแล้ว ไม่ค้างของเดิม
  }
  paint(makeCtx);
}

const roomOf = (ctx, p) => (Number(p.roomId) ? ctx.roomCode(p.roomId) : 'ยังหาห้องอยู่');

function collect(ctx, now = Date.now()) {
  if (!ctx.trusted) return [];
  const people = new Map();
  const put = (id, profile, name, item) => {
    if (!people.has(id)) people.set(id, { id, profile, name, items: [] });
    people.get(id).items.push(item);
  };
  const members = ctx.state.profiles.filter((p) => p.isVerified);
  const byId = new Map(members.map((p) => [p.id, p]));
  for (const m of collectMessages(ctx, now)) {
    if (m.type === 'greet' || now - m.at > TEXT_DAYS * DAY) continue;
    put(m.author.id, m.author, m.author.nickname, { type: m.type, key: `${m.type}-${m.id}`, id: m.id, at: m.at, text: m.text });
  }
  for (const n of collectNews(ctx, now)) {
    if (n.src.kind === 'member' && byId.has(n.id)) put(n.id, byId.get(n.id), byId.get(n.id).nickname, { type: 'member', key: `member-${n.id}`, id: n.id, at: n.at });
  }
  for (const x of members.length ? feed : []) {
    const p = byId.get(x.authorId);
    put(p?.id || `x-${x.authorId || x.author}`, p, p?.nickname || x.author, { type: 'photo', key: `photo-${x.id}`, id: Number(x.id), at: Math.min(Date.parse(x.at) || 0, now), text: x.caption, liked: x.liked, likes: Number(x.likes) || 0 });
  }
  for (const who of people.values()) {
    who.items.sort((a, b) => a.at - b.at); // เล่าตามลำดับเวลา เหมือนสตอรี่ทั่วไป
    who.last = who.items.at(-1).at;
    who.seen = who.items.every((i) => seen.has(i.key));
    who.mine = who.id === ctx.me.id;
    who.face = faceOf(ctx, who);
  }
  return [...people.values()].sort((a, b) => b.mine - a.mine || a.seen - b.seen || b.last - a.last).slice(0, MAX_PEOPLE);
}

/**
 * รูปหน้าใช้สิทธิ์เดิมของแอพ: เห็นเฉพาะห้องที่ดูได้ การ์ตูนแทนตัวเห็นได้ทุกคน
 * คนที่เขียนคำอวยพรหรือทักทายทั้งรุ่น รูปขึ้นเวทีหน้าแรกให้เพื่อนที่ยืนยันแล้วเห็นอยู่ก่อนแล้ว
 */
function faceOf(ctx, { profile: p, items }) {
  if (!p) return '';
  if (avatarOf(p.photoNowUrl)) return p.photoNowUrl;
  const open = p.id === ctx.me.id || !Number(p.roomId) || ctx.canAccessRoom(p.roomId) || items.some((i) => i.type === 'wish' || i.type === 'hello');
  return open ? realPhoto(p.photoNowUrl) || p.photoThenUrl || '' : '';
}

// รูปเต็มใบอยู่กลางวงกลม พื้นหลังเป็นรูปเดียวกันแบบเบลอ จึงไม่ตัดหน้าใคร
const face = ({ face: url, name }, esc) =>
  `<span class="st-face" aria-hidden="true">${url ? `<img class="b" src="${esc(url)}" alt="" /><img class="f" src="${esc(url)}" alt="" />` : esc([...(name || '?')].slice(0, 2).join(''))}</span>`;

// ---------------------------------------------------------------------------
// แถววงกลมบนหน้าแรก
// ---------------------------------------------------------------------------
function row(ctx) {
  if (!ctx.trusted) return '';
  const { esc } = ctx;
  return `<style>${CSS}</style><div class="st-row" role="group" aria-label="สตอรี่เพื่อน">
    <button type="button" class="st-dot add" id="storyAdd"><span class="st-ring"><span class="st-face" aria-hidden="true" style="font-size:2.2rem;font-weight:500;">+</span></span><span class="st-name">เพิ่มสตอรี่</span></button>
    ${collect(ctx)
      .map((w) => `<button type="button" class="st-dot ${w.seen ? 'seen' : ''}" data-story-of="${esc(w.id)}" aria-label="สตอรี่ของ ${esc(w.name)}${w.seen ? ' ดูแล้ว' : ''}"><span class="st-ring">${face(w, esc)}</span><span class="st-name">${w.mine ? 'ของฉัน' : esc(w.name)}</span></button>`)
      .join('')}
  </div>`;
}

export const renderStories = (ctx) => `<div id="storySlot">${row(ctx)}</div>`;

function paint(makeCtx) {
  const slot = document.getElementById('storySlot');
  if (!slot) return;
  slot.innerHTML = row(makeCtx());
  bindRow(makeCtx);
}

function bindRow(makeCtx) {
  const strip = document.querySelector('#storySlot .st-row');
  if (!strip) return;
  strip.scrollLeft = scrolled;
  strip.onscroll = () => (scrolled = strip.scrollLeft);
  document.getElementById('storyAdd').onclick = () => {
    const ctx = makeCtx();
    if (ctx.me.id === 'guest') ctx.pickName(() => openAdd(makeCtx));
    else openAdd(makeCtx);
  };
  strip.querySelectorAll('[data-story-of]').forEach((b) => (b.onclick = () => openViewer(makeCtx, b.dataset.storyOf)));
}

export function bindStories(makeCtx) {
  bindRow(makeCtx);
  if (makeCtx().trusted) loadFeed(makeCtx);
}

function openAdd(makeCtx) {
  const ctx = makeCtx();
  const choice = (id, ico, title, sub) => `<button type="button" class="btn btn-outline" id="${id}" style="width:100%;min-height:72px;justify-content:flex-start;text-align:left;gap:14px;white-space:normal;"><span aria-hidden="true" style="font-size:1.9rem;">${ico}</span><span><strong style="display:block;font-size:1.1rem;">${title}</strong><span style="font-weight:400;font-size:.9rem;">${sub}</span></span></button>`;
  ctx.openModal(`
    <h3 style="margin-bottom:12px;">เพิ่มสตอรี่ของคุณ</h3>
    <div style="display:flex;flex-direction:column;gap:10px;">
      ${choice('storyPhoto', '📸', 'ลงภาพ', 'ขึ้นสตอรี่ 7 วัน และอยู่ในมุมอวดภาพ')}
      ${wishSeason() ? choice('storyWish', '🎆', 'อวยพรปีใหม่', 'เขียนถึงเพื่อนทั้งรุ่น') : ''}
      ${choice('storyHello', '👋', 'ทักทายเพื่อนๆ', 'ข้อความขึ้นสตอรี่และเวทีหน้าแรก')}
      <button type="button" class="btn btn-outline" id="storyAddClose">ปิด</button>
    </div>`);
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  on('storyAddClose', ctx.closeModal);
  on('storyWish', () => openWall(makeCtx, () => {}));
  on('storyHello', () => openHello(makeCtx()));
  on('storyPhoto', () =>
    openAddPhoto({ esc: ctx.esc, openModal: ctx.openModal, closeModal: ctx.closeModal, render: ctx.render, showToast: ctx.toast, myName: () => makeCtx().myName, onPhotoAdded: () => loadFeed(makeCtx, true) }));
}

// ---------------------------------------------------------------------------
// หน้าดูเต็มจอ
// ---------------------------------------------------------------------------
const photos = new Map(); // ภาพใหญ่ที่โหลดแล้ว อยู่ในหน่วยความจำเท่านั้น ไม่เก็บลงเครื่อง
const safePhoto = (s) => (/^(data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+|\.\/public\/[\w./-]+)$/.test(s || '') ? s : '');
function photoOf(id) {
  if (!photos.has(id)) {
    const job = photoApi.get(id).then((out) => safePhoto(out.photo));
    job.catch(() => photos.delete(id));
    photos.set(id, job);
  }
  return photos.get(id);
}

const textSize = (t) => (t.length > 130 ? 1.25 : t.length > 70 ? 1.45 : 1.75);
const palFor = (who) => avatarOf(who.profile?.photoNowUrl) || AVATARS[[...String(who.id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % AVATARS.length];

function slide(ctx, who, item) {
  const { esc } = ctx;
  const tag = `<span class="sv-tag">${LABEL[item.type]}</span>`;
  const text = (t) => `<p class="sv-text" style="font-size:${textSize(t)}rem;">${esc(t)}</p>`;
  const real = who.face && !avatarOf(who.face);
  const figure = real ? `<img class="sv-pic" src="${esc(who.face)}" alt="รูปของ ${esc(who.name)}" />` : `<div class="sv-pal" aria-hidden="true">${avatarStageSvg(palFor(who))}</div>`;
  if (item.type === 'photo') {
    return `<img class="sv-full" id="svPhoto" alt="${esc(item.text || `ภาพของ ${who.name}`)}" style="visibility:hidden;" /><span id="svWait" role="status" style="position:absolute;">กำลังโหลดภาพ...</span>
      ${item.text ? `<p class="sv-text" style="flex:0 0 auto;font-size:1.15rem;max-height:30%;">${esc(item.text)}</p>` : ''}`;
  }
  if (item.type === 'member') return `${tag}${figure}${text(`${who.name}\n${roomOf(ctx, who.profile)}`)}`;
  return `${tag}${real ? figure + text(item.text) : text(item.text) + figure}`;
}

function footer(ctx, who, item) {
  if (item.type === 'photo') {
    return `<button type="button" id="svLike" class="${item.liked ? 'on' : ''}" aria-pressed="${!!item.liked}">❤️ ${item.likes || 'ถูกใจ'}</button><button type="button" id="svPhotos">💬 มุมอวดภาพ</button>`;
  }
  if (item.type === 'member') return who.mine ? '' : `<button type="button" id="svGreet" class="gold">👋 ทักทาย ${ctx.esc(who.name)}</button>`;
  return REACTIONS.map((r) => `<button type="button" data-sv-react="${r.kind}" aria-label="${r.label}"><span style="font-size:1.45rem;">${r.emoji}</span> <span data-n>${countOf(item.id, r.kind) || ''}</span></button>`).join('');
}

function openViewer(makeCtx, startId) {
  const ctx = makeCtx();
  const people = collect(ctx);
  let at = people.findIndex((w) => w.id === startId);
  if (at < 0) return ctx.toast('สตอรี่นี้ถูกลบแล้วค่ะ');
  const firstOf = (w) => Math.max(0, w.items.findIndex((i) => !seen.has(i.key)));
  let n = firstOf(people[at]);
  let run = null; // แถบเวลาที่กำลังเดิน
  let turn = 0;
  let paused = false; // กดปุ่มหยุดเอง
  let held = false; // แตะค้าง หรือสลับไปแอพอื่น
  const { esc } = ctx;

  document.getElementById('modalRoot').innerHTML = `<div id="storyView" class="open" role="dialog" aria-modal="true" aria-label="สตอรี่เพื่อน"><style>${CSS}</style><div class="sv"></div></div>`;
  const view = document.getElementById('storyView');
  const box = view.querySelector('.sv');
  const el = (id) => box.querySelector(`#${id}`);
  const alive = () => view.isConnected;
  const beat = () => (paused || held ? run?.pause() : run?.play());

  // ปุ่มย้อนกลับของมือถือปิดสตอรี่ ไม่ออกจากแอพ
  history.pushState({ chs35Story: true }, '');
  const onBack = () => shut(false);
  const onHide = () => {
    held = document.hidden;
    beat();
  };
  const onKey = (e) => {
    if (!alive()) return shut();
    if (e.key === 'Escape') shut();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Tab') {
      const all = [...box.querySelectorAll('button')];
      const edge = e.shiftKey ? all[0] : all.at(-1);
      if (document.activeElement !== edge && box.contains(document.activeElement)) return;
      e.preventDefault();
      (e.shiftKey ? all.at(-1) : all[0]).focus();
    }
  };
  window.addEventListener('popstate', onBack);
  document.addEventListener('visibilitychange', onHide);
  document.addEventListener('keydown', onKey);

  let closed = false;
  function shut(goBack = true, then) {
    if (closed) return;
    closed = true;
    turn += 1;
    run?.cancel();
    window.removeEventListener('popstate', onBack);
    document.removeEventListener('visibilitychange', onHide);
    document.removeEventListener('keydown', onKey);
    if (alive()) ctx.closeModal();
    if (goBack && history.state?.chs35Story) history.back();
    paint(makeCtx);
    if (then) then();
    else [...document.querySelectorAll('[data-story-of]')].find((b) => b.dataset.storyOf === people[at]?.id)?.focus({ preventScroll: true });
  }

  function goPerson(d) {
    if (at + d >= people.length) return shut();
    if (at + d < 0) return show();
    at += d;
    n = firstOf(people[at]);
    show();
  }
  function step(d) {
    if (!alive()) return shut();
    if (people[at].items[n + d]) {
      n += d;
      return show();
    }
    if (d < 0 && at > 0) {
      at -= 1;
      n = people[at].items.length - 1;
      return show();
    }
    goPerson(d);
  }

  function start(ms) {
    const bar = box.querySelector('.sv-bars .now b');
    if (!bar) return;
    // เครื่องที่ตั้งค่าลดการเคลื่อนไหว: ไม่เลื่อนเอง รอให้แตะ
    if (calm() || !bar.animate) return void (bar.style.transform = 'none');
    const my = turn;
    run = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: ms, fill: 'forwards' });
    run.onfinish = () => my === turn && step(1);
    beat();
  }

  function show() {
    const my = ++turn;
    run?.cancel();
    run = null;
    const who = people[at];
    const item = who.items[n];
    markSeen(item.key);
    const sky = { wish: wishSky, hello: HELLO_SKY, member: NEW_SKY }[item.type] || '#050B1C';
    const canBack = at > 0 || n > 0;
    box.innerHTML = `<div class="sv-bg" id="svBg" style="background:${sky};"></div>
      <div class="sv-top">
        <div class="sv-bars" aria-hidden="true">${who.items.map((_, i) => `<i class="${i < n ? 'done' : i === n ? 'now' : ''}"><b></b></i>`).join('')}</div>
        <div class="sv-who">${face(who, esc)}
          <div style="flex:1;min-width:0;"><strong>${who.mine ? 'สตอรี่ของฉัน' : esc(who.name)}</strong><small>${who.profile ? `${esc(roomOf(ctx, who.profile))} • ` : ''}${ago(item.at)}</small></div>
          ${calm() ? '' : `<button type="button" class="sv-ico" id="svPause" aria-label="${paused ? 'เล่นต่อ' : 'หยุดไว้ก่อน'}">${paused ? '▶' : '❚❚'}</button>`}
          <button type="button" class="sv-ico" id="svClose" aria-label="ปิดสตอรี่">✕</button>
        </div>
      </div>
      <div class="sv-stage ${item.type === 'photo' ? '' : 'sv-in'}" id="svStage" aria-live="polite">${slide(ctx, who, item)}</div>
      ${canBack ? '<button type="button" class="sv-arrow" id="svPrev" aria-label="ก่อนหน้า" style="left:6px;">‹</button>' : ''}
      <button type="button" class="sv-arrow" id="svNext" aria-label="ถัดไป" style="right:6px;">›</button>
      <div class="sv-foot">${footer(ctx, who, item)}</div>
      ${hinted ? '' : '<div class="sv-hint">แตะขวา ดูต่อ • แตะซ้าย ย้อนกลับ<br/>แตะค้างไว้ เพื่อหยุดอ่าน</div>'}`;
    if (!hinted) write(HINT_KEY, '1');
    hinted = true;
    setTimeout(() => box.querySelector('.sv-hint')?.remove(), 3500);
    bind(who, item, my);
    fit();
    if (item.type === 'photo') showPhoto(item, my);
    else start(5500 + (item.text?.length || 0) * 60);
    if (item.type === 'wish') fireworks(el('svBg'), 2);
    // โหลดภาพถัดไปรอไว้ภาพเดียว ไม่เปลืองเน็ต
    const next = who.items[n + 1] || people[at + 1]?.items[firstOf(people[at + 1])];
    if (next?.type === 'photo') photoOf(next.id).catch(() => {});
  }

  /** จอเล็กหรือตัวอักษรใหญ่มาก: ย่อข้อความ แล้วจึงซ่อนการ์ตูน ให้อ่านได้ครบทุกคำ */
  function fit() {
    const p = box.querySelector('.sv-text');
    if (!p) return;
    const over = () => p.scrollHeight > p.clientHeight + 2;
    let size = parseFloat(p.style.fontSize);
    while (over() && size > 1) p.style.fontSize = `${(size -= 0.08)}rem`;
    if (over()) box.querySelector('.sv-pal, .sv-pic')?.remove();
  }

  async function showPhoto(item, my) {
    try {
      const src = await photoOf(item.id);
      if (my !== turn || !alive()) return;
      const img = el('svPhoto');
      if (!src) throw new Error('image');
      img.src = src;
      await img.decode?.().catch(() => {});
      if (my !== turn || !alive()) return;
      img.style.visibility = '';
      el('svBg').innerHTML = `<img src="${esc(src)}" alt="" />`;
      el('svWait').remove();
      start(7000 + (item.text?.length || 0) * 50);
    } catch (err) {
      if (err.message === 'gone') feed = feed.filter((x) => Number(x.id) !== item.id);
      if (my !== turn || !alive()) return;
      el('svWait').textContent = photoError(err);
      el('svLike')?.remove();
      start(3000);
    }
  }

  function bind(who, item, my) {
    el('svClose').onclick = () => shut();
    el('svNext').onclick = () => step(1);
    if (el('svPrev')) el('svPrev').onclick = () => step(-1);
    const pause = el('svPause');
    if (pause)
      pause.onclick = () => {
        paused = !paused;
        pause.textContent = paused ? '▶' : '❚❚';
        pause.setAttribute('aria-label', paused ? 'เล่นต่อ' : 'หยุดไว้ก่อน');
        beat();
      };
    if (el('svGreet')) el('svGreet').onclick = () => shut(true, () => openGreet(makeCtx(), who.id));
    if (el('svPhotos')) el('svPhotos').onclick = () => shut(true, () => makeCtx().go('stories', { stories: 'photos' }));
    const like = el('svLike');
    if (like)
      like.onclick = async () => {
        like.disabled = true;
        try {
          const { item: now } = await photoApi.act(item.id, item.liked ? 'unlike' : 'like');
          item.liked = now.liked;
          item.likes = Number(now.likes) || 0;
          const saved = feed.find((x) => Number(x.id) === item.id);
          if (saved) Object.assign(saved, { liked: item.liked, likes: item.likes });
          if (my === turn && item.liked) burst(like, '❤️');
          like.className = item.liked ? 'on' : '';
          like.setAttribute('aria-pressed', String(!!item.liked));
          like.textContent = `❤️ ${item.likes || 'ถูกใจ'}`;
        } catch (err) {
          ctx.toast(photoError(err));
        }
        like.disabled = false;
      };
    const counts = () =>
      my === turn && box.querySelectorAll('[data-sv-react]').forEach((b) => (b.querySelector('[data-n]').textContent = countOf(item.id, b.dataset.svReact) || ''));
    box.querySelectorAll('[data-sv-react]').forEach((b) => {
      b.onclick = () => {
        burst(b, REACTIONS.find((r) => r.kind === b.dataset.svReact).emoji);
        react(item.id, b.dataset.svReact, counts);
      };
    });
    if (item.type === 'wish' || item.type === 'hello') loadReactions(counts);

    // แตะซ้าย-ขวา ปัดเปลี่ยนคน ปัดลงปิด แตะค้างหยุด
    const stage = el('svStage');
    let from = null;
    stage.onpointerdown = (e) => {
      if (!e.isPrimary || e.button) return;
      from = { x: e.clientX, y: e.clientY, t: Date.now() };
      held = true;
      beat();
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {}
    };
    const release = (e, cancelled) => {
      if (!from) return;
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      const quick = Date.now() - from.t < 350;
      from = null;
      held = false;
      beat();
      if (cancelled) return;
      if (dy > 90 && dy > Math.abs(dx)) return shut();
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return goPerson(dx < 0 ? 1 : -1);
      if (!quick || Math.hypot(dx, dy) > 14) return;
      const r = stage.getBoundingClientRect();
      step(e.clientX - r.left < r.width * 0.32 ? -1 : 1);
    };
    stage.onpointerup = (e) => release(e);
    stage.onpointercancel = (e) => release(e, true);
  }

  const burst = (b, emoji) => {
    const r = b.getBoundingClientRect();
    scatter(emoji, r.x + r.width / 2, r.y);
  };

  show();
  el('svClose').focus({ preventScroll: true });
  setTimeout(() => view.classList.remove('open'), 400);
}
