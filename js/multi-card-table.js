/**
 * ฉ.ส. 35 — 🌐 วงเกมออนไลน์เล่นหลายคนข้ามเครื่อง (ฟรี 100% • ไร้เดิมพัน)
 * รองรับ 3 เกมออนไลน์จริงบน Supabase (`chs35_card_tables` + `chs35_game_op`):
 *  1) 🃏 วงไพ่ 21 ออนไลน์ (2–6 คน)
 *  2) 🐸 กบดำกบแดงออนไลน์ (2–4 คน ผลัดกันเปิดกระดานกลางเดียวกัน)
 *  3) 🐍 บันไดงูออนไลน์ (2–4 คน ทอยเต๋าเดินกระดานเดียวกัน)
 */
import { IS_DEMO, access, loadCloudConfig } from './store.js';

const GAMES = {
  blackjack21: { label: '🃏 ไพ่ 21', max: 6, min: 2, seats: [2, 3, 4, 5, 6] },
  frog: { label: '🐸 กบดำกบแดง', max: 4, min: 2, seats: [2, 3, 4] },
  snakes: { label: '🐍 บันไดงู', max: 4, min: 2, seats: [2, 3, 4] }
};
const LADDERS = { 3: 14, 9: 21, 15: 27, 22: 32 };
const SNAKES = { 17: 6, 24: 11, 30: 18, 34: 20 };
const TOKENS = [
  { color: '#FF2E63', icon: '★' },
  { color: '#2563EB', icon: '●' },
  { color: '#16A34A', icon: '◆' },
  { color: '#D97706', icon: '▲' }
];

const ERRORS = {
  wait: 'วงเกมออนไลน์เปิดให้เพื่อนที่กรรมการยืนยันแล้วเท่านั้นค่ะ',
  code: 'รหัสใช้ไม่ได้แล้ว กรุณาขอรหัสใหม่จากกลุ่ม LINE ห้องค่ะ',
  blocked: 'ใส่รหัสผิดหลายครั้ง กรุณารอ 15 นาทีค่ะ',
  full: 'วงนี้ที่นั่งเต็มแล้วค่ะ ลองเข้าวงอื่นหรือเปิดวงใหม่ได้',
  started: 'วงนี้เริ่มเกมแล้ว รอตาหน้าหรือเปิดวงใหม่นะคะ',
  gone: 'ไม่พบวงเกมนี้ (อาจปิดวงไปแล้วค่ะ)',
  need2: 'ต้องมีเพื่อนอย่างน้อย 2 คนก่อนจึงจะเริ่มเกมได้ค่ะ',
  denied: 'เฉพาะคนตั้งวงหรือกรรมการเท่านั้นค่ะ',
  not_turn: 'ยังไม่ถึงตาของคุณค่ะ'
};
const errMsg = (e) => ERRORS[e?.message] || 'เชื่อมต่อวงเกมไม่สำเร็จ ลองใหม่อีกครั้งค่ะ';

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
// โหมดสาธิต (?demo=1): จำลองห้องออนไลน์ครบทั้ง 3 เกม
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
const makeFrogDeck = () => {
  const base = [
    { k: 'b1', c: 'blk', v: '2', s: '♠', l: 'กบดำ 2' },
    { k: 'b2', c: 'blk', v: '5', s: '♣', l: 'กบดำ 5' },
    { k: 'b3', c: 'blk', v: '8', s: '♠', l: 'กบดำ 8' },
    { k: 'r1', c: 'red', v: '3', s: '♥', l: 'กบแดง 3' },
    { k: 'r2', c: 'red', v: '7', s: '♦', l: 'กบแดง 7' },
    { k: 'r3', c: 'red', v: 'A', s: '♥', l: 'กบแดง A' }
  ];
  const d = [...base, ...base].map((x) => ({ ...x }));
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
  { id: 'CHS35A', game: 'blackjack21', title: 'วงไพ่ 21 ม.6.5 (สาธิต)', hostId: 'demo-me', hostName: 'คุณ (ประธาน)', maxSeats: 4, status: 'lobby', roundNo: 0, turnIdx: 0, winnerText: '', deck: [], state: {}, seats: [
    { id: 'demo-me', name: 'คุณ (ประธาน)', hand: [], done: false, stars: 0, result: '', pos: 1, pairs: 0 },
    { id: 'demo-a', name: 'อ้อย (ม.6.4)', hand: [], done: false, stars: 0, result: '', pos: 1, pairs: 0 },
    { id: 'demo-b', name: 'นก (ม.6.5)', hand: [], done: false, stars: 0, result: '', pos: 1, pairs: 0 }
  ] },
  { id: 'FRG35B', game: 'frog', title: 'กบดำกบแดง ม.6.1 (สาธิต)', hostId: 'demo-me', hostName: 'คุณ (ประธาน)', maxSeats: 4, status: 'lobby', roundNo: 0, turnIdx: 0, winnerText: '', deck: [], state: { msg: 'รอเริ่มเกม!' }, seats: [
    { id: 'demo-me', name: 'คุณ (ประธาน)', pos: 1, pairs: 0, stars: 0 },
    { id: 'demo-a', name: 'อ้อย (ม.6.4)', pos: 1, pairs: 0, stars: 0 }
  ] },
  { id: 'SNK35C', game: 'snakes', title: 'บันไดงูรวมรุ่น (สาธิต)', hostId: 'demo-me', hostName: 'คุณ (ประธาน)', maxSeats: 4, status: 'lobby', roundNo: 0, turnIdx: 0, winnerText: '', deck: [], state: { die: 6, msg: 'รอเริ่มเกม!' }, seats: [
    { id: 'demo-me', name: 'คุณ (ประธาน)', pos: 1, pairs: 0, stars: 0 },
    { id: 'demo-a', name: 'อ้อย (ม.6.4)', pos: 1, pairs: 0, stars: 0 }
  ] }
];
const demoView = (t) => {
  if (t.game === 'blackjack21') {
    return {
      ...t, deck: undefined,
      seats: t.seats.map((s) => ({
        ...s, cardCount: s.hand?.length || 0,
        hand: t.status === 'done' || s.id === 'demo-me' ? s.hand || [] : [],
        score: t.status === 'done' || s.id === 'demo-me' ? scoreOf(s.hand) : null
      }))
    };
  }
  if (t.game === 'frog') {
    const fl = t.state.flipped || [];
    const ma = t.state.matched || [];
    return {
      ...t, deck: undefined,
      state: {
        msg: t.state.msg || '', flipped: fl, matched: ma,
        tiles: (t.state.tiles || []).map((tile, i) =>
          ma.includes(tile.k) || fl.includes(i) || t.status === 'done' ? tile : { hidden: true }
        )
      }
    };
  }
  return { ...t, deck: undefined };
};
const demoFinishBj = (t) => {
  if (!t.seats.every((s) => s.done)) return;
  t.status = 'done'; t.turnIdx = 0;
  const best = Math.max(-1, ...t.seats.map((s) => scoreOf(s.hand)).filter((sc) => sc <= 21));
  const winners = [];
  for (const s of t.seats) {
    const sc = scoreOf(s.hand);
    if (best >= 0 && sc === best) { s.stars += 1; s.result = 'win'; winners.push(s.name); }
    else if (sc > 21) s.result = 'bust'; else s.result = 'lose';
  }
  t.winnerText = best < 0 ? 'ทุกคนแต้มเกิน 21 ลองตาใหม่นะ!' : winners.length > 1 ? `🤝 เสมอ! ${winners.join(', ')} (${best} แต้ม) +1 ⭐` : `🏆 ชนะ! ${winners[0]} (${best} แต้ม) +1 ⭐ ดาว!`;
};
const api = IS_DEMO
  ? {
      list: async () => ({ ok: true, meId: 'demo-me', tables: demoTables.map((t) => ({ id: t.id, game: t.game, title: t.title, hostId: t.hostId, hostName: t.hostName, maxSeats: t.maxSeats, seatCount: t.seats.length, status: t.status, roundNo: t.roundNo })) }),
      chat: async (tableId, text) => {
        const t = demoTables.find((x) => x.id === tableId.trim().toUpperCase());
        if (!t) throw new Error('gone');
        t.chat = t.chat || [];
        const hhmm = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false });
        t.chat.push({ id: `c-${Date.now()}`, who: 'demo-me', name: 'คุณ (ประธาน)', text: String(text || '').trim().slice(0, 120), at: hhmm });
        if (t.chat.length > 20) t.chat = t.chat.slice(-20);
        return { ok: true, meId: 'demo-me', table: demoView(t) };
      },
      op: async (game, act, tableId = '', title = '', max = 4, arg = -1) => {
        if (act === 'create') {
          const g = GAMES[game] ? game : 'blackjack21';
          const id = `DM${Math.floor(1000 + Math.random() * 8999)}`;
          const t = {
            id, game: g, title: title.trim() || `${GAMES[g].label} (สาธิต)`, hostId: 'demo-me', hostName: 'คุณ (ประธาน)',
            maxSeats: Math.max(2, Math.min(GAMES[g].max, Number(max) || 4)), status: 'lobby', roundNo: 0, turnIdx: 0, winnerText: '', deck: [], state: { msg: 'รอเริ่มเกม!' },
            seats: [
              { id: 'demo-me', name: 'คุณ (ประธาน)', hand: [], done: false, stars: 0, result: '', pos: 1, pairs: 0 },
              { id: 'demo-bot1', name: 'ตุ๊กตา (ม.6.2)', hand: [], done: false, stars: 0, result: '', pos: 1, pairs: 0 }
            ]
          };
          demoTables.unshift(t);
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        const t = demoTables.find((x) => x.id === tableId.trim().toUpperCase());
        if (!t) throw new Error('gone');
        if (act === 'get' || act === 'join') return { ok: true, meId: 'demo-me', table: demoView(t) };
        if (act === 'close' || act === 'leave') { demoTables = demoTables.filter((x) => x.id !== t.id); return { ok: true, closed: true }; }
        if (act === 'start') {
          t.status = 'playing'; t.roundNo += 1; t.winnerText = ''; t.turnIdx = 0;
          if (t.game === 'blackjack21') {
            t.deck = makeDemoDeck();
            for (const s of t.seats) { s.hand = [t.deck.pop(), t.deck.pop()]; s.done = scoreOf(s.hand) >= 21; s.result = ''; }
            const nxt = t.seats.findIndex((s) => !s.done);
            if (nxt < 0) demoFinishBj(t); else t.turnIdx = nxt;
          } else if (t.game === 'frog') {
            for (const s of t.seats) s.pairs = 0;
            t.state = { tiles: makeFrogDeck(), flipped: [], matched: [], msg: `ตา ${t.seats[0].name} เลือกเปิดไพ่ 2 ใบ!` };
          } else {
            for (const s of t.seats) s.pos = 1;
            t.state = { die: 6, msg: `เริ่มเดินจากช่อง 1! ตา ${t.seats[0].name}` };
          }
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        if (act === 'skip' && t.status === 'playing') {
          if (t.game === 'blackjack21') { t.seats[t.turnIdx].done = true; const nxt = t.seats.findIndex((s) => !s.done); if (nxt < 0) demoFinishBj(t); else t.turnIdx = nxt; }
          else { t.turnIdx = (t.turnIdx + 1) % t.seats.length; t.state.flipped = []; t.state.msg = `ข้ามตา → ตา ${t.seats[t.turnIdx].name}`; }
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        if (t.game === 'blackjack21' && (act === 'hit' || act === 'stand') && t.status === 'playing') {
          const seat = t.seats[t.turnIdx];
          if (act === 'hit' && t.deck.length) { seat.hand.push(t.deck.pop()); if (scoreOf(seat.hand) >= 21) seat.done = true; }
          else seat.done = true;
          let guard = 0;
          while (t.status === 'playing' && guard++ < 12) {
            const nxt = t.seats.findIndex((s) => !s.done);
            if (nxt < 0) { demoFinishBj(t); break; }
            t.turnIdx = nxt;
            if (t.seats[nxt].id === 'demo-me') break;
            if (scoreOf(t.seats[nxt].hand) < 16 && t.deck.length) t.seats[nxt].hand.push(t.deck.pop());
            t.seats[nxt].done = true;
          }
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        if (t.game === 'snakes' && act === 'roll' && t.status === 'playing') {
          const s = t.seats[t.turnIdx];
          const die = Math.floor(Math.random() * 6) + 1;
          let pos = s.pos + die;
          if (pos > 36) pos = 36 - (pos - 36);
          if (LADDERS[pos]) pos = LADDERS[pos];
          else if (SNAKES[pos]) pos = SNAKES[pos];
          s.pos = pos;
          if (pos === 36) { s.stars += 1; t.status = 'done'; t.winnerText = `🏆 เย้! ${s.name} เข้าเส้นชัยช่อง 36 +1 ⭐!`; }
          else { t.turnIdx = (t.turnIdx + 1) % t.seats.length; t.state = { die, msg: `${s.name} ทอยได้ ${die} → ช่อง ${pos}` }; }
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        if (t.game === 'frog' && act === 'hide_flip' && t.status === 'playing') {
          if ((t.state.flipped || []).length === 2) {
            t.state.flipped = [];
            t.turnIdx = (t.turnIdx + 1) % t.seats.length;
            t.state.msg = `ยังไม่ตรงคู่ → ตา ${t.seats[t.turnIdx].name}`;
          }
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        if (t.game === 'frog' && act === 'flip' && t.status === 'playing') {
          const fl = t.state.flipped || [];
          const ma = t.state.matched || [];
          const tiles = t.state.tiles || [];
          if (fl.includes(arg) || ma.includes(tiles[arg]?.k) || fl.length >= 2) return { ok: true, meId: 'demo-me', table: demoView(t) };
          fl.push(arg);
          if (fl.length === 2) {
            if (tiles[fl[0]].k === tiles[fl[1]].k) {
              ma.push(tiles[fl[0]].k);
              t.seats[t.turnIdx].pairs += 1;
              t.state.flipped = [];
              t.state.matched = ma;
              if (ma.length >= 6) {
                t.status = 'done';
                const best = Math.max(...t.seats.map((s) => s.pairs));
                const ws = t.seats.filter((s) => s.pairs === best);
                ws.forEach((w) => { w.stars += 1; });
                t.winnerText = `🏆 ชนะ! ${ws.map((w) => w.name).join(', ')} (${best} คู่) +1 ⭐!`;
              } else t.state.msg = `✨ ${t.seats[t.turnIdx].name} จับคู่ถูก! ได้เปิดต่อ!`;
            } else {
              t.state.flipped = fl;
              t.state.msg = `😅 ยังไม่ตรงคู่ — กำลังคว่ำไพ่`;
            }
          } else {
            t.state.flipped = fl;
            t.state.msg = `${t.seats[t.turnIdx].name} เปิดใบแรกแล้ว เลือกอีก 1 ใบ!`;
          }
          return { ok: true, meId: 'demo-me', table: demoView(t) };
        }
        return { ok: true, meId: 'demo-me', table: demoView(t) };
      }
    }
  : {
      list: () => rpc('chs35_table_list'),
      chat: (tableId, text) => rpc('chs35_game_chat', { p_table_id: tableId, p_text: text }),
      op: (game, act, tableId = '', title = '', max = 4, arg = -1) =>
        rpc('chs35_game_op', { p_game: game, p_act: act, p_table_id: tableId, p_title: title, p_max: Number(max) || 4, p_arg: Number(arg) })
    };

const CSS = `
.mt-table-felt{position:relative;background:radial-gradient(ellipse at 50% 35%,#1F7A4D 0%,#14532D 65%,#0B311B 100%);border:4px solid #78350F;box-shadow:inset 0 0 0 2px #F59E0B,inset 0 12px 28px rgba(0,0,0,.45),0 6px 0 #111;border-radius:26px;padding:12px 10px;color:#FFF}
.mt-table-felt::before{content:'CHS 35 • LIVE TABLE';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-family:'Space Grotesk',sans-serif;font-weight:800;font-size:.7rem;letter-spacing:.18em;color:rgba(255,255,255,.1);pointer-events:none;white-space:nowrap}
.mt-seats{position:relative;z-index:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.mt-seat{background:rgba(10,30,20,.74);border:2px solid rgba(255,255,255,.22);border-radius:16px;padding:9px;min-width:0;box-shadow:0 3px 10px rgba(0,0,0,.35);transition:border-color .18s ease,box-shadow .18s ease,transform .18s ease}
.mt-seat.turn{border-color:#FDE047;background:rgba(253,224,71,.16);box-shadow:0 0 0 2px rgba(253,224,71,.55),0 0 16px rgba(253,224,71,.45);transform:translateY(-1px)}
.mt-seat.win{border-color:#C6F135;background:rgba(198,241,53,.22);box-shadow:0 0 16px rgba(198,241,53,.5)}
.mt-seat-hdr{display:flex;justify-content:space-between;align-items:center;gap:5px;font-size:.78rem;font-weight:800}
.mt-coin{display:inline-flex;align-items:center;gap:2px;padding:1px 7px;border-radius:999px;background:rgba(0,0,0,.5);border:1px solid rgba(253,224,71,.55);color:#FDE047;font-size:.76rem;font-weight:800;flex:0 0 auto}
.mt-hand{display:flex;flex-wrap:nowrap;gap:0;min-height:58px;margin-top:6px;align-items:center;overflow-x:auto;padding:2px 0 2px 2px}
.mt-card{width:42px;height:58px;border-radius:8px;background:linear-gradient(160deg,#FFFFFF 0%,#F3F4F6 100%);border:1.5px solid #CBD5E1;box-shadow:-2px 2px 6px rgba(0,0,0,.35),inset 0 1px 0 #FFF;display:flex;flex-direction:column;justify-content:space-between;padding:3px 4px;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:.78rem;line-height:1;color:#111827;box-sizing:border-box;flex:0 0 auto;margin-left:-8px}
.mt-card:first-child{margin-left:0}
.mt-card.red{color:#DC2626}
.mt-card.back{background:linear-gradient(135deg,#1E3A8A 0%,#1D4ED8 100%);border:2px solid #FFF;box-shadow:-2px 2px 6px rgba(0,0,0,.4),inset 0 0 0 2px rgba(253,224,71,.6);color:#FDE047;align-items:center;justify-content:center;font-size:.78rem;letter-spacing:.03em}
.mt-score-pill{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.18);font-size:.76rem;font-weight:800}
.mt-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border:2px solid #111;border-radius:16px;background:linear-gradient(180deg,#FFFFFF,#F8FAFC);color:#111;box-shadow:3px 3px 0 #111}
.mt-fg-wrap{background:radial-gradient(ellipse at 50% 40%,#0F766E 0%,#134E4A 80%);border:3.5px solid #111;border-radius:20px;padding:10px;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22),0 5px 0 #111}
.mt-fg-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
.mt-fg-tile{aspect-ratio:3/4;border:2px solid #111;border-radius:12px;background:linear-gradient(145deg,#1E3A8A,#0F172A);box-shadow:0 3px 0 #090D16,inset 0 0 0 1.5px rgba(253,224,71,.45);color:#FDE047;font-weight:800;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Space Grotesk','Mitr',sans-serif;padding:2px;transition:transform .12s ease,box-shadow .12s ease}
.mt-fg-tile:not(:disabled):active{transform:translateY(2px);box-shadow:0 1px 0 #090D16}
.mt-fg-tile.open.blk{background:linear-gradient(160deg,#1F2937,#030712);color:#C6F135;border-color:#C6F135;box-shadow:0 3px 0 #000}
.mt-fg-tile.open.red{background:linear-gradient(160deg,#FFF1F2,#FFE4E6);color:#BE123C;border-color:#E11D48;box-shadow:0 3px 0 #881337}
.mt-fg-tile.matched{background:linear-gradient(160deg,#DCFCE7,#BBF7D0);color:#14532D;border-color:#16A34A;box-shadow:none;opacity:.92}
.mt-sn-frame{background:linear-gradient(145deg,#78350F,#451A03);padding:6px;border-radius:18px;border:2.5px solid #111;box-shadow:0 5px 0 #111}
.mt-sn-board{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px;padding:5px;background:#FEF3C7;border-radius:13px;border:1.5px solid #F59E0B}
.mt-sn-cell{position:relative;aspect-ratio:1;border-radius:7px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:.68rem;color:#111;box-shadow:inset 0 1px 0 rgba(255,255,255,.7)}
.mt-sn-cell.even{background:#FFFDF5}.mt-sn-cell.odd{background:#FDE68A}.mt-sn-cell.lad{background:linear-gradient(160deg,#DCFCE7,#86EFAC);border:1.5px solid #15803D}.mt-sn-cell.snk{background:linear-gradient(160deg,#FFE4E6,#FDA4AF);border:1.5px solid #BE123C}.mt-sn-cell.goal{background:linear-gradient(135deg,#C6F135,#FDE047);border:1.5px solid #111}
.mt-sn-toks{position:absolute;bottom:2px;display:flex;gap:1px}.mt-sn-tok{width:16px;height:16px;border-radius:50%;border:1.5px solid #FFF;box-shadow:0 1px 2px rgba(0,0,0,.55);color:#FFF;font-size:.625rem;line-height:13px;text-align:center}
.mt-die-badge{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;background:linear-gradient(160deg,#FFF,#E2E8F0);border:2px solid #111;box-shadow:2px 2px 0 #111;font-family:'Space Grotesk',sans-serif;font-weight:900;font-size:1rem;color:#111;flex:0 0 auto}
.mt-chat{margin-top:10px;padding:10px;border-radius:16px;background:#F8F6F0;border:2px solid #111;color:#111}
.mt-chat-list{max-height:98px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;margin-bottom:7px;font-size:.82rem;color:#111}
.mt-chat-msg{padding:4px 9px;border-radius:10px;background:#FFF;border:1.5px solid #CBD5E1;line-height:1.38;overflow-wrap:anywhere;color:#111}
.mt-chat-msg.me{background:#DCFCE7;border-color:#86EFAC;align-self:flex-end;color:#111}
.mt-quick{display:flex;gap:6px;overflow-x:auto;padding-bottom:5px;margin-bottom:7px;scrollbar-width:none}
.mt-qbtn{flex:0 0 auto;min-height:36px;padding:6px 12px;border-radius:999px;border:1.5px solid #111;background:#FFF3B0;color:#111;font-family:'Mitr',sans-serif;font-size:.78rem;font-weight:700;cursor:pointer;white-space:nowrap}
.mt-qbtn:active{transform:scale(.95)}
`;
function ensureCss() {
  if (!document.getElementById('multiCardCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="multiCardCss">${CSS}</style>`);
  }
}

const isRed = (s) => s === '♥' || s === '♦';
const renderCard = (c, back = false) =>
  back ? '<span class="mt-card back">35</span>' : `<span class="mt-card${isRed(c.s) ? ' red' : ''}"><span>${c.r}</span><span style="align-self:center;font-size:.95rem;">${c.s}</span></span>`;
const boardOrder = () => {
  const rows = [];
  for (let r = 5; r >= 0; r--) {
    const start = r * 6 + 1;
    const nums = Array.from({ length: 6 }, (_, i) => start + i);
    if (r % 2 === 1) nums.reverse();
    rows.push(...nums);
  }
  return rows;
};
const statusText = { lobby: 'รอเพื่อนเข้าวง', playing: 'กำลังเล่น', done: 'จบตาแล้ว' };
let pollTimer = null;
const stopPoll = () => { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } };

export async function openMultiCardLobby(ctx, directTableId = '', defaultGame = 'blackjack21') {
  ensureCss();
  stopPoll();
  let curTable = null;
  let meId = '';
  let gamePick = GAMES[defaultGame] ? defaultGame : 'blackjack21';
  let maxPick = Math.min(GAMES[gamePick].max, 4);

  const paintLobby = (tables = [], err = '') => {
    const gInfo = GAMES[gamePick];
    ctx.openModal(`
      <div id="mtRoot">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <h3 style="margin:0;">🌐 วงเกมออนไลน์ (เล่นหลายคน)</h3>
          <button type="button" class="icon-circle-btn" id="mtClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
        </div>
        <p style="margin:0 0 10px;font-size:.84rem;color:var(--ink-muted);">ออนไลน์ข้ามเครื่องได้จริงทั้ง <strong>ไพ่ 21 • กบดำกบแดง • บันไดงู</strong> ฟรี 100% ใช้ <strong>🪙 100 เหรียญเล่นสนุก</strong> (ไม่มีมูลค่าเงินจริง)</p>
        ${err ? `<div role="alert" style="padding:10px 12px;border-radius:12px;background:#FFE5E5;border:2px solid #D62828;color:#7F1D1D;font-weight:700;margin-bottom:10px;">${ctx.esc(err)}</div>` : ''}

        <div style="padding:12px;border-radius:16px;background:#FFF3B0;border:2px solid #111;color:#111;margin-bottom:12px;">
          <strong style="display:block;margin-bottom:6px;">➕ เปิดวงเกมออนไลน์ใหม่</strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            ${Object.entries(GAMES).map(([k, v]) => `<button type="button" class="btn btn-sm ${k === gamePick ? 'btn-primary' : 'btn-outline'}" data-mt-game="${k}" style="font-size:.78rem;padding:4px 9px;">${v.label}</button>`).join('')}
          </div>
          <input class="input" id="mtTitle" maxlength="40" placeholder="ชื่อวง (เช่น วงม.6.5 คืนนี้)" style="background:#FFF;color:#111;margin-bottom:8px;" />
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <span style="font-size:.82rem;font-weight:700;">เล่นกี่คน:</span>
            ${gInfo.seats.map((n) => `<button type="button" class="btn btn-sm ${n === maxPick ? 'btn-primary' : 'btn-outline'}" data-mt-max="${n}" style="min-width:40px;padding:4px 8px;">${n}</button>`).join('')}
          </div>
          <button type="button" class="btn btn-primary" id="mtCreateBtn" style="width:100%;">🚀 เปิดวง ${gInfo.label} เลย</button>
        </div>

        <form id="mtCodeForm" style="display:flex;gap:6px;margin-bottom:12px;">
          <input class="input" id="mtCodeInp" maxlength="8" placeholder="รหัสวง 6 หลัก (ถ้าเพื่อนส่งมา)" style="flex:1;min-width:0;text-transform:uppercase;" />
          <button type="submit" class="btn btn-navy btn-sm">เข้าวง</button>
        </form>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:.9rem;">🟢 วงที่เปิดอยู่ตอนนี้ (${tables.length})</strong>
          <button type="button" class="btn btn-outline btn-sm" id="mtRefresh" style="padding:4px 10px;">🔄 รีเฟรช</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:230px;overflow:auto;">
          ${tables.length
            ? tables.map((t) => {
              const g = GAMES[t.game || 'blackjack21'] || GAMES.blackjack21;
              return `<div class="mt-row">
                <div style="min-width:0;flex:1;">
                  <strong style="display:block;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${g.label} • ${ctx.esc(t.title)}</strong>
                  <span style="font-size:.75rem;color:#444;">รหัส <b>${ctx.esc(t.id)}</b> • ${t.seatCount}/${t.maxSeats} คน • ${statusText[t.status] || t.status}</span>
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-mt-join="${ctx.esc(t.id)}" data-mt-jgame="${ctx.esc(t.game || 'blackjack21')}">เข้าวง</button>
              </div>`;
            }).join('')
            : '<div style="text-align:center;padding:16px;border-radius:14px;background:var(--cream);font-size:.86rem;color:var(--ink-muted);">ยังไม่มีวงเปิดอยู่ กด “เปิดวงเลย” เพื่อชวนเพื่อนเข้ามาเล่นค่ะ!</div>'}
        </div>
      </div>
    `);
    document.getElementById('mtClose').onclick = () => { stopPoll(); ctx.closeModal(); };
    document.getElementById('mtRefresh').onclick = loadLobby;
    document.querySelectorAll('[data-mt-game]').forEach((b) => {
      b.onclick = () => { gamePick = b.dataset.mtGame; maxPick = Math.min(maxPick, GAMES[gamePick].max); paintLobby(tables); };
    });
    document.querySelectorAll('[data-mt-max]').forEach((b) => {
      b.onclick = () => { maxPick = Number(b.dataset.mtMax); paintLobby(tables); };
    });
    document.getElementById('mtCreateBtn').onclick = async (e) => {
      e.currentTarget.disabled = true;
      try {
        const out = await api.op(gamePick, 'create', '', document.getElementById('mtTitle').value, maxPick);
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
      if (cid) await joinTable(cid, gamePick);
    };
    document.querySelectorAll('[data-mt-join]').forEach((b) => {
      b.onclick = () => joinTable(b.dataset.mtJoin, b.dataset.mtJgame);
    });
  };

  const paintTable = (t) => {
    curTable = t;
    const gKey = t.game || 'blackjack21';
    const g = GAMES[gKey] || GAMES.blackjack21;
    const isHost = t.hostId === meId || (ctx.committee && !IS_DEMO);
    const activeSeat = t.status === 'playing' ? t.seats[t.turnIdx] : null;
    const myTurn = activeSeat && activeSeat.id === meId;
    const inviteUrl = `${location.origin}${location.pathname}?openExternalBrowser=1&table=${encodeURIComponent(t.id)}`;
    const shareText = `${g.label} ออนไลน์ ฉ.ส. 35! (เล่นหลายคนจริง ไร้เดิมพัน)\nวง: ${t.title}\nรหัสโต๊ะ: ${t.id} (รับ ${t.maxSeats} คน)\nแตะเข้าวงได้เลย:\n${inviteUrl}`;
    const mailUrl = `mailto:?subject=${encodeURIComponent(`ชวนเข้าวง ${g.label} ฉ.ส. 35 (รหัส ${t.id})`)}&body=${encodeURIComponent(shareText)}`;

    let boardHtml = '';
    if (gKey === 'blackjack21') {
      boardHtml = `<div class="mt-table-felt"><div class="mt-seats">
        ${t.seats.map((s, idx) => {
          const isMe = s.id === meId;
          const isTurn = t.status === 'playing' && idx === t.turnIdx;
          const cardsHtml = t.status === 'lobby' ? '<span style="font-size:.76rem;opacity:.8;">รอเริ่มแจกไพ่...</span>'
            : (isMe || t.status === 'done') ? (s.hand || []).map((c) => renderCard(c, false)).join('')
            : Array.from({ length: s.cardCount || 2 }, () => renderCard(null, true)).join('');
          const badge = isTurn ? (isMe ? '👉 ตาคุณ!' : '⏳ กำลังคิด') : s.result === 'win' ? '🏆 ชนะ' : s.result === 'bust' ? '💥 เกิน 21' : s.done && t.status === 'playing' ? '✋ พอแล้ว' : '';
          return `<div class="mt-seat${isTurn ? ' turn' : ''}${s.result === 'win' ? ' win' : ''}">
            <div class="mt-seat-hdr"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${isMe ? '⭐ ' : ''}${ctx.esc(s.name)}</span><span class="mt-coin">🪙${100 + (s.stars || 0) * 20}</span></div>
            <div class="mt-hand">${cardsHtml}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;font-size:.7rem;font-weight:800;"><span class="mt-score-pill">${s.score != null ? `${s.score} แต้ม` : `${s.cardCount || 0} ใบ`}</span><span>${badge}</span></div>
          </div>`;
        }).join('')}
      </div></div>`;
    } else if (gKey === 'frog') {
      const tiles = t.state?.tiles || [];
      const fl = t.state?.flipped || [];
      const ma = t.state?.matched || [];
      boardHtml = `
        <div style="padding:8px 10px;border-radius:12px;background:#FFF3B0;border:2px solid #111;color:#111;font-weight:700;font-size:.82rem;text-align:center;margin-bottom:6px;">${ctx.esc(t.state?.msg || 'กดเริ่มเกมเพื่อสับไพ่ 12 ใบ!')}</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
          ${t.seats.map((s, i) => `<span style="padding:3px 9px;border-radius:999px;border:2px solid ${t.status === 'playing' && i === t.turnIdx ? '#111' : 'transparent'};background:${t.status === 'playing' && i === t.turnIdx ? '#C6F135' : 'var(--cream)'};font-size:.76rem;font-weight:700;color:#111;">${s.id === meId ? '⭐ ' : ''}${ctx.esc(s.name)}: ${s.pairs || 0} คู่ • 🪙${100 + (s.stars || 0) * 20}</span>`).join('')}
        </div>
        ${tiles.length ? `<div class="mt-fg-wrap"><div class="mt-fg-grid">${tiles.map((tile, idx) => {
          const isMatched = !tile.hidden && ma.includes(tile.k);
          const isOpen = !tile.hidden;
          const cls = `mt-fg-tile${isOpen ? ` open ${tile.c}` : ''}${isMatched ? ' matched' : ''}`;
          return `<button type="button" class="${cls}" data-mt-flip="${idx}" ${!myTurn || isOpen || fl.length >= 2 || t.status !== 'playing' ? 'disabled' : ''}>
            ${isOpen ? `<span style="font-size:1.12rem;line-height:1;">${tile.v}${tile.s}</span><span style="font-size:.6rem;margin-top:2px;">${tile.c === 'blk' ? 'กบดำ' : 'กบแดง'}</span>` : '<span style="font-size:1rem;">35</span>'}
          </button>`;
        }).join('')}</div></div>` : ''}`;
    } else {
      const order = boardOrder();
      boardHtml = `
        <div style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:12px;background:#FFF3B0;border:2px solid #111;color:#111;font-weight:700;font-size:.82rem;margin-bottom:8px;"><span class="mt-die-badge">${t.state?.die || '-'}</span><span>${ctx.esc(t.state?.msg || 'กดเริ่มเกม!')}</span></div>
        <div class="mt-sn-frame"><div class="mt-sn-board">${order.map((num) => {
          const isLad = Boolean(LADDERS[num]); const isSnk = Boolean(SNAKES[num]); const isGoal = num === 36;
          const here = t.seats.map((s, i) => ({ s, i })).filter((x) => (x.s.pos || 1) === num);
          return `<div class="mt-sn-cell ${num % 2 === 0 ? 'even' : 'odd'}${isLad ? ' lad' : ''}${isSnk ? ' snk' : ''}${isGoal ? ' goal' : ''}">
            <span>${isGoal ? '🏆' : num}</span>
            ${isLad ? `<span style="font-size:.5rem;color:#15803D;">↑${LADDERS[num]}</span>` : isSnk ? `<span style="font-size:.5rem;color:#BE123C;">↓${SNAKES[num]}</span>` : ''}
            ${here.length ? `<div class="mt-sn-toks">${here.map((x) => `<span class="mt-sn-tok" style="background:${TOKENS[x.i % 4].color};">${TOKENS[x.i % 4].icon}</span>`).join('')}</div>` : ''}
          </div>`;
        }).join('')}</div></div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
          ${t.seats.map((s, i) => `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;border:2px solid ${t.status === 'playing' && i === t.turnIdx ? '#111' : 'transparent'};background:${t.status === 'playing' && i === t.turnIdx ? '#C6F135' : 'var(--cream)'};font-size:.75rem;font-weight:700;color:#111;"><i style="width:9px;height:9px;border-radius:50%;background:${TOKENS[i % 4].color};display:inline-block;border:1px solid #111;"></i>${ctx.esc(s.name)}: ช่อง ${s.pos || 1}</span>`).join('')}
        </div>`;
    }

    ctx.openModal(`
      <div id="mtRoot" data-table="${ctx.esc(t.id)}" data-game="${gKey}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <div style="min-width:0;">
            <h3 style="margin:0;font-size:1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${g.label} • ${ctx.esc(t.title)}</h3>
            <span style="font-size:.75rem;color:var(--ink-muted);font-weight:700;">รหัสวง: <strong style="color:var(--navy);">${ctx.esc(t.id)}</strong> • ${t.seats.length}/${t.maxSeats} คน</span>
          </div>
          <button type="button" class="icon-circle-btn" id="mtClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.86rem;flex:0 0 auto;">✕ ปิด</button>
        </div>
        ${t.winnerText ? `<div style="margin:6px 0 8px;padding:8px 10px;border-radius:12px;background:#C6F135;border:2px solid #111;color:#111;font-weight:800;font-size:.88rem;text-align:center;">${ctx.esc(t.winnerText)}</div>` : ''}
        ${boardHtml}
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
          ${t.status === 'lobby' ? (isHost ? `<button type="button" class="btn btn-primary" id="mtStartBtn" ${t.seats.length < 2 ? 'disabled' : ''} style="flex:1 1 140px;">🚀 เริ่มเกม (${t.seats.length} คน)</button>` : '<div style="flex:1 1 140px;padding:9px;border-radius:12px;background:var(--cream);text-align:center;font-weight:700;font-size:.84rem;">⏳ รอเจ้าของวงกดเริ่มเกม...</div>') : ''}
          ${t.status === 'playing' && gKey === 'blackjack21' && myTurn ? `<button type="button" class="btn btn-primary" id="mtHitBtn" style="flex:1 1 110px;">➕ จั่วเพิ่ม</button><button type="button" class="btn btn-gold" id="mtStandBtn" style="flex:1 1 110px;">✋ พอแค่นี้</button>` : ''}
          ${t.status === 'playing' && gKey === 'snakes' && myTurn ? `<button type="button" class="btn btn-primary" id="mtRollBtn" style="flex:1 1 140px;">🎲 ทอยลูกเต๋า!</button>` : ''}
          ${t.status === 'playing' && !myTurn ? `<div style="flex:1 1 130px;padding:8px;border-radius:12px;background:var(--cream);text-align:center;font-weight:700;font-size:.82rem;">⏳ รอตา <strong>${ctx.esc(activeSeat?.name || '')}</strong></div>${isHost ? '<button type="button" class="btn btn-outline btn-sm" id="mtSkipBtn">⏭️ ข้ามตา</button>' : ''}` : ''}
          ${t.status === 'playing' && isHost ? '<button type="button" class="btn btn-outline btn-sm" id="mtStartBtn">🔄 รีเซตวง</button>' : ''}
          ${t.status === 'done' && isHost ? `<button type="button" class="btn btn-primary" id="mtStartBtn" style="flex:1 1 140px;">🔄 เล่นตาต่อไป</button>` : ''}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
          <a class="btn btn-line btn-sm" href="https://line.me/R/share?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener" style="flex:1 1 115px;">💬 ชวนใน LINE</a>
          <a class="btn btn-outline btn-sm" href="${mailUrl}" style="flex:1 1 100px;">📧 อีเมล</a>
          <button type="button" class="btn btn-outline btn-sm" id="mtBackLobby">‹ รายชื่อวง</button>
          <button type="button" class="btn btn-outline btn-sm" id="mtLeaveBtn" style="color:#B91C1C;">ออกจากวง</button>
        </div>
        <div class="mt-chat">
          <div style="font-size:.75rem;font-weight:800;margin-bottom:4px;">💬 แชทแซวในวงเกม (20 ข้อความล่าสุด)</div>
          <div class="mt-chat-list" id="mtChatList">
            ${(t.chat || []).length
              ? (t.chat || []).map((m) => `<div class="mt-chat-msg${m.who === meId ? ' me' : ''}"><strong>${ctx.esc(m.name)}:</strong> ${ctx.esc(m.text)} <span style="font-size:.66rem;opacity:.6;">${ctx.esc(m.at || '')}</span></div>`).join('')
              : '<div style="font-size:.75rem;color:#666;text-align:center;padding:4px;">ยังไม่มีข้อความ กดปุ่มแซวด่วนด้านล่างทักเพื่อนได้เลย!</div>'}
          </div>
          <div class="mt-quick">
            ${['😂 ฮามาก!', '🔥 ปังสุดๆ!', '😱 เกือบไปแล้ว!', '⏳ เร็วๆ หน่อย!', '👏 เก่งมาก!', '🙏 ขอรอบหน้า!'].map((q) => `<button type="button" class="mt-qbtn" data-mt-q="${q}">${q}</button>`).join('')}
          </div>
          <form id="mtChatForm" style="display:flex;gap:6px;">
            <input class="input" id="mtChatInp" maxlength="120" placeholder="พิมพ์แซวเพื่อนในวง..." style="flex:1;min-width:0;padding:6px 10px;font-size:.82rem;background:#FFF;color:#111;" />
            <button type="submit" class="btn btn-primary btn-sm" style="padding:6px 12px;">ส่ง</button>
          </form>
        </div>
        <p style="margin:6px 0 0;font-size:.71rem;color:var(--ink-muted);text-align:center;">*อัปเดตสดทุก 2 วิ ข้ามเครื่องได้จริง • เหรียญเสมือนเล่นสนุก ไม่มีมูลค่าเงินจริง${IS_DEMO ? ' • โหมดสาธิต' : ''}</p>
      </div>
    `);

    document.getElementById('mtClose').onclick = () => { stopPoll(); ctx.closeModal(); };
    document.getElementById('mtBackLobby').onclick = () => { stopPoll(); loadLobby(); };
    document.getElementById('mtLeaveBtn').onclick = async () => { stopPoll(); try { await api.op(gKey, 'leave', t.id); } catch {} loadLobby(); };
    const actBtn = (id, act) => {
      const b = document.getElementById(id);
      if (b) b.onclick = async () => {
        b.disabled = true;
        try { const out = await api.op(gKey, act, t.id); paintTable(out.table); }
        catch (ex) { ctx.toast(errMsg(ex)); b.disabled = false; }
      };
    };
    actBtn('mtStartBtn', 'start');
    actBtn('mtHitBtn', 'hit');
    actBtn('mtStandBtn', 'stand');
    actBtn('mtRollBtn', 'roll');
    actBtn('mtSkipBtn', 'skip');
    const chatList = document.getElementById('mtChatList');
    if (chatList) chatList.scrollTop = chatList.scrollHeight;
    const sendChat = async (txt) => {
      const msg = String(txt || '').trim();
      if (!msg) return;
      try {
        const out = await api.chat(t.id, msg);
        paintTable(out.table);
      } catch (ex) { ctx.toast(errMsg(ex)); }
    };
    document.querySelectorAll('[data-mt-q]').forEach((b) => { b.onclick = () => sendChat(b.dataset.mtQ); });
    const cf = document.getElementById('mtChatForm');
    if (cf) cf.onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById('mtChatInp');
      if (!inp) return;
      const v = inp.value;
      inp.value = '';
      sendChat(v);
    };
    document.querySelectorAll('[data-mt-flip]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        try {
          const out = await api.op('frog', 'flip', t.id, '', 4, Number(b.dataset.mtFlip));
          paintTable(out.table);
          if ((out.table.state?.flipped || []).length === 2) {
            setTimeout(async () => {
              if (!document.getElementById('mtRoot')) return;
              try { const r2 = await api.op('frog', 'hide_flip', t.id); paintTable(r2.table); } catch {}
            }, 1100);
          }
        } catch (ex) { ctx.toast(errMsg(ex)); }
      };
    });
  };

  const enterTable = (t) => {
    stopPoll();
    paintTable(t);
    if (!IS_DEMO) {
      pollTimer = setInterval(async () => {
        const root = document.getElementById('mtRoot');
        if (!root || root.dataset.table !== t.id) return stopPoll();
        try {
          const out = await api.op(t.game || 'blackjack21', 'get', t.id);
          if (JSON.stringify(out.table) !== JSON.stringify(curTable)) paintTable(out.table);
        } catch (ex) {
          if (ex.message === 'gone') { stopPoll(); ctx.toast('วงเกมนี้ถูกปิดไปแล้วค่ะ'); loadLobby(); }
        }
      }, 2000);
    }
  };

  const joinTable = async (id, g = gamePick) => {
    try { const out = await api.op(g, 'join', id); meId = out.meId; enterTable(out.table); }
    catch (ex) { ctx.toast(errMsg(ex)); }
  };

  const loadLobby = async () => {
    stopPoll();
    try { const out = await api.list(); meId = out.meId; paintLobby(out.tables || []); }
    catch (ex) { paintLobby([], errMsg(ex)); }
  };

  if (directTableId) return joinTable(directTableId, gamePick);
  return loadLobby();
}
