/**
 * ฉ.ส. 35 — ปุ่ม "เข้ากลุ่ม LINE ห้อง" บนหน้าแรก แต่ละห้องมีกลุ่มของตัวเอง (ไม่มีกลุ่มรวมทั้งรุ่น)
 * เซิร์ฟเวอร์ตัดลิงก์ออกก่อนส่งให้เครื่องที่ยังไม่ผ่านการยืนยันและเพื่อนห้องอื่น (chs35_view) หน้านี้จึงไม่มีลิงก์ให้แสดงตั้งแต่แรก
 */
export const LINK_HELP = 'ลิงก์นี้ไม่ใช่ลิงก์เชิญเข้ากลุ่ม LINE ค่ะ ลิงก์ต้องมี line.me และ /ti/g/';

/** ดึงลิงก์เชิญจากข้อความที่วาง (LINE มักคัดลอกคำเชิญมาทั้งข้อความ) คืน '' ถ้าไม่ใช่ลิงก์กลุ่ม LINE กันลิงก์ปลอมที่หน้าตาคล้ายกัน */
export function inviteLink(text) {
  const m = String(text || '').match(/(?:^|\s)(https:\/\/line\.me\/(?:R\/)?ti\/g2?\/[A-Za-z0-9_-]{6,100})(?=$|[\s?#])/);
  return m ? m[1] : '';
}

/** room = ห้องของเจ้าของเครื่อง, canEdit = ประธาน กรรมการ หรือตัวแทนห้องนี้ */
export function renderLineGroup({ room, canEdit, esc }) {
  if (!room || (!room.lineGroupUrl && !canEdit)) return '';
  const code = esc(room.code);
  const text = room.lineGroupUrl
    ? `<strong style="display:block;font-size:1.05rem;line-height:1.4;">กลุ่ม LINE ห้อง ${code}</strong>
        <span style="font-size:0.92rem;line-height:1.45;">เฉพาะเพื่อนในห้องที่ยืนยันแล้ว อย่าส่งลิงก์ต่อให้คนนอกนะคะ</span>`
    : `<strong style="display:block;font-size:1.05rem;line-height:1.4;">ห้อง ${code} ยังไม่มีลิงก์กลุ่ม LINE</strong>
        <span style="font-size:0.92rem;line-height:1.45;">ใส่ครั้งเดียว เพื่อนในห้องกดเข้ากลุ่มได้เลย (เห็นเฉพาะผู้ดูแล)</span>`;
  return `
    <section id="sec-line" class="card" aria-label="กลุ่ม LINE ห้อง ${code}" style="margin:0 0 18px;padding:14px;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;">
      <div style="flex:1 1 220px;min-width:0;">${text}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${room.lineGroupUrl ? `<a class="btn btn-line" id="lineJoin" href="${esc(room.lineGroupUrl)}" target="_blank" rel="noopener noreferrer" style="min-height:48px;">💬 เข้ากลุ่ม LINE ห้อง</a>` : ''}
        ${canEdit ? `<button type="button" class="btn btn-outline" data-line-edit="${Number(room.id)}" style="min-height:48px;">${room.lineGroupUrl ? 'เปลี่ยนลิงก์' : 'ใส่ลิงก์กลุ่ม'}</button>` : ''}
      </div>
    </section>`;
}
