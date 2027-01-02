/**
 * ฉ.ส. 35 — 🎮 ศูนย์รวมเกม & ดวงรุ่น 35 (รวมทุกเกมไว้ในหมวดเดียว ไม่รกหน้าแรก!)
 * ฟรี 100% • ไร้เดิมพัน • เก็บเฉพาะ ⭐ ดาวความสนุก
 */
import { openSiamSiModal, openFriendAwardModal, openCaptionAiModal } from './fun-oracle.js';
import { openBlackjack21Modal, openFrogBlackRedModal } from './card-games.js';
import { openLottoFunModal } from './lotto-fun.js';
import { openMultiCardLobby } from './multi-card-table.js';
import { openSnakesGameModal } from './snakes-game.js';
import { openSpinWheelModal } from './spin-wheel.js';

const CSS = `
.gh-card{position:relative;margin-top:16px;padding:16px 15px 15px;border:2.5px solid #111;border-radius:26px;background:linear-gradient(140deg,#E0F2FE 0%,#FFFDF5 48%,#FEF08A 100%);box-shadow:6px 6px 0 #111;color:#111;min-width:0;max-width:100%;box-sizing:border-box}
.gh-ribbon{position:absolute;top:-11px;right:14px;background:#111;color:#C6F135;border:2px solid #111;border-radius:999px;padding:2px 11px;font-family:'Space Grotesk','Mitr',sans-serif;font-size:.73rem;font-weight:800;transform:rotate(-2deg);box-shadow:2px 2px 0 #FF70A6}
.gh-head h2{margin:0;font-family:'Sriracha','Mitr',cursive !important;font-size:clamp(1.24rem,4.6vw,1.52rem);color:#111 !important;line-height:1.2}
.gh-head p{margin:3px 0 12px;font-size:.86rem;font-weight:600;color:#333 !important;line-height:1.35}
.gh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
@media (min-width:640px){.gh-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.gh-tile{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:3px;min-height:74px;padding:10px 11px;border:2px solid #111;border-radius:16px;color:#111;cursor:pointer;text-align:left;box-shadow:3px 3px 0 #111;font-family:'Mitr','Anuphan',sans-serif;transition:transform .1s ease,box-shadow .1s ease;min-width:0}
.gh-tile:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
.gh-tile strong{font-size:.9rem;line-height:1.2;color:#111}
.gh-tile span{font-size:.74rem;font-weight:600;line-height:1.25;color:#222}
.gh-c1{background:#C6F135}.gh-c2{background:#FFB3C6}.gh-c3{background:#70D6FF}
.gh-c4{background:#FFD670}.gh-c5{background:#D8B4FE}.gh-c6{background:#86EFAC}
.gh-c8{background:#FDBA74}.gh-c9{background:#A5F3FC}
.gh-c7{background:linear-gradient(90deg,#FEF08A 0%,#FFEDD5 50%,#FBCFE8 100%);grid-column:1 / -1;flex-direction:row;align-items:center;justify-content:space-between;min-height:58px}
.gh-c0{background:linear-gradient(90deg,#14532D 0%,#166534 100%);color:#FFF !important;grid-column:1 / -1;flex-direction:row;align-items:center;justify-content:space-between;min-height:64px;border:2.5px solid #111;box-shadow:4px 4px 0 #111}
.gh-c0 strong,.gh-c0 span{color:#FFF !important}
.gh-c0 span{opacity:.92}
`;
function ensureCss() {
  if (!document.getElementById('gameHubCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="gameHubCss">${CSS}</style>`);
  }
}

export function renderGameHubCard() {
  ensureCss();
  return `
    <section id="gameHubCard" class="gh-card" aria-label="ศูนย์รวมเกมและดวง ฉ.ส. 35">
      <span class="gh-ribbon">GAMES • FREE</span>
      <div class="gh-head">
        <h2>✨ ศูนย์รวมเกม &amp; ดวง ฉ.ส. 35</h2>
        <p>แยกชัดทั้ง <strong>🌐 ออนไลน์หลายคน</strong> (ข้ามเครื่องจริง!) และเกมเล่นเดี่ยว/เครื่องมือสนุกๆ</p>
      </div>
      <div style="font-size:.76rem;font-weight:800;color:#14532D;margin:0 0 6px;">🌐 เล่นออนไลน์หลายคนพร้อมกัน (ข้ามเครื่องจริง • แจกฟรี 100 🪙)</div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-bottom:11px;">
        <button type="button" class="gh-tile gh-c0" id="ghMultiBtn" style="flex-direction:column;align-items:flex-start;min-height:74px;padding:9px 9px;">
          <span class="gh-ico" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="12" height="16" rx="2"/><path d="M9 8h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3"/></svg></span>
          <strong style="font-size:.82rem;">ไพ่ 21</strong>
          <span style="font-size:.68rem;">ออนไลน์ 2–6 คน</span>
        </button>
        <button type="button" class="gh-tile gh-c0" id="ghMultiFrogBtn" style="flex-direction:column;align-items:flex-start;min-height:74px;padding:9px 9px;background:linear-gradient(135deg,#0F766E,#115E59);">
          <span class="gh-ico" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg></span>
          <strong style="font-size:.82rem;">กบดำกบแดง</strong>
          <span style="font-size:.68rem;">ออนไลน์ 2–4 คน</span>
        </button>
        <button type="button" class="gh-tile gh-c0" id="ghMultiSnakeBtn" style="flex-direction:column;align-items:flex-start;min-height:74px;padding:9px 9px;background:linear-gradient(135deg,#1D4ED8,#1E3A8A);">
          <span class="gh-ico" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/></svg></span>
          <strong style="font-size:.82rem;">บันไดงู</strong>
          <span style="font-size:.68rem;">ออนไลน์ 2–4 คน</span>
        </button>
      </div>
      <div style="font-size:.76rem;font-weight:800;color:#333;margin:0 0 6px;">🎮 เล่นเดี่ยว / ฝึกกับ AI &amp; กิจกรรมสนุกๆ</div>
      <div class="gh-grid">
        <button type="button" class="gh-tile gh-c1" id="ghBjBtn">
          <strong>🃏 ไพ่ 21 แต้ม</strong>
          <span>แข่งแต้ม AI • เก็บ ⭐ ดาว</span>
        </button>
        <button type="button" class="gh-tile gh-c2" id="ghFrogBtn">
          <strong>🐸 กบดำกบแดง</strong>
          <span>จับคู่ความจำ 6 คู่ไวๆ</span>
        </button>
        <button type="button" class="gh-tile gh-c3" id="ghBingoBtn">
          <strong>🎲 บิงโกทายชื่อ</strong>
          <span>ทายชื่อเล่นเพื่อน 3×3</span>
        </button>
        <button type="button" class="gh-tile gh-c4" id="ghSiamBtn">
          <strong>🎋 เซียมซีรุ่น 35</strong>
          <span>เช็กดวงฮาๆ ประจำวัน</span>
        </button>
        <button type="button" class="gh-tile gh-c5" id="ghAwardBtn">
          <strong>🏆 สุ่มฉายาเพื่อน</strong>
          <span>รางวัลเชิงบวกแชร์แซว</span>
        </button>
        <button type="button" class="gh-tile gh-c6" id="ghCapBtn">
          <strong>💌 AI แต่งคำพูด</strong>
          <span>คิดแคปชัน/อวยพรฟรี</span>
        </button>
        <button type="button" class="gh-tile gh-c8" id="ghSnakeBtn">
          <strong>🐍 บันไดงู ฉ.ส. 35</strong>
          <span>ทอยลูกเต๋า 2–4 คน</span>
        </button>
        <button type="button" class="gh-tile gh-c9" id="ghWheelBtn">
          <strong>🎡 วงล้อสุ่มมหาสนุก</strong>
          <span>หมุนสุ่มกิจกรรม/13 ห้อง</span>
        </button>
        <button type="button" class="gh-tile gh-c7" id="ghLottoBtn">
          <div>
            <strong>🎱 สุ่มเลขมงคล &amp; สถิติงวดหน้า (2 / 3 / 6 ตัว)</strong><br/>
            <span>จำลองความน่าจะเป็นจากสถิติย้อนหลัง • เพื่อความบันเทิง</span>
          </div>
          <strong style="font-size:1.15rem;flex:0 0 auto;">›</strong>
        </button>
      </div>
    </section>`;
}

export function bindGameHubCard(ctx) {
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  on('ghMultiBtn', () => openMultiCardLobby(ctx, '', 'blackjack21'));
  on('ghMultiFrogBtn', () => openMultiCardLobby(ctx, '', 'frog'));
  on('ghMultiSnakeBtn', () => openMultiCardLobby(ctx, '', 'snakes'));
  on('ghBjBtn', () => openBlackjack21Modal(ctx));
  on('ghFrogBtn', () => openFrogBlackRedModal(ctx));
  on('ghBingoBtn', () => ctx.openBingo?.());
  on('ghSiamBtn', () => openSiamSiModal(ctx, false));
  on('ghAwardBtn', () => openFriendAwardModal(ctx));
  on('ghCapBtn', () => openCaptionAiModal(ctx));
  on('ghSnakeBtn', () => openSnakesGameModal(ctx));
  on('ghWheelBtn', () => openSpinWheelModal(ctx));
  on('ghLottoBtn', () => openLottoFunModal(ctx));
}
