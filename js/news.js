/**
 * ฉ.ส. 35 — เวทีทักทายบนสุดของหน้าแรก: การ์ตูนพูดแทนเพื่อนทีละข้อความ และข่าวโพสต์ใหม่วิ่งที่แถบล่าง
 *
 * เพิ่มโพสต์ชนิดใหม่: เติม 1 บรรทัดใน SOURCES (รหัสต้องมีเวลา Date.now() อยู่ข้างใน เช่น st-1767093600000)
 * คำทักทายเก็บในสมุดเฟรนด์ชิป (friendshipNotes) hello = ทักเพื่อนทั้งรุ่น อยู่ในสมุดตัวเอง, greet = ทักเพื่อนคนหนึ่ง อยู่ในสมุดคนนั้น
 * เซิร์ฟเวอร์ยอมให้เฉพาะเพื่อนที่ยืนยันแล้วเขียน และใส่ชื่อผู้เขียนให้เอง
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง styles.css เก่าจะได้แสดงถูกต้อง
 */
import { isShop, visibleShops } from './shops.js';

import { avatarOf, avatarStageSvg, realPhoto } from './avatars.js';
import { newCards } from './class-cards.js';
import { REACTIONS, countOf, loadReactions, react, scatter } from './reactions.js';
import { collectWishes, fireworks, openWall, wishButton, wishSeason, wishSky, wishTitle } from './newyear.js';

const DAY = 86400000;
const NEWS_DAYS = 14;
const PER_KIND = 3; // ไม่ให้ข่าวชนิดเดียวกินแถบทั้งแถบ รายการเต็มอยู่ใน "ดูทั้งหมด"
const HELLO_DAYS = 30;
const ON_STAGE = { wish: 12, hello: 10, greet: 5 };
const IN_RIBBON = 8;
const IN_LIST = 40;
const SPEED = 45; // พิกเซลต่อวินาที ช้าพอให้อ่านทัน
const PAUSE_KEY = 'chs35_news_paused';
const SEEN_KEY = 'chs35_greet_seen';

const GREETINGS = [
  '👋 ยินดีต้อนรับเพื่อน! ดีใจที่ได้เจอกันอีก',
  '🌸 คิดถึงจัง เข้ามาคุยกันบ่อยๆ นะ',
  '🎉 กลับบ้าน ฉ.ส. 35 แล้ว เจอกันงานเลี้ยงรุ่นนะ!'
];

const HELLOS = [
  '👋 สวัสดีเพื่อนๆ ฉ.ส. 35 ทุกคน คิดถึงมาก!',
  '🌸 ดีใจที่ได้กลับมาเจอกัน ใครจำเราได้ ทักมาเลยนะ',
  '🎉 รายงานตัวแล้วจ้า แล้วเจอกันงานเลี้ยงรุ่นนะ!'
];

/**
 * list: รายการใน state, text: ข้อความบนแถบ, open: หน้าที่จะเปิด
 * open: true ใช้กับเรื่องที่คนซึ่งกรรมการยังไม่ยืนยันก็เห็นอยู่แล้ววันนี้
 * ห้ามเพิ่ม roomMessages เพราะเป็นแชทส่วนตัวของแต่ละห้อง
 */
const SOURCES = [
  {
    kind: 'member', icon: '👋', label: 'เพื่อนใหม่',
    list: (c) => c.state.profiles.filter((p) => p.isVerified && p.id !== c.me.id && p.role !== 'president'),
    text: (p, c) => `${p.nickname} (${Number(p.roomId) ? c.roomCode(p.roomId) : 'ยังหาห้องอยู่'}) มาแล้ว ทักทายกันหน่อย`
  },
  { kind: 'ann', icon: '📣', label: 'ประกาศ', public: true, list: (c) => c.state.announcements, text: (a) => a.title, tab: 'home', view: { allAnnouncements: true } },
  { kind: 'poll', icon: '🗳️', label: 'โหวตใหม่', public: true, list: (c) => c.state.polls, text: (p) => p.question, tab: 'polls' },
  {
    kind: 'story', icon: '📖', label: 'เรื่องเล่า',
    list: (c) => c.state.stories.filter((s) => !s.questionId && !s.replyTo && (!Number(s.roomId) || c.canAccessRoom(s.roomId))),
    text: (s) => `${s.title} โดย ${s.authorName}`, tab: 'stories', view: { stories: 'stories' }
  },
  { kind: 'card', icon: '💌', label: 'การ์ดใหม่', list: (c) => newCards(c), text: (x) => `${x.owner.nickname} โพสต์การ์ด “ฉันคือ ฉ.ส. 35”`, tab: 'stories', view: { stories: 'photos' } },
  // แชทไหลเร็ว จึงขึ้นเฉพาะข้อความล่าสุด
  { kind: 'chat', icon: '💬', label: 'แชทรวม', list: (c) => c.state.globalChat.slice(-1), text: (m) => `${m.authorName}: ${m.content || 'ส่งข้อความใหม่'}`, tab: 'stories', view: { stories: 'global_chat' } },
  { kind: 'health', icon: '🌿', label: 'วัยเรา คุยกันได้', list: (c) => c.state.healthQA, text: (q) => q.question, tab: 'stories', view: { stories: 'health_qa' } },
  { kind: 'trip', icon: '✈️', label: 'ทริปใหม่', list: (c) => c.state.trips, text: (t) => t.title, tab: 'register', view: { register: 'travel' } },
  { kind: 'rally', icon: '🙏', label: 'กิจกรรม', list: (c) => c.state.rallies, text: (r) => r.title, tab: 'register', view: { register: 'travel' } },
  { kind: 'care', icon: '💝', label: 'ข่าวเพื่อน', list: (c) => c.state.carePosts.filter((x) => !isShop(x)), text: (x) => x.title, tab: 'register', view: { register: 'travel' } },
  // แก้ไขร้านไม่นับเป็นข่าวใหม่
  { kind: 'shop', icon: '🛍️', label: 'ร้านเพื่อน', list: (c) => visibleShops(c).filter((x) => !x.replaces), text: (x) => `${x.title}${x.authorName ? ` ของ ${x.authorName}` : ''}`, tab: 'register', view: { register: 'shops' } },
  { kind: 'meet', icon: '📹', label: 'นัดประชุม', list: (c) => c.state.meetings, text: (m) => m.title, tab: 'home' }
];

/** เวลาที่โพสต์ อ่านจากรหัส (โพสต์ตัวอย่างที่ติดมากับแอพไม่มีเวลา จึงไม่ถูกนับว่าใหม่) */
export const postedAt = (item) => Number(String(item?.id ?? '').match(/-(\d{13})(?=-|$)/)?.[1]) || 0;

export function collectNews(ctx, now = Date.now()) {
  const items = [];
  for (const src of SOURCES) {
    if (!src.public && !ctx.trusted) continue;
    (src.list(ctx) || []).forEach((item, i) => {
      // โหมดสาธิตมีแต่ข้อมูลตัวอย่าง จึงสมมติเวลาให้รายการแรกๆ
      const at = postedAt(item) || (ctx.demo && i < 2 ? now - (i * 9 + SOURCES.indexOf(src) + 1) * 3600000 : 0);
      if (!at || now - at > NEWS_DAYS * DAY) return;
      const text = String(src.text(item, ctx) || '').replace(/\s+/g, ' ').trim();
      if (text) items.push({ src, id: String(item.id), at: Math.min(at, now), text: text.length > 90 ? `${[...text].slice(0, 88).join('')}…` : text });
    });
  }
  return items.sort((a, b) => b.at - a.at);
}

/** ข้อความทักทายของเพื่อนที่กรรมการยืนยันแล้ว hello แสดงเฉพาะข้อความล่าสุดของแต่ละคน */
export function collectMessages(ctx, now = Date.now()) {
  if (!ctx.trusted) return [];
  const people = new Map(ctx.state.profiles.filter((p) => p.isVerified).map((p) => [p.id, p]));
  const out = [];
  let samples = 0;
  for (const owner of people.values()) {
    const notes = owner.friendshipNotes || [];
    const hello = notes.filter((n) => n.hello === true && n.authorId === owner.id).pop();
    if (hello) out.push({ type: 'hello', id: String(hello.id), at: postedAt(hello), text: hello.text, name: hello.authorName, author: owner, owner });
    else if (ctx.demo && owner.bioQuote && owner.id !== ctx.me.id && samples < 5) {
      out.push({ type: 'hello', id: `demo-${owner.id}`, at: now - ++samples * 5400000, text: owner.bioQuote, name: `${owner.nickname} (${ctx.roomCode(owner.roomId)})`, author: owner, owner });
    }
    for (const n of greetsOf(owner)) {
      // guest = กรรมการที่ยังไม่ผูกชื่อกับเครื่อง (เซิร์ฟเวอร์ไม่ยอมให้เพื่อนทั่วไปใช้รหัสนี้)
      if (!people.has(n.authorId) && n.authorId !== 'guest') continue;
      out.push({ type: 'greet', id: String(n.id), at: postedAt(n), text: n.text, name: n.authorName, author: people.get(n.authorId), owner });
    }
  }
  return [...collectWishes(ctx, now), ...out].filter((m) => m.at && m.text && now - m.at < HELLO_DAYS * DAY).sort((a, b) => b.at - a.at);
}

/** ข้อความที่ขึ้นเวที ใหม่สุดก่อน ช่วงปีใหม่คำอวยพรขึ้นก่อน */
function forStage(messages) {
  const top = (type) => messages.filter((m) => m.type === type).slice(0, ON_STAGE[type]);
  return [...top('wish'), ...[...top('hello'), ...top('greet')].sort((a, b) => b.at - a.at)];
}

function forRibbon(messages, news) {
  const said = new Set(messages.filter((m) => m.type === 'hello').map((m) => m.owner.id));
  const used = {};
  return news
    .filter((n) => !(n.src.kind === 'member' && said.has(n.id))) // ขึ้นเวทีแล้ว ไม่ต้องขึ้นซ้ำ
    .filter((n) => (used[n.src.kind] = (used[n.src.kind] || 0) + 1) <= PER_KIND)
    .slice(0, IN_RIBBON);
}

export function ago(at, now = Date.now()) {
  const min = Math.floor((now - at) / 60000);
  if (min < 1) return 'เมื่อสักครู่';
  if (min < 60) return `${min} นาทีที่แล้ว`;
  if (min < 1440) return `${Math.floor(min / 60)} ชั่วโมงที่แล้ว`;
  return `${Math.floor(min / 1440)} วันที่แล้ว`;
}

const load = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const store = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

// ---------------------------------------------------------------------------
// คำทักทาย
// ---------------------------------------------------------------------------
const greetsOf = (p) => (p?.friendshipNotes || []).filter((n) => n.greet === true);
const greetedBy = (p, me) => greetsOf(p).some((n) => n.authorId === me.id);

let demoSeen = [];
const seenIds = (ctx) => {
  if (ctx.demo) return demoSeen;
  try {
    const ids = JSON.parse(load(SEEN_KEY) || '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
};
const unreadGreets = (ctx) => {
  const seen = seenIds(ctx);
  return greetsOf(ctx.me).filter((n) => !seen.includes(n.id));
};

function renderInbox(ctx) {
  const list = unreadGreets(ctx);
  if (!list.length) return '';
  const { esc } = ctx;
  return `
    <section aria-label="เพื่อนทักทายคุณ" style="background:#FFFFFF;color:#132038;border:3px solid #1F7A5C;border-radius:20px;padding:14px 16px;margin:0 0 14px;box-sizing:border-box;">
      <h2 style="margin:0 0 8px;font-size:1.25rem;color:#14533E;">💌 เพื่อน ${list.length} คนทักทายคุณ</h2>
      <div style="max-height:270px;overflow-y:auto;">
        ${[...list]
          .reverse()
          .map((n) => `<div style="padding:8px 0;border-top:1px solid #D9E2F2;overflow-wrap:anywhere;"><strong>${esc(n.authorName)}</strong><br/>${esc(n.text)}</div>`)
          .join('')}
      </div>
      <div class="btn-row" style="margin-top:10px;">
        <button type="button" class="btn btn-primary btn-sm" data-greet-reply>💬 ไปตอบเพื่อนในแชทรวม</button>
        <button type="button" class="btn btn-outline btn-sm" data-greet-seen>✓ อ่านแล้ว</button>
      </div>
    </section>`;
}

/** ปุ่มข้อความสำเร็จรูป + ช่องพิมพ์เอง ใช้ร่วมกันทั้งทักเพื่อนคนเดียวและทักทั้งรุ่น */
const composer = (ctx, ready, placeholder, button) => `
  <p style="margin:0 0 8px;font-weight:600;">แตะข้อความเพื่อส่งได้เลย</p>
  <div style="display:flex;flex-direction:column;gap:10px;">
    ${ready.map((g, i) => `<button type="button" class="btn btn-outline" data-greet-quick="${i}" style="text-align:left;justify-content:flex-start;white-space:normal;min-height:52px;">${ctx.esc(g)}</button>`).join('')}
  </div>
  <form id="greetForm" style="margin-top:14px;">
    <label for="greetText" style="font-weight:600;">หรือพิมพ์เอง</label>
    <textarea class="input" id="greetText" rows="2" maxlength="200" required placeholder="${placeholder}" style="margin:6px 0 10px;"></textarea>
    <button type="submit" class="btn btn-primary" style="width:100%;">${button}</button>
  </form>`;

function bindComposer(ready, send) {
  document.querySelectorAll('[data-greet-quick]').forEach((b) => (b.onclick = () => send(ready[Number(b.dataset.greetQuick)])));
  document.getElementById('greetForm').onsubmit = (e) => {
    e.preventDefault();
    const text = document.getElementById('greetText').value.trim();
    if (text) send(text);
  };
}

/** ข้อมูลอาจถูกโหลดใหม่ระหว่างที่หน้าต่างเปิดอยู่ จึงหาเจ้าของสมุดจากข้อมูลล่าสุดเสมอ */
function addNote(ctx, ownerId, text, flag) {
  const owner = ctx.getState().profiles.find((x) => x.id === ownerId);
  if (!owner) return false;
  if (flag === 'greet' && greetedBy(owner, ctx.me)) return true;
  owner.friendshipNotes = [
    ...(owner.friendshipNotes || []),
    {
      id: `fn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      authorId: ctx.me.id,
      authorName: ctx.myName,
      text,
      [flag]: true,
      createdAt: ctx.formatTime(new Date())
    }
  ];
  ctx.save();
  return true;
}

export function openHello(ctx) {
  ctx.openModal(`
    <h3 style="margin-bottom:4px;">✍️ ทักทายเพื่อนทั้งรุ่น</h3>
    <p style="margin:0 0 12px;">ข้อความของคุณจะขึ้นเวทีหน้าแรกให้เพื่อนทุกห้องเห็น</p>
    ${composer(ctx, HELLOS, 'เช่น นก 6/5 อยู่เชียงใหม่ ใครผ่านมาแวะหาได้นะ', '📢 ขึ้นเวที')}
    <p style="margin:10px 0 0;font-size:0.86rem;">เขียนใหม่เมื่อไรก็ได้ เวทีจะแสดงข้อความล่าสุด ถ้าอยากลบ แจ้งกรรมการค่ะ</p>
    <button type="button" class="btn btn-outline btn-sm" id="helloClose" style="margin-top:12px;">ปิด</button>`);
  document.getElementById('helloClose').onclick = ctx.closeModal;
  bindComposer(HELLOS, (text) => {
    if (addNote(ctx, ctx.me.id, text, 'hello')) ctx.toast('ข้อความของคุณขึ้นเวทีแล้วค่ะ 🎉');
    ctx.closeModal();
  });
}

/** อ่านคำทักทายเต็มๆ ทักตอบ และให้กรรมการลบ */
function openMessage(ctx, id, back) {
  const m = collectMessages(ctx).find((x) => x.id === id);
  if (!m) return ctx.toast('ข้อความนี้ถูกลบแล้ว');
  const wish = m.type === 'wish';
  const { esc } = ctx;
  const canGreet = m.author && m.author.id !== ctx.me.id;
  const own = wish && m.author.id === ctx.me.id; // คำอวยพร เจ้าของลบเองได้
  const canDelete = (ctx.committee || own) && !id.startsWith('demo-');
  ctx.openModal(`
    <h3 style="margin-bottom:4px;">💬 ${esc(m.name)}</h3>
    <p style="margin:0 0 10px;">${m.type === 'greet' ? `ถึง ${esc(m.owner.nickname)}` : wish ? '🎆 อวยพรปีใหม่เพื่อนทั้งรุ่น' : 'ทักทายเพื่อนทั้งรุ่น'} • ${ago(m.at)}</p>
    <p style="padding:14px;border-radius:14px;background:#FFF6D6;color:#132038;font-size:1.15rem;overflow-wrap:anywhere;white-space:pre-line;">${esc(m.text)}</p>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
      ${canGreet ? `<button type="button" class="btn btn-primary" id="msgGreet">👋 ทักทาย ${esc(m.author.nickname)}</button>` : ''}
      ${canDelete ? `<button type="button" class="btn btn-outline" id="msgDelete" style="color:#B3261E;">🗑️ ลบข้อความนี้${own ? '' : ' (กรรมการ)'}</button>` : ''}
      <button type="button" class="btn btn-outline" id="msgClose">${back ? '‹ กลับไปรายการ' : 'ปิด'}</button>
    </div>`);
  document.getElementById('msgClose').onclick = back || ctx.closeModal;
  if (canGreet) document.getElementById('msgGreet').onclick = () => openGreet(ctx, m.author.id, back);
  if (canDelete) {
    const btn = document.getElementById('msgDelete');
    btn.onclick = () => {
      // กันแตะพลาด: ต้องแตะยืนยันอีกครั้ง
      if (!btn.dataset.sure) {
        btn.dataset.sure = '1';
        btn.textContent = '🗑️ แตะอีกครั้งเพื่อลบถาวร';
        return;
      }
      const state = ctx.getState();
      const owner = state.profiles.find((x) => x.id === m.owner.id);
      if (wish) {
        state.stories = state.stories.filter((s) => String(s.id) !== id);
        ctx.save();
      } else if (owner) {
        owner.friendshipNotes = (owner.friendshipNotes || []).filter((n) => String(n.id) !== id);
        ctx.save();
      }
      ctx.toast('ลบข้อความแล้ว');
      if (back) back();
      else ctx.closeModal();
    };
  }
}

export function openGreet(ctx, id, back) {
  const p = ctx.state.profiles.find((x) => x.id === id);
  if (!p) return ctx.toast('ไม่พบเพื่อนคนนี้แล้ว');
  const { esc, me } = ctx;
  const room = Number(p.roomId) ? ctx.roomCode(p.roomId) : 'ยังหาห้องอยู่';
  const done = greetedBy(p, me);
  const canVisit = Number(p.roomId) > 0 && ctx.canAccessRoom(p.roomId);
  ctx.openModal(`
    <h3 style="margin-bottom:4px;">👋 ทักทาย “${esc(p.nickname)}”</h3>
    <p style="margin:0 0 12px;">${esc(room)}${p.province ? ` • ${esc(p.province)}` : ''}</p>
    ${
      done
        ? '<p style="padding:12px;border-radius:12px;background:#E4F5EE;color:#14533E;font-weight:600;">✅ คุณทักทายเพื่อนแล้ว เพื่อนจะเห็นเมื่อเปิดแอพ</p>'
        : `${composer(ctx, GREETINGS, 'เช่น จำเราได้ไหม นั่งข้างกันตอน ม.5', 'ส่งคำทักทาย')}
           <p style="margin:10px 0 0;font-size:0.86rem;">คำทักทายอาจขึ้นเวทีหน้าแรก เพื่อนในรุ่นอ่านได้</p>`
    }
    <div class="btn-row" style="margin-top:14px;">
      ${canVisit ? '<button type="button" class="btn btn-outline btn-sm" id="greetVisit">📖 ดูประวัติเพื่อน</button>' : ''}
      <button type="button" class="btn btn-outline btn-sm" id="greetClose">${back ? '‹ กลับไปรายการ' : 'ปิด'}</button>
    </div>`);
  document.getElementById('greetClose').onclick = back || ctx.closeModal;
  const visit = document.getElementById('greetVisit');
  if (visit) visit.onclick = () => {
    ctx.closeModal();
    ctx.openProfile(p);
  };
  if (done) return;
  bindComposer(GREETINGS, (text) => {
    if (addNote(ctx, id, text, 'greet')) ctx.toast(`ส่งคำทักทายถึง “${p.nickname}” แล้วค่ะ 🌸`);
    if (back) back();
    else ctx.closeModal();
  });
}

// ---------------------------------------------------------------------------
// เวทีทักทาย
// ---------------------------------------------------------------------------
let paused = load(PAUSE_KEY) === '1';
let running = null; // ข่าววิ่งที่แถบล่าง
let nextTimer = 0;
let current = ''; // ข้อความที่อยู่บนเวที หน้าแรกถูกวาดใหม่บ่อย จะได้ไม่กระโดดกลับไปอันแรก

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pauseLabel = () => (paused ? '▶ เล่นต่อ' : '⏸ หยุด');
const BTN = 'flex:1 1 0;min-height:46px;padding:6px 8px;border-radius:999px;border:1.5px solid #FFFFFF;background:rgba(15,23,42,0.35);color:#FFFFFF;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;';
const ROUND = 'flex:0 0 46px;width:46px;height:46px;border-radius:50%;border:0;background:rgba(15,23,42,0.45);color:#FFFFFF;font-size:1.5rem;line-height:1;cursor:pointer;padding:0;';

const STAGE_CSS = `
#newsStrip .hs-friend{transform-origin:50% 100%;animation:hsIdle 3.4s ease-in-out infinite;}
#newsStrip .hs-run:nth-child(2) .hs-friend{animation-delay:-1.1s}#newsStrip .hs-run:nth-child(3) .hs-friend{animation-delay:-2.2s}
#newsStrip .hs-friend svg{display:block;height:min(118px,29vw);width:auto;overflow:visible;transform-origin:50% 100%;transition:transform .4s}
#newsStrip .hs-friend svg[viewBox="0 -22 120 174"]{height:min(135px,33vw)}
#newsStrip .hs-friend.on{animation:hsHop .9s ease-in-out infinite}
#newsStrip .hs-friend.on svg{transform:scale(1.16)}
#newsStrip .hs-arm,#newsStrip .hs-eyes,#newsStrip .hs-talk{transform-box:fill-box}
#newsStrip .hs-arm{transform-origin:0% 100%}#newsStrip .hs-arm.r{transform-origin:100% 100%}
#newsStrip .on .hs-arm{animation:hsWave .7s ease-in-out infinite}#newsStrip .on .hs-arm.r{animation-name:hsWaveR}
#newsStrip .hs-eyes{transform-origin:50% 50%;animation:hsBlink 4s infinite}
#newsStrip .hs-talk{transform-origin:50% 0;opacity:0}#newsStrip .on .hs-talk{opacity:1;animation:hsTalk .36s ease-in-out infinite}#newsStrip .on .hs-smile{opacity:0}
#newsStrip .hs-leg{transform-box:fill-box;transform-origin:50% 0}
#newsStrip .go .hs-friend{animation:hsDash .34s ease-in-out infinite}
#newsStrip .go .hs-leg{animation:hsLeg .34s ease-in-out infinite}#newsStrip .go .hs-leg.b{animation-direction:reverse}
#newsStrip .go .hs-arm{animation:hsWave .34s ease-in-out infinite}#newsStrip .go .hs-arm.r{animation-name:hsWaveR}
#newsStrip .hs-in{animation:hsIn .55s cubic-bezier(.2,1.3,.4,1)}
#newsStrip.still .hs-friend,#newsStrip.still .hs-friend *{animation-play-state:paused!important}
@keyframes hsIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes hsHop{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-9px) rotate(2deg)}}
@keyframes hsDash{0%,100%{transform:translateY(0) rotate(7deg)}50%{transform:translateY(-8px) rotate(11deg)}}
@keyframes hsLeg{0%,100%{transform:rotate(42deg)}50%{transform:rotate(-42deg)}}
@keyframes hsWave{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(-42deg)}}
@keyframes hsWaveR{0%,100%{transform:rotate(8deg)}50%{transform:rotate(42deg)}}
@keyframes hsBlink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes hsTalk{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
@keyframes hsIn{from{transform:translateX(60px) scale(.92);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){#newsStrip *{animation:none!important;transition:none!important}}`;

// การ์ตูนชุดเดียวกับภาพเดิมของหน้าแรก (public/images/happy-genx-animated.svg)
const smile = (x) => `<path class="hs-smile" d="M${x - 9} 121 Q${x} 131 ${x + 9} 121" fill="none" stroke="#E11D48" stroke-width="3" stroke-linecap="round"/><ellipse class="hs-talk" cx="${x}" cy="124" rx="6.5" ry="6" fill="#B91C1C"/>`;
const eyes = (x) => `<g class="hs-eyes"><circle cx="${x - 9}" cy="108" r="3.4" fill="#1E1B4B"/><circle cx="${x + 9}" cy="108" r="3.4" fill="#1E1B4B"/></g>`;
const legs = (x) => [['', x - 11], [' b', x + 11]].map(([c, lx]) => `<g class="hs-leg${c}"><path d="M${lx} 200V217" stroke="#1E293B" stroke-width="9" stroke-linecap="round"/><path d="M${lx - 1} 219h8" stroke="#FDE047" stroke-width="8" stroke-linecap="round"/></g>`).join('');
const FRIENDS = [
  `<svg viewBox="100 72 142 152" aria-hidden="true">${legs(178)}<rect x="150" y="138" width="56" height="70" rx="22" fill="#2563EB" stroke="#FFF" stroke-width="2.5"/><path d="M156 146 Q178 162 200 146" fill="none" stroke="#FDE047" stroke-width="8" stroke-linecap="round"/><path class="hs-arm" d="M204 156 L236 124" stroke="#FBD0AE" stroke-width="11" stroke-linecap="round"/><circle cx="178" cy="110" r="27" fill="#FBD0AE"/><path d="M150 107 Q154 75 178 78 Q204 75 206 107 Q194 92 178 93 Q162 92 150 107 Z" fill="#1E1B4B"/><rect x="161" y="104" width="14" height="9" rx="4" fill="#EC4899"/><rect x="181" y="104" width="14" height="9" rx="4" fill="#EC4899"/><path d="M175 108H181" stroke="#FFF" stroke-width="2"/>${smile(178)}<rect x="104" y="162" width="34" height="46" rx="8" fill="#F43F5E" stroke="#FFF" stroke-width="2"/><path d="M114 162V146H128V162" fill="none" stroke="#FFF" stroke-width="3"/><circle cx="112" cy="211" r="4.5" fill="#1E1B4B"/><circle cx="130" cy="211" r="4.5" fill="#1E1B4B"/></svg>`,
  `<svg viewBox="372 72 104 152" aria-hidden="true">${legs(410)}<rect x="379" y="136" width="62" height="72" rx="22" fill="#FFF" stroke="#10B981" stroke-width="3.5"/><path d="M401 138 L410 170 L419 138 Z" fill="#7C3AED"/><path d="M393 142 Q389 174 410 174 Q431 174 427 142" fill="none" stroke="#E11D48" stroke-width="4"/><circle cx="410" cy="178" r="6.5" fill="#E11D48"/><path class="hs-arm" d="M438 156 L468 126" stroke="#FCD5B5" stroke-width="11" stroke-linecap="round"/><circle cx="410" cy="109" r="27" fill="#FCD5B5"/><path d="M383 105 Q387 76 410 76 Q433 76 437 105 Q424 91 410 92 Q396 91 383 105 Z" fill="#312E81"/>${eyes(410)}${smile(410)}</svg>`,
  `<svg viewBox="573 72 98 152" aria-hidden="true">${legs(638)}<rect x="610" y="138" width="56" height="70" rx="22" fill="#F43F5E" stroke="#FFF" stroke-width="2.5"/><path d="M625 138 L638 154 L651 138 Z" fill="#FDE047"/><path class="hs-arm r" d="M612 156 L580 126" stroke="#FBD0AE" stroke-width="11" stroke-linecap="round"/><circle cx="638" cy="110" r="27" fill="#FBD0AE"/><path d="M611 106 Q615 76 638 78 Q662 76 665 106 Q652 92 638 93 Q623 92 611 106 Z" fill="#4C1D95"/>${eyes(638)}${smile(638)}</svg>`
];
const TAIL = ['18%', '50%', '82%'];
const clamp = (lines) => `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${lines};overflow:hidden;overflow-wrap:anywhere;`;

/** ตัวที่พูด: การ์ตูนที่เจ้าของข้อความเลือกไว้ ถ้าไม่ได้เลือกใช้ตัวประจำเวที */
const speaker = (m, n) => {
  const mine = avatarOf(m?.author?.photoNowUrl);
  return mine ? avatarStageSvg(mine) : FRIENDS[n];
};

function bubble(ctx, list, i) {
  const { esc } = ctx;
  const m = list[i];
  const tail = `<span aria-hidden="true" style="position:absolute;bottom:-14px;left:calc(${TAIL[Math.max(i, 0) % 3]} - 14px);border:14px solid transparent;border-bottom:0;border-top-color:#FFFFFF;"></span>`;
  const box = 'position:relative;width:100%;border-radius:22px;padding:12px 14px;background:#FFFFFF;color:#132038;box-sizing:border-box;box-shadow:0 8px 22px rgba(15,23,42,0.28);';
  if (!m) {
    return `<div class="hs-in" style="${box}"><span style="min-width:0;"><strong style="display:block;font-size:1.3rem;color:#B51D1D;">ยินดีต้อนรับกลับบ้าน ฉ.ส. 35</strong>
      <span style="font-size:1.1rem;">${ctx.trusted ? 'ยังไม่มีใครขึ้นเวที มาทักทายเพื่อนๆ เป็นคนแรกกัน!' : 'เที่ยวสนุก ร่วมบุญอาสา คุยกับเพื่อนครบ 12 ห้อง เมื่อกรรมการยืนยันแล้ว จะเห็นคำทักทายของเพื่อนตรงนี้ค่ะ'}</span></span>${tail}</div>`;
  }
  const photo = realPhoto(m.author?.photoNowUrl) || m.author?.photoThenUrl;
  return `<div class="hs-in" style="${box}"><button type="button" data-msg-id="${esc(m.id)}" style="display:flex;align-items:center;gap:14px;width:100%;min-height:9rem;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;">
    ${photo ? `<img src="${esc(photo)}" alt="รูปของ ${esc(m.author.nickname)}" style="flex:0 0 auto;width:96px;height:128px;object-fit:contain;border-radius:14px;background:#F3F5FA;box-sizing:border-box;" />` : ''}
    <span style="min-width:0;flex:1;line-height:1.5;">
      <strong style="${clamp(2)}font-size:1.15rem;color:#B51D1D;">${esc(m.name)}</strong>
      ${m.type === 'greet' ? `<span style="font-size:0.9rem;color:#4E5E7A;">ถึง ${esc(m.owner.nickname)}</span>` : ''}
      <span style="${clamp(m.type === 'greet' ? 3 : 4)}font-size:1.2rem;font-weight:600;">${esc(m.text)}</span>
    </span></button>
    <div id="helloReacts" style="display:flex;gap:8px;margin-top:10px;">${reactButtons(m)}</div>${tail}</div>`;
}

const reactButtons = (m) =>
  REACTIONS.map(
    (r) => `<button type="button" data-react-kind="${r.kind}" aria-label="${r.label} ${countOf(m.id, r.kind)}" style="flex:1 1 0;min-width:0;min-height:50px;border:0;border-radius:16px;background:#EEF2FB;color:#132038;font:inherit;font-weight:700;cursor:pointer;padding:4px;white-space:nowrap;touch-action:manipulation;"><span style="font-size:1.5rem;">${r.emoji}</span> <span data-count>${countOf(m.id, r.kind) || ''}</span></button>`
  ).join('');

const ribbonItem = (n, ctx) => `<button type="button" data-news-kind="${n.src.kind}" data-news-id="${ctx.esc(n.id)}"
    style="flex:0 0 auto;min-height:48px;padding:6px 18px;border:0;background:transparent;color:#FFFFFF;font:inherit;font-size:1.05rem;white-space:nowrap;cursor:pointer;">${n.src.icon} <strong style="color:#FFE08A;">${n.src.label}</strong> ${ctx.esc(n.text)}</button>`;

export function renderNews(ctx) {
  const messages = collectMessages(ctx);
  const list = forStage(messages);
  const ribbon = forRibbon(messages, collectNews(ctx));
  const canWrite = ctx.trusted && ctx.me.id !== 'guest';
  const wrote = messages.some((m) => m.type === 'hello' && m.owner.id === ctx.me.id);
  const i = Math.max(0, list.findIndex((m) => m.id === current));
  const many = list.length > 1;
  return `${renderInbox(ctx)}
    <style>${STAGE_CSS}</style>
    <section id="newsStrip" class="${paused ? 'still' : ''}" aria-label="เวทีทักทายเพื่อน" aria-live="off" style="position:relative;background:radial-gradient(circle at 88% 6%,#FDE047 0 26px,rgba(253,224,71,0.35) 27px 40px,transparent 41px),linear-gradient(135deg,#38BDF8 0%,#8B3FE0 48%,#E8557A 100%);${wishSeason() ? `background:${wishSky};` : ''}color:#FFFFFF;border-radius:22px;margin:0 0 16px;overflow:hidden;box-shadow:0 10px 28px rgba(18,51,112,0.25);">
      <div style="padding:14px 14px 0;">
        <h2 style="margin:0 60px 10px 2px;font-size:1.3rem;line-height:1.3;color:#FFFFFF;text-shadow:0 1px 4px rgba(15,23,42,0.6);">${wishSeason() ? wishTitle() : '👋 เพื่อนทักทายเพื่อน'}</h2>
        <div id="helloBubble">${bubble(ctx, list, list.length ? i : -1)}</div>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:4px;margin-top:22px;">
          <div id="helloFriends" style="flex:1;display:flex;justify-content:space-around;align-items:flex-end;min-width:0;">
            ${FRIENDS.map((f, n) => `<div class="hs-run"><div class="hs-friend ${n === (list.length ? i % 3 : 0) ? 'on' : ''}">${n === i % 3 ? speaker(list[i], n) : f}</div></div>`).join('')}
          </div>
        </div>
      </div>
      <div style="position:relative;margin-top:-3px;padding:14px 14px 12px;background:linear-gradient(90deg,#0F766E 0%,#0E7490 50%,#1D4ED8 100%);border-radius:26px 26px 0 0;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${wishButton(ctx, BTN)}
          ${canWrite ? `<button type="button" id="helloWrite" style="${BTN}${wrote || wishSeason() ? '' : 'background:#FFC93C;border-color:#FFC93C;color:#132038;'}flex-basis:40%;min-height:50px;font-size:1.05rem;">✍️ ทักทายเพื่อน</button>` : ''}
          ${ctx.trusted && !canWrite && !wishSeason() ? `<button type="button" id="helloName" style="${BTN}background:#FFC93C;border-color:#FFC93C;color:#132038;flex-basis:100%;min-height:50px;font-size:1.05rem;">👤 เลือกชื่อของคุณก่อน แล้วเขียนทักทาย</button>` : ''}
          ${canWrite && !ctx.me.photoNowUrl ? `<button type="button" id="helloAvatar" style="${BTN}flex-basis:40%;min-height:50px;font-size:1.05rem;">🎭 เลือกการ์ตูน</button>` : ''}
          ${many ? `<button type="button" id="helloPrev" aria-label="ข้อความก่อนหน้า" style="${ROUND}">‹</button>` : ''}
          <button type="button" id="newsPause" aria-pressed="${paused}" style="${BTN}">${pauseLabel()}</button>
          ${list.length || ribbon.length ? `<button type="button" id="newsAll" style="${BTN}">ดูทั้งหมด</button>` : ''}
          ${many ? `<button type="button" id="helloNext" aria-label="ข้อความถัดไป" style="${ROUND}">›</button>` : ''}
        </div>
      </div>
      <div id="newsWindow" aria-label="ข่าวใหม่" style="background:linear-gradient(90deg,#0F172A 0%,#4338CA 55%,#BE123C 100%);overflow-x:auto;overflow-y:hidden;">
        <div id="newsTrack" style="display:flex;width:max-content;min-width:100%;">
          <div data-news-set style="display:flex;">${ribbon.length ? ribbon.map((n) => ribbonItem(n, ctx)).join('') : '<span style="padding:11px 18px;white-space:nowrap;">✨ ฉ.ส. 35 วัยเก๋าสุขใจ สดใสทุกวัน • เที่ยวสนุก • ร่วมบุญอาสา • คุยกันครบ 12 ห้อง!</span>'}</div>
        </div>
      </div>
    </section>`;
}

/** เปลี่ยนข้อความบนเวทีโดยไม่วาดทั้งหน้าใหม่ */
function showMessage(makeCtx, step) {
  const strip = document.getElementById('newsStrip');
  if (!strip) return;
  const ctx = makeCtx();
  const list = forStage(collectMessages(ctx));
  if (!list.length) return;
  const at = list.findIndex((m) => m.id === current);
  const i = (Math.max(at, 0) + step + list.length) % list.length;
  current = list[i].id;
  const box = document.getElementById('helloBubble');
  box.innerHTML = bubble(ctx, list, i);
  document.querySelectorAll('#helloFriends .hs-friend').forEach((f, n) => f.classList.toggle('on', n === i % 3));
  document.querySelectorAll('#helloFriends .hs-friend')[i % 3].innerHTML = speaker(list[i], i % 3);
  bindStage(makeCtx);
  runAcross(i % 3);
  if (list[i].type === 'wish' && !paused) fireworks(strip);
}

function refreshCounts() {
  document.querySelectorAll('#helloReacts [data-react-kind]').forEach((b) => {
    const n = countOf(current, b.dataset.reactKind);
    b.querySelector('[data-count]').textContent = n || '';
    b.setAttribute('aria-label', `${REACTIONS.find((r) => r.kind === b.dataset.reactKind).label} ${n}`);
  });
}

let laps = [];
let turn = 0;

/** วิ่งออกขอบขวา โผล่จากขอบซ้าย แล้วกลับมาหยุดที่เดิมใต้กล่องข้อความ อยู่ใต้ปุ่มเสมอจึงไม่บังการกด */
function runAcross(n) {
  const lane = document.getElementById('helloFriends');
  const el = lane?.children[n];
  if (!el?.animate || paused || calm()) return;
  const stage = document.getElementById('newsStrip').getBoundingClientRect();
  const me = el.getBoundingClientRect();
  const out = stage.right - me.left + 30;
  const back = stage.left - me.right - 30;
  const mid = out / (out - back);
  el.classList.add('go');
  const lap = el.animate(
    [
      { transform: 'translateX(0)' },
      { transform: `translateX(${out}px)`, offset: mid },
      { transform: `translateX(${back}px)`, offset: mid },
      { transform: 'translateX(0)' }
    ],
    { duration: Math.min(5200, Math.max(2800, (out - back) * 6)) }
  );
  laps.push(lap);
  lap.onfinish = lap.oncancel = () => {
    el.classList.remove('go');
    laps = laps.filter((x) => x !== lap);
  };
}

/** ข้อความยาวอยู่นานขึ้นให้อ่านทัน */
function schedule(makeCtx) {
  clearTimeout(nextTimer);
  const strip = document.getElementById('newsStrip');
  if (!strip || paused || calm()) return;
  const length = document.querySelector('#helloBubble')?.textContent.trim().length || 0;
  nextTimer = setTimeout(() => {
    // กำลังอ่านหน้าต่างอื่น ชี้เมาส์ค้าง หรือสลับไปแอพอื่นอยู่: รอก่อน
    if (document.hidden || document.getElementById('modalRoot')?.innerHTML || strip.querySelector('#helloBubble:hover') || strip.contains(document.querySelector(':focus-visible'))) return schedule(makeCtx);
    if (document.getElementById('helloNext')) return showMessage(makeCtx, 1);
    // มีข้อความเดียวหรือยังไม่มีเลย: ให้การ์ตูนผลัดกันวิ่ง เวทีจะได้ไม่นิ่ง
    runAcross((turn += 1) % 3);
    schedule(makeCtx);
  }, 6500 + Math.min(length, 200) * 45);
}

function bindStage(makeCtx) {
  bindChips(document.getElementById('helloBubble'), makeCtx());
  document.querySelectorAll('#helloReacts [data-react-kind]').forEach((b) => {
    b.onclick = () => {
      const r = b.getBoundingClientRect();
      scatter(REACTIONS.find((x) => x.kind === b.dataset.reactKind).emoji, r.x + r.width / 2, r.y);
      react(current, b.dataset.reactKind, refreshCounts);
      schedule(makeCtx);
    };
  });
  schedule(makeCtx);
}

function openItem(ctx, kind, id, back) {
  if (kind === 'member') return openGreet(ctx, id, back);
  const src = SOURCES.find((s) => s.kind === kind);
  if (!src) return;
  ctx.closeModal();
  ctx.go(src.tab, src.view || {}, id);
}

function bindChips(root, ctx, back) {
  root.querySelectorAll('[data-news-id]').forEach((b) => (b.onclick = () => openItem(ctx, b.dataset.newsKind, b.dataset.newsId, back)));
  root.querySelectorAll('[data-msg-id]').forEach((b) => (b.onclick = () => openMessage(ctx, b.dataset.msgId, back)));
}

function openList(makeCtx) {
  const ctx = makeCtx();
  const { esc } = ctx;
  const messages = collectMessages(ctx).slice(0, IN_LIST);
  const items = collectNews(ctx).slice(0, IN_LIST);
  ctx.openModal(`
    <h3 style="margin-bottom:10px;">📢 ทักทายและข่าวใหม่</h3>
    <div id="newsList" style="display:flex;flex-direction:column;gap:10px;max-height:60dvh;overflow-y:auto;">
      ${messages
        .map(
          (m) => `
        <button type="button" class="card" data-msg-id="${esc(m.id)}" style="margin:0;padding:12px 14px;text-align:left;cursor:pointer;font:inherit;color:inherit;flex-shrink:0;border-left:5px solid #FFC93C;">
          <span style="font-size:0.86rem;"><strong>${esc(m.name)}</strong>${m.type === 'greet' ? ` ถึง ${esc(m.owner.nickname)}` : ''} • ${ago(m.at)}</span>
          <span style="display:block;font-weight:600;overflow-wrap:anywhere;">${esc(m.text)}</span>
        </button>`
        )
        .join('')}
      ${items
        .map((n) => {
          const member = n.src.kind === 'member';
          const greeted = member && greetedBy(ctx.state.profiles.find((p) => p.id === n.id), ctx.me);
          return `
        <button type="button" class="card" data-news-kind="${n.src.kind}" data-news-id="${esc(n.id)}" style="margin:0;padding:12px 14px;text-align:left;cursor:pointer;font:inherit;color:inherit;flex-shrink:0;">
          <span style="font-size:0.86rem;">${n.src.icon} <strong>${n.src.label}</strong> • ${ago(n.at)}</span>
          <span style="display:block;font-weight:600;overflow-wrap:anywhere;">${esc(n.text)}</span>
          ${member ? `<span style="display:inline-block;margin-top:6px;padding:6px 14px;border-radius:999px;font-weight:600;${greeted ? 'background:#E4F5EE;color:#14533E;' : 'background:#D62828;color:#FFFFFF;'}">${greeted ? '✅ ทักแล้ว' : '👋 ทักทาย'}</span>` : ''}
        </button>`;
        })
        .join('')}
    </div>
    <button type="button" class="btn btn-outline" id="newsListClose" style="width:100%;margin-top:12px;">ปิด</button>`);
  document.getElementById('newsListClose').onclick = ctx.closeModal;
  bindChips(document.getElementById('newsList'), ctx, () => openList(makeCtx));
}

/** makeCtx คืนข้อมูลล่าสุดทุกครั้ง เพราะ state ถูกแทนที่เมื่อซิงก์ */
export function bindNews(makeCtx) {
  const reply = document.querySelector('[data-greet-reply]');
  if (reply) {
    const markSeen = () => {
      const ctx = makeCtx();
      const ids = greetsOf(ctx.me).map((n) => n.id);
      if (ctx.demo) demoSeen = ids;
      else store(SEEN_KEY, JSON.stringify(ids));
    };
    reply.onclick = () => {
      markSeen();
      makeCtx().go('stories', { stories: 'global_chat' });
    };
    document.querySelector('[data-greet-seen]').onclick = () => {
      markSeen();
      makeCtx().render();
    };
  }

  const strip = document.getElementById('newsStrip');
  const at = running?.currentTime || 0; // หน้าแรกถูกวาดใหม่บ่อย ให้วิ่งต่อจากที่เดิม
  running?.cancel();
  running = null;
  clearTimeout(nextTimer);
  if (!strip) return;
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  on('newsAll', () => openList(makeCtx));
  on('helloAvatar', () => makeCtx().pickAvatar());
  on('wishOpen', () => openWall(makeCtx, (id) => (current = id)));
  on('helloWrite', () => openHello(makeCtx()));
  on('helloName', () => makeCtx().pickName(() => openHello(makeCtx())));
  on('helloPrev', () => showMessage(makeCtx, -1));
  on('helloNext', () => showMessage(makeCtx, 1));
  current = document.querySelector('#helloBubble [data-msg-id]')?.dataset.msgId || '';
  laps = [];
  bindStage(makeCtx);
  if (makeCtx().trusted) loadReactions(refreshCounts);

  let held = false;
  const sync = () => (paused || held ? running?.pause() : running?.play());
  on('newsPause', () => {
    paused = !paused;
    store(PAUSE_KEY, paused ? '1' : '0');
    const btn = document.getElementById('newsPause');
    btn.textContent = pauseLabel();
    btn.setAttribute('aria-pressed', String(paused));
    strip.classList.toggle('still', paused);
    if (paused) laps.forEach((x) => x.cancel());
    sync();
    schedule(makeCtx);
  });
  // ไม่มีอะไรให้หยุดเมื่อเครื่องตั้งค่าลดการเคลื่อนไหวไว้
  if (calm()) document.getElementById('newsPause').style.display = 'none';

  const win = document.getElementById('newsWindow');
  const track = document.getElementById('newsTrack');
  const set = track.firstElementChild;
  const width = set.getBoundingClientRect().width;
  // ข้อความสั้นพอดีจอ หรือเครื่องตั้งค่าลดการเคลื่อนไหว: อยู่นิ่ง ใช้นิ้วเลื่อนดูได้
  if (calm() || !track.animate || width <= win.clientWidth) return bindChips(win, makeCtx());

  const copy = set.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('button').forEach((b) => (b.tabIndex = -1));
  track.appendChild(copy);
  bindChips(win, makeCtx());
  win.style.overflowX = 'hidden';
  const duration = (width / SPEED) * 1000;
  running = track.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-width}px)` }], { duration, iterations: Infinity });
  running.currentTime = at % duration;

  const hold = (value) => () => {
    held = value;
    sync();
  };
  // แตะหรือชี้ค้างไว้แล้วข้อความหยุด จะได้กดเรื่องที่ต้องการทัน
  win.addEventListener('pointerenter', hold(true));
  win.addEventListener('pointerdown', hold(true));
  win.addEventListener('pointerleave', hold(false));
  win.addEventListener('pointercancel', hold(false));
  win.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    // ใช้แป้นพิมพ์: หยุดแล้วเลื่อนให้เห็นเรื่องที่เลือก
    running.currentTime = (Math.min(e.target.offsetLeft - set.offsetLeft, width - 1) / width) * duration;
    win.scrollLeft = 0;
    hold(true)();
  });
  win.addEventListener('focusout', hold(false));
  sync();
}
