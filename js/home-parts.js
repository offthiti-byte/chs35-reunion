/**
 * ชิ้นส่วนที่ทำให้หน้าแรกสั้น: เนื้อหายาวพับไว้ แตะแล้วกางออก
 * ทุกอย่างยังอยู่ในหน้าเดิม ปุ่มข้างในจึงทำงานเหมือนเดิม และจำไว้ว่าเปิดอันไหนอยู่เมื่อหน้าถูกวาดใหม่
 */
import { icon } from './icons.js';

const open = new Set();

/** แถวพับ: ไอคอน ชื่อ คำอธิบายสั้น แตะเพื่อกาง */
export const fold = ({ id, ico, tone, title, sub, body }) => `
      <details class="fold" id="${id}" data-fold="${id}" style="--tone:${tone};scroll-margin-top:120px;" ${open.has(id) ? 'open' : ''}>
        <summary style="display:flex;align-items:center;gap:14px;cursor:pointer;">
          <span class="fold-ico" style="color:${tone};">${icon(ico, 25)}</span>
          <span style="flex:1;min-width:0;"><strong style="display:block;">${title}</strong><small>${sub}</small></span>
          <span class="fold-arrow" aria-hidden="true">›</span>
        </summary>
        <div class="fold-body">${body}</div>
      </details>`;

/** ข้อความหรือปุ่มรองที่ซ่อนไว้หลังคำว่า "ดูเพิ่ม" */
export const more = (id, label, body) => `
            <details class="more" data-fold="${id}" ${open.has(id) ? 'open' : ''}>
              <summary style="cursor:pointer;">${label}</summary>
              <div style="padding-top:10px;">${body}</div>
            </details>`;

export function bindFolds() {
  document.querySelectorAll('#appMain [data-fold]').forEach((d) => {
    d.ontoggle = () => (d.open ? open.add(d.dataset.fold) : open.delete(d.dataset.fold));
  });
}

/** จำว่าให้กางไว้ เรียกก่อนวาดหน้า */
export const keepOpen = (id) => open.add(id);
