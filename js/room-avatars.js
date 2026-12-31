import { paint, face as F } from './avatars.js';

/**
 * ฉ.ส. 35 — 12 Adorable Thai High School Student Avatars (ม.6/1 – ม.6/12)
 * Distinct hairstyles, accessories, expressions & pastel-vivid backdrops in CHS white-navy uniform!
 * Pure lightweight SVG (~2KB total, crisp on Retina mobile screens).
 */

const ROOM_PERSONAS = {
  1: { bg: '#DBEAFE', hair: '#1E1B4B', skin: '#FCD5B5', style: 'bob', glasses: true, acc: 'clip-red', smile: 'sweet' },
  2: { bg: '#FCE7F3', hair: '#2E1A47', skin: '#FBD0AE', style: 'pigtails', glasses: false, acc: 'bow-blue', smile: 'happy' },
  3: { bg: '#D1FAE5', hair: '#1F2937', skin: '#F6C69F', style: 'ponytail', glasses: false, acc: 'sport-band', smile: 'big' },
  4: { bg: '#EDE9FE', hair: '#312E81', skin: '#FCD5B5', style: 'medium', glasses: false, acc: 'headband-red', smile: 'sweet' },
  5: { bg: '#FEF3C7', hair: '#1E293B', skin: '#FBD0AE', style: 'short90s', glasses: false, acc: 'star-clip', smile: 'wink' },
  6: { bg: '#E0F2FE', hair: '#27272A', skin: '#FCD5B5', style: 'halfup', glasses: false, acc: 'ribbon-white', smile: 'sweet' },
  7: { bg: '#FFE4E6', hair: '#3B1D5A', skin: '#F6C69F', style: 'wavy', glasses: false, acc: 'clip-gold', smile: 'happy' },
  8: { bg: '#DCFCE7', hair: '#1E1B4B', skin: '#FCD5B5', style: 'bob', glasses: true, acc: 'flower-white', smile: 'sweet' },
  9: { bg: '#F3E8FF', hair: '#2A1D3D', skin: '#FBD0AE', style: 'bun', glasses: false, acc: 'bow-red', smile: 'happy' },
  10: { bg: '#FFEDD5', hair: '#1F2937', skin: '#F6C69F', style: 'short90s', glasses: false, acc: 'clip-blue', smile: 'big' },
  11: { bg: '#CCFBF1', hair: '#1E293B', skin: '#FBD0AE', style: 'ponytail', glasses: false, acc: 'headband-blue', smile: 'wink' },
  12: { bg: '#FCE7F3', hair: '#2E1A47', skin: '#FCD5B5', style: 'sidebraid', glasses: false, acc: 'flower-sattaban', smile: 'happy' },
  13: { bg: '#FEF9C3', hair: '#1F2937', skin: '#FCD5B5', style: 'pigtails', glasses: false, acc: 'ribbon-white', smile: 'big' } // เพื่อนเก่า ม.ต้น
};

const flat = (art) => art.replace(/<ellipse class="hs-talk"[^>]*\/>/g, '').replace(/ class="hs-[a-z]*"/g, '');

/** วาดในกรอบเดียวกับการ์ตูนแทนตัว (หัวอยู่กลางที่ x = 60) แล้วย่อลงในวงกลม */
function portrait(p, delay) {
  const hair = (d, extra = '') => `<path d="${d}" fill="${F.G(p.hair)}" ${extra}/>`;
  const ball = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${F.G(p.hair)}"/>`;
  const back = {
    pigtails: () => hair(F.BOB, 'transform="translate(6 4) scale(.9)"') + ball(14, 58, 15) + ball(106, 58, 15),
    ponytail: () => hair('M82 6C102 -16 124 4 114 34C110 48 98 48 94 34Z') + hair(F.BOB, 'transform="translate(8 5) scale(.87)"'),
    bun: () => ball(60, -3, 15),
    medium: () => hair(F.LONG), halfup: () => ball(60, -1, 10) + hair(F.LONG), wavy: () => hair(F.LONG) + ball(20, 72, 11) + ball(100, 72, 11),
    sidebraid: () => hair(F.BOB, 'transform="translate(8 5) scale(.87)"') + ball(96, 66, 11) + ball(100, 80, 9.5) + ball(99, 92, 8),
    short90s: () => hair(F.BOB, 'transform="translate(5 2) scale(.92)"'),
    bob: () => hair(F.BOB)
  }[p.style]();
  const band = (c) => `<path d="M27 30Q60 8 93 30" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M34 24Q60 9 82 21" fill="none" stroke="#FFF" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`;
  const bow = (x, y, c) => `<path d="M${x} ${y}L${x - 11} ${y - 6}V${y + 6}ZM${x} ${y}L${x + 11} ${y - 6}V${y + 6}Z" fill="${c}" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="3.4" fill="#FFF"/>`;
  const clip = (x, c, r) => `<rect x="${x - 8}" y="19" width="16" height="6" rx="3" fill="${c}" transform="rotate(${r} ${x} 22)"/>`;
  const acc = {
    'clip-red': () => clip(82, '#F43F5E', 32), 'clip-blue': () => clip(38, '#3B82F6', -30),
    'clip-gold': () => '<circle cx="82" cy="21" r="6" fill="#FFC93C"/><circle cx="80" cy="19" r="2" fill="#FFF" opacity=".8"/>',
    'star-clip': () => '<path d="M82 11l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1Z" fill="#FFC93C"/>',
    'bow-blue': () => bow(20, 44, '#2747A6') + bow(100, 44, '#2747A6'), 'bow-red': () => bow(60, 9, '#F43F5E'),
    'headband-red': () => band('#F43F5E'), 'headband-blue': () => band('#3B82F6'), 'sport-band': () => band('#10B981'), 'ribbon-white': () => band('#FFFFFF'),
    'flower-white': () => F.flower(84, 20, '#FFFFFF', 6), 'flower-sattaban': () => F.flower(84, 20, '#FFFFFF', 6)
  }[p.acc]();
  const wink = `${F.eye(46, 43)}<path d="M67 45Q74 38 81 45" fill="none" stroke="${F.INK}" stroke-width="3.4" stroke-linecap="round"/>`;
  const smile = p.smile === 'sweet' ? '<path d="M52 57Q60 65 68 57" fill="none" stroke="#BE123C" stroke-width="3.4" stroke-linecap="round"/>' : F.mouth(54);
  const glasses = p.glasses ? '<g fill="#FFF" fill-opacity=".18" stroke="#24305E" stroke-width="3"><circle cx="46" cy="43" r="12.5"/><circle cx="74" cy="43" r="12.5"/><path d="M58.5 42Q60 40 61.5 42" fill="none"/></g>' : '';
  return flat(`<g class="student-head-bob" style="animation-delay:${delay}s"><g transform="translate(11.6 15) scale(.64)">${back}${F.head(p.skin)}${F.cheeks()}${hair(p.style === 'medium' || p.style === 'wavy' ? F.PART : F.BANGS)}${F.shine('M37 18Q46 10 58 10')}${F.brows(p.hair)}<g class="student-eyes-blink" style="animation-delay:${delay}s">${p.smile === 'wink' ? wink : F.eyes(43, true)}</g>${glasses}${smile}${acc}</g></g>`);
}

export function renderRoomStudentAvatarSvg(roomId, size = 62) {
  const id = Math.min(13, Math.max(1, Number(roomId) || 1));
  const p = ROOM_PERSONAS[id];
  const delay = ((id - 1) * 0.22).toFixed(2);
  const art = paint(`rm${id}`, () => `<circle cx="50" cy="50" r="50" fill="${F.G(p.bg)}"/><path d="M14 104C16 72 32 62 50 62S84 72 86 104Z" fill="${F.G('#FFFFFF')}"/><path d="M36 64L50 80L64 64Z" fill="#2747A6"/>${portrait(p, delay)}`);
  return `
    <svg class="student-avatar-anim" style="animation-delay:${delay}s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="นักเรียนสาว ม.6/${id}">
      <clipPath id="rmc${id}"><circle cx="50" cy="50" r="50"/></clipPath>
      <g clip-path="url(#rmc${id})">${art}</g>
      <rect x="25" y="78" width="50" height="19" rx="9.5" fill="#14285A" stroke="#FFFFFF" stroke-width="2"/>
      <text x="50" y="91.6" text-anchor="middle" fill="#FFFFFF" font-family="'Prompt', sans-serif" font-weight="700" font-size="12">${id === 13 ? 'ม.ต้น' : `6/${id}`}</text>
    </svg>
  `;
}
