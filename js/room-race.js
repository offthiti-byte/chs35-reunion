/**
 * ฉ.ส. 35 — "แข่งรวมพล 13 ห้อง" แถบห้องบนหน้าแรก บอกว่าแต่ละห้องมาแล้วกี่คน
 *
 * นับจากรายชื่อที่โหลดมาแล้ว ไม่เก็บอะไรเพิ่ม นับเฉพาะเพื่อนที่กรรมการยืนยันแล้ว
 * คนที่ยังจำห้องไม่ได้ไม่ถูกนับเป็นห้อง และไม่แสดงอันดับท้าย ห้องที่เหลือเรียงตามเลขห้องปกติ
 * สไตล์เฉพาะส่วนนี้อยู่ในไฟล์นี้ เครื่องที่ยังค้าง styles.css เก่าจะได้แสดงถูกต้อง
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
  if (!mine) return race.total ? 'ห้องไหนจะมาครบก่อนกัน มาช่วยเติมห้องของเรานะคะ' : 'มาเป็นคนแรกของห้องกันค่ะ';
  const { code } = mine.room;
  const n = mine.verifiedCount;
  if (!me.isVerified) return `พอกรรมการยืนยัน คุณจะเป็นคนที่ ${n + 1} ของห้อง ${code}`;
  if (n === race.max) return race.leaders.length > 1 ? `ห้อง ${code} ของคุณนำร่วมอยู่ ชวนอีกคนก็ขึ้นนำเลย` : `ห้อง ${code} ของคุณนำอยู่!`;
  const gap = race.max - n;
  return `ห้อง ${code} ของคุณมาแล้ว ${n} คน ${gap <= 5 ? `อีก ${gap} คนก็ทันห้องนำ` : 'ชวนมาอีกนะ'}`;
}

/** ข้อความชวนใน LINE มีแต่จำนวนคน ไม่มีชื่อเพื่อน เพราะส่งต่อออกนอกรุ่นได้ */
function shareText(race, mine, url) {
  return [
    '🏆 แข่งรวมพล 13 ห้อง ฉ.ส. 35',
    race.max ? `👑 ${leaderLabel(race)} มาแล้ว${race.leaders.length > 1 ? 'ห้องละ' : ''} ${race.max} คน` : '',
    mine && !race.leaders.includes(mine) ? `ห้อง ${mine.room.code} ของเรา${mine.verifiedCount ? `มาแล้ว ${mine.verifiedCount} คน` : 'รอคนแรกอยู่'}` : '',
    'เพื่อนๆ เข้ามาลงทะเบียน ช่วยกันเติมห้องของเรานะ',
    `👉 ${url}`
  ].filter(Boolean).join('\n');
}

let invite = '';

/** ปุ่มคัดลอก สำหรับคนที่เปิดบนคอม หรืออยากวางข้อความเองในกลุ่ม */
export function bindRoomRace(copyText) {
  const b = document.querySelector('[data-race-copy]');
  if (b) b.onclick = () => copyText(invite, 'คัดลอกข้อความชวนแล้ว นำไปวางในกลุ่ม LINE ได้เลยค่ะ');
}

/** ctx: { rows, me, esc, unlocked(roomId), url } */
export function renderRoomRace({ rows, me, esc, unlocked, url }) {
  const race = raceOf(rows);
  const mine = me.id === 'guest' ? null : rows.find((r) => Number(r.room.id) === Number(me.roomId));
  invite = shareText(race, mine, url);
  // ห้องนำ แล้วห้องของเจ้าของเครื่อง จึงเห็นได้โดยไม่ต้องปัด
  const ordered = [...race.leaders, ...(mine && !race.leaders.includes(mine) ? [mine] : []), ...rows.filter((r) => r !== mine && !race.leaders.includes(r))];
  return `
    <section id="sec-race" aria-label="แข่งรวมพล 13 ห้อง" style="scroll-margin-top:130px;">
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
        <div style="flex:1 1 260px;min-width:0;">
          <h2 style="margin:0;font-size:1.2rem;line-height:1.35;color:var(--navy);">🏆 แข่งรวมพล ${rows.length} ห้อง</h2>
          <p data-race-line style="margin:0;font-size:0.95rem;line-height:1.45;color:var(--ink);">${esc(myLine(race, mine, me))}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <a class="btn btn-line btn-sm" style="flex:0 0 auto;min-height:44px;" href="https://line.me/R/share?text=${encodeURIComponent(invite)}" target="_blank" rel="noopener">💬 ชวนเพื่อน</a>
          <button type="button" class="btn btn-outline btn-sm" data-race-copy style="flex:0 0 auto;min-height:44px;">📋 คัดลอกข้อความ</button>
        </div>
      </div>
      <div class="story-rings-strip" style="padding-top:22px;">
        ${ordered
          .map((r) => {
            const n = r.verifiedCount;
            const lead = race.leaders.includes(r);
            const own = r === mine;
            const pct = race.max ? Math.round((n / race.max) * 100) : 0;
            const ring = lead ? '#E0A100' : `conic-gradient(#D62828 ${pct}%, #C9D6EE ${pct}% 100%)`;
            return `
          <button type="button" class="story-ring-item" data-open-room="${Number(r.room.id)}" data-race-count="${n}" aria-label="ห้อง ${esc(r.room.code)} มาแล้ว ${n} คน${lead ? ' นำอยู่' : ''}${own ? ' ห้องของคุณ' : ''}">
            <div class="story-ring-outer" style="width:72px;height:72px;padding:5px;background:${ring};">
              ${lead ? '<span aria-hidden="true" style="position:absolute;top:-21px;left:50%;transform:translateX(-50%);font-size:1.5rem;line-height:1;">👑</span>' : ''}
              <div class="story-ring-inner" style="overflow:hidden;padding:0;">${renderRoomStudentAvatarSvg(r.room.id, 60)}</div>
            </div>
            <span style="font-family:var(--font-display);font-size:0.85rem;font-weight:700;line-height:1.3;${own ? 'background:#123370;color:#FFF;border-radius:999px;padding:0 8px;' : ''}">${unlocked(r.room.id) ? '' : '🔒 '}${esc(r.room.code)}</span>
            <span style="font-size:0.85rem;line-height:1.2;">${n ? `${n} คน` : 'รอคนแรก'}</span>
          </button>`;
          })
          .join('')}
      </div>
    </section>`;
}
