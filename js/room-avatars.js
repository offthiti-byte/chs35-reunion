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

export function renderRoomStudentAvatarSvg(roomId, size = 62) {
  const id = Math.min(13, Math.max(1, Number(roomId) || 1));
  const p = ROOM_PERSONAS[id];

  // Back hair layer
  let backHair = '';
  if (p.style === 'pigtails') {
    backHair = `<circle cx="22" cy="54" r="11" fill="${p.hair}"/><circle cx="78" cy="54" r="11" fill="${p.hair}"/>`;
  } else if (p.style === 'ponytail') {
    backHair = `<ellipse cx="78" cy="36" rx="12" ry="18" transform="rotate(24 78 36)" fill="${p.hair}"/>`;
  } else if (p.style === 'bun') {
    backHair = `<circle cx="50" cy="14" r="12" fill="${p.hair}"/>`;
  } else if (p.style === 'medium' || p.style === 'halfup' || p.style === 'wavy') {
    backHair = `<path d="M24 44 Q20 72 30 80 L70 80 Q80 72 76 44 Z" fill="${p.hair}"/>`;
  } else if (p.style === 'sidebraid') {
    backHair = `<circle cx="73" cy="60" r="8" fill="${p.hair}"/><circle cx="75" cy="70" r="7" fill="${p.hair}"/><circle cx="74" cy="79" r="5" fill="${p.hair}"/>`;
  }

  // Eyes & smile
  const eyes =
    p.smile === 'wink'
      ? `<circle cx="41" cy="49" r="3" fill="#1E1B4B"/><path d="M55 49 Q59 45 63 49" fill="none" stroke="#1E1B4B" stroke-width="2.6" stroke-linecap="round"/>`
      : `<circle cx="41" cy="49" r="3" fill="#1E1B4B"/><circle cx="59" cy="49" r="3" fill="#1E1B4B"/><circle cx="42" cy="48" r="1" fill="#FFF"/><circle cx="60" cy="48" r="1" fill="#FFF"/>`;

  const mouth =
    p.smile === 'big'
      ? `<path d="M43 58 Q50 67 57 58 Z" fill="#E11D48"/>`
      : p.smile === 'happy'
      ? `<path d="M43 58 Q50 65 57 58" fill="none" stroke="#E11D48" stroke-width="2.8" stroke-linecap="round"/>`
      : `<path d="M45 59 Q50 63 55 59" fill="none" stroke="#D62828" stroke-width="2.4" stroke-linecap="round"/>`;

  const glasses = p.glasses
    ? `<circle cx="41" cy="49" r="7" fill="none" stroke="#123370" stroke-width="2"/><circle cx="59" cy="49" r="7" fill="none" stroke="#123370" stroke-width="2"/><line x1="48" y1="49" x2="52" y2="49" stroke="#123370" stroke-width="2"/>`
    : '';

  // Accessories
  let acc = '';
  if (p.acc === 'clip-red') acc = `<rect x="61" y="31" width="9" height="4" rx="2" fill="#E11D48" transform="rotate(15 65 33)"/>`;
  else if (p.acc === 'clip-gold') acc = `<circle cx="64" cy="33" r="4.5" fill="#FACC15" stroke="#B45309" stroke-width="1"/>`;
  else if (p.acc === 'clip-blue') acc = `<rect x="30" y="31" width="9" height="4" rx="2" fill="#2563EB" transform="rotate(-15 34 33)"/>`;
  else if (p.acc === 'star-clip') acc = `<text x="61" y="38" font-size="11" fill="#FACC15">★</text>`;
  else if (p.acc === 'bow-blue') acc = `<circle cx="24" cy="44" r="4.5" fill="#123370"/><circle cx="76" cy="44" r="4.5" fill="#123370"/>`;
  else if (p.acc === 'bow-red') acc = `<ellipse cx="44" cy="21" rx="6" ry="3.5" fill="#E11D48"/><ellipse cx="56" cy="21" rx="6" ry="3.5" fill="#E11D48"/><circle cx="50" cy="21" r="2.5" fill="#FFF"/>`;
  else if (p.acc === 'headband-red' || p.acc === 'sport-band') acc = `<path d="M27 38 Q50 20 73 38" fill="none" stroke="${p.acc === 'sport-band' ? '#10B981' : '#E11D48'}" stroke-width="4.5" stroke-linecap="round"/>`;
  else if (p.acc === 'headband-blue') acc = `<path d="M27 38 Q50 20 73 38" fill="none" stroke="#2563EB" stroke-width="4.5" stroke-linecap="round"/>`;
  else if (p.acc === 'ribbon-white') acc = `<path d="M36 25 Q50 18 64 25" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>`;
  else if (p.acc === 'flower-white' || p.acc === 'flower-sattaban') acc = `<circle cx="66" cy="34" r="5.5" fill="#FFFFFF" stroke="#10B981" stroke-width="1.2"/><circle cx="66" cy="34" r="2" fill="#FACC15"/>`;

  const delaySec = ((id - 1) * 0.22).toFixed(2);
  return `
    <svg class="student-avatar-anim" style="animation-delay:${delaySec}s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="นักเรียนสาว ม.6/${id}">
      <rect width="100" height="100" rx="50" fill="${p.bg}"/>
      ${backHair}
      <!-- Thai High School White Blouse + Navy Uniform Collar & Red Bow -->
      <path d="M20 98 C22 76 34 70 50 70 C66 70 78 76 80 98 Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
      <path d="M36 71 L50 86 L64 71 Z" fill="#123370"/>
      <path d="M44 82 L50 87 L56 82 L54 91 L50 88 L46 91 Z" fill="#E11D48"/>
      <!-- Animated Head Group (gentle cute tilt + sparkle) -->
      <g class="student-head-bob" style="animation-delay:${delaySec}s">
        <rect x="44" y="62" width="12" height="12" rx="5" fill="${p.skin}"/>
        <circle cx="50" cy="48" r="22" fill="${p.skin}"/>
        <!-- Rosy Cheeks -->
        <ellipse cx="36" cy="54" rx="4.2" ry="2.5" fill="#FB7185" opacity="0.52"/>
        <ellipse cx="64" cy="54" rx="4.2" ry="2.5" fill="#FB7185" opacity="0.52"/>
        <!-- Top Hair & Bangs -->
        <path d="M26 46 Q27 22 50 22 Q73 22 74 46 Q64 33 50 35 Q36 33 26 46 Z" fill="${p.hair}"/>
        <g class="student-eyes-blink" style="animation-delay:${delaySec}s">${eyes}</g>
        ${glasses}
        ${mouth}
        ${acc}
      </g>
      <!-- Crisp Room Badge 6/x -->
      <rect x="26" y="79" width="48" height="17" rx="8.5" fill="#123370" stroke="#FFFFFF" stroke-width="1.8"/>
      <text x="50" y="91" text-anchor="middle" fill="#FFFFFF" font-family="'Prompt', sans-serif" font-weight="700" font-size="11">${id === 13 ? 'ม.ต้น' : `6/${id}`}</text>
    </svg>
  `;
}
