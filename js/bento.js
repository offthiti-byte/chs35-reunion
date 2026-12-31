/** กล่องบนหน้าแรกแบบ Bento Grid แต่ละกล่องแตะแล้วไปหน้านั้น ขนาดสำคัญอยู่ในตัวเอง เผื่อเครื่องที่ยังเก็บ css เก่าไว้ */
import { icon } from './icons.js';
import { renderRoomStudentAvatarSvg } from './room-avatars.js';

/** size: 's' ครึ่งแถว, 'w' เต็มแถว; art = ภาพประกอบมุมขวาล่าง */
export const tile = ({ go, ico, title, line, tone, size = 's', art = '' }) => `
        <button type="button" class="tile tile-${size}" data-go="${go}" style="--tone:${tone};position:relative;overflow:hidden;min-width:0;min-height:148px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:10px;padding:16px;border-radius:26px;font:inherit;text-align:left;cursor:pointer;">
          <span class="tile-ico" style="display:grid;place-items:center;width:46px;height:46px;border-radius:15px;">${icon(ico, 24)}</span>
          <span style="min-width:0;max-width:100%;"><strong style="display:block;font-size:1.08rem;line-height:1.35;">${title}</strong><small style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:0.9rem;line-height:1.45;overflow-wrap:anywhere;">${line}</small></span>
          ${art ? `<span class="tile-art" aria-hidden="true" style="position:absolute;top:14px;right:12px;display:flex;">${art}</span>` : ''}
        </button>`;

/** หน้าเพื่อนซ้อนกัน ใช้ในกล่องหนังสือรุ่น */
export const stack = (faces) => faces.map((f, i) => `<span style="display:block;margin-left:${i ? -14 : 0}px;">${f}</span>`).join('');

const art = (body) => `<svg width="74" height="58" viewBox="0 0 74 58" fill="none">${body}</svg>`;
const bar = (x, h, d) => `<rect class="eq" x="${x}" y="${54 - h}" width="8" height="${h}" rx="4" fill="#8B5CF6" style="animation-delay:-${d}s"/>`;
/** ภาพประกอบเล็กในกล่อง วาดด้วยโค้ด ไม่ต้องโหลดรูป */
export const ART = {
  yearbook: stack([1, 2, 3].map((id) => renderRoomStudentAvatarSvg(id, 40))),
  photos: art('<g transform="rotate(-10 26 30)"><rect x="8" y="9" width="32" height="38" rx="5" fill="#FFF" stroke="#E9B8F0" stroke-width="1.5"/><rect x="12" y="13" width="24" height="22" rx="3" fill="#F5C6FA"/><circle cx="24" cy="22" r="5" fill="#FFF"/><path d="M14 35c2-8 18-8 20 0Z" fill="#FFF"/></g><g transform="rotate(9 50 30)"><rect x="34" y="8" width="32" height="38" rx="5" fill="#FFF" stroke="#E9B8F0" stroke-width="1.5"/><rect x="38" y="12" width="24" height="22" rx="3" fill="#BAE0FF"/><circle cx="56" cy="18" r="3" fill="#FDE047"/><path d="m38 34 8-11 6 7 3-4 7 8Z" fill="#34D399"/></g>'),
  songs: art([[10, 20, 0], [24, 38, 0.5], [38, 28, 0.9], [52, 44, 0.3]].map((v) => bar(...v)).join('')),
  game: art('<rect x="12" y="4" width="50" height="38" rx="16" fill="#F472B6"/><path d="m28 40-4 13 14-12Z" fill="#F472B6"/><path d="M31.500 18.500a5.500 5.500 0 1 1 7.500 5c-1.700.8-2 1.600-2 3.200M37 33h.01" stroke="#FFF" stroke-width="4" stroke-linecap="round"/>'),
  shops: art('<path d="M12 24h50v26a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" fill="#D1FAE5"/><rect x="20" y="32" width="14" height="22" rx="2" fill="#10B981"/><rect x="40" y="32" width="15" height="11" rx="2" fill="#FFF"/><path d="M14 8h46l6 16a7 7 0 0 1-13 1 7.500 7.500 0 0 1-13 0 7.500 7.500 0 0 1-13 0A7.500 7.500 0 0 1 8 24Z" fill="#34D399"/><path d="M27 8h10l3 17a7.500 7.500 0 0 1-13 0Z" fill="#FFF"/>'),
  lost: stack([5].map((id) => renderRoomStudentAvatarSvg(id, 54)))
};
