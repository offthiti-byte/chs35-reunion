/**
 * ฉ.ส. 35 — บอร์ดวิ่งหน้าแรก: คำทักทายของเพื่อนใหม่ (เด่นที่สุด) สลับกับข่าวโพสต์ใหม่
 *
 * เพิ่มโพสต์ชนิดใหม่: เติม 1 บรรทัดใน SOURCES (รหัสต้องมีเวลา Date.now() อยู่ข้างใน เช่น st-1767093600000)
 * คำทักทายเก็บในสมุดเฟรนด์ชิป (friendshipNotes) hello = ทักเพื่อนทั้งรุ่น อยู่ในสมุดตัวเอง, greet = ทักเพื่อนคนหนึ่ง อยู่ในสมุดคนนั้น
 * เซิร์ฟเวอร์ยอมให้เฉพาะเพื่อนที่ยืนยันแล้วเขียน และใส่ชื่อผู้เขียนให้เอง
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง styles.css เก่าจะได้แสดงถูกต้อง
 */
import { isShop, visibleShops } from './shops.js';

const DAY = 86400000;
const NEWS_DAYS = 14;
const PER_KIND = 3; // ไม่ให้ข่าวชนิดเดียวกินบอร์ดทั้งบอร์ด รายการเต็มอยู่ใน "ดูทั้งหมด"
const HELLO_DAYS = 30;
const ON_BOARD = { hello: 8, greet: 4, news: 6 };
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
function collectMessages(ctx, now = Date.now()) {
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
  return out.filter((m) => m.at && m.text && now - m.at < HELLO_DAYS * DAY).sort((a, b) => b.at - a.at);
}

/** ลำดับบนบอร์ด: คำทักทาย 2 ใบ สลับข่าว 1 ใบ */
function forBoard(messages, news) {
  const said = new Set(messages.filter((m) => m.type === 'hello').map((m) => m.owner.id));
  const used = {};
  const stories = news
    .filter((n) => !(n.src.kind === 'member' && said.has(n.id))) // มีคำทักทายบนบอร์ดแล้ว ไม่ต้องขึ้นซ้ำ
    .filter((n) => (used[n.src.kind] = (used[n.src.kind] || 0) + 1) <= PER_KIND)
    .slice(0, ON_BOARD.news);
  const top = (type) => messages.filter((m) => m.type === type).slice(0, ON_BOARD[type]);
  const notes = [...top('hello'), ...top('greet')].sort((a, b) => b.at - a.at);
  const out = [];
  while (notes.length || stories.length) out.push(...notes.splice(0, 2), ...stories.splice(0, 1));
  return out;
}

function ago(at, now = Date.now()) {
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

function openHello(ctx) {
  ctx.openModal(`
    <h3 style="margin-bottom:4px;">✍️ ทักทายเพื่อนทั้งรุ่น</h3>
    <p style="margin:0 0 12px;">ข้อความของคุณจะวิ่งบนบอร์ดหน้าแรกให้เพื่อนทุกห้องเห็น</p>
    ${composer(ctx, HELLOS, 'เช่น นก 6/5 อยู่เชียงใหม่ ใครผ่านมาแวะหาได้นะ', '📢 ขึ้นบอร์ด')}
    <p style="margin:10px 0 0;font-size:0.86rem;">เขียนใหม่เมื่อไรก็ได้ บอร์ดจะแสดงข้อความล่าสุด ถ้าอยากลบ แจ้งกรรมการค่ะ</p>
    <button type="button" class="btn btn-outline btn-sm" id="helloClose" style="margin-top:12px;">ปิด</button>`);
  document.getElementById('helloClose').onclick = ctx.closeModal;
  bindComposer(HELLOS, (text) => {
    if (addNote(ctx, ctx.me.id, text, 'hello')) ctx.toast('ข้อความของคุณขึ้นบอร์ดแล้วค่ะ 🎉');
    ctx.closeModal();
  });
}

/** อ่านคำทักทายเต็มๆ ทักตอบ และให้กรรมการลบ */
function openMessage(ctx, id, back) {
  const m = collectMessages(ctx).find((x) => x.id === id);
  if (!m) return ctx.toast('ข้อความนี้ถูกลบแล้ว');
  const { esc } = ctx;
  const canGreet = m.author && m.author.id !== ctx.me.id;
  const canDelete = ctx.committee && !id.startsWith('demo-');
  ctx.openModal(`
    <h3 style="margin-bottom:4px;">💬 ${esc(m.name)}</h3>
    <p style="margin:0 0 10px;">${m.type === 'greet' ? `ถึง ${esc(m.owner.nickname)}` : 'ทักทายเพื่อนทั้งรุ่น'} • ${ago(m.at)}</p>
    <p style="padding:14px;border-radius:14px;background:#FFF6D6;color:#132038;font-size:1.15rem;overflow-wrap:anywhere;white-space:pre-line;">${esc(m.text)}</p>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
      ${canGreet ? `<button type="button" class="btn btn-primary" id="msgGreet">👋 ทักทาย ${esc(m.author.nickname)}</button>` : ''}
      ${canDelete ? '<button type="button" class="btn btn-outline" id="msgDelete" style="color:#B3261E;">🗑️ ลบข้อความนี้ (กรรมการ)</button>' : ''}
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
      const owner = ctx.getState().profiles.find((x) => x.id === m.owner.id);
      if (owner) {
        owner.friendshipNotes = (owner.friendshipNotes || []).filter((n) => String(n.id) !== id);
        ctx.save();
      }
      ctx.toast('ลบข้อความแล้ว');
      if (back) back();
      else ctx.closeModal();
    };
  }
}

function openGreet(ctx, id, back) {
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
           <p style="margin:10px 0 0;font-size:0.86rem;">คำทักทายอาจขึ้นบอร์ดหน้าแรก เพื่อนในรุ่นอ่านได้</p>`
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
// บอร์ดวิ่ง
// ---------------------------------------------------------------------------
let paused = load(PAUSE_KEY) === '1';
let running = null;

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pauseLabel = () => (paused ? '▶ เล่นต่อ' : '⏸ หยุด');
const BTN = 'flex:1 1 0;min-height:44px;padding:6px 14px;border-radius:999px;border:1.5px solid #FFFFFF;background:transparent;color:#FFFFFF;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;';

const CARD = 'flex:0 0 auto;display:flex;align-items:center;gap:12px;width:300px;max-width:82vw;height:8.8rem;margin:0 12px 0 0;padding:12px 14px;border-radius:18px;text-align:left;font:inherit;cursor:pointer;box-sizing:border-box;overflow:hidden;';
const clamp = (lines) => `line-height:1.6;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${lines};overflow:hidden;overflow-wrap:anywhere;`;

function face(p, ctx) {
  const box = 'flex:0 0 auto;width:60px;height:80px;border-radius:12px;box-sizing:border-box;overflow:hidden;';
  const photo = p?.photoNowUrl || p?.photoThenUrl;
  if (photo) return `<img src="${ctx.esc(photo)}" alt="" style="${box}object-fit:contain;background:#F3F5FA;" />`;
  return `<span aria-hidden="true" style="${box}display:flex;align-items:center;justify-content:center;background:${ctx.esc(p?.avatarTone || '#123370')};color:#FFFFFF;font-weight:700;font-size:1.3rem;">${ctx.esc([...(p?.nickname || '👑')].slice(0, 2).join(''))}</span>`;
}

function boardCard(x, ctx) {
  const { esc } = ctx;
  if (x.type) {
    return `<button type="button" data-msg-id="${esc(x.id)}" style="${CARD}background:#FFFFFF;color:#132038;border:3px solid ${x.type === 'hello' ? '#FFC93C' : '#9AD8BF'};">
      ${face(x.author, ctx)}
      <span style="min-width:0;line-height:1.4;">
        <strong style="${clamp(1)}color:#B51D1D;font-size:0.92rem;">${esc(x.name)}${x.type === 'greet' ? ` ถึง ${esc(x.owner.nickname)}` : ''}</strong>
        <span style="${clamp(3)}font-size:1.05rem;font-weight:600;">${esc(x.text)}</span>
      </span></button>`;
  }
  const greeted = x.src.kind === 'member' && greetedBy(ctx.state.profiles.find((p) => p.id === x.id), ctx.me);
  return `<button type="button" data-news-kind="${x.src.kind}" data-news-id="${esc(x.id)}" style="${CARD}width:260px;background:#0B204A;color:#FFFFFF;border:2px solid rgba(255,255,255,0.45);">
      <span aria-hidden="true" style="font-size:1.8rem;">${x.src.icon}</span>
      <span style="min-width:0;line-height:1.4;">
        <strong style="color:#FFE08A;font-size:0.92rem;">${x.src.label}</strong>
        <span style="${clamp(3)}font-size:1rem;">${esc(x.text)}${greeted ? ' ✅' : ''}</span>
      </span></button>`;
}

export function renderNews(ctx) {
  const messages = collectMessages(ctx);
  const items = forBoard(messages, collectNews(ctx));
  const canWrite = ctx.trusted && ctx.me.id !== 'guest';
  if (!items.length && !canWrite) return renderInbox(ctx);
  const wrote = messages.some((m) => m.type === 'hello' && m.owner.id === ctx.me.id);
  return `${renderInbox(ctx)}
    <section id="newsStrip" aria-label="บอร์ดทักทายเพื่อน" aria-live="off" style="background:linear-gradient(120deg,#D62828 0%,#8E1B4B 50%,#123370 100%);color:#FFFFFF;border-radius:22px;margin:0 0 16px;overflow:hidden;box-shadow:0 10px 28px rgba(18,51,112,0.25);">
      <div style="padding:14px 16px 10px;">
        <h2 style="margin:0;font-size:1.45rem;line-height:1.3;color:#FFFFFF;">${ctx.trusted ? '📢 บอร์ดทักทายเพื่อน' : '🆕 มีอะไรใหม่'}</h2>
        ${items.length ? '' : '<p style="margin:4px 0 0;">ยังไม่มีข้อความ มาทักทายเพื่อนๆ เป็นคนแรกกัน!</p>'}
      </div>
      <div id="newsWindow" style="overflow-x:auto;overflow-y:hidden;">
        <div id="newsTrack" style="display:flex;width:max-content;">
          <div data-news-set style="display:flex;padding-left:12px;">${items.map((x) => boardCard(x, ctx)).join('')}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;padding:12px 16px 14px;">
        ${canWrite ? `<button type="button" id="helloWrite" style="${BTN}${wrote ? '' : 'background:#FFC93C;border-color:#FFC93C;color:#132038;'}flex-basis:100%;min-height:50px;font-size:1.05rem;">✍️ ${wrote ? 'เขียนข้อความใหม่' : 'เขียนทักทายเพื่อนๆ'}</button>` : ''}
        <button type="button" id="newsPause" aria-pressed="${paused}" style="${BTN}display:none;">${pauseLabel()}</button>
        ${items.length ? `<button type="button" id="newsAll" style="${BTN}">ดูทั้งหมด</button>` : ''}
      </div>
    </section>`;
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
  if (!strip) return;
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  on('newsAll', () => openList(makeCtx));
  on('helloWrite', () => openHello(makeCtx()));

  const win = document.getElementById('newsWindow');
  const track = document.getElementById('newsTrack');
  const set = track.firstElementChild;
  const width = set.getBoundingClientRect().width;
  // เครื่องที่ตั้งค่าลดการเคลื่อนไหวไว้ หรือข้อความสั้นพอดีจอ: อยู่นิ่ง ใช้นิ้วเลื่อนดูได้
  if (calm() || !track.animate || width <= win.clientWidth) return bindChips(strip, makeCtx());

  const copy = set.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('button').forEach((b) => (b.tabIndex = -1));
  track.appendChild(copy);
  bindChips(strip, makeCtx());
  win.style.overflowX = 'hidden';
  const duration = (width / SPEED) * 1000;
  running = track.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-width}px)` }], { duration, iterations: Infinity });
  running.currentTime = at % duration;

  const btn = document.getElementById('newsPause');
  btn.style.display = '';
  let held = false;
  const sync = () => (paused || held ? running?.pause() : running?.play());
  const hold = (on) => () => {
    held = on;
    sync();
  };
  btn.onclick = () => {
    paused = !paused;
    store(PAUSE_KEY, paused ? '1' : '0');
    btn.textContent = pauseLabel();
    btn.setAttribute('aria-pressed', String(paused));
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
