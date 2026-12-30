/**
 * ฉ.ส. 35 — "6 อันดับขาประจำ" เพื่อนที่เข้าแอพบ่อยที่สุดในรอบ 30 วัน (supabase/regulars.sql)
 * เซิร์ฟเวอร์เป็นผู้นับและตัดประธาน กรรมการ ตัวแทนห้องออก ส่งมาเฉพาะ 6 อันดับแรกกับจำนวนของตัวเอง
 * ห้ามแสดงว่าใครมาน้อย หรือใครเข้าล่าสุดเมื่อไร
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง styles.css เก่าจะได้แสดงถูกต้อง
 */
import { IS_DEMO, callServer } from './store.js';
import { facePic } from './account.js';

const GAP = 60 * 60000; // ตรงกับที่เซิร์ฟเวอร์นับ: ห่างกัน 1 ชั่วโมงเป็นครั้งใหม่
const MEDALS = ['🥇', '🥈', '🥉', '🏅', '🏅', '🏅'];

let data = IS_DEMO
  ? { staff: true, top: [['p-102', 21], ['p-502', 17], ['p-1202', 14]].map(([id, n]) => ({ id, n })) }
  : null; // { top: [{ id, n }], mine, staff, hidden } อยู่ในหน่วยความจำเท่านั้น
let askedAt = 0;

/** รับคำตอบจากเซิร์ฟเวอร์ แล้วบอกจำนวนครั้งของเจ้าของเครื่องให้ป้ายรางวัล (js/badges.js) */
function accept(out) {
  data = out;
  document.dispatchEvent(new CustomEvent('chs35:visits', { detail: { mine: data.mine, staff: data.staff, hidden: data.hidden } }));
}

function mineHtml() {
  if (data.staff) return '';
  const button = (act, label) => `<button type="button" class="btn btn-outline btn-sm" data-regular="${act}" style="flex:0 0 auto;min-height:44px;">${label}</button>`;
  return `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px;">
      <span style="flex:1 1 170px;">${data.hidden ? 'คุณเลือกไม่ขึ้นอันดับอยู่ค่ะ' : `คุณเข้ามาแล้ว <strong>${Number(data.mine)} ครั้ง</strong> ขอบคุณที่แวะมานะคะ`}</span>
      ${data.hidden ? button('show', 'ร่วมขึ้นอันดับ') : button('hide', 'ไม่โชว์ชื่อฉัน')}
    </div>`;
}

function html({ trusted, state, me, esc, roomCode }) {
  if (!trusted || !data) return '';
  const top = data.top.map((t) => ({ n: Number(t.n), p: state.profiles.find((p) => p.id === t.id) })).filter((t) => t.p);
  return `<section id="sec-regulars" class="card" aria-label="6 อันดับขาประจำ" style="margin:0 0 18px;padding:16px 14px;scroll-margin-top:130px;">
      <h2 style="margin:0;font-size:1.2rem;line-height:1.35;color:var(--navy);">🌟 6 อันดับขาประจำ</h2>
      <p style="margin:0 0 12px;font-size:0.95rem;line-height:1.45;">เพื่อนที่แวะมาบ่อยที่สุดในรอบ 30 วัน</p>
      ${
        top.length
          ? `<ol style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 8px;">
        ${top
          .map(
            ({ p, n }, i) => `<li data-regular-rank="${i + 1}" style="display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;padding:10px 4px;border-radius:16px;text-align:center;color:#132038;background:${i < 3 ? '#FFF6DC' : '#F3F6FC'};border:2px solid ${p.id === me.id ? '#D62828' : i < 3 ? '#E8C25A' : '#D5DEEE'};">
            <span style="font-weight:700;font-size:1rem;"><span aria-hidden="true">${MEDALS[i]}</span> ที่ ${i + 1}</span>
            ${facePic(p, esc, 60)}
            <strong style="max-width:100%;overflow-wrap:anywhere;line-height:1.3;">${esc(p.nickname)}</strong>
            <span style="font-size:0.9rem;line-height:1.3;">${esc(Number(p.roomId) ? roomCode(p.roomId) : 'ยังหาห้องอยู่')}</span>
            <span style="font-size:0.95rem;font-weight:700;color:#B51D1D;">${n} ครั้ง</span>
          </li>`
          )
          .join('')}
      </ol>`
          : '<p style="margin:0;font-weight:600;">เริ่มนับแล้ว รอเพื่อนคนแรกอยู่ค่ะ</p>'
      }
      ${mineHtml()}
      <p style="margin:10px 0 0;font-size:0.88rem;line-height:1.45;">เข้าห่างกันเกิน 1 ชั่วโมงนับเป็น 1 ครั้ง ไม่นับประธาน กรรมการ และตัวแทนห้อง</p>
    </section>`;
}

export const renderRegulars = (ctx) => `<div id="regularsSlot">${html(ctx)}</div>`;

/** วาดเฉพาะช่องนี้ ไม่วาดทั้งหน้าใหม่ */
function redraw(makeCtx) {
  const slot = document.getElementById('regularsSlot');
  if (!slot) return;
  slot.innerHTML = html(makeCtx());
  wire(makeCtx);
}

function wire(makeCtx) {
  document.querySelectorAll('[data-regular]').forEach((b) => {
    b.onclick = async () => {
      b.disabled = true;
      const act = b.dataset.regular;
      try {
        accept(await callServer('chs35_visit', { p_act: act }));
        redraw(makeCtx);
        makeCtx().toast(act === 'hide' ? 'เอาชื่อของคุณออกจากอันดับแล้วค่ะ' : 'กลับมาร่วมขึ้นอันดับแล้วค่ะ');
      } catch {
        b.disabled = false;
        makeCtx().toast('ยังบันทึกไม่ได้ กรุณาลองใหม่อีกครั้งค่ะ');
      }
    };
  });
}

/** เรียกทุกครั้งที่วาดหน้าแรก แต่ติดต่อเซิร์ฟเวอร์ไม่เกินชั่วโมงละครั้ง */
export function bindRegulars(makeCtx) {
  wire(makeCtx);
  if (IS_DEMO || document.hidden || !makeCtx().trusted || Date.now() - askedAt < GAP) return;
  askedAt = Date.now();
  callServer('chs35_visit', {}).then(
    (out) => {
      accept(out);
      redraw(makeCtx);
    },
    () => (askedAt = Date.now() - GAP + 5 * 60000) // เซิร์ฟเวอร์ยังไม่พร้อม: ไม่แสดงอะไรเลย ลองใหม่ได้ใน 5 นาที
  );
}
