/**
 * ฉ.ส. 35 — ชุดการ์ตูนแทนตัวเพื่อน (วาดเอง)
 * เลือกแล้วเก็บเป็นลิงก์สั้น ๆ ในช่องรูปปัจจุบัน จึงไปโผล่ทุกที่ที่เคยเป็นรูปโปรไฟล์ และไม่เพิ่มน้ำหนักข้อมูล
 * แก้หรือเพิ่มตัวการ์ตูนแล้วรัน: node scripts/make-avatars.mjs เพื่อสร้างไฟล์ใน public/avatars
 *
 * สไตล์: ตัวมนแบบของเล่น หัวโต ตาแวว ลงแสงเงาด้วยไล่สี ทุกตัวใช้ชิ้นส่วนชุดเดียวกัน
 * ชื่อคลาส hs-arm hs-leg hs-eyes hs-smile hs-talk เป็นจุดขยับบนเวที (news.js, birthday.js, stories.js)
 */
const BASE = 'https://offthiti-byte.github.io/chs35-reunion/public/avatars/';
const SKIN = '#FFD3B4';
const INK = '#2B1B3D';

// ---------- สีและแสงเงา ----------
const mix = (hex, to, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('')}`;
let pid = '';
let used = new Map();
/** สีเดียวให้ดูนูน: สว่างซ้ายบน เข้มขวาล่าง */
const G = (c) => {
  if (!used.has(c)) used.set(c, `<radialGradient id="${pid}${used.size}" cx=".34" cy=".22" r=".95"><stop offset="0" stop-color="${mix(c, 255, 0.34)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, 0, 0.2)}"/></radialGradient>`);
  return `url(#${pid}${[...used.keys()].indexOf(c)})`;
};
/** วาดหนึ่งตัว: รวมไล่สีที่ใช้ไว้ในตัวเอง รหัสไม่ชนกับตัวอื่นบนหน้าเดียวกัน */
export const paint = (id, draw) => {
  pid = `cg-${id}-`;
  used = new Map();
  const art = draw();
  return `<defs>${[...used.values()].join('')}</defs>${art}`;
};

// ---------- ชิ้นส่วน ----------
const legs = (color, shoe, sole = '#FFFFFF') => [['', 49], [' b', 71]].map(([c, x]) => `<g class="hs-leg${c}"><path d="M${x} 120V140" stroke="${color}" stroke-width="12" stroke-linecap="round"/><path d="M${x - 8} 146Q${x - 8} 136 ${x} 136Q${x + 9} 137 ${x + 10} 146Z" fill="${shoe}"/><path d="M${x - 8} 147H${x + 10}" stroke="${sole}" stroke-width="3" stroke-linecap="round"/></g>`).join('');
const TORSO = 'M41 74Q44 64 60 64T79 74L86 114Q87 128 72 129H48Q33 128 34 114Z';
const body = (fill) => `<path d="${TORSO}" fill="${G(fill)}"/>`;
const arms = (sleeve, hand, hold = '') => `<path d="M41 80Q30 90 25 104" fill="none" stroke="${sleeve}" stroke-width="12" stroke-linecap="round"/><circle cx="24" cy="107" r="6.5" fill="${hand}"/><g class="hs-arm"><path d="M80 82Q94 76 101 62" fill="none" stroke="${sleeve}" stroke-width="12" stroke-linecap="round"/>${hold}<circle cx="103" cy="57" r="7" fill="${hand}"/></g>`;
const HEAD = 'M60 9C84 9 95 23 95 41C95 60 80 71 60 71S25 60 25 41C25 23 36 9 60 9Z';
const head = (fill) => `<path d="${HEAD}" fill="${G(fill)}"/>`;
const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="7" fill="${INK}"/><ellipse cx="${x}" cy="${y + 3}" rx="3.4" ry="2.8" fill="#8B5E83" opacity=".75"/><circle cx="${x - 1.7}" cy="${y - 2.6}" r="2.3" fill="#FFF"/><circle cx="${x + 1.9}" cy="${y + 2.2}" r="1" fill="#FFF"/>`;
const eyes = (y = 43, lash = false) => `<g class="hs-eyes">${eye(46, y)}${eye(74, y)}${lash ? `<path d="M39.5 ${y - 4}Q43 ${y - 9} 49 ${y - 7.5}M80.5 ${y - 4}Q77 ${y - 9} 71 ${y - 7.5}M39.5 ${y - 4}L36.5 ${y - 6}M80.5 ${y - 4}L83.5 ${y - 6}" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>` : ''}</g>`;
const brows = (c, y = 30) => `<path d="M40 ${y + 1}Q45 ${y - 3} 51 ${y}M80 ${y + 1}Q75 ${y - 3} 69 ${y}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`;
const cheeks = (y = 53) => `<ellipse cx="36" cy="${y}" rx="6.5" ry="4.5" fill="#FF6B8B" opacity=".42"/><ellipse cx="84" cy="${y}" rx="6.5" ry="4.5" fill="#FF6B8B" opacity=".42"/>`;
const mouth = (y = 54) => `<g class="hs-smile"><path d="M51 ${y}Q60 ${y + 2} 69 ${y}Q68 ${y + 11} 60 ${y + 11}T51 ${y}Z" fill="#9F1239"/><path d="M55 ${y + 8.5}Q60 ${y + 4.5} 65 ${y + 8.5}Q63 ${y + 11} 60 ${y + 11}T55 ${y + 8.5}Z" fill="#FF7A94"/></g><ellipse class="hs-talk" cx="60" cy="${y + 5}" rx="7" ry="7" fill="#9F1239"/>`;
const grin = (y) => `<path class="hs-smile" d="M52 ${y}Q56 ${y + 5} 60 ${y}Q64 ${y + 5} 68 ${y}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><ellipse class="hs-talk" cx="60" cy="${y + 4}" rx="6" ry="5.5" fill="#9F1239"/>`;
const shine = (d, o = 0.35) => `<path d="${d}" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity="${o}"/>`;
const belly = (fill) => `<ellipse cx="60" cy="103" rx="17" ry="21" fill="${G(fill)}"/>`;
const flower = (x, y, c, s = 5) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + s * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(y + s * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="${s * 0.85}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${s * 0.62}" fill="#FFC93C"/>`;
const shadow = '<ellipse cx="60" cy="149" rx="34" ry="3.5" fill="#1E1B4B" opacity=".16"/>';
const BANGS = 'M25 43C21 14 40 3 61 4C84 4 99 17 95 43C92 33 87 27 80 24C76 29 70 31 63 30C66 28 68 26 69 23C58 31 40 30 33 30C29 33 27 38 25 43Z';
const PART = 'M25 44C20 14 40 3 61 4C84 4 100 16 95 44C93 33 84 26 72 18C62 30 40 30 31 32C27 35 26 39 25 44Z';

/** คน: ผมด้านหลัง ตัว หัว ผมด้านหน้า */
const person = ({ back = '', hair = '#2D2438', dress, sleeve = dress, trim = '', front = '', bangs = BANGS, leg = SKIN, shoe = '#FFFFFF', sole = '#CBD5E1', face, hold }) =>
  shadow + back + legs(leg, shoe, sole) + body(dress) + trim + arms(sleeve, SKIN, hold) + `<path d="M54 62H66V70Q60 75 54 70Z" fill="${mix(SKIN, 0, 0.12)}"/>` + head(SKIN) + cheeks() + (bangs ? `<path d="${bangs}" fill="${G(hair)}"/>${shine('M37 18Q46 10 58 10')}` : '') + (face || brows(hair) + eyes(43, true)) + mouth() + front;
const animal = ({ fur, ears, tummy, extra = '', snout = '', shoe = fur, behind = '', wear = '', y = 54, hold }) =>
  shadow + behind + legs(fur, shoe, mix(shoe, 0, 0.18)) + body(fur) + belly(tummy) + wear + arms(mix(fur, 0, 0.05), fur, hold) + ears + head(fur) + shine('M38 20Q46 13 57 13', 0.3) + cheeks(55) + snout + eyes(41) + grin(y) + extra;
const muzzle = (fill, nose = INK) => `<ellipse cx="60" cy="55" rx="17" ry="12" fill="${fill}"/><path d="M54 47Q60 44.5 66 47Q65 53 60 53.500Q55 53 54 47Z" fill="${nose}"/><ellipse cx="58" cy="48" rx="2" ry="1" fill="#FFF" opacity=".55"/>`;
const ear2 = (d, c) => `<path d="${d}" fill="${c}"/><path d="${d}" fill="${c}" transform="matrix(-1 0 0 1 120 0)"/>`;

const LONG = 'M23 42C17 8 40 0 60 0S103 8 97 42C98 56 104 66 101 80C96 90 84 88 80 78H40C36 88 24 90 19 80C16 66 22 56 23 42Z';
const BOB = 'M22 42C18 8 40 0 60 0S102 8 98 42C99 52 100 60 96 68C88 74 32 74 24 68C20 60 21 52 22 42Z';

const DRAW = [
  ['student', 'เด็ก ฉ.ส. ไม่มีวันแก่', '#BFDBFE', () => person({
    back: `<path d="${BOB}" fill="${G('#2D2438')}"/>`, dress: '#FFFFFF', sleeve: '#F1F5FB', shoe: '#1F2A4D',
    trim: `<path d="M36 102H84L87 116Q88 129 72 129H48Q32 129 33 116Z" fill="${G('#2747A6')}"/><path d="M45 104L43 128M55 104L54 129M65 104L66 129M75 104L77 128" stroke="#16296B" stroke-width="1.6" opacity=".6"/><path d="M46 67L60 82L74 67" fill="none" stroke="#C7D3EA" stroke-width="3" stroke-linejoin="round"/><path d="M60 80L47 74V89ZM60 80L73 74V89Z" fill="#2747A6"/><circle cx="60" cy="81" r="3.6" fill="#3B62D6"/>`,
    front: '<rect x="76" y="19" width="13" height="5" rx="2.5" fill="#F43F5E" transform="rotate(32 82 21)"/>' })],
  ['shades', 'แว่นดำ จำใครไม่ได้', '#FBCFE8', () => person({
    hair: '#8A4B2F', bangs: PART, back: `<path d="${LONG}" fill="${G('#8A4B2F')}"/>`, dress: '#F0489B', leg: '#3B2A5C', shoe: '#FFFFFF', sole: '#F0489B',
    trim: '<path d="M60 66V129" stroke="#B91D6D" stroke-width="2"/><path d="M47 69Q60 88 73 69" fill="none" stroke="#FFD75E" stroke-width="3.5" stroke-linecap="round" stroke-dasharray=".1 5.5"/>',
    face: `<path d="M27 38Q60 32 93 38" fill="none" stroke="#1A1028" stroke-width="2.6"/><path d="M31 35Q44 32 57 37Q58 52 45 52T31 35Z" fill="#1A1028"/><path d="M89 35Q76 32 63 37Q62 52 75 52T89 35Z" fill="#1A1028"/><path d="M37 39L47 38L39 47ZM68 40L78 38L70 47Z" fill="#C084FC" opacity=".65"/>` })],
  ['curly', 'ผมฟู อยู่สบาย', '#FDE68A', () => person({
    hair: '#6B3F2E', bangs: '', back: [[28, 22], [40, 6], [58, -1], [77, 4], [92, 18], [100, 36], [99, 55], [20, 38], [22, 56], [32, 68], [90, 69]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${G('#6B3F2E')}"/>`).join(''), dress: '#FBA81E', leg: '#4C6FB5', shoe: '#FFFFFF', sole: '#FBA81E',
    trim: '<path d="M39 88H81M37 102H84M35 116H86" stroke="#FFF" stroke-width="5" opacity=".9"/>',
    front: [[36, 20], [49, 13], [63, 12], [77, 17], [87, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.5" fill="${G('#7B4A36')}"/>`).join('') + '<circle cx="26" cy="58" r="3.5" fill="none" stroke="#FFD75E" stroke-width="2"/><circle cx="94" cy="58" r="3.5" fill="none" stroke="#FFD75E" stroke-width="2"/>' })],
  ['merit', 'คุณนายสายบุญ', '#FECDD3', () => person({
    hair: '#2A2130', bangs: 'M25 43C20 14 40 4 60 4S100 14 95 43C92 30 78 19 60 19S28 30 25 43Z', back: `<circle cx="60" cy="-4" r="15" fill="${G('#2A2130')}"/>`, dress: '#C51F3A', sleeve: SKIN, shoe: '#E3B341', sole: '#A97917',
    trim: `<path d="M41 72Q50 64 58 66L85 108L86 122Z" fill="${G('#F2C14E')}"/><path d="M35 110H85" stroke="#F2C14E" stroke-width="5"/><path d="M34 121H86" stroke="#F2C14E" stroke-width="2" stroke-dasharray="3 3"/>`,
    front: `${flower(82, 6, '#FFFFFF', 5.5)}<circle cx="27" cy="56" r="3" fill="#F2C14E"/><circle cx="93" cy="56" r="3" fill="#F2C14E"/>` })],
  ['dance', 'ขาแดนซ์ยุค 90', '#DDD6FE', () => person({
    hair: '#B7702B', back: `<path d="M80 8C98 -20 124 2 113 32C110 44 100 46 94 34Z" fill="${G('#B7702B')}"/><path d="${BOB}" fill="${G('#B7702B')}" transform="translate(9 6) scale(.85)"/>`, dress: '#8B5CF6', leg: '#22C7DF', shoe: '#FFFFFF', sole: '#F43F5E',
    trim: '<path d="M39 92L49 82L60 94L71 82L82 92" fill="none" stroke="#BEF264" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M38 104L49 94L60 106L71 94L83 104" fill="none" stroke="#F472B6" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>',
    front: '<path d="M27 32Q60 17 93 32" fill="none" stroke="#F43F5E" stroke-width="8"/><path d="M30 29Q60 15 90 29" fill="none" stroke="#FFF" stroke-width="1.8" opacity=".7"/><circle cx="26" cy="58" r="4.5" fill="#BEF264"/><circle cx="94" cy="58" r="4.5" fill="#BEF264"/>' })],
  ['chef', 'แม่ครัวใหญ่ ชิมหมดหม้อ', '#A7F3D0', () => person({
    hair: '#4A3B36', back: `<path d="${BOB}" fill="${G('#4A3B36')}"/>`, dress: '#12B886', leg: '#33415C', shoe: '#F43F5E', sole: '#FFF',
    hold: '<path d="M103 58L110 28" stroke="#A66A3A" stroke-width="4" stroke-linecap="round"/><ellipse cx="112" cy="22" rx="7" ry="9" fill="#C98B52"/>',
    trim: `<path d="M47 66L45 82M73 66L75 82" stroke="#FFF" stroke-width="5"/><path d="M43 82H77L81 122Q60 130 39 122Z" fill="${G('#FFFFFF')}"/><path d="M60 113C47 103 53 94 60 100C67 94 73 103 60 113Z" fill="#F43F5E"/>`,
    front: `<circle cx="40" cy="0" r="14" fill="${G('#FFFFFF')}"/><circle cx="80" cy="0" r="14" fill="${G('#FFFFFF')}"/><circle cx="60" cy="-6" r="16" fill="${G('#FFFFFF')}"/><path d="M34 4H86L84 22Q60 13 36 22Z" fill="#F4F7FB"/><path d="M36 20Q60 11 84 20" fill="none" stroke="#C9D5E8" stroke-width="2.5"/>` })],
  ['brave', 'สายลุย ใจถึงขาไม่ถึง', '#BAE6FD', () => person({
    hair: '#33262B', back: `<rect x="29" y="68" width="62" height="50" rx="16" fill="${G('#F97316')}"/><path d="${BOB}" fill="${G('#33262B')}" transform="translate(6 4) scale(.9)"/>`, dress: '#5FA83B', leg: '#8A5A32', shoe: '#5B3A21', sole: '#F2C14E',
    trim: '<path d="M46 67Q43 90 45 116M74 67Q77 90 75 116" fill="none" stroke="#C2510C" stroke-width="6" stroke-linecap="round"/><path d="M45 92H75" stroke="#C2510C" stroke-width="4"/><rect x="56" y="88" width="8" height="8" rx="2" fill="#FFD75E"/>',
    front: `<path d="M27 28C27 2 43 -6 60 -6S93 2 93 28Q60 14 27 28Z" fill="${G('#FB7A2B')}"/><path d="M27 28Q60 12 93 28Q104 29 108 34Q82 24 60 24T27 28Z" fill="#D9540B"/><circle cx="60" cy="8" r="6" fill="#FFF"/><path d="M57 9l3-4 3 4z" fill="#5FA83B"/>` })],
  ['cat', 'เหมียวขี้อ้อน', '#FED7AA', () => animal({
    fur: '#FF9F45', tummy: '#FFF3E0', behind: '<path d="M38 118Q8 124 12 96Q13 88 20 90" fill="none" stroke="#F08A2B" stroke-width="10" stroke-linecap="round"/>',
    ears: `${ear2('M27 34C23 10 27 -8 33 -10C40 -9 50 2 55 12Z', G('#FF9F45'))}${ear2('M33 22C31 10 33 0 35 -1C39 1 44 7 47 13Z', '#FFC2CF')}`, snout: '<ellipse cx="60" cy="55" rx="15" ry="9" fill="#FFF3E0"/><path d="M55.5 48.500H64.500L60 53.500Z" fill="#F43F5E" stroke="#F43F5E" stroke-width="2" stroke-linejoin="round"/>',
    extra: '<path d="M60 11V22M50 12V20M70 12V20" stroke="#DE6E12" stroke-width="4" stroke-linecap="round"/><path d="M30 52L14 49M30 57L15 60M90 52L106 49M90 57L105 60" stroke="#B45309" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>',
    wear: '<path d="M43 72Q60 82 77 72" fill="none" stroke="#3B82F6" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="81" r="5" fill="#FFD75E"/>' })],
  ['dog', 'น้องหมา รอเพื่อนมาหา', '#D9F99D', () => animal({
    fur: '#E3B074', tummy: '#FFF4DC', behind: '<path d="M37 116Q14 112 14 94" fill="none" stroke="#CF9A5C" stroke-width="10" stroke-linecap="round"/>', ears: '',
    snout: muzzle('#FFF4DC'), y: 56, extra: ear2('M41 13C24 6 12 20 14 42C15 56 26 60 32 48C36 38 32 26 44 18Z', G('#8F5A2E')),
    wear: '<path d="M42 71Q60 82 78 71" fill="none" stroke="#EF4444" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="82" r="5.5" fill="#FFD75E"/><path d="M57.5 82h5" stroke="#B45309" stroke-width="1.5"/>' })],
  ['bear', 'หมีใหญ่ ใจอยากกอด', '#FBCFE8', () => animal({
    fur: '#B57B4E', tummy: '#FBE3C4', ears: `${ear2('M22 16a13 13 0 1 1 26 0a13 13 0 1 1 -26 0Z', G('#B57B4E'))}${ear2('M28 16a7 7 0 1 1 14 0a7 7 0 1 1 -14 0Z', '#F5C9A0')}`, snout: muzzle('#FBE3C4'), y: 56,
    wear: `<path d="M60 116C40 101 49 87 60 96C71 87 80 101 60 116Z" fill="${G('#F43F5E')}"/>` })],
  ['rabbit', 'กระต่าย สายเที่ยว', '#99F6E4', () => animal({
    fur: '#FFFFFF', tummy: '#FFE1EC', shoe: '#F9A8D4', ears: `${ear2('M40 18C28 0 30 -20 38 -21C48 -21 54 -4 53 14Z', G('#F4F1FA'))}${ear2('M42 11C36 -1 36 -13 39.5 -14C45 -13 48 -2 48 9Z', '#FFB3CC')}`, snout: '<ellipse cx="60" cy="50" rx="4" ry="3" fill="#F472B6"/>',
    extra: '<path d="M57 57V61.500Q60 63 63 61.500V57Z" fill="#FFF" stroke="#D8CFE6" stroke-width="1"/>',
    wear: `<path d="M44 70L78 108" stroke="#0D9488" stroke-width="4.5"/><rect x="66" y="100" width="25" height="19" rx="6" fill="${G('#14B8A6')}"/><circle cx="78.5" cy="110" r="5.5" fill="#083344"/><circle cx="78.5" cy="110" r="3" fill="#67E8F9"/><circle cx="87" cy="104.5" r="1.5" fill="#FFF"/>` })],
  ['elephant', 'ช้างน้อย ไม่ลืมเพื่อน', '#FEF08A', () => animal({
    fur: '#8FB8E8', tummy: '#E2EFFD', y: 60, ears: `${ear2('M34 24C14 8 -2 20 0 42C2 62 22 66 34 54Z', G('#8FB8E8'))}${ear2('M31 31C18 20 7 28 8 42C9 54 22 57 31 49Z', '#FFC2D6')}`,
    extra: `<path d="M60 48Q61 78 42 77" fill="none" stroke="#6F9BD0" stroke-width="14" stroke-linecap="round"/><path d="M60 48Q61 77 42 76" fill="none" stroke="#A9CCF3" stroke-width="10" stroke-linecap="round"/><path d="M56 60h8M54.5 66h8" stroke="#6F9BD0" stroke-width="1.6" stroke-linecap="round"/>${flower(78, 10, '#F43F5E', 5.5)}` })],
  ['owl', 'นกฮูก ตาสว่างตีสาม', '#C7D2FE', () => `${shadow}${legs('#F59E0B', '#F59E0B', '#C9760A')}${body('#7C66C4')}${belly('#E9E3FF')}<path d="M52 94q4 5 8 0q4 5 8 0M48 105q4 5 8 0q4 5 8 0q4 5 8 0" fill="none" stroke="#7C66C4" stroke-width="2.5" stroke-linecap="round"/>${arms('#5F4BA6', '#5F4BA6')}${ear2('M27 32C20 10 22 -6 26 -8C36 -5 48 4 56 12Z', G('#5F4BA6'))}${head('#7C66C4')}<circle cx="44" cy="40" r="17" fill="${G('#FFF7E0')}"/><circle cx="76" cy="40" r="17" fill="${G('#FFF7E0')}"/><g class="hs-eyes"><circle cx="46" cy="41" r="9" fill="#FFB020"/><circle cx="74" cy="41" r="9" fill="#FFB020"/><circle cx="46" cy="41" r="6.5" fill="${INK}"/><circle cx="74" cy="41" r="6.5" fill="${INK}"/><circle cx="44" cy="38" r="2.5" fill="#FFF"/><circle cx="72" cy="38" r="2.5" fill="#FFF"/></g><path class="hs-smile" d="M54 49Q60 46 66 49Q65 57 60 61Q55 57 54 49Z" fill="#FB8C1A"/><path class="hs-talk" d="M53 48Q60 45 67 48Q66 60 60 65Q54 60 53 48Z" fill="#E4570C"/>`],
  ['pig', 'หมูน้อย ชวนกินไม่ชวนลด', '#BBF7D0', () => animal({
    fur: '#FFB0C8', tummy: '#FFE4EC', shoe: '#D9688F', y: 61, ears: ear2('M27 32C20 14 22 -2 28 -4C38 -3 50 4 55 13Z', G('#F889AD')), snout: '<ellipse cx="60" cy="52" rx="13" ry="9" fill="#F889AD"/><ellipse cx="55.5" cy="52" rx="2.3" ry="3.2" fill="#A93A66"/><ellipse cx="64.5" cy="52" rx="2.3" ry="3.2" fill="#A93A66"/><ellipse cx="56" cy="46.5" rx="4" ry="1.3" fill="#FFF" opacity=".5"/>',
    wear: `<path d="M43 69Q60 76 77 69L73 96Q60 106 47 96Z" fill="${G('#FFFFFF')}"/><path d="M53 82v9M60 83v11M67 82v9" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round"/>` })],
  ['penguin', 'เพนกวิน เดินช้าแต่มาชัวร์', '#A5F3FC', () => `${shadow}${legs('#FB9A1A', '#FB9A1A', '#D97706')}${body('#24477A')}<ellipse cx="60" cy="101" rx="20" ry="26" fill="${G('#FFFFFF')}"/>${arms('#24477A', '#24477A')}${head('#24477A')}<path d="M60 26C48 12 30 22 32 44Q34 66 60 67T88 44C90 22 72 12 60 26Z" fill="${G('#FFFFFF')}"/>${shine('M40 14Q48 10 57 10', 0.25)}${cheeks(55)}${eyes(42)}<path class="hs-smile" d="M51 50Q60 46 69 50Q66 59 60 60Q54 59 51 50Z" fill="#FB9A1A"/><path class="hs-talk" d="M51 49Q60 45 69 49Q67 62 60 64Q53 62 51 49Z" fill="#E4570C"/><path d="M39 72Q60 84 81 72" fill="none" stroke="#EF4444" stroke-width="10" stroke-linecap="round"/><path d="M75 76L78 98" stroke="#EF4444" stroke-width="10" stroke-linecap="round"/><path d="M73.5 93l9-1.5" stroke="#FFF" stroke-width="2.5"/>`],
  ['dino', 'ไดโนเสาร์ รุ่นบุกเบิก', '#FECDD3', () => animal({
    fur: '#5BD98A', tummy: '#E4FBE9', shoe: '#2FA864', behind: `<path d="M42 98Q22 104 2 132Q24 142 46 126Z" fill="${G('#5BD98A')}"/><path d="M26 108l-7-6-2 14zM14 119l-8-3 0 13z" fill="#FF9447"/>`,
    ears: [[60, -14, 60], [38, -6, 44], [82, -6, 76], [22, 12, 32], [98, 12, 88]].map(([x, y, b]) => `<path d="M${b - 10} ${b === 60 ? 12 : Math.abs(b - 60) > 20 ? 30 : 17}Q${x - 3} ${y} ${x} ${y}T${b + 10} ${b === 60 ? 12 : Math.abs(b - 60) > 20 ? 30 : 17}Z" fill="${G('#FF9447')}"/>`).join(''),
    snout: '<ellipse cx="60" cy="54" rx="17" ry="10.5" fill="#A5F0BF"/><circle cx="55" cy="49" r="1.7" fill="#1C7A45"/><circle cx="65" cy="49" r="1.7" fill="#1C7A45"/>',
    extra: '<circle cx="38" cy="24" r="3.5" fill="#2FA864" opacity=".7"/><circle cx="82" cy="25" r="4" fill="#2FA864" opacity=".7"/><circle cx="74" cy="18" r="2.5" fill="#2FA864" opacity=".7"/>' })]
];
export const AVATARS = DRAW.map(([id, name, bg, draw]) => ({ id, name, bg, art: paint(id, draw) }));

/** สามสาวประจำเวทีทักทาย: สายเที่ยว สายดูแล สายเฮฮา */
export const STAGE_FRIENDS = [
  () => person({ hair: '#2A2145', bangs: PART, back: `<path d="${BOB}" fill="${G('#2A2145')}"/>`, dress: '#2F6BFF', leg: '#26315C', shoe: '#FFFFFF', sole: '#FFC93C',
    trim: '<path d="M42 72Q60 88 78 72" fill="none" stroke="#FFD75E" stroke-width="8" stroke-linecap="round"/><path d="M68 78L72 96" stroke="#FFD75E" stroke-width="7" stroke-linecap="round"/>',
    front: `<path d="M20 22Q60 2 100 22Q104 26 98 27Q60 12 22 27Q16 26 20 22Z" fill="${G('#F6D9A0')}"/><path d="M33 17C34 -8 48 -12 60 -12S86 -8 87 17Q60 6 33 17Z" fill="${G('#F6D9A0')}"/><path d="M33 16Q60 5 87 16L87 10Q60 -1 33 10Z" fill="#F43F5E"/>` }),
  () => person({ hair: '#3A2A55', back: `<circle cx="60" cy="-3" r="13" fill="${G('#3A2A55')}"/>`, dress: '#FFFFFF', sleeve: '#EDF2FA', leg: '#2E7D6B', shoe: '#FFFFFF', sole: '#10B981',
    trim: `<path d="M50 65L60 92L70 65Z" fill="${G('#8B5CF6')}"/><path d="M47 68Q42 98 60 100Q78 98 73 68" fill="none" stroke="#33415C" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="102" r="5" fill="#94A3B8"/><circle cx="60" cy="102" r="2.5" fill="#FFF"/><path d="M42 110h10M47 105v10" stroke="#F43F5E" stroke-width="3" stroke-linecap="round"/>` }),
  () => person({ hair: '#7A3B52', bangs: PART, back: `<path d="${LONG}" fill="${G('#7A3B52')}"/>`, dress: '#FF5C7A', leg: SKIN, shoe: '#FFC93C', sole: '#D99A0B',
    trim: '<circle cx="47" cy="90" r="3" fill="#FFF"/><circle cx="62" cy="84" r="3" fill="#FFF"/><circle cx="75" cy="95" r="3" fill="#FFF"/><circle cx="54" cy="104" r="3" fill="#FFF"/><circle cx="69" cy="111" r="3" fill="#FFF"/><circle cx="43" cy="117" r="3" fill="#FFF"/><path d="M49 66Q60 78 71 66" fill="none" stroke="#FFF" stroke-width="3.5" stroke-linecap="round"/>',
    front: flower(32, 20, '#FFE27A', 5) })
].map((draw, n) => `<svg viewBox="0 -22 120 174" aria-hidden="true">${paint(`st${n}`, draw)}</svg>`);

/** ภาพครึ่งตัวของนักเรียนแต่ละห้อง (room-avatars.js) ใช้ใบหน้าชุดเดียวกัน */
export const face = { G, mix, head, cheeks, brows, eyes, eye, mouth, shine, flower, BANGS, PART, LONG, BOB, INK };

export const avatarUrl = (id) => `${BASE}${id}.svg`;
/** คืนตัวการ์ตูนถ้าลิงก์นี้เป็นการ์ตูนในชุด ไม่ใช่รูปจริง */
export const avatarOf = (url) => (String(url || '').startsWith(BASE) ? AVATARS.find((a) => avatarUrl(a.id) === url) || null : null);
/** รูปจริงเท่านั้น การ์ตูนถือว่าไม่มีรูป */
export const realPhoto = (url) => (String(url || '').startsWith(BASE) ? '' : url || '');
/** ตัวเคลื่อนไหวบนเวทีทักทาย (สไตล์การขยับอยู่ใน news.js) */
export const avatarStageSvg = (a) => `<svg viewBox="0 -22 120 174" aria-hidden="true">${a.art}</svg>`;
/** ไฟล์นิ่ง ใช้เป็นรูปโปรไฟล์ */
export const avatarFile = (a) => `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="-7 -26 134 179"><defs><radialGradient id="cbg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#FFF"/><stop offset="1" stop-color="${a.bg}"/></radialGradient></defs><rect x="-7" y="-26" width="134" height="179" fill="url(#cbg)"/>${a.art.replace(/<(ellipse|path) class="hs-talk"[^>]*\/>/g, '').replace(/ class="[^"]*"/g, '')}</svg>\n`;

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
