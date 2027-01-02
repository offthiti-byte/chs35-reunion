/**
 * ฉ.ส. 35 — 🐍 บันไดงูย้อนวัย ฉ.ส. 35 (กระดาน 36 ช่อง 6×6 จบไว สนุกสุดๆ บนมือถือ!)
 * เล่นได้ 2–4 คน (เลือกเล่นกับเพื่อน AI หรือผลัดกันทอยบนเครื่องเดียวกัน) + ปุ่มชวนเพื่อนทาง LINE และอีเมล
 * ฟรี 100% • ไร้เดิมพัน
 */

const BOARD = 36;
const LADDERS = {
  3: { to: 14, msg: 'ช่วยครูยกสมุด! ปีนบันไดขึ้นช่อง 14 🪜' },
  9: { to: 21, msg: 'ได้คะแนนเต็มวิทย์! ขึ้นช่อง 21 🎉' },
  15: { to: 27, msg: 'เพื่อนช่วยติวทันสอบ! ขึ้นช่อง 27 ✨' },
  22: { to: 32, msg: 'ร้องเพลงงานโรงเรียนปังมาก! พุ่งไปช่อง 32 🎤' }
};
const SNAKES = {
  17: { to: 6, msg: 'เผลอหลับคาบอังกฤษ ถอยมาช่อง 6 😴' },
  24: { to: 11, msg: 'ลืมทำการบ้านมาส่ง ถอยมาช่อง 11 😅' },
  30: { to: 18, msg: 'มัวแต่เม้าท์หลังห้อง ถอยมาช่อง 18 😂' },
  34: { to: 20, msg: 'ลืมรหัสเข้าแอพ ถอยมาช่อง 20 🐍' }
};
const TOKENS = [
  { label: 'คุณ', color: '#FF2E63', icon: '★' },
  { label: 'เพื่อน A (AI)', color: '#2563EB', icon: '●' },
  { label: 'เพื่อน B (AI)', color: '#16A34A', icon: '◆' },
  { label: 'เพื่อน C (AI)', color: '#D97706', icon: '▲' }
];

const CSS = `
.sn-board{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;padding:6px;background:#111;border-radius:16px;border:2.5px solid #111}
.sn-cell{position:relative;aspect-ratio:1;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:.74rem;color:#111;padding:1px;box-sizing:border-box;overflow:hidden}
.sn-cell.even{background:#FFFDF5}.sn-cell.odd{background:#FEF3C7}
.sn-cell.lad{background:#DCFCE7;border:1.5px solid #16A34A}
.sn-cell.snk{background:#FFE4E6;border:1.5px solid #E11D48}
.sn-cell.goal{background:linear-gradient(135deg,#C6F135,#FFD670);border:2px solid #111}
.sn-tokens{position:absolute;bottom:1px;left:1px;right:1px;display:flex;justify-content:center;gap:1px;flex-wrap:wrap}
.sn-tok{width:14px;height:14px;border-radius:50%;color:#FFF;border:1.5px solid #111;font-size:.55rem;line-height:11px;text-align:center;font-weight:800}
.sn-dice{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;background:#FFF;border:2.5px solid #111;box-shadow:3px 3px 0 #111;font-family:'Space Grotesk',sans-serif;font-size:1.35rem;font-weight:800;color:#111}
@keyframes snRoll{0%{transform:rotate(0) scale(1)}50%{transform:rotate(180deg) scale(1.12)}100%{transform:rotate(360deg) scale(1)}}
.sn-rolling{animation:snRoll .4s ease}
`;
function ensureCss() {
  if (!document.getElementById('snakesCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="snakesCss">${CSS}</style>`);
  }
}

/** เรียงหมายเลขแบบซิกแซกเหมือนกระดานบันไดงูจริง (ล่างขึ้นบน) */
function boardOrder() {
  const rows = [];
  for (let r = 5; r >= 0; r--) {
    const start = r * 6 + 1;
    const nums = Array.from({ length: 6 }, (_, i) => start + i);
    if (r % 2 === 1) nums.reverse();
    rows.push(...nums);
  }
  return rows;
}

export function openSnakesGameModal(ctx) {
  ensureCss();
  let mode = 'ai'; // 'ai' | 'local'
  let count = 2;
  let players = [];
  let turn = 0;
  let lastDie = 6;
  let msg = 'แตะ “ทอยลูกเต๋า” เริ่มเดินจากช่อง 1 ไปถึงเส้นชัยช่อง 36!';
  let winner = null;
  let rolling = false;

  const init = () => {
    const names = mode === 'ai'
      ? [ctx.me?.nickname || 'คุณ', 'อ้อย (AI)', 'นก (AI)', 'หมวย (AI)']
      : [ctx.me?.nickname || 'ผู้เล่น 1', 'ผู้เล่น 2', 'ผู้เล่น 3', 'ผู้เล่น 4'];
    players = Array.from({ length: count }, (_, i) => ({
      name: names[i],
      pos: 1,
      isAi: mode === 'ai' && i > 0,
      color: TOKENS[i].color,
      icon: TOKENS[i].icon
    }));
    turn = 0;
    winner = null;
    lastDie = 6;
    rolling = false;
    msg = 'พร้อมแล้ว! กด “🎲 ทอยลูกเต๋า” เดินคนแรกได้เลยค่ะ';
    draw();
  };

  const applyRoll = (idx) => {
    const p = players[idx];
    const die = Math.floor(Math.random() * 6) + 1;
    lastDie = die;
    let next = p.pos + die;
    if (next > BOARD) next = BOARD - (next - BOARD); // เด้งกลับเหมือนกระดานจริง
    p.pos = next;
    let eventNote = '';
    if (LADDERS[p.pos]) {
      eventNote = ` — ${LADDERS[p.pos].msg}`;
      p.pos = LADDERS[p.pos].to;
    } else if (SNAKES[p.pos]) {
      eventNote = ` — ${SNAKES[p.pos].msg}`;
      p.pos = SNAKES[p.pos].to;
    }
    if (p.pos === BOARD) {
      winner = p;
      msg = `🏆 เย้! ${p.name} ทอยได้ ${die} เข้าเส้นชัยช่อง 36 ชนะเกมแล้ว!`;
    } else {
      msg = `${p.name} ทอยได้ ${die} → ไปช่อง ${p.pos}${eventNote}`;
      turn = (turn + 1) % players.length;
    }
  };

  const rollTurn = () => {
    if (winner || rolling) return;
    rolling = true;
    applyRoll(turn);
    draw();
    setTimeout(() => {
      rolling = false;
      if (!winner && players[turn]?.isAi && document.getElementById('snRoot')) {
        setTimeout(() => {
          if (!winner && players[turn]?.isAi && document.getElementById('snRoot')) {
            applyRoll(turn);
            draw();
            if (!winner && players[turn]?.isAi) rollTurnAiChain();
          }
        }, 480);
      } else if (document.getElementById('snRoot')) {
        draw();
      }
    }, 320);
  };

  const rollTurnAiChain = () => {
    if (winner || !players[turn]?.isAi || !document.getElementById('snRoot')) return;
    setTimeout(() => {
      if (winner || !players[turn]?.isAi || !document.getElementById('snRoot')) return;
      applyRoll(turn);
      draw();
      if (!winner && players[turn]?.isAi) rollTurnAiChain();
    }, 520);
  };

  const draw = () => {
    const order = boardOrder();
    const cur = players[turn];
    const inviteUrl = `${location.origin}${location.pathname}?openExternalBrowser=1`;
    const shareText = `🐍 มาเล่นเกมบันไดงู ฉ.ส. 35 กัน!${winner ? ` รอบนี้ ${winner.name} ชนะแล้ว 🎉` : ''}\nชวนเพื่อนๆ มาย้อนวัยทอยลูกเต๋าด้วยกันในแอพ:\n${inviteUrl}`;
    const mailUrl = `mailto:?subject=${encodeURIComponent('ชวนเล่นเกมบันไดงู ฉ.ส. 35!')}&body=${encodeURIComponent(shareText)}`;

    ctx.openModal(`
      <div id="snRoot">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <h3 style="margin:0;">🐍 บันไดงู ฉ.ส. 35</h3>
          <button type="button" class="icon-circle-btn" id="snClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;font-size:.8rem;">
          <button type="button" class="btn btn-sm ${mode === 'ai' ? 'btn-primary' : 'btn-outline'}" data-sn-mode="ai" style="padding:4px 9px;">แข่งกับ AI</button>
          <button type="button" class="btn btn-sm ${mode === 'local' ? 'btn-primary' : 'btn-outline'}" data-sn-mode="local" style="padding:4px 9px;">ผลัดกันทอย</button>
          ${[2, 3, 4].map((n) => `<button type="button" class="btn btn-sm ${count === n ? 'btn-gold' : 'btn-outline'}" data-sn-n="${n}" style="padding:4px 8px;">${n} คน</button>`).join('')}
        </div>

        <div class="sn-board">
          ${order.map((num) => {
            const isLad = Boolean(LADDERS[num]);
            const isSnk = Boolean(SNAKES[num]);
            const isGoal = num === BOARD;
            const cls = `sn-cell ${num % 2 === 0 ? 'even' : 'odd'}${isLad ? ' lad' : ''}${isSnk ? ' snk' : ''}${isGoal ? ' goal' : ''}`;
            const here = players.filter((p) => p.pos === num);
            return `<div class="${cls}">
              <span style="line-height:1;">${isGoal ? '🏆' : num}</span>
              ${isLad ? `<span style="font-size:.55rem;color:#15803D;">↑${LADDERS[num].to}</span>` : isSnk ? `<span style="font-size:.55rem;color:#BE123C;">↓${SNAKES[num].to}</span>` : ''}
              ${here.length ? `<div class="sn-tokens">${here.map((p) => `<span class="sn-tok" style="background:${p.color};" title="${ctx.esc(p.name)}">${p.icon}</span>`).join('')}</div>` : ''}
            </div>`;
          }).join('')}
        </div>

        <div style="display:flex;align-items:center;gap:10px;margin-top:10px;padding:9px 11px;border-radius:14px;background:#FFF3B0;border:2px solid #111;color:#111;">
          <div class="sn-dice${rolling ? ' sn-rolling' : ''}" id="snDice">${lastDie}</div>
          <div style="flex:1;min-width:0;font-size:.84rem;font-weight:700;line-height:1.35;">${ctx.esc(msg)}</div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
          ${players.map((p, i) => `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;border:2px solid ${!winner && i === turn ? '#111' : 'transparent'};background:${!winner && i === turn ? '#C6F135' : 'var(--cream)'};font-size:.76rem;font-weight:700;color:#111;"><i style="width:10px;height:10px;border-radius:50%;background:${p.color};display:inline-block;border:1px solid #111;"></i>${ctx.esc(p.name)}: ช่อง ${p.pos}</span>`).join('')}
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
          ${winner
            ? `<button type="button" class="btn btn-primary" id="snRestart" style="flex:1 1 140px;">🔄 เล่นรอบใหม่</button>`
            : `<button type="button" class="btn btn-primary" id="snRoll" ${cur?.isAi ? 'disabled' : ''} style="flex:1 1 140px;">🎲 ${cur?.isAi ? `รอ ${ctx.esc(cur.name)}...` : `ทอยลูกเต๋า (${ctx.esc(cur.name)})`}</button>`
          }
          <button type="button" class="btn btn-outline btn-sm" id="snReset">เริ่มใหม่</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
          <a class="btn btn-line btn-sm" href="https://line.me/R/share?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener" style="flex:1 1 120px;">💬 สะกิดชวนใน LINE</a>
          <a class="btn btn-outline btn-sm" href="${mailUrl}" style="flex:1 1 120px;">📧 ชวนทางอีเมล</a>
        </div>
      </div>
    `);

    document.getElementById('snClose').onclick = ctx.closeModal;
    document.getElementById('snReset').onclick = init;
    const restart = document.getElementById('snRestart');
    if (restart) restart.onclick = init;
    const rollBtn = document.getElementById('snRoll');
    if (rollBtn) rollBtn.onclick = rollTurn;
    document.querySelectorAll('[data-sn-mode]').forEach((b) => {
      b.onclick = () => { mode = b.dataset.snMode; init(); };
    });
    document.querySelectorAll('[data-sn-n]').forEach((b) => {
      b.onclick = () => { count = Number(b.dataset.snN); init(); };
    });
  };

  init();
}
