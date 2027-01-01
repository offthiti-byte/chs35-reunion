/**
 * ฉ.ส. 35 — "แข่งรวมพล 13 ห้อง" การ์ดเด่นสุดบนหน้าแรก (ทั้งคอมและมือถือ)
 *
 * นับจากรายชื่อที่โหลดมาแล้ว ไม่เก็บอะไรเพิ่ม นับเฉพาะเพื่อนที่กรรมการยืนยันแล้ว
 * แสดงครบทั้ง 13 ห้องเป็นปุ่มกดเข้าห้องง่ายๆ 1 แตะ (ไม่ต้องปัดหา) พร้อมอันดับและแถบพลังรวมพล
 */
import { renderRoomStudentAvatarSvg } from './room-avatars.js';

/** rows = roomRows จาก getClassDashboardStats; ห้องที่คนเท่ากันได้มงกุฎร่วมกัน */
export function raceOf(rows) {
  const max = Math.max(0, ...rows.map((r) => r.verifiedCount));
  const leaders = max ? rows.filter((r) => r.verifiedCount === max) : [];
  return {
    max,
    leaders,
    total: rows.reduce((s, r) => s + r.verifiedCount, 0)
  };
}

export const leaderLabel = ({ leaders }) =>
  !leaders.length ? 'รอห้องแรก' : leaders.length > 2 ? `นำร่วมกัน ${leaders.length} ห้อง` : leaders.map((r) => r.room.code).join(' และ ');

function myLine(race, mine, me) {
  if (!mine) return race.total ? `กลับมารายงานตัวแล้ว ${race.total} คน — กดห้องของคุณเพื่อเช็กชื่อได้เลย!` : 'มาเป็นคนแรกของห้องกันค่ะ';
  const { code } = mine.room;
  const n = mine.verifiedCount;
  if (!me.isVerified) return `พอกรรมการยืนยัน คุณจะเป็นคนที่ ${n + 1} ของห้อง ${code}`;
  if (n === race.max && race.max > 0) return race.leaders.length > 1 ? `ห้อง ${code} นำร่วมอยู่! ชวนอีกคนขึ้นที่ 1 เดี่ยวเลย` : `ห้อง ${code} ครองที่ 1 อยู่!`;
  const gap = race.max - n;
  return `ห้อง ${code} มาแล้ว ${n} คน ${gap <= 5 ? `อีก ${gap} คนทันที่ 1 แล้ว!` : 'กดชวนเพื่อนมาเติมห้องกัน'}`;
}

/** ข้อความชวนใน LINE มีแต่จำนวนคน ไม่มีชื่อเพื่อน เพราะส่งต่อออกนอกรุ่นได้ */
function shareText(race, mine, url) {
  return [
    '🏆 แข่งรวมพล 13 ห้อง ฉ.ส. 35',
    race.max ? `👑 ${leaderLabel(race)} มาแล้ว${race.leaders.length > 1 ? 'ห้องละ' : ''} ${race.max} คน` : '',
    mine && !race.leaders.includes(mine) ? `ห้อง ${mine.room.code} ของเรา${mine.verifiedCount ? `มาแล้ว ${mine.verifiedCount} คน` : 'รอคนแรกอยู่'}` : '',
    'เพื่อนๆ เข้ามากดเข้าห้องของตัวเอง ช่วยกันเติมห้องให้ขึ้นที่ 1 นะ!',
    `👉 ${url}`
  ].filter(Boolean).join('\n');
}

const CSS = `
.rr-spot{position:relative;background:linear-gradient(155deg,#FFD670 0%,#FFF8DF 48%,#C6F135 100%) !important;border:3px solid #111 !important;border-radius:26px !important;box-shadow:6px 6px 0 #111 !important;padding:16px !important;display:flex;flex-direction:column;gap:12px;color:#111;min-width:0;max-width:100%;box-sizing:border-box}
.rr-badge{position:absolute;top:-12px;right:14px;background:#FF2E63;color:#FFF;border:2px solid #111;border-radius:999px;padding:3px 12px;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:.76rem;letter-spacing:.04em;transform:rotate(3deg);box-shadow:2px 2px 0 #111}
.rr-head{display:flex;flex-direction:column;gap:4px}
.rr-head h2{margin:0;font-family:'Sriracha','Mitr',cursive !important;font-size:clamp(1.38rem,5vw,1.72rem);line-height:1.18;color:#111 !important;text-shadow:2px 2px 0 #FFF}
.rr-sub{margin:0;font-size:.92rem;font-weight:700;line-height:1.4;color:#111}
.rr-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:2px}
.rr-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;background:#111;color:#C6F135;font-family:'Space Grotesk','Mitr',sans-serif;font-size:.78rem;font-weight:700;border:1.5px solid #111}
.rr-chip.lead{background:#FFF;color:#111;box-shadow:2px 2px 0 #111}
.rr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;width:100%;min-width:0}
.rr-btn{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 5px 8px;border-radius:16px;background:#FFF;border:2px solid #111;box-shadow:3px 3px 0 #111;cursor:pointer;color:#111;text-align:center;transition:transform .12s ease,box-shadow .12s ease;min-width:0;font-family:var(--font-body)}
.rr-btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
.rr-btn.is-lead{background:#FFF3B0;border-color:#111;box-shadow:3px 3px 0 #FF2E63}
.rr-btn.is-mine{background:#70D6FF;border-color:#111}
.rr-btn.is-lead.is-mine{background:linear-gradient(155deg,#FFF3B0,#70D6FF)}
.rr-rank{position:absolute;top:-7px;left:-4px;background:#111;color:#C6F135;border:1.5px solid #111;border-radius:999px;padding:1px 6px;font-family:'Space Grotesk',sans-serif;font-size:.66rem;font-weight:800;line-height:1.2}
.rr-rank.top1{background:#FF2E63;color:#FFF}
.rr-ava{width:44px;height:44px;border-radius:50%;overflow:hidden;border:2px solid #111;background:#F8F6F0;flex:0 0 auto;display:grid;place-items:center}
.rr-code{font-family:'Space Grotesk','Mitr',sans-serif;font-size:.82rem;font-weight:700;line-height:1.2;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.rr-cnt{font-size:.76rem;font-weight:700;color:#222;line-height:1.2}
.rr-bar{width:84%;height:6px;border-radius:999px;background:rgba(17,17,17,.14);border:1px solid #111;overflow:hidden;margin-top:1px}
.rr-bar i{display:block;height:100%;background:#16A34A;border-radius:999px}
.rr-btn.is-lead .rr-bar i{background:#FF2E63}
.rr-foot{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}
.rr-foot .btn{flex:1 1 130px;min-height:42px;white-space:nowrap;font-size:.88rem}
@media (max-width:420px){
  .rr-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
  .rr-ava{width:38px;height:38px}
  .rr-btn{padding:8px 3px 7px}
  .rr-code{font-size:.78rem}
}
`;

function ensureCss() {
  if (!document.getElementById('roomRaceSpotCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="roomRaceSpotCss">${CSS}</style>`);
  }
}

let invite = '';

/** ปุ่มคัดลอก สำหรับคนที่เปิดบนคอม หรืออยากวางข้อความเองในกลุ่ม */
export function bindRoomRace(copyText) {
  const b = document.querySelector('[data-race-copy]');
  if (b) b.onclick = () => copyText(invite, 'คัดลอกข้อความชวนแล้ว นำไปวางในกลุ่ม LINE ได้เลยค่ะ');
}

/** ctx: { rows, me, esc, unlocked(roomId), url } */
export function renderRoomRace({ rows, me, esc, unlocked, url }) {
  ensureCss();
  const race = raceOf(rows);
  const mine = me.id === 'guest' ? null : rows.find((r) => Number(r.room.id) === Number(me.roomId));
  invite = shareText(race, mine, url);

  // เรียงอันดับตามจำนวนคนยืนยันแล้ว (ห้องนำอยู่หน้าสุด ตามด้วยห้องตัวเองถ้ายังไม่ได้นำ แล้วเรียงตามยอด/เลขห้อง)
  const ranked = [...rows].sort((a, b) => b.verifiedCount - a.verifiedCount || a.room.id - b.room.id);
  const rankMap = new Map();
  let lastN = -1, lastRank = 0;
  ranked.forEach((r, idx) => {
    if (r.verifiedCount !== lastN) {
      lastRank = idx + 1;
      lastN = r.verifiedCount;
    }
    rankMap.set(r.room.id, lastRank);
  });
  const ordered = [
    ...race.leaders,
    ...(mine && !race.leaders.includes(mine) ? [mine] : []),
    ...ranked.filter((r) => r !== mine && !race.leaders.includes(r))
  ];

  return `
    <section id="sec-race" class="rr-spot" aria-label="แข่งรวมพล ${rows.length} ห้อง" style="scroll-margin-top:130px;">
      <span class="rr-badge">TOP RACE</span>
      <div class="rr-head">
        <h2>🏆 แข่งรวมพล ${rows.length} ห้อง</h2>
        <p data-race-line class="rr-sub">${esc(myLine(race, mine, me))}</p>
        <div class="rr-meta">
          <span class="rr-chip">รวม ${race.total} คนยืนยันแล้ว</span>
          <span class="rr-chip lead">👑 นำอยู่: ${esc(leaderLabel(race))}${race.max ? ` (${race.max})` : ''}</span>
        </div>
      </div>
      <div class="rr-grid" role="list" aria-label="กดเลือกห้องเพื่อเข้าห้องแชทและทำเนียบ">
        ${ordered
          .map((r) => {
            const n = r.verifiedCount;
            const lead = race.leaders.includes(r);
            const own = r === mine;
            const rank = rankMap.get(r.room.id) || 1;
            const pct = race.max ? Math.max(n ? 12 : 0, Math.round((n / race.max) * 100)) : 0;
            const lock = unlocked(r.room.id) ? '' : '🔒 ';
            const shortCode = r.room.code === 'เพื่อนเก่า ม.ต้น' ? 'ม.ต้น' : r.room.code;
            return `
          <button type="button" role="listitem" class="rr-btn${lead ? ' is-lead' : ''}${own ? ' is-mine' : ''}" data-open-room="${Number(r.room.id)}" data-race-count="${n}" aria-label="เข้าห้อง ${esc(r.room.code)} มาแล้ว ${n} คน${lead ? ' นำอยู่' : ''}${own ? ' ห้องของคุณ' : ''}">
            <span class="rr-rank${lead ? ' top1' : ''}">${lead ? '👑 #1' : `#${rank}`}</span>
            <span class="rr-ava">${renderRoomStudentAvatarSvg(r.room.id, 40)}</span>
            <span class="rr-code">${lock}${esc(shortCode)}</span>
            <span class="rr-cnt">${n ? `${n} คน` : 'รอคนแรก'}${own ? ' • ห้องเรา' : ''}</span>
            <span class="rr-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
          </button>`;
          })
          .join('')}
      </div>
      <div class="rr-foot">
        <a class="btn btn-line btn-sm" href="https://line.me/R/share?text=${encodeURIComponent(invite)}" target="_blank" rel="noopener">💬 ชวนเพื่อนเติมห้อง</a>
        <button type="button" class="btn btn-outline btn-sm" data-race-copy>📋 คัดลอกข้อความ</button>
      </div>
    </section>`;
}
