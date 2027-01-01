/**
 * ฉ.ส. 35 — เกมรวม "บิงโกทายชื่อเล่น ฉ.ส. 35"
 * ผสานกระดานบิงโก 3×3 เข้ากับเกมทายชื่อเล่นเพื่อนในเกมเดียว!
 * - ช่องกลาง (index 4) = ช่องฟรี ★ ฉ.ส. 35
 * - อีก 8 ช่อง = เพื่อนจริงในรุ่น (ใช้ buildRound เดิมจาก activities.js เคารพสิทธิ์ห้อง)
 * - ทายถูก = ปั๊มตรา BINGO สีเขียวมะนาว! เรียงครบ 3 ช่อง (แนวนอน / แนวตั้ง / แนวทแยง) = BINGO!!
 * - คะแนนบันทึกเข้า globalChat (gameScore/gameTotal) ตามโครงสร้างเดิม ไม่ต้องแก้ฐานข้อมูล
 */
import { buildRound } from './activities.js';

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // แนวนอน
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // แนวตั้ง
  [0, 4, 8], [2, 4, 6]             // แนวทแยง
];
const CELL_MAP = [0, 1, 2, 3, -1, 4, 5, 6, 7]; // index 4 = FREE, ที่เหลือชี้ไป round[0..7]

const CSS = `
.bg-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}
.bg-stats{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;align-items:center}
.bg-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;background:#111;color:#C6F135;border:1.5px solid #111;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:700;font-size:.82rem}
.bg-pill.pink{background:#FF70A6;color:#111}
.bg-pill.sky{background:#70D6FF;color:#111}
.bg-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0 auto 10px;max-width:306px;width:100%}
.bg-cell{position:relative;aspect-ratio:1/0.92;border-radius:12px;border:2.5px solid #111;background:#FFF;box-shadow:3px 3px 0 #111;padding:2px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;color:#111;font-family:var(--font-body);transition:transform .12s ease,background .15s ease}
.bg-cell:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
.bg-cell.is-free{background:linear-gradient(145deg,#FFD670,#C6F135);cursor:default}
.bg-cell.is-active{outline:3.5px solid #FF2E63;outline-offset:1px;background:#FFE4EE;transform:scale(1.03);z-index:2}
.bg-cell.is-hit{background:#C6F135}
.bg-cell.is-miss{background:#FEE2E2;opacity:.88}
.bg-cell.is-bingo{background:linear-gradient(145deg,#FF70A6,#FFD670) !important;animation:bgPop .45s ease}
@keyframes bgPop{0%{transform:scale(.92)}55%{transform:scale(1.07)}100%{transform:scale(1)}}
.bg-cell img{width:100%;height:100%;object-fit:cover;object-position:center 20%;border-radius:10px;display:block}
.bg-cell .bg-namecard{font-size:.72rem;font-weight:700;line-height:1.25;padding:3px;text-align:center;word-break:break-word;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.bg-cell .bg-tag{position:absolute;bottom:3px;left:3px;right:3px;border-radius:8px;padding:2px 3px;font-size:.68rem;font-weight:800;line-height:1.15;background:rgba(17,17,17,.86);color:#FFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}
.bg-cell.is-hit .bg-tag{background:#111;color:#C6F135}
.bg-cell.is-miss .bg-tag{background:#B3261E;color:#FFF}
.bg-cell.is-bingo .bg-tag{background:#111;color:#FFD670}
.bg-qbox{background:#F8F6F0;border:2.5px solid #111;border-radius:16px;padding:9px 10px;box-shadow:3px 3px 0 #111}
.bg-qtitle{margin:0 0 7px;font-size:.94rem;font-weight:700;color:#111;text-align:center;line-height:1.3}
.bg-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.bg-opts .btn{min-height:42px;font-size:.96rem;overflow-wrap:anywhere;padding:6px 8px}
.bg-banner{margin:0 0 8px;padding:7px 10px;border-radius:12px;background:#FF2E63;color:#FFF;border:2px solid #111;text-align:center;font-family:'Mitr',sans-serif;font-weight:700;font-size:.95rem;box-shadow:2px 2px 0 #111}
@media (prefers-reduced-motion:reduce){.bg-cell.is-bingo{animation:none}}
`;

function ensureCss() {
  if (!document.getElementById('bingoGameCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="bingoGameCss">${CSS}</style>`);
  }
}

function getBingoLines(statuses) {
  const hits = [];
  for (const line of LINES) {
    if (line.every((idx) => statuses[idx] === 'free' || statuses[idx] === 'hit')) {
      hits.push(line);
    }
  }
  return hits;
}

/**
 * เปิดเกม "บิงโกทายชื่อเล่น ฉ.ส. 35"
 * opts: { profiles, meId, canSeePhoto, roomCode, esc, openModal, closeModal, showToast, celebrate, haptic, awardBadge, postScore, lineUrl }
 */
export function openBingoNicknameGame(opts) {
  ensureCss();
  opts.haptic?.(10);
  const rawRound = buildRound({
    profiles: opts.profiles,
    meId: opts.meId,
    canSeePhoto: opts.canSeePhoto,
    size: 8
  });
  if (!rawRound.length) {
    return opts.showToast('ยังมีเพื่อนในทำเนียบไม่พอสำหรับเล่นเกม ชวนเพื่อนมาลงทะเบียนเพิ่มกันค่ะ');
  }

  // ถ้ามีเพื่อนไม่ถึง 8 คน เติมช่องที่เหลือเป็นช่องโบนัส FREE
  const cellStatuses = CELL_MAP.map((ri) => (ri === -1 || !rawRound[ri] ? 'free' : 'open'));
  const round = rawRound;
  let score = 0;
  let prevBingoCount = 0;
  let activeCell = cellStatuses.findIndex((st) => st === 'open');
  let locked = false;
  let lastMsg = '';
  let lastOk = null;
  let justBingo = false;

  const totalQs = round.length;
  const countDone = () => cellStatuses.filter((s) => s === 'hit' || s === 'miss').length;

  const renderBoard = () => {
    const bingoLines = getBingoLines(cellStatuses);
    const bingoSet = new Set(bingoLines.flat());
    const done = countDone();

    if (activeCell < 0 || cellStatuses[activeCell] !== 'open') {
      activeCell = cellStatuses.findIndex((s) => s === 'open');
    }

    const activeQIdx = activeCell >= 0 ? CELL_MAP[activeCell] : -1;
    const q = activeQIdx >= 0 ? round[activeQIdx] : null;
    const qRoom = q ? opts.roomCode(q.roomId) : '';

    opts.openModal(`
      <div class="bg-head">
        <strong style="font-family:'Mitr',sans-serif;font-size:1.05rem;color:var(--navy);">🎲 บิงโกทายชื่อเล่น ฉ.ส. 35</strong>
        <button type="button" class="icon-circle-btn" id="bgCloseBtn" aria-label="ปิดเกม">✕</button>
      </div>
      <div class="bg-stats">
        <span class="bg-pill">ถูก ${score}/${totalQs}</span>
        <span class="bg-pill sky">เปิดแล้ว ${done}/${totalQs}</span>
        <span class="bg-pill pink">BINGO ${bingoLines.length} แถว</span>
      </div>
      ${justBingo ? `<div class="bg-banner">🎉 BINGO!! เรียงครบ ${bingoLines.length} แถวแล้ว! เล่นต่อให้เต็มกระดานได้เลย</div>` : ''}
      <div class="bg-board" role="grid" aria-label="กระดานบิงโก 3 คูณ 3">
        ${cellStatuses
          .map((st, idx) => {
            const ri = CELL_MAP[idx];
            const isBingo = bingoSet.has(idx);
            if (ri === -1 || !round[ri]) {
              return `<div class="bg-cell is-free${isBingo ? ' is-bingo' : ''}" aria-label="ช่องฟรี ฉ.ส. 35">
                <strong style="font-family:'Sriracha',cursive;font-size:1.05rem;line-height:1.15;text-align:center;">★ FREE<br/>ฉ.ส. 35</strong>
              </div>`;
            }
            const item = round[ri];
            const isAct = idx === activeCell && st === 'open';
            const cls = `bg-cell${st === 'hit' ? ' is-hit' : st === 'miss' ? ' is-miss' : ''}${isAct ? ' is-active' : ''}${isBingo ? ' is-bingo' : ''}`;
            const face = item.photo
              ? `<img src="${opts.esc(item.photo)}" alt="เพื่อนช่องที่ ${idx + 1}" />`
              : `<div class="bg-namecard">${opts.esc(item.fullName || opts.roomCode(item.roomId))}</div>`;
            const tag =
              st === 'hit'
                ? `✓ ${opts.esc(item.answer)}`
                : st === 'miss'
                  ? `✗ ${opts.esc(item.answer)}`
                  : isAct
                    ? 'กำลังทาย!'
                    : '? ทายเลย';
            return `<button type="button" class="${cls}" data-bg-cell="${idx}" ${st !== 'open' ? 'disabled' : ''} aria-label="ช่องที่ ${idx + 1}${st === 'open' ? ' กดเพื่อทาย' : st === 'hit' ? ` ถูก ${opts.esc(item.answer)}` : ` พลาด คือ ${opts.esc(item.answer)}`}">
              ${face}
              <span class="bg-tag">${tag}</span>
            </button>`;
          })
          .join('')}
      </div>
      ${
        q
          ? `<div class="bg-qbox">
               <p class="bg-qtitle">${q.kind === 'photo' ? `${q.isThen ? 'รูปสมัยเรียน' : 'รูปเพื่อน'}ห้อง <strong>${opts.esc(qRoom)}</strong> — ชื่อเล่นอะไร?` : `<strong>${opts.esc(q.fullName)}</strong> (${opts.esc(qRoom)}${q.province ? ` • ${opts.esc(q.province)}` : ''}) — ชื่อเล่นอะไร?`}</p>
               <div class="bg-opts">
                 ${q.options.map((o, n) => `<button type="button" class="btn btn-outline" data-bg-opt="${n}">${opts.esc(o)}</button>`).join('')}
               </div>
               <div id="bgFb" role="status" style="margin-top:8px;text-align:center;font-size:.9rem;font-weight:700;min-height:22px;color:${lastOk === true ? '#1F7A5C' : lastOk === false ? '#B3261E' : '#444'};">${opts.esc(lastMsg)}</div>
             </div>`
          : ''
      }
      <div class="btn-row" style="margin-top:10px;justify-content:center;">
        ${bingoLines.length > 0 || done > 0 ? `<button type="button" class="btn btn-primary btn-sm" id="bgFinishBtn">🏆 สรุปคะแนนตอนนี้</button>` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="bgRestartBtn">🔄 สุ่มกระดานใหม่</button>
      </div>
    `);

    document.getElementById('bgCloseBtn').onclick = opts.closeModal;
    document.getElementById('bgRestartBtn').onclick = () => openBingoNicknameGame(opts);
    const finBtn = document.getElementById('bgFinishBtn');
    if (finBtn) finBtn.onclick = () => finish();

    document.querySelectorAll('[data-bg-cell]').forEach((btn) => {
      btn.onclick = () => {
        if (locked) return;
        const ci = Number(btn.dataset.bgCell);
        if (cellStatuses[ci] !== 'open') return;
        activeCell = ci;
        lastMsg = '';
        lastOk = null;
        justBingo = false;
        renderBoard();
      };
    });

    if (q) {
      document.querySelectorAll('[data-bg-opt]').forEach((btn) => {
        btn.onclick = () => {
          if (locked) return;
          locked = true;
          const n = Number(btn.dataset.bgOpt);
          const right = q.options[n] === q.answer;
          cellStatuses[activeCell] = right ? 'hit' : 'miss';
          if (right) {
            score += 1;
            opts.haptic?.(18);
          }
          const newBingos = getBingoLines(cellStatuses).length;
          if (newBingos > prevBingoCount) {
            prevBingoCount = newBingos;
            justBingo = true;
            opts.celebrate?.();
          } else {
            justBingo = false;
          }
          lastOk = right;
          lastMsg = right
            ? `✅ ถูกต้อง! “${q.answer}”${justBingo ? ' — BINGO!! 🎉' : ''}`
            : `เกือบแล้ว ช่องนี้คือ “${q.answer}” ค่ะ`;

          // แสดงผลและไปช่องถัดไปอัตโนมัติ (หรือจบกระดาน)
          const doneNow = countDone();
          setTimeout(() => {
            locked = false;
            if (doneNow >= totalQs) finish();
            else {
              activeCell = cellStatuses.findIndex((s) => s === 'open');
              renderBoard();
            }
          }, right && justBingo ? 900 : 520);

          // ไฮไลต์ปุ่มทันทีก่อนสลับข้อ
          document.querySelectorAll('[data-bg-opt]').forEach((x, k) => {
            x.disabled = true;
            if (q.options[k] === q.answer) x.style.cssText += 'background:#1F7A5C !important;color:#FFF !important;border-color:#111 !important;opacity:1;';
            else if (k === n) x.style.cssText += 'background:#FDECEC !important;color:#B3261E !important;border-color:#B3261E !important;opacity:1;';
          });
          const fb = document.getElementById('bgFb');
          if (fb) {
            fb.style.color = right ? '#1F7A5C' : '#B3261E';
            fb.textContent = lastMsg;
          }
        };
      });
    }
  };

  const finish = () => {
    const bingoCount = getBingoLines(cellStatuses).length;
    const blackout = score === totalQs;
    const ratio = score / totalQs;
    if (bingoCount > 0 || ratio >= 0.7) opts.celebrate?.();
    opts.awardBadge?.('game');

    const title = blackout
      ? 'BINGO เต็มกระดาน! สุดยอดมาก!'
      : bingoCount > 0
        ? `BINGO!! เรียงได้ ${bingoCount} แถว!`
        : ratio >= 0.5
          ? 'จำเพื่อนได้หลายคนเลย!'
          : 'ไม่ได้เจอกันนาน มารื้อฟื้นกันใหม่นะ';

    const shareMsg = `🎲 บิงโกทายชื่อเล่น ฉ.ส. 35 — ฉันทายถูก ${score}/${totalQs} ข้อ${bingoCount ? ` ได้ BINGO ${bingoCount} แถว!` : ''} ใครแม่นกว่านี้มาแข่งกัน!`;

    opts.openModal(`
      <div style="text-align:center;">
        <div style="font-size:2.8rem;">${blackout ? '👑' : bingoCount > 0 ? '🎉' : '🌸'}</div>
        <h3 style="margin:6px 0;">${title}</h3>
        <div class="bg-stats" style="justify-content:center;margin:10px 0 16px;">
          <span class="bg-pill" style="font-size:1rem;padding:6px 14px;">ทายถูก ${score}/${totalQs} ข้อ</span>
          <span class="bg-pill pink" style="font-size:1rem;padding:6px 14px;">BINGO ${bingoCount} แถว</span>
        </div>
        <div class="btn-row" style="justify-content:center;">
          <button type="button" class="btn btn-primary" id="bgShareBtn">📣 อวดคะแนนให้ทุกห้องเห็น</button>
          <button type="button" class="btn btn-navy" id="bgAgainBtn">🔄 เล่นกระดานใหม่</button>
          <a class="btn btn-line" href="${opts.lineUrl(shareMsg)}" target="_blank" rel="noopener">💬 ท้าเพื่อนใน LINE</a>
          <button type="button" class="btn btn-outline" id="bgDoneBtn">ปิด</button>
        </div>
      </div>
    `);
    document.getElementById('bgDoneBtn').onclick = opts.closeModal;
    document.getElementById('bgAgainBtn').onclick = () => openBingoNicknameGame(opts);
    document.getElementById('bgShareBtn').onclick = () => {
      opts.postScore(
        '🎲 บิงโกทายชื่อเล่น ฉ.ส. 35',
        `ทายชื่อเล่นเพื่อนถูก ${score}/${totalQs} ข้อ${bingoCount ? ` • BINGO ${bingoCount} แถว!` : ''} ใครจำเพื่อนได้แม่นกว่ามาแข่งกัน!`,
        { gameScore: score, gameTotal: totalQs, bingoLines: bingoCount }
      );
      opts.closeModal();
      opts.showToast('ประกาศคะแนนบิงโกให้เพื่อนทุกห้องแล้วค่ะ 🎉');
    };
  };

  renderBoard();
}
