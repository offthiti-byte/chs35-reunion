/**
 * ฉ.ส. 35 — กำแพงอวยพรปีใหม่ 2570: เพื่อนเขียนคนละ 1 ข้อความ ขึ้นเวทีทักทาย (js/news.js) พร้อมพลุ
 * ปิดเองเมื่อถึงวัน WISH_END คำอวยพรเก็บในเรื่องเล่ารวมทั้งรุ่น (stories) โดยใส่ questionId
 * หน้าเรื่องเล่าและข่าววิ่งจึงข้ามให้เอง เจ้าของลบของตัวเองได้ และเซิร์ฟเวอร์รับเฉพาะเพื่อนที่ยืนยันแล้ว
 */
export const WISH_KEY = 'newyear-2570';
const NEW_YEAR = Date.parse('2027-01-01T00:00:00+07:00');
const WISH_END = Date.parse('2027-01-16T00:00:00+07:00');
const READY = [
  '🎆 สวัสดีปีใหม่ 2570 ขอให้เพื่อนๆ สุขภาพแข็งแรงทุกคน',
  '💰 ปีใหม่นี้ขอให้เฮง ให้รวย มีแต่เรื่องดีๆ นะเพื่อน',
  '🌸 ขอให้มีความสุขทั้งปี แล้วเจอกันงานเลี้ยงรุ่น 13 มีนานะ'
];
const NIGHT = 'radial-gradient(circle at 12% 9%,#FFF 0 1.5px,transparent 2.5px),radial-gradient(circle at 62% 4%,#FFF 0 1.5px,transparent 2.5px),radial-gradient(circle at 93% 30%,#FFF 0 2px,transparent 3px),radial-gradient(circle at 5% 68%,#FFF 0 2px,transparent 3px),linear-gradient(160deg,#1E2A8A 0%,#7C2FD6 52%,#E8447A 100%)';
const CARDS = ['#FFF6D6', '#FFE4EC', '#E3F1FF', '#E6F7EC'];

export const wishSeason = (now = Date.now()) => now < WISH_END;
export const wishTitle = (now = Date.now()) => (now < NEW_YEAR ? '🎆 ต้อนรับปีใหม่ 2570' : '🎆 สวัสดีปีใหม่ 2570');
export const wishSky = NIGHT;

const rows = (state) => (state.stories || []).filter((s) => s.questionId === WISH_KEY && s.body);
const mineOf = (ctx) => rows(ctx.getState()).find((s) => s.authorId === ctx.me.id);
const canWrite = (ctx) => ctx.trusted && ctx.me.id !== 'guest';
/** เครื่องที่เข้าด้วยรหัสกรรมการหรือตัวแทนแต่ยังไม่เลือกชื่อ */
const needsName = (ctx) => ctx.trusted && ctx.me.id === 'guest';
/** เพื่อนที่ยังเขียนไม่ได้: บอกเหตุผลและขั้นต่อไป */
const blocked = (ctx) => {
  if (ctx.trusted) return '';
  const waiting = ctx.me.id !== 'guest';
  return `<div style="padding:14px;border-radius:16px;background:#FFF6D6;color:#132038;">
      <p style="margin:0 0 12px;font-weight:600;">${waiting ? 'คุณลงทะเบียนแล้ว กำลังรอกรรมการยืนยันค่ะ ยืนยันเมื่อไร เขียนและอ่านคำอวยพรของเพื่อนได้ทันที' : 'สมาชิกทุกคนเขียนได้ค่ะ ลงทะเบียนหรือเลือกชื่อตัวเองก่อน พอกรรมการยืนยันแล้วก็เขียนได้เลย'}</p>
      <button type="button" class="btn btn-primary" id="${waiting ? 'wishTell' : 'wishJoin'}" style="width:100%;min-height:52px;">${waiting ? '📣 แจ้งกรรมการให้ยืนยัน' : '👋 ลงทะเบียนหรือเลือกชื่อ'}</button>
    </div>`;
};

/** คนละ 1 ข้อความ ใหม่สุดก่อน (ถ้าเขียนจากสองเครื่องพร้อมกัน ใช้อันล่าสุด) */
export function collectWishes(ctx, now = Date.now()) {
  if (!ctx.trusted || !wishSeason(now)) return [];
  const people = new Map(ctx.state.profiles.filter((p) => p.isVerified).map((p) => [p.id, p]));
  const out = [];
  const seen = new Set();
  const add = (id, author, name, text, at) => {
    if (!author || seen.has(author.id)) return;
    seen.add(author.id);
    out.push({ type: 'wish', id: String(id), at, text, name, author, owner: author });
  };
  rows(ctx.state)
    .map((s) => [s, Number(String(s.id).match(/^ny-(\d{13})/)?.[1]) || 0])
    .sort((a, b) => b[1] - a[1])
    .forEach(([s, at]) => add(s.id, people.get(s.authorId), s.authorName, s.body, Math.min(at, now)));
  if (ctx.demo) {
    [...people.values()].filter((p) => p.id !== ctx.me.id).slice(0, 6)
      .forEach((p, i) => add(`demo-ny-${p.id}`, p, `${p.nickname} (${ctx.roomCode(p.roomId)})`, READY[i % READY.length], now - (i + 1) * 1500000));
  }
  return out;
}

/** ปุ่มเดียวบนเวที: ยังไม่เขียน = ชวนเขียน เขียนแล้ว = เปิดดูกำแพง */
export function wishButton(ctx, style) {
  if (!wishSeason()) return '';
  const invite = !ctx.trusted || needsName(ctx) || (canWrite(ctx) && !mineOf(ctx));
  return `<button type="button" id="wishOpen" style="${style}${invite ? 'background:#FFC93C;border-color:#FFC93C;color:#132038;' : ''}flex-basis:100%;min-height:54px;font-size:1.1rem;">🎆 ${invite ? 'เขียนคำอวยพรปีใหม่' : `กำแพงอวยพรปีใหม่ (${collectWishes(ctx).length})`}</button>`;
}

function removeWish(ctx, id) {
  const state = ctx.getState();
  state.stories = state.stories.filter((s) => String(s.id) !== id);
  ctx.save();
  ctx.toast('ลบคำอวยพรแล้วค่ะ');
}

/** onPosted(id) เรียกก่อนบันทึก ให้เวทีขึ้นข้อความนี้ทันที */
export function openWall(makeCtx, onPosted, editing = false) {
  const ctx = makeCtx();
  const { esc } = ctx;
  const mine = mineOf(ctx);
  const write = canWrite(ctx) && (!mine || editing);
  const wishes = collectWishes(ctx);
  ctx.openModal(`
    <h3 style="margin-bottom:4px;">🎆 กำแพงอวยพรปีใหม่ 2570</h3>
    ${
      write
        ? `<p style="margin:0 0 10px;">${editing ? 'ข้อความใหม่จะแทนข้อความเดิมของคุณ' : 'แตะข้อความเพื่อส่งได้เลย เพื่อนทุกห้องจะเห็นบนเวทีหน้าแรก'}</p>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${READY.map((t, i) => `<button type="button" class="btn btn-outline" data-wish-quick="${i}" style="text-align:left;justify-content:flex-start;white-space:normal;min-height:52px;">${t}</button>`).join('')}
      </div>
      <form id="wishForm" style="margin:14px 0 0;">
        <label for="wishText" style="font-weight:600;">หรือพิมพ์เอง</label>
        <textarea class="input" id="wishText" rows="3" maxlength="200" required placeholder="เช่น ขอให้เพื่อนๆ มีแต่ความสุข คิดถึงทุกคนนะ" style="margin:6px 0 10px;">${editing ? esc(mine?.body || '') : ''}</textarea>
        <button type="submit" class="btn btn-primary" style="width:100%;">🎆 ส่งคำอวยพร</button>
      </form>`
        : needsName(ctx)
        ? `<p style="margin:0 0 10px;">เครื่องนี้ยังไม่มีชื่อ เพื่อนจะได้รู้ว่าใครอวยพรค่ะ</p>
      <button type="button" class="btn btn-primary" id="wishName" style="width:100%;min-height:52px;">👤 เลือกชื่อของคุณก่อน</button>`
        : blocked(ctx)
    }
    ${mine && !editing ? '<button type="button" class="btn btn-outline" id="wishEdit" style="width:100%;margin-top:6px;">✏️ แก้คำอวยพรของฉัน</button>' : ''}
    ${
      wishes.length
        ? `<p style="margin:16px 0 8px;font-weight:700;">คำอวยพรจากเพื่อน ${wishes.length} คน</p>
      <div id="wishList" style="display:flex;flex-direction:column;gap:10px;">
        ${wishes
          .map((w, i) => {
            const own = w.author.id === ctx.me.id;
            const del = !w.id.startsWith('demo-') && (own || ctx.committee);
            return `<div style="padding:12px 14px;border-radius:16px;background:${CARDS[i % CARDS.length]};color:#132038;overflow-wrap:anywhere;content-visibility:auto;contain-intrinsic-size:auto 90px;">
            <strong style="color:#B51D1D;">${esc(w.name)}</strong>
            <div style="font-size:1.1rem;font-weight:600;white-space:pre-line;">${esc(w.text)}</div>
            ${del ? `<button type="button" class="btn btn-outline btn-sm" data-wish-del="${esc(w.id)}" style="margin-top:8px;min-height:44px;color:#B3261E;">🗑️ ลบ${own ? 'ของฉัน' : ' (กรรมการ)'}</button>` : ''}
          </div>`;
          })
          .join('')}
      </div>`
        : ctx.trusted
          ? '<p style="margin:16px 0 0;">ยังไม่มีใครเขียน มาเป็นคนแรกกันค่ะ</p>'
          : ''
    }
    <button type="button" class="btn btn-outline" id="wishClose" style="width:100%;margin-top:14px;">ปิด</button>`);

  document.getElementById('wishClose').onclick = ctx.closeModal;
  const join = document.getElementById('wishJoin');
  if (join) join.onclick = () => ctx.pickName();
  const tell = document.getElementById('wishTell');
  if (tell) tell.onclick = ctx.tellCommittee;
  const name = document.getElementById('wishName');
  if (name) name.onclick = () => ctx.pickName(() => openWall(makeCtx, onPosted));
  const edit = document.getElementById('wishEdit');
  if (edit) edit.onclick = () => openWall(makeCtx, onPosted, true);
  document.querySelectorAll('[data-wish-del]').forEach((b) => {
    b.onclick = () => {
      // กันแตะพลาด: ต้องแตะยืนยันอีกครั้ง
      if (!b.dataset.sure) {
        b.dataset.sure = '1';
        b.textContent = '🗑️ แตะอีกครั้งเพื่อลบถาวร';
        return;
      }
      removeWish(makeCtx(), b.dataset.wishDel);
      openWall(makeCtx, onPosted);
    };
  });
  if (!write) return;

  const send = (text) => {
    const now = makeCtx(); // ข้อมูลอาจถูกโหลดใหม่ระหว่างที่หน้าต่างเปิดอยู่
    const state = now.getState();
    const id = `ny-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    state.stories = [
      { id, roomId: 0, questionId: WISH_KEY, authorId: now.me.id, authorName: now.myName, body: text },
      ...state.stories.filter((s) => !(s.questionId === WISH_KEY && s.authorId === now.me.id))
    ];
    onPosted(id);
    now.closeModal();
    now.save();
    now.toast('คำอวยพรของคุณขึ้นเวทีแล้วค่ะ 🎆');
    const strip = document.getElementById('newsStrip');
    if (strip) {
      strip.style.scrollMarginTop = '150px'; // เว้นแถบหัวแอพที่ลอยอยู่
      strip.scrollIntoView({ block: 'start' });
    }
    fireworks(document.body, 5);
  };
  document.querySelectorAll('[data-wish-quick]').forEach((b) => (b.onclick = () => send(READY[Number(b.dataset.wishQuick)])));
  document.getElementById('wishForm').onsubmit = (e) => {
    e.preventDefault();
    const text = document.getElementById('wishText').value.trim();
    if (text) send(text);
  };
}

// ---------------------------------------------------------------------------
// พลุ: จุดเบาๆ ไม่กี่สิบชิ้น จบแล้วลบทิ้ง กดปุ่มทะลุได้ และไม่จุดเมื่อเครื่องตั้งค่าลดการเคลื่อนไหว
// ---------------------------------------------------------------------------
const COLORS = ['#FBBF24', '#F43F5E', '#22D3EE', '#4ADE80', '#E879F9'];
const SPARKS = 18;

export function fireworks(root, bursts = 2) {
  if (!root?.animate || document.hidden || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const full = root === document.body;
  root.querySelector(':scope > [data-fireworks]')?.remove();
  const sky = document.createElement('div');
  sky.dataset.fireworks = '';
  sky.setAttribute('aria-hidden', 'true');
  sky.style.cssText = `position:${full ? 'fixed' : 'absolute'};inset:0;overflow:hidden;pointer-events:none;z-index:${full ? 140 : 1};`;
  root.appendChild(sky);
  const w = sky.clientWidth;
  const h = sky.clientHeight;
  let left = bursts * SPARKS;
  for (let b = 0; b < bursts; b++) {
    const x = w * (0.12 + Math.random() * 0.76);
    // บนเวทีจุดรอบตัวการ์ตูน ไม่บังข้อความ
    const y = h * (full ? 0.15 + Math.random() * 0.5 : 0.46 + Math.random() * 0.1);
    const reach = Math.min(w, 420) * (0.2 + Math.random() * 0.14);
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < SPARKS; i++) {
      const el = document.createElement('i');
      const a = (i / SPARKS) * Math.PI * 2;
      const r = reach * (i % 2 ? 1 : 0.62);
      const turn = `rotate(${a + Math.PI / 2}rad)`;
      el.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:5px;height:20px;border-radius:5px;background:${i % 2 ? color : '#FDE047'};box-shadow:0 0 8px ${color};opacity:0;`;
      sky.appendChild(el);
      el.animate(
        [
          { transform: `translate(0,0) ${turn} scale(.3)`, opacity: 1 },
          { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) ${turn} scale(1)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${Math.cos(a) * r * 1.12}px,${Math.sin(a) * r * 1.12 + 26}px) ${turn} scale(.4)`, opacity: 0 }
        ],
        { duration: 1500, delay: b * 380, easing: 'cubic-bezier(.12,.75,.35,1)' }
      ).onfinish = () => {
        if (!(left -= 1)) sky.remove();
      };
    }
  }
}
