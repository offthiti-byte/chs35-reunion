/**
 * ฉ.ส. 35 — ชุดการ์ตูนแทนตัวเพื่อน (วาดเอง)
 * เลือกแล้วเก็บเป็นลิงก์สั้น ๆ ในช่องรูปปัจจุบัน จึงไปโผล่ทุกที่ที่เคยเป็นรูปโปรไฟล์ และไม่เพิ่มน้ำหนักข้อมูล
 * แก้หรือเพิ่มตัวการ์ตูนแล้วรัน: node scripts/make-avatars.mjs เพื่อสร้างไฟล์ใน public/avatars
 */
const BASE = 'https://offthiti-byte.github.io/chs35-reunion/public/avatars/';
const SKIN = '#FBD0AE';
const INK = '#1E1B4B';

const legs = (color, shoe) => [['', 49], [' b', 71]].map(([c, x]) => `<g class="hs-leg${c}"><path d="M${x} 128V145" stroke="${color}" stroke-width="9" stroke-linecap="round"/><path d="M${x - 1} 147h8" stroke="${shoe}" stroke-width="8" stroke-linecap="round"/></g>`).join('');
const body = (fill, line = '#FFF') => `<rect x="32" y="66" width="56" height="70" rx="22" fill="${fill}" stroke="${line}" stroke-width="2.5"/>`;
const arms = (color) => `<path d="M35 86 L20 108" stroke="${color}" stroke-width="11" stroke-linecap="round"/><path class="hs-arm" d="M86 84 L110 56" stroke="${color}" stroke-width="11" stroke-linecap="round"/>`;
const head = (fill, r = 27) => `<circle cx="60" cy="38" r="${r}" fill="${fill}"/>`;
const eyes = '<g class="hs-eyes"><circle cx="51" cy="36" r="3.6" fill="#1E1B4B"/><circle cx="69" cy="36" r="3.6" fill="#1E1B4B"/><circle cx="52.2" cy="34.8" r="1.2" fill="#FFF"/><circle cx="70.2" cy="34.8" r="1.2" fill="#FFF"/></g>';
const cheeks = '<circle cx="42" cy="46" r="4.5" fill="#FB7185" opacity=".5"/><circle cx="78" cy="46" r="4.5" fill="#FB7185" opacity=".5"/>';
const mouth = (y = 49) => `<path class="hs-smile" d="M51 ${y} Q60 ${y + 10} 69 ${y}" fill="none" stroke="#BE123C" stroke-width="3" stroke-linecap="round"/><ellipse class="hs-talk" cx="60" cy="${y + 3}" rx="6.5" ry="6" fill="#B91C1C"/>`;
const muzzle = (fill, nose = INK) => `<ellipse cx="60" cy="49" rx="15" ry="11" fill="${fill}"/><ellipse cx="60" cy="43" rx="4.5" ry="3" fill="${nose}"/>`;
const belly = (fill) => `<ellipse cx="60" cy="106" rx="18" ry="22" fill="${fill}"/>`;
const flower = (x, y, c, s = 5) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + s * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(y + s * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="${s * 0.8}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${s * 0.6}" fill="#FDE047"/>`;
/** คน: ผมด้านหลัง ตัว หัว ผมด้านหน้า */
const person = ({ back = '', dress, trim = '', front, leg = SKIN, shoe = INK, face = eyes }) => legs(leg, shoe) + back + body(dress) + trim + arms(SKIN) + head(SKIN) + cheeks + front + face + mouth();
const animal = ({ fur, ears, tummy, extra = '', snout = '', shoe, behind = '', y = 50 }) => legs(fur, shoe || fur) + behind + body(fur, INK) + belly(tummy) + arms(fur) + ears + head(fur, 29) + cheeks + snout + eyes + mouth(y) + extra;

export const AVATARS = [
  { id: 'student', name: 'เด็ก ฉ.ส. ไม่มีวันแก่', bg: '#DBEAFE', art: person({
    back: '<path d="M30 40Q28 8 60 8T90 40V56Q90 62 82 62H38Q30 62 30 56Z" fill="#292524"/>', dress: '#FFF',
    trim: '<path d="M33 104H87V118Q87 136 66 136H54Q33 136 33 118Z" fill="#1E3A8A"/><path d="M46 67L60 84L74 67" fill="none" stroke="#CBD5E1" stroke-width="3"/><path d="M60 80L49 90V76ZM60 80L71 90V76Z" fill="#1E3A8A"/>',
    front: '<path d="M33 34Q34 12 60 12T87 34Q74 22 60 23T33 34Z" fill="#292524"/>' }) },
  { id: 'shades', name: 'แว่นดำ จำใครไม่ได้', bg: '#FCE7F3', art: person({
    back: '<path d="M31 42Q24 6 60 7T89 42L94 74Q80 82 74 60H46Q40 82 26 74Z" fill="#7C2D12"/>', dress: '#EC4899', trim: '<path d="M44 68Q60 88 76 68" fill="none" stroke="#FDE047" stroke-width="5" stroke-dasharray="1 7" stroke-linecap="round"/>',
    front: '<path d="M33 34Q36 10 62 12T87 34Q72 28 64 20Q52 32 33 34Z" fill="#7C2D12"/>',
    face: '<path d="M36 31H84" stroke="#0F172A" stroke-width="3"/><rect x="39" y="29" width="19" height="14" rx="6" fill="#0F172A"/><rect x="62" y="29" width="19" height="14" rx="6" fill="#0F172A"/><path d="M43 33l5 0M66 33l5 0" stroke="#FFF" stroke-width="2.5" stroke-linecap="round"/>' }) },
  { id: 'curly', name: 'ผมฟู อยู่สบาย', bg: '#FEF3C7', art: person({
    back: [[36, 22], [48, 10], [62, 6], [76, 12], [86, 24], [90, 40], [86, 54], [30, 38], [34, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#57342A"/>`).join(''), dress: '#F59E0B',
    trim: '<path d="M34 96H86M34 112H86" stroke="#FFF" stroke-width="5"/>', front: '<circle cx="46" cy="16" r="9" fill="#57342A"/><circle cx="60" cy="13" r="9" fill="#57342A"/><circle cx="74" cy="17" r="9" fill="#57342A"/>' }) },
  { id: 'merit', name: 'คุณนายสายบุญ', bg: '#FFE4E6', art: person({
    back: '<circle cx="60" cy="4" r="13" fill="#1C1917"/>', dress: '#B91C1C',
    trim: '<path d="M40 70L84 118" stroke="#FACC15" stroke-width="12"/><path d="M33 116H87" stroke="#FACC15" stroke-width="5"/>',
    front: `<path d="M32 40Q30 10 60 10T88 40Q82 20 60 20T32 40Z" fill="#1C1917"/>${flower(78, 8, '#FFF')}` }) },
  { id: 'dance', name: 'ขาแดนซ์ยุค 90', bg: '#EDE9FE', art: person({
    back: '<path d="M78 14Q104 -6 106 28Q100 44 90 30Z" fill="#A16207"/><path d="M31 40Q28 8 60 8T89 40Z" fill="#A16207"/>', dress: '#8B5CF6', leg: '#22D3EE', shoe: '#FFF',
    trim: '<path d="M34 92L48 80L60 94L72 80L86 92" fill="none" stroke="#A3E635" stroke-width="6" stroke-linejoin="round"/>',
    front: '<path d="M33 32Q38 11 60 11T87 32Z" fill="#A16207"/><path d="M34 27Q60 17 86 27" fill="none" stroke="#F43F5E" stroke-width="7"/><circle cx="33" cy="52" r="4" fill="#A3E635"/><circle cx="87" cy="52" r="4" fill="#A3E635"/>' }) },
  { id: 'chef', name: 'แม่ครัวใหญ่ ชิมหมดหม้อ', bg: '#D1FAE5', art: person({
    back: '<path d="M32 42Q30 14 60 14T88 42V54H32Z" fill="#44403C"/>', dress: '#10B981',
    trim: '<path d="M44 80H76V126H44ZM44 80V68M76 80V68" fill="#FFF" stroke="#FFF" stroke-width="4"/><path d="M52 104Q60 112 68 104" fill="none" stroke="#10B981" stroke-width="4" stroke-linecap="round"/>',
    front: '<path d="M36 22Q60 14 84 22V12H36Z" fill="#E2E8F0"/><circle cx="42" cy="4" r="12" fill="#FFF"/><circle cx="60" cy="-1" r="13" fill="#FFF"/><circle cx="78" cy="4" r="12" fill="#FFF"/><rect x="38" y="4" width="44" height="12" fill="#FFF"/>' }) },
  { id: 'brave', name: 'สายลุย ใจถึงขาไม่ถึง', bg: '#E0F2FE', art: person({
    dress: '#65A30D', leg: '#78350F', trim: '<path d="M44 68V130M76 68V130" stroke="#92400E" stroke-width="7"/>',
    front: '<path d="M33 36Q32 10 60 10T87 36L80 26H40Z" fill="#292524"/><path d="M34 22Q36 0 60 0T86 22Z" fill="#EA580C"/><path d="M58 21H100" stroke="#C2410C" stroke-width="7" stroke-linecap="round"/>' }) },
  { id: 'cat', name: 'เหมียวขี้อ้อน', bg: '#FFEDD5', art: animal({
    fur: '#FB923C', tummy: '#FFF7ED', behind: '<path d="M34 122Q8 124 12 96" fill="none" stroke="#FB923C" stroke-width="9" stroke-linecap="round"/>',
    ears: '<path d="M33 26L34 -6L56 12ZM87 26L86 -6L64 12Z" fill="#FB923C"/><path d="M38 14L39 3L48 12ZM82 14L81 3L72 12Z" fill="#FECDD3"/>', snout: '<path d="M56 42H64L60 47Z" fill="#E11D48"/>',
    extra: '<path d="M36 44L18 40M36 49L18 51M84 44L102 40M84 49L102 51" stroke="#7C2D12" stroke-width="2" stroke-linecap="round"/><path d="M60 11V21M51 13V20M69 13V20" stroke="#C2410C" stroke-width="3.5" stroke-linecap="round"/>' }) },
  { id: 'dog', name: 'น้องหมา รอเพื่อนมาหา', bg: '#ECFCCB', art: animal({
    fur: '#D6A36A', tummy: '#FEF3C7', behind: '<path d="M34 120Q14 114 14 98" fill="none" stroke="#D6A36A" stroke-width="9" stroke-linecap="round"/>', ears: '',
    snout: muzzle('#FEF3C7'), extra: '<path d="M38 14Q18 10 20 40Q24 54 34 44Q30 28 42 18ZM82 14Q102 10 100 40Q96 54 86 44Q90 28 78 18Z" fill="#7C4A21"/><path d="M40 69Q60 78 80 69" fill="none" stroke="#E11D48" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="78" r="5" fill="#FACC15"/>' }) },
  { id: 'bear', name: 'หมีใหญ่ ใจอยากกอด', bg: '#FCE7F3', art: animal({
    fur: '#A16A43', tummy: '#F5D9B8', ears: '<circle cx="36" cy="14" r="12" fill="#A16A43"/><circle cx="84" cy="14" r="12" fill="#A16A43"/><circle cx="36" cy="14" r="6" fill="#F5D9B8"/><circle cx="84" cy="14" r="6" fill="#F5D9B8"/>', snout: muzzle('#F5D9B8'),
    extra: '<path d="M60 116C42 102 50 90 60 98C70 90 78 102 60 116Z" fill="#E11D48"/>' }) },
  { id: 'rabbit', name: 'กระต่าย สายเที่ยว', bg: '#CCFBF1', art: animal({
    fur: '#F8FAFC', tummy: '#FBCFE8', shoe: '#F472B6', ears: '<ellipse cx="46" cy="0" rx="8.5" ry="21" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/><ellipse cx="74" cy="0" rx="8.5" ry="21" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/><ellipse cx="46" cy="1" rx="4" ry="14" fill="#F9A8D4"/><ellipse cx="74" cy="1" rx="4" ry="14" fill="#F9A8D4"/>', snout: '<ellipse cx="60" cy="44" rx="4" ry="3" fill="#EC4899"/>',
    extra: '<path d="M42 70L78 118" stroke="#0D9488" stroke-width="5"/><rect x="66" y="108" width="24" height="18" rx="5" fill="#0D9488"/><circle cx="78" cy="117" r="5" fill="#99F6E4"/>' }) },
  { id: 'elephant', name: 'ช้างน้อย ไม่ลืมเพื่อน', bg: '#FEF9C3', art: animal({
    fur: '#93B4D8', tummy: '#DCE9F7', y: 56, ears: '<ellipse cx="26" cy="36" rx="19" ry="23" fill="#93B4D8" stroke="#6B93BF" stroke-width="2"/><ellipse cx="94" cy="36" rx="19" ry="23" fill="#93B4D8" stroke="#6B93BF" stroke-width="2"/><ellipse cx="26" cy="37" rx="11" ry="15" fill="#FBCFE8"/><ellipse cx="94" cy="37" rx="11" ry="15" fill="#FBCFE8"/>',
    extra: `<path d="M60 42Q62 70 44 72" fill="none" stroke="#6B93BF" stroke-width="13" stroke-linecap="round"/><path d="M60 42Q62 70 44 72" fill="none" stroke="#A9C6E6" stroke-width="9" stroke-linecap="round"/>${flower(60, 12, '#F43F5E')}` }) },
  { id: 'owl', name: 'นกฮูก ตาสว่างตีสาม', bg: '#E0E7FF', art: `${legs('#F59E0B', '#F59E0B')}${body('#6D5BA8', INK)}${belly('#DDD6FE')}<path d="M52 98q4 5 8 0q4 5 8 0M48 109q4 5 8 0q4 5 8 0q4 5 8 0" fill="none" stroke="#6D5BA8" stroke-width="2.5"/>${arms('#54448C')}<path d="M34 24L30 -2L54 12ZM86 24L90 -2L66 12Z" fill="#54448C"/>${head('#6D5BA8', 29)}<circle cx="47" cy="35" r="14" fill="#FFF"/><circle cx="73" cy="35" r="14" fill="#FFF"/><g class="hs-eyes"><circle cx="49" cy="36" r="7" fill="${INK}"/><circle cx="71" cy="36" r="7" fill="${INK}"/><circle cx="51" cy="33" r="2.4" fill="#FFF"/><circle cx="73" cy="33" r="2.4" fill="#FFF"/></g><path class="hs-smile" d="M54 47H66L60 58Z" fill="#F59E0B"/><path class="hs-talk" d="M53 46H67L60 62Z" fill="#EA580C"/>` },
  { id: 'pig', name: 'หมูน้อย ชวนกินไม่ชวนลด', bg: '#DCFCE7', art: animal({
    fur: '#F9A8C4', tummy: '#FDE2EC', shoe: '#BE577C', y: 55, ears: '<path d="M34 28L30 2L54 12ZM86 28L90 2L66 12Z" fill="#F07FA8"/>', snout: '<ellipse cx="60" cy="46" rx="12" ry="8.5" fill="#F07FA8"/><circle cx="56" cy="46" r="2.3" fill="#9D3A5F"/><circle cx="64" cy="46" r="2.3" fill="#9D3A5F"/>',
    extra: '<path d="M46 70H74L70 92Q60 100 50 92Z" fill="#FFF"/><path d="M54 78v8M60 78v10M66 78v8" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>' }) },
  { id: 'penguin', name: 'เพนกวิน เดินช้าแต่มาชัวร์', bg: '#CFFAFE', art: `${legs('#F59E0B', '#F59E0B')}${body('#1E3A5F', '#1E3A5F')}<ellipse cx="60" cy="104" rx="21" ry="28" fill="#FFF"/>${arms('#1E3A5F')}${head('#1E3A5F', 29)}<path d="M60 24C48 12 34 24 38 42Q42 60 60 60T82 42C86 24 72 12 60 24Z" fill="#FFF"/>${cheeks}${eyes}<path class="hs-smile" d="M52 43Q60 40 68 43L60 53Z" fill="#F59E0B"/><path class="hs-talk" d="M52 42Q60 38 68 42L60 58Z" fill="#EA580C"/><path d="M36 67Q60 78 84 67" fill="none" stroke="#E11D48" stroke-width="9" stroke-linecap="round"/><path d="M76 72V94" stroke="#E11D48" stroke-width="9" stroke-linecap="round"/>` },
  { id: 'dino', name: 'ไดโนเสาร์ รุ่นบุกเบิก', bg: '#FFE4E6', art: animal({
    fur: '#4ADE80', tummy: '#DCFCE7', behind: '<path d="M38 104Q18 108 4 134Q28 140 44 130Z" fill="#4ADE80" stroke="#1E1B4B" stroke-width="2"/>',
    ears: '<path d="M30 34L16 28L30 18L24 4L42 6L46 -10L60 2L74 -10L78 6L96 4L90 18L104 28L90 34Z" fill="#F97316"/>', snout: '<circle cx="56" cy="44" r="1.8" fill="#166534"/><circle cx="64" cy="44" r="1.8" fill="#166534"/>',
    extra: '<circle cx="40" cy="22" r="3" fill="#16A34A"/><circle cx="80" cy="24" r="3.5" fill="#16A34A"/><circle cx="74" cy="16" r="2.5" fill="#16A34A"/>' }) }
];

export const avatarUrl = (id) => `${BASE}${id}.svg`;
/** คืนตัวการ์ตูนถ้าลิงก์นี้เป็นการ์ตูนในชุด ไม่ใช่รูปจริง */
export const avatarOf = (url) => (String(url || '').startsWith(BASE) ? AVATARS.find((a) => avatarUrl(a.id) === url) || null : null);
/** รูปจริงเท่านั้น การ์ตูนถือว่าไม่มีรูป */
export const realPhoto = (url) => (String(url || '').startsWith(BASE) ? '' : url || '');
/** ตัวเคลื่อนไหวบนเวทีทักทาย (สไตล์การขยับอยู่ใน news.js) */
export const avatarStageSvg = (a) => `<svg viewBox="0 -22 120 174" aria-hidden="true">${a.art}</svg>`;
/** ไฟล์นิ่ง ใช้เป็นรูปโปรไฟล์ */
export const avatarFile = (a) => `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="-7 -26 134 179"><rect x="-7" y="-26" width="134" height="179" fill="${a.bg}"/>${a.art.replace(/<(ellipse|path) class="hs-talk"[^>]*\/>/g, '').replace(/ class="[^"]*"/g, '')}</svg>\n`;

/** ช่องเลือกการ์ตูน แตะซ้ำเพื่อยกเลิก */
export function avatarPicker(url) {
  const now = avatarOf(url)?.id;
  return `<div data-avatars role="group" aria-label="เลือกการ์ตูนแทนตัว" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;">${AVATARS.map(
    (a) => `<button type="button" data-avatar="${a.id}" aria-pressed="${a.id === now}" style="${look(a.id === now)}"><img src="./public/avatars/${a.id}.svg" alt="" width="66" height="88" loading="lazy" style="display:block;width:66px;height:88px;border-radius:12px;" /><span>${a.name.split(' ').map((w) => `<span style="display:inline-block;">${w}</span>`).join(' ')}</span></button>`
  ).join('')}</div>`;
}
const look = (on) => `display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;padding:8px 3px;border-radius:16px;border:3px solid ${on ? '#D62828' : '#D5DEEE'};background:${on ? '#FFF1F1' : '#FFF'};color:#123370;font:inherit;font-weight:700;font-size:0.95rem;line-height:1.35;text-align:center;cursor:pointer;`;

/** onPick รับลิงก์การ์ตูน หรือ '' เมื่อยกเลิก; คืนฟังก์ชันล้างตัวเลือก (ใช้ตอนอัปโหลดรูปจริงแทน) */
export function bindAvatarPicker(root, onPick) {
  const all = [...root.querySelectorAll('[data-avatar]')];
  const mark = (id) => all.forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.avatar === id));
    b.style.cssText = look(b.dataset.avatar === id);
  });
  all.forEach((b) => {
    b.onclick = () => {
      const id = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.avatar;
      mark(id);
      onPick(id ? avatarUrl(id) : '');
    };
  });
  return () => mark('');
}
