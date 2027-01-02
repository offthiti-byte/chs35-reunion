/**
 * ฉ.ส. 35 — เกมไพ่ไร้เดิมพัน 100% เพื่อความสนุกและย้อนวัย
 *  1) 🃏 ไพ่ 21 แต้ม (แข่งแต้มกับเจ้ามือ AI รุ่น 35 — เก็บ ⭐ ดาวความสนุกเท่านั้น)
 *  2) 🐸 กบดำกบแดง (ฉบับไว ไร้เดิมพัน — เล่นจับคู่/พลิกไพ่กบดำ-กบแดง แข่งความไวกับเพื่อน AI 3 คน)
 *
 * ไม่มีเงินจริง ไม่มีชิปซื้อขาย ไม่มีการโอนเงินใดๆ ทั้งสิ้น
 */

const STARS_KEY = 'chs35_game_stars_v1';
const loadStats = () => {
  try {
    return { stars: 0, coins: 100, wins21: 0, streak21: 0, bestFrog: 0, ...(JSON.parse(localStorage.getItem(STARS_KEY) || '{}')) };
  } catch {
    return { stars: 0, coins: 100, wins21: 0, streak21: 0, bestFrog: 0 };
  }
};
const saveStats = (s) => {
  try { localStorage.setItem(STARS_KEY, JSON.stringify(s)); } catch {}
};

const CSS = `
.cg-box{background:#FFFDF5;border:2.5px solid #111;border-radius:18px;padding:12px;color:#111;box-shadow:4px 4px 0 #111}
.cg-table{background:linear-gradient(155deg,#14532D 0%,#166534 100%);border:2.5px solid #111;border-radius:16px;padding:12px;color:#FFF;box-shadow:inset 0 0 0 2px rgba(255,255,255,.15)}
.cg-hand{display:flex;flex-wrap:wrap;gap:6px;min-height:70px;align-items:center;margin-top:6px}
.cg-card{width:48px;height:68px;border-radius:10px;background:#FFF;border:2px solid #111;box-shadow:2px 2px 0 #111;display:flex;flex-direction:column;justify-content:space-between;padding:4px 5px;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:.92rem;line-height:1;color:#111;box-sizing:border-box;flex:0 0 auto}
.cg-card.red{color:#DC2626}
.cg-card.back{background:repeating-linear-gradient(45deg,#1E3A8A,#1E3A8A 6px,#2563EB 6px,#2563EB 12px);color:#FFF;align-items:center;justify-content:center;font-size:1.1rem}
.cg-frog-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-top:10px}
.cg-frog-tile{aspect-ratio:3/4;border:2px solid #111;border-radius:12px;background:#1E293B;color:#FFF;font-family:'Mitr',sans-serif;font-weight:700;font-size:1.05rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:2px 2px 0 #111;transition:transform .08s ease;padding:2px}
.cg-frog-tile:active{transform:translate(1px,1px);box-shadow:1px 1px 0 #111}
.cg-frog-tile.open.blk{background:#111;color:#C6F135}
.cg-frog-tile.open.red{background:#FFE4E6;color:#B91C1C;border-color:#B91C1C}
.cg-frog-tile.matched{background:#DCFCE7;color:#166534;border-color:#166534;opacity:.85;cursor:default}
.cg-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;background:#FFF3B0;border:2px solid #111;color:#111;font-size:.82rem;font-weight:800}
`;
function ensureCss() {
  if (!document.getElementById('cardGamesCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="cardGamesCss">${CSS}</style>`);
  }
}

const SUITS = [
  { sym: '♠', red: false },
  { sym: '♥', red: true },
  { sym: '♦', red: true },
  { sym: '♣', red: false }
];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
function makeDeck() {
  const d = [];
  for (const s of SUITS) for (const r of RANKS) d.push({ r, sym: s.sym, red: s.red });
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}
function scoreHand(hand) {
  let total = 0;
  let aces = 0;
  for (const c of hand) {
    if (c.r === 'A') { total += 11; aces += 1; }
    else if (['J', 'Q', 'K'].includes(c.r)) total += 10;
    else total += Number(c.r);
  }
  while (total > 21 && aces > 0) { total -= 10; aces -= 1; }
  return total;
}
const cardHtml = (c, hidden = false) =>
  hidden
    ? '<div class="cg-card back" aria-label="ไพ่คว่ำ">35</div>'
    : `<div class="cg-card${c.red ? ' red' : ''}"><span>${c.r}</span><span style="align-self:center;font-size:1.15rem;">${c.sym}</span><span style="align-self:flex-end;">${c.r}</span></div>`;

export function openBlackjack21Modal(ctx) {
  ensureCss();
  const stats = loadStats();
  let deck = [];
  let player = [];
  let dealer = [];
  let over = false;
  let msg = '';

  const start = () => {
    deck = makeDeck();
    player = [deck.pop(), deck.pop()];
    dealer = [deck.pop(), deck.pop()];
    over = false;
    msg = 'กด “จั่วเพิ่ม” หรือ “พอแค่นี้” ให้แต้มใกล้ 21 ที่สุด (ห้ามเกิน 21!)';
    if (scoreHand(player) === 21) finish(true);
    else draw();
  };

  const finish = (natural = false) => {
    over = true;
    while (scoreHand(dealer) < 17) dealer.push(deck.pop());
    const ps = scoreHand(player);
    const ds = scoreHand(dealer);
    if (ps > 21) {
      stats.streak21 = 0;
      stats.coins = Math.max(0, (stats.coins ?? 100) - 10);
      if (stats.coins < 10) { stats.coins += 50; msg = `😅 แต้มเกิน 21 (${ps}) — เจ้ามือ AI ชนะ (-10 🪙) • แจกเพิ่มฟรี +50 🪙!`; }
      else msg = `😅 แต้มเกิน 21 (${ps}) — เจ้ามือ AI ชนะรอบนี้ (-10 🪙)`;
    } else if (natural && ds !== 21) {
      stats.stars += 3;
      stats.coins = (stats.coins ?? 100) + 30;
      stats.wins21 += 1;
      stats.streak21 += 1;
      msg = `🎉 ป๊อก 21! ได้ +30 🪙 เหรียญ (+3 ⭐ ดาว)!`;
    } else if (ds > 21 || ps > ds) {
      stats.stars += 1;
      stats.coins = (stats.coins ?? 100) + 20;
      stats.wins21 += 1;
      stats.streak21 += 1;
      msg = `🎉 คุณชนะ (${ps} ต่อ ${ds > 21 ? `เกิน ${ds}` : ds}) ได้ +20 🪙 เหรียญ (+1 ⭐)!`;
    } else if (ps === ds) {
      msg = `🤝 เสมอกันที่ ${ps} แต้ม ไม่เสียเหรียญค่ะ!`;
    } else {
      stats.streak21 = 0;
      stats.coins = Math.max(0, (stats.coins ?? 100) - 10);
      if (stats.coins < 10) { stats.coins += 50; msg = `😄 เจ้ามือ AI ชนะ (${ds} ต่อ ${ps}, -10 🪙) • แจกเพิ่มฟรี +50 🪙!`; }
      else msg = `😄 เจ้ามือ AI ชนะ (${ds} ต่อ ${ps}) (-10 🪙) อีกสักตามั้ย?`;
    }
    saveStats(stats);
    draw();
  };

  const draw = () => {
    const ps = scoreHand(player);
    const dsShown = over ? scoreHand(dealer) : scoreHand([dealer[0]]);
    const shareText = `🃏 เล่นไพ่ 21 แต้ม (ไร้เดิมพัน) ในแอพ ฉ.ส. 35!\nสะสมได้ ${stats.stars} ⭐ ดาว • ชนะ ${stats.wins21} ตา\nมาแข่งแต้มแก้เบื่อกันนะเพื่อน!\n${location.origin}${location.pathname}?openExternalBrowser=1`;
    ctx.openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <h3 style="margin:0;">🃏 ไพ่ 21 แต้ม (ไร้เดิมพัน)</h3>
        <button type="button" class="icon-circle-btn" id="bjClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
        <span class="cg-pill">🪙 ${stats.coins ?? 100} เหรียญ</span>
        <span class="cg-pill">⭐ ${stats.stars} ดาว</span>
        <span class="cg-pill">🏆 ชนะ ${stats.wins21} ตา</span>
        <span class="cg-pill">🔥 ชนะติด ${stats.streak21}</span>
      </div>
      <div class="cg-table">
        <div style="display:flex;justify-content:space-between;font-size:.88rem;font-weight:700;">
          <span>เจ้ามือ AI รุ่น 35</span>
          <span id="bjDealerScore">${over ? `${dsShown} แต้ม` : `${dsShown}+? แต้ม`}</span>
        </div>
        <div class="cg-hand">${dealer.map((c, i) => cardHtml(c, !over && i === 1)).join('')}</div>
        <hr style="border:0;border-top:1.5px dashed rgba(255,255,255,.35);margin:10px 0;" />
        <div style="display:flex;justify-content:space-between;font-size:.88rem;font-weight:700;">
          <span>มือของคุณ</span>
          <span id="bjPlayerScore">${ps} แต้ม</span>
        </div>
        <div class="cg-hand">${player.map((c) => cardHtml(c)).join('')}</div>
      </div>
      <div id="bjMsg" style="margin:10px 0;padding:10px 12px;border-radius:12px;background:#FFF3B0;border:2px solid #111;color:#111;font-weight:700;font-size:.9rem;line-height:1.4;text-align:center;">${ctx.esc(msg)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${over
          ? `<button type="button" class="btn btn-primary" id="bjNew" style="flex:1 1 140px;">🔄 แจกไพ่ตาใหม่</button>
             <a class="btn btn-line" href="https://line.me/R/share?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener" style="flex:1 1 140px;">💬 อวดดาวใน LINE</a>`
          : `<button type="button" class="btn btn-primary" id="bjHit" style="flex:1 1 110px;">➕ จั่วเพิ่ม</button>
             <button type="button" class="btn btn-gold" id="bjStand" style="flex:1 1 110px;">✋ พอแค่นี้</button>
             <button type="button" class="btn btn-outline btn-sm" id="bjNew" style="flex:0 0 auto;">🔄 เริ่มใหม่</button>`
        }
      </div>
      <p style="margin:8px 0 0;font-size:.75rem;color:var(--ink-muted);text-align:center;">*เหรียญเสมือน (แจกฟรีเริ่มต้น 100 🪙 • หมดเติมฟรี) ไม่มีมูลค่าเงินจริง ซื้อ-ขายไม่ได้ค่ะ</p>
    `);
    document.getElementById('bjClose').onclick = ctx.closeModal;
    const hit = document.getElementById('bjHit');
    if (hit) hit.onclick = () => {
      player.push(deck.pop());
      if (scoreHand(player) >= 21) finish(false);
      else draw();
    };
    const stand = document.getElementById('bjStand');
    if (stand) stand.onclick = () => finish(false);
    const nw = document.getElementById('bjNew');
    if (nw) nw.onclick = start;
  };

  start();
}

const FROG_PAIRS = [
  { key: 'b1', color: 'blk', label: 'กบดำ 2', sym: '♠', val: '2' },
  { key: 'b2', color: 'blk', label: 'กบดำ 5', sym: '♣', val: '5' },
  { key: 'b3', color: 'blk', label: 'กบดำ 8', sym: '♠', val: '8' },
  { key: 'r1', color: 'red', label: 'กบแดง 3', sym: '♥', val: '3' },
  { key: 'r2', color: 'red', label: 'กบแดง 7', sym: '♦', val: '7' },
  { key: 'r3', color: 'red', label: 'กบแดง A', sym: '♥', val: 'A' }
];

export function openFrogBlackRedModal(ctx) {
  ensureCss();
  const stats = loadStats();
  let tiles = [];
  let flipped = [];
  let matched = new Set();
  let moves = 0;
  let lock = false;
  let status = 'จับคู่ไพ่ “กบดำ ♠♣” และ “กบแดง ♥♦” ให้ครบทั้ง 6 คู่ด้วยจำนวนครั้งน้อยที่สุด!';

  const reset = () => {
    tiles = [...FROG_PAIRS, ...FROG_PAIRS].map((x, idx) => ({ ...x, idx }));
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    flipped = [];
    matched = new Set();
    moves = 0;
    lock = false;
    status = 'จับคู่ไพ่ “กบดำ ♠♣” และ “กบแดง ♥♦” ให้ครบทั้ง 6 คู่!';
    draw();
  };

  const draw = () => {
    const done = matched.size === FROG_PAIRS.length;
    const shareText = `🐸 จับคู่ไพ่กบดำ-กบแดง ฉ.ส. 35 ครบ 6 คู่ใน ${moves} ครั้ง!\nสถิติที่ดีที่สุด: ${stats.bestFrog || moves} ครั้ง • สะสม ${stats.stars} ⭐ ดาว\nใครความจำแม่นกว่ามาลองแข่งกัน!\n${location.origin}${location.pathname}?openExternalBrowser=1`;
    ctx.openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <h3 style="margin:0;">🐸 กบดำกบแดง (ฉบับจับคู่ไว)</h3>
        <button type="button" class="icon-circle-btn" id="fgClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
        <span class="cg-pill">เปิดแล้ว ${moves} ครั้ง</span>
        <span class="cg-pill">จับได้ ${matched.size}/6 คู่</span>
        ${stats.bestFrog ? `<span class="cg-pill">ดีสุด ${stats.bestFrog} ครั้ง</span>` : ''}
      </div>
      <div class="cg-box">
        <div style="font-size:.86rem;font-weight:700;text-align:center;margin-bottom:6px;color:#111;">${ctx.esc(status)}</div>
        <div class="cg-frog-grid">
          ${tiles.map((t, pos) => {
            const isMatched = matched.has(t.key);
            const isOpen = isMatched || flipped.includes(pos);
            const cls = `cg-frog-tile${isOpen ? ` open ${t.color}` : ''}${isMatched ? ' matched' : ''}`;
            return `<button type="button" class="${cls}" data-fg-pos="${pos}" ${isMatched ? 'disabled' : ''} aria-label="${isOpen ? t.label : 'ไพ่คว่ำ'}">
              ${isOpen
                ? `<span style="font-size:1.15rem;line-height:1;">${t.val}${t.sym}</span><span style="font-size:.66rem;">${t.color === 'blk' ? 'กบดำ' : 'กบแดง'}</span>`
                : `<span style="font-size:1.15rem;">35</span><span style="font-size:.62rem;opacity:.8;">แตะเปิด</span>`}
            </button>`;
          }).join('')}
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
        <button type="button" class="btn btn-primary" id="fgReset" style="flex:1 1 130px;">🔄 สับไพ่เริ่มใหม่</button>
        ${done ? `<a class="btn btn-line" href="https://line.me/R/share?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener" style="flex:1 1 130px;">💬 แชร์สถิติเข้า LINE</a>` : ''}
      </div>
      <p style="margin:8px 0 0;font-size:.75rem;color:var(--ink-muted);text-align:center;">*ฝึกความจำวัยเก๋า ไร้เดิมพัน 100% ค่ะ</p>
    `);
    document.getElementById('fgClose').onclick = ctx.closeModal;
    document.getElementById('fgReset').onclick = reset;
    document.querySelectorAll('[data-fg-pos]').forEach((btn) => {
      btn.onclick = () => {
        const pos = Number(btn.dataset.fgPos);
        if (lock || flipped.includes(pos) || matched.has(tiles[pos].key)) return;
        flipped.push(pos);
        draw();
        if (flipped.length === 2) {
          moves += 1;
          const [a, b] = flipped;
          if (tiles[a].key === tiles[b].key) {
            matched.add(tiles[a].key);
            flipped = [];
            if (matched.size === FROG_PAIRS.length) {
              stats.stars += 2;
              if (!stats.bestFrog || moves < stats.bestFrog) stats.bestFrog = moves;
              saveStats(stats);
              status = `🎉 เก่งมาก! จับคู่ครบ 6 คู่ใน ${moves} ครั้ง ได้ +2 ⭐ ดาว!`;
            } else {
              status = `✨ เจอคู่ "${tiles[a].label}" แล้ว! เหลืออีก ${FROG_PAIRS.length - matched.size} คู่`;
            }
            draw();
          } else {
            lock = true;
            status = 'ยังไม่ใช่คู่ ลองจำตำแหน่งไว้นะเพื่อน!';
            draw();
            setTimeout(() => {
              flipped = [];
              lock = false;
              if (document.getElementById('fgReset')) draw();
            }, 720);
          }
        }
      };
    });
  };

  reset();
}
