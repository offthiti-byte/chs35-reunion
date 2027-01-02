/**
 * ฉ.ส. 35 — 🃏 วงไพ่ 21 แต้มออนไลน์ (เล่นหลายคนพร้อมกัน 2–6 คน • ไร้เดิมพัน 100%)
 * คู่กับ supabase migration `add_multiplayer_card_tables`
 * - ใช้รหัสรุ่น + บัตรยืนยันตัวตนเดิม (chs35_photo_me) กันคนนอกและกันแอบอ้าง
 * - ไพ่ถูกสับและแจกบนเซิร์ฟเวอร์จริง ซ่อนมือคนอื่นจนกว่าจะเปิดไพ่พร้อมกัน
 * - เล่นเก็บ ⭐ ดาวความสนุกเท่านั้น ไม่มีเงินจริง ไม่มีชิป ไม่มีการพนัน
 */
import { IS_DEMO, access, loadCloudConfig } from './store.js';

const ERRORS = {
  wait: 'วงไพ่เปิดให้เพื่อนที่กรรมการยืนยันแล้วเท่านั้นค่ะ',
  code: 'รหัสใช้ไม่ได้แล้ว กรุณาขอรหัสใหม่จากกลุ่ม LINE ห้องค่ะ',
  blocked: 'ใส่รหัสผิดหลายครั้ง กรุณารอ 15 นาทีค่ะ',
  full: 'วงนี้ที่นั่งเต็มแล้วค่ะ ลองเข้าวงอื่นหรือเปิดวงใหม่ได้',
  started: 'วงนี้เริ่มแจกไพ่แล้ว รอตาหน้าหรือเปิดวงใหม่นะคะ',
  gone: 'ไม่พบวงไพ่นี้ (อาจปิดวงไปแล้วค่ะ)',
  need2: 'ต้องมีเพื่อนอย่างน้อย 2 คนก่อนจึงจะเริ่มแจกไพ่ได้ค่ะ',
  denied: 'เฉพาะคนตั้งวงหรือกรรมการเท่านั้นค่ะ',
  not_turn: 'ยังไม่ถึงตาของคุณค่ะ'
};
const errMsg = (e) => ERRORS[e?.message] || 'เชื่อมต่อวงไพ่ไม่สำเร็จ ลองใหม่อีกครั้งค่ะ';

async function rpc(fn, body = {}) {
  const cfg = loadCloudConfig();
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_code: access.code, p_device: access.device, ...body })
  });
  if (!res.ok) throw new Error(`server ${res.status}`);
  const out = await res.json();
  if (!out?.ok) throw new Error(out?.error || 'server');
  return out;
}

// ============================================================================
// โหมดสาธิต (?demo=1): จำลองเพื่อน 2 คนนั่งวงเดียวกันเพื่อให้ลองเล่นได้จริงทันที
// ============================================================================
const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const makeDemoDeck = () => {
  const d = [];
  for (const s of SUITS) for (const r of RANKS) d.push({ r, s });
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
};
const scoreOf = (hand = []) => {
  let total = 0; let aces = 0;
  for (const c of hand) {
    if (c.r === 'A') { total += 11; aces += 1; }
    else if (['J', 'Q', 'K'].includes(c.r)) total += 10;
    else total += Number(c.r) || 0;
  }
  while (total > 21 && aces > 0) { total -= 10; aces -= 1; }
  return total;
};
let demoTables = !IS_DEMO ? [] : [
  {
    id: 'CHS35A',
    title: 'วงเพื่อน ม.6.5 ยามเย็น (สาธิต)',
    hostId: 'demo-me',
    hostName: 'คุณ (ประธาน)',
    maxSeats: 4,
    status: 'lobby',
    roundNo: 0,
    turnIdx: 0,
    winnerText: '',
    deck: [],
    seats: [
      { id: 'demo-me', name: 'คุณ (ประธาน)', hand: [], done: false, stars: 0, result: '' },
      { id: 'demo-a', name: 'อ้อย (ม.6.4)', hand: [], done: false, stars: 0, result: '' },
      { id: 'demo-b', name: 'นก (ม.6.5)', hand: [], done: false, stars: 0, result: '' }
    ]
  }
];
const demoView = (t) => ({
  ...t,
  deck: undefined,
  seatCount: t.seats.length,
  seats: t.seats.map((s) => ({
    id: s.id, name: s.name, done: s.done, stars: s.stars, result: s.result,
    cardCount: s.hand.length,
    hand: t.status === 'done' || s.id === 'demo-me' ? s.hand : [],
    score: t.status === 'done' || s.id === 'demo-me' ? scoreOf(s.hand) : null
  }))
});
const demoFinishIfAllDone = (t) => {
  if (!t.seats.every((s) => s.done)) return;
  t.status = 'done';
  t.turnIdx = 0;
  const best = Math.max(-1, ...t.seats.map((s) => scoreOf(s.hand)).filter((sc) => sc <= 21));
  const winners = [];
  for (const s of t.seats) {
    const sc = scoreOf(s.hand);
    if (best >= 0 && sc === best) { s.stars += 1; s.result = 'win'; winners.push(s.name); }
    else if (sc > 21) s.result = 'bust';
    else s.result = 'lose';
  }
  t.winnerText = best < 0 ? 'ทุกคนแต้มเกิน 21 ไม่มีผู้ชนะรอบนี้ ลองตาใหม่นะ!' : winners.length > 1 ? `🤝 เสมอ! ${winners.join(', ')} (${best} แต้ม) +1 ⭐` : `🏆 ชนะ! ${winners[0]} (${best} แต้ม) รับ +1 ⭐ ดาว!`;
};
const demoAutoBots = (t) => {
  let guard = 0;
  while (t.status === 'playing' && t.seats[t.turnIdx]?.id !== 'demo-me' && guard++ < 12) {
    const seat = t.seats[t.turnIdx];
    if (scoreOf(seat.hand) < 16 && t.deck.length) seat.hand.push(t.deck.pop());
    seat.done = true;
    const nxt = t.seats.findIndex((s) => !s.done);
    if (nxt < 0) { demoFinishIfAllDone(t); break; }
    t.turnIdx = nxt;
  }
};
const api = IS_DEMO
  ? {
      list: async () => ({ ok: true, meId: 'demo-me', tables: demoTables.map((t) => ({ id: t.id, title: t.title, hostId: t.hostId, hostName: t.hostName, maxSeats: t.maxSeats, seatCount: t.seats.length, status: t.status, roundNo: t.roundNo })) }),
      op: async (act, tableId = '', title = '', max = 4) => {
        if (act === 'create') {
          const id = `DM${Math.floor(1000 + Math.random() * 8999)}`;
          const t = {
            id, title: title.trim() || 'วงไพ่ 21 แต้ม (สาธิต)', hostId: 'demo-me', hostName: 'คุณ (ประธาน)',
            maxSeats: Math.max(2, Math.min(6, Number(max) || 4)), status: 'lobby', roundNo: 0, turnIdx: 0, winnerText: '', deck: [],
            seats: [
              { id: 'demo-me', name: 'คุณ (ประธาน)', hand: [], done: false, stars: 0, result: '' },
              { id: 'demo-bot1', name: 'ตุ๊กตา (ม.6.2)', hand: [], done: false, stars: 0, result: '' }
            ]
          };
          demoTables.unshift(t);
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        const t = demoTables.find((x) => x.id === tableId.trim().toUpperCase());
        if (!t) throw new Error('gone');
        if (act === 'get' || act === 'join') return { ok: true, meId: 'demo-me', table: demoView(t) };
        if (act === 'close' || act === 'leave') {
          demoTables = demoTables.filter((x) => x.id !== t.id);
          return { ok: true, closed: true };
        }
        if (act === 'start') {
          t.deck = makeDemoDeck();
          t.status = 'playing'; t.roundNo += 1; t.winnerText = ''; t.turnIdx = 0;
          for (const s of t.seats) { s.hand = [t.deck.pop(), t.deck.pop()]; s.done = scoreOf(s.hand) >= 21; s.result = ''; }
          const nxt = t.seats.findIndex((s) => !s.done);
          if (nxt < 0) demoFinishIfAllDone(t);
          else { t.turnIdx = nxt; demoAutoBots(t); }
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        if ((act === 'hit' || act === 'stand' || act === 'skip') && t.status === 'playing') {
          const seat = t.seats[t.turnIdx];
          if (act === 'hit' && t.deck.length) {
            seat.hand.push(t.deck.pop());
            if (scoreOf(seat.hand) >= 21) seat.done = true;
          } else seat.done = true;
          const nxt = t.seats.findIndex((s) => !s.done);
          if (nxt < 0) demoFinishIfAllDone(t);
          else { t.turnIdx = nxt; demoAutoBots(t); }
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        return { ok: true, meId: 'demo-me', table: demoView(t) };
      }
    }
  : {
      list: () => rpc('chs35_table_list'),
      op: (act, tableId = '', title = '', max = 4) =>
        rpc('chs35_table_op', { p_act: act, p_table_id: tableId, p_title: title, p_max: Number(max) || 4 })
    };

const CSS = `
.mt-table-felt{background:linear-gradient(155deg,#14532D 0%,#166534 100%);border:2.5px solid #111;border-radius:18px;padding:10px;color:#FFF}
.mt-seats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.mt-seat{background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.28);border-radius:14px;padding:8px;min-width:0}
.mt-seat.turn{border-color:#FDE047;background:rgba(253,224,71,.2);box-shadow:0 0 0 2px #111}
.mt-seat.win{border-color:#C6F135;background:rgba(198,241,53,.24)}
.mt-seat.me{border-style:solid}
.mt-hand{display:flex;flex-wrap:wrap;gap:4px;min-height:54px;margin-top:5px;align-items:center}
.mt-card{width:38px;height:52px;border-radius:7px;background:#FFF;border:1.5px solid #111;box-shadow:1.5px 1.5px 0 #111;display:flex;flex-direction:column;justify-content:space-between;padding:2px 3px;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:.78rem;line-height:1;color:#111;box-sizing:border-box}
.mt-card.red{color:#DC2626}
.mt-card.back{background:repeating-linear-gradient(45deg,#1E3A8A,#1E3A8A 5px,#2563EB 5px,#2563EB 10px);color:#FFF;align-items:center;justify-content:center;font-size:.75rem}
.mt-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border:2px solid #111;border-radius:14px;background:#FFF;color:#111;box-shadow:3px 3px 0 #111}
`;
function ensureCss() {
  if (!document.getElementById('multiCardCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="multiCardCss">${CSS}</style>`);
  }
}

const isRed = (s) => s === '♥' || s === '♦';
const renderCard = (c, back = false) =>
  back
    ? '<span class="mt-card back" aria-label="ไพ่คว่ำ">35</span>'
    : `<span class="mt-card${isRed(c.s) ? ' red' : ''}"><span>${c.r}</span><span style="align-self:center;font-size:.95rem;">${c.s}</span></span>`;

const statusText = { lobby: 'รอเพื่อนเข้าวง', playing: 'กำลังแจกไพ่', done: 'เปิดไพ่แล้ว' };
let pollTimer = null;
const stopPoll = () => {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
};

export async function openMultiCardLobby(ctx, directTableId = '') {
  ensureCss();
  stopPoll();
  let curTable = null;
  let meId = '';
  let maxPick = 4;

  const paintLobby = (tables = [], err = '') => {
    ctx.openModal(`
      <div id="mtRoot">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <h3 style="margin:0;">🃏 วงไพ่ 21 ออนไลน์ (2–6 คน)</h3>
          <button type="button" class="icon-circle-btn" id="mtClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
        </div>
        <p style="margin:0 0 10px;font-size:.86rem;color:var(--ink-muted);">นัดเพื่อนเข้าวงเดียวกัน แจกไพ่จริง ซ่อนมือจนเปิดพร้อมกัน! แจกฟรีเริ่มต้นคนละ <strong>100 🪙 เหรียญเล่นสนุก</strong> (ไม่มีมูลค่าเงินจริง)</p>
        ${err ? `<div role="alert" style="padding:10px 12px;border-radius:12px;background:#FFE5E5;border:2px solid #D62828;color:#7F1D1D;font-weight:700;margin-bottom:10px;">${ctx.esc(err)}</div>` : ''}

        <div style="padding:12px;border-radius:16px;background:#FFF3B0;border:2px solid #111;color:#111;margin-bottom:12px;">
          <strong style="display:block;margin-bottom:6px;">➕ ตั้งวงไพ่ใหม่ (เลือกจำนวนผู้เล่น)</strong>
          <input class="input" id="mtTitle" maxlength="40" placeholder="ชื่อวง (เช่น วงม.6.5 คืนนี้)" style="background:#FFF;color:#111;margin-bottom:8px;" />
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <span style="font-size:.84rem;font-weight:700;">เล่นกี่คน:</span>
            ${[2, 3, 4, 5, 6].map((n) => `<button type="button" class="btn btn-sm ${n === maxPick ? 'btn-primary' : 'btn-outline'}" data-mt-max="${n}" style="min-width:42px;padding:4px 8px;">${n}</button>`).join('')}
          </div>
          <button type="button" class="btn btn-primary" id="mtCreateBtn" style="width:100%;">🚀 เปิดวงไพ่เลย</button>
        </div>

        <form id="mtCodeForm" style="display:flex;gap:6px;margin-bottom:12px;">
          <input class="input" id="mtCodeInp" maxlength="8" placeholder="รหัสวง 6 หลัก (ถ้าเพื่อนส่งมา)" style="flex:1;min-width:0;text-transform:uppercase;" />
          <button type="submit" class="btn btn-navy btn-sm">เข้าวง</button>
        </form>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:.9rem;">🟢 วงที่เปิดอยู่ตอนนี้ (${tables.length})</strong>
          <button type="button" class="btn btn-outline btn-sm" id="mtRefresh" style="padding:4px 10px;">🔄 รีเฟรช</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow:auto;">
          ${tables.length
            ? tables.map((t) => `
              <div class="mt-row">
                <div style="min-width:0;flex:1;">
                  <strong style="display:block;font-size:.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ctx.esc(t.title)}</strong>
                  <span style="font-size:.76rem;color:#444;">รหัส <b>${ctx.esc(t.id)}</b> • ${t.seatCount}/${t.maxSeats} คน • ${statusText[t.status] || t.status}</span>
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-mt-join="${ctx.esc(t.id)}">เข้าวง</button>
              </div>`).join('')
            : '<div style="text-align:center;padding:16px;border-radius:14px;background:var(--cream);font-size:.86rem;color:var(--ink-muted);">ยังไม่มีวงเปิดอยู่ กด “เปิดวงไพ่เลย” เพื่อเป็นเจ้ามือตั้งวงแรกได้ค่ะ!</div>'
          }
        </div>
      </div>
    `);
    document.getElementById('mtClose').onclick = () => { stopPoll(); ctx.closeModal(); };
    document.getElementById('mtRefresh').onclick = loadLobby;
    document.querySelectorAll('[data-mt-max]').forEach((b) => {
      b.onclick = () => { maxPick = Number(b.dataset.mtMax); paintLobby(tables); };
    });
    document.getElementById('mtCreateBtn').onclick = async (e) => {
      e.currentTarget.disabled = true;
      try {
        const out = await api.op('create', '', document.getElementById('mtTitle').value, maxPick);
        meId = out.meId;
        enterTable(out.table);
      } catch (ex) {
        ctx.toast(errMsg(ex));
        e.currentTarget.disabled = false;
      }
    };
    document.getElementById('mtCodeForm').onsubmit = async (e) => {
      e.preventDefault();
      const cid = document.getElementById('mtCodeInp').value.trim().toUpperCase();
      if (!cid) return;
      await joinTable(cid);
    };
    document.querySelectorAll('[data-mt-join]').forEach((b) => {
      b.onclick = () => joinTable(b.dataset.mtJoin);
    });
  };

  const paintTable = (t) => {
    curTable = t;
    const isHost = t.hostId === meId || (ctx.committee && !IS_DEMO);
    const activeSeat = t.status === 'playing' ? t.seats[t.turnIdx] : null;
    const myTurn = activeSeat && activeSeat.id === meId;
    const inviteUrl = `${location.origin}${location.pathname}?openExternalBrowser=1&table=${encodeURIComponent(t.id)}`;
    const shareText = `🃏 มานั่งวงไพ่ 21 แต้ม ฉ.ส. 35 กัน! (ไร้เดิมพัน 100%)\nวง: ${t.title}\nรหัสโต๊ะ: ${t.id} (รับ ${t.maxSeats} คน)\nแตะเข้าวงได้เลย:\n${inviteUrl}`;
    const mailUrl = `mailto:?subject=${encodeURIComponent(`ชวนเข้าวงไพ่ 21 แต้ม ฉ.ส. 35 (รหัส ${t.id})`)}&body=${encodeURIComponent(shareText)}`;

    ctx.openModal(`
      <div id="mtRoot" data-table="${ctx.esc(t.id)}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <div style="min-width:0;">
            <h3 style="margin:0;font-size:1.05rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ctx.esc(t.title)}</h3>
            <span style="font-size:.76rem;color:var(--ink-muted);font-weight:700;">รหัสวง: <strong style="color:var(--navy);">${ctx.esc(t.id)}</strong> • ${t.seats.length}/${t.maxSeats} คน • ${t.roundNo ? `ตาที่ ${t.roundNo}` : 'ยังไม่เริ่ม'}</span>
          </div>
          <button type="button" class="icon-circle-btn" id="mtClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.86rem;flex:0 0 auto;">✕ ปิด</button>
        </div>

        ${t.winnerText ? `<div style="margin:6px 0 8px;padding:9px 11px;border-radius:12px;background:#C6F135;border:2px solid #111;color:#111;font-weight:800;font-size:.9rem;text-align:center;">${ctx.esc(t.winnerText)}</div>` : ''}

        <div class="mt-table-felt">
          <div class="mt-seats">
            ${t.seats.map((s, idx) => {
              const isMe = s.id === meId;
              const isTurn = t.status === 'playing' && idx === t.turnIdx;
              const cardsHtml = t.status === 'lobby'
                ? '<span style="font-size:.76rem;opacity:.8;">รอเริ่มแจกไพ่...</span>'
                : (isMe || t.status === 'done')
                  ? (s.hand || []).map((c) => renderCard(c, false)).join('')
                  : Array.from({ length: s.cardCount || 2 }, () => renderCard(null, true)).join('');
              const badge = isTurn
                ? (isMe ? '👉 ตาคุณ!' : '⏳ กำลังคิด')
                : s.result === 'win' ? '🏆 ชนะ'
                : s.result === 'bust' ? '💥 เกิน 21'
                : s.done && t.status === 'playing' ? '✋ พอแล้ว'
                : '';
              return `
                <div class="mt-seat${isTurn ? ' turn' : ''}${s.result === 'win' ? ' win' : ''}${isMe ? ' me' : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:.8rem;font-weight:800;">
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${isMe ? '⭐ ' : ''}${ctx.esc(s.name)}</span>
                    <span style="flex:0 0 auto;font-size:.72rem;color:#FDE047;">🪙${100 + (s.stars || 0) * 20}</span>
                  </div>
                  <div class="mt-hand">${cardsHtml}</div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;font-size:.72rem;font-weight:700;">
                    <span>${s.score != null ? `${s.score} แต้ม` : `${s.cardCount || 0} ใบ`}</span>
                    <span>${badge}</span>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
          ${t.status === 'lobby' ? `
            ${isHost ? `<button type="button" class="btn btn-primary" id="mtStartBtn" ${t.seats.length < 2 ? 'disabled' : ''} style="flex:1 1 140px;">🃏 แจกไพ่เริ่มวง (${t.seats.length} คน)</button>` : '<div style="flex:1 1 140px;padding:10px;border-radius:12px;background:var(--cream);text-align:center;font-weight:700;font-size:.86rem;">⏳ รอเจ้าของวงกดแจกไพ่...</div>'}
          ` : ''}
          ${t.status === 'playing' && myTurn ? `
            <button type="button" class="btn btn-primary" id="mtHitBtn" style="flex:1 1 120px;">➕ จั่วเพิ่ม</button>
            <button type="button" class="btn btn-gold" id="mtStandBtn" style="flex:1 1 120px;">✋ พอแค่นี้</button>
          ` : ''}
          ${t.status === 'playing' && !myTurn ? `
            <div style="flex:1 1 140px;padding:9px;border-radius:12px;background:var(--cream);text-align:center;font-weight:700;font-size:.84rem;">⏳ รอตา <strong>${ctx.esc(activeSeat?.name || '')}</strong></div>
            ${isHost ? '<button type="button" class="btn btn-outline btn-sm" id="mtSkipBtn">⏭️ ข้ามตา</button>' : ''}
          ` : ''}
          ${t.status === 'playing' && isHost ? '<button type="button" class="btn btn-outline btn-sm" id="mtStartBtn">🔄 รีเซตวง</button>' : ''}
          ${t.status === 'done' && isHost ? `<button type="button" class="btn btn-primary" id="mtStartBtn" style="flex:1 1 140px;">🔄 แจกไพ่ตาต่อไป</button>` : ''}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
          <a class="btn btn-line btn-sm" href="https://line.me/R/share?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener" style="flex:1 1 120px;">💬 ชวนใน LINE</a>
          <a class="btn btn-outline btn-sm" href="${mailUrl}" style="flex:1 1 110px;">📧 อีเมล</a>
          <button type="button" class="btn btn-outline btn-sm" id="mtBackLobby">‹ รายชื่อวง</button>
          <button type="button" class="btn btn-outline btn-sm" id="mtLeaveBtn" style="color:#B91C1C;">ออกจากวง</button>
        </div>
        <p style="margin:6px 0 0;font-size:.72rem;color:var(--ink-muted);text-align:center;">*อัปเดตอัตโนมัติทุก 2.5 วิ • เหรียญเสมือนเริ่มต้น 100 🪙 ชนะ +20 🪙 (ไม่มีมูลค่าเงินจริง)${IS_DEMO ? ' • โหมดสาธิต' : ''}</p>
      </div>
    `);

    document.getElementById('mtClose').onclick = () => { stopPoll(); ctx.closeModal(); };
    document.getElementById('mtBackLobby').onclick = () => { stopPoll(); loadLobby(); };
    document.getElementById('mtLeaveBtn').onclick = async () => {
      stopPoll();
      try { await api.op('leave', t.id); } catch {}
      loadLobby();
    };
    const actBtn = (id, act) => {
      const b = document.getElementById(id);
      if (b) b.onclick = async () => {
        b.disabled = true;
        try {
          const out = await api.op(act, t.id);
          paintTable(out.table);
        } catch (ex) {
          ctx.toast(errMsg(ex));
          b.disabled = false;
        }
      };
    };
    actBtn('mtStartBtn', 'start');
    actBtn('mtHitBtn', 'hit');
    actBtn('mtStandBtn', 'stand');
    actBtn('mtSkipBtn', 'skip');
  };

  const enterTable = (t) => {
    stopPoll();
    paintTable(t);
    if (!IS_DEMO) {
      pollTimer = setInterval(async () => {
        const root = document.getElementById('mtRoot');
        if (!root || root.dataset.table !== t.id) return stopPoll();
        try {
          const out = await api.op('get', t.id);
          if (JSON.stringify(out.table) !== JSON.stringify(curTable)) {
            paintTable(out.table);
          }
        } catch (ex) {
          if (ex.message === 'gone') {
            stopPoll();
            ctx.toast('วงไพ่นี้ถูกปิดไปแล้วค่ะ');
            loadLobby();
          }
        }
      }, 2500);
    }
  };

  const joinTable = async (id) => {
    try {
      const out = await api.op('join', id);
      meId = out.meId;
      enterTable(out.table);
    } catch (ex) {
      ctx.toast(errMsg(ex));
    }
  };

  const loadLobby = async () => {
    stopPoll();
    try {
      const out = await api.list();
      meId = out.meId;
      paintLobby(out.tables || []);
    } catch (ex) {
      paintLobby([], errMsg(ex));
    }
  };

  if (directTableId) return joinTable(directTableId);
  return loadLobby();
}
