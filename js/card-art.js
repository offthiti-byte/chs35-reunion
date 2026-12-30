/**
 * ฉ.ส. 35 — ภาพการ์ด "ฉันคือ ฉ.ส. 35": แบบ ลวดลาย และการวาด ใช้ร่วมกันทั้งหน้าทำการ์ดและการ์ดที่โพสต์ในแอพ
 * การ์ดออกไปนอกรุ่นได้ จึงมีเฉพาะข้อมูลของเจ้าของการ์ด ห้ามใส่รหัสรุ่น ลิงก์แอพ QR หรือข้อมูลการเงิน
 */
import { AVATARS, avatarFile } from './avatars.js';

export const W = 1080;
export const H = 1350;
const SERIF = '"Noto Serif Thai", "Prompt", serif';
const SANS = '"Prompt", "Sarabun", sans-serif';
export const CAPTIONS = [
  'ผ่านมากี่ปี ก็ยังเป็นเพื่อนกัน',
  'สวยตามวัย ใจยังอยู่หลังห้อง',
  'เพื่อนเก่า คือของขวัญที่ไม่เคยเก่า',
  'อายุเป็นแค่ตัวเลข ความฮาคือของจริง',
  'คิดถึงนะ เพื่อนร่วมรุ่นของฉัน'
];

// ---------------------------------------------------------------------------
// ลวดลาย
// ---------------------------------------------------------------------------
const STAR = 'M0-1C.12-.3.3-.12 1 0 .3.12.12.3 0 1-.12.3-.3.12-1 0-.3-.12-.12-.3 0-1Z';
const HEART = 'M0 .9C-1.5-.1-1-1-.5-1-.2-1 0-.8 0-.6 0-.8.2-1 .5-1 1-1 1.5-.1 0 .9Z';

function shape(ctx, path, x, y, size, color, turn = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(size, size);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fill(new Path2D(path));
  ctx.restore();
}

function box(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sweep(ctx, x0, y0, x1, y1, colors) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, `${color.slice(0, 7)}00`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

const GOLD = ['#B98A35', '#F6E7C1', '#D9B871', '#FFF6DC', '#C79A48'];

export const STYLES = [
  {
    id: 'gold',
    name: 'หรูทอง',
    dot: 'linear-gradient(135deg,#14285A 50%,#D9B871 50%)',
    soft: '#F6E7C1',
    title: (ctx) => sweep(ctx, 220, 0, 860, 0, GOLD),
    nameColor: '#FFFFFF',
    pill: ['#D9B871', '#14285A'],
    disc: (ctx, y, r) => sweep(ctx, 540 - r, y - r, 540 + r, y + r, ['#F6E7C1', '#D9B871', '#A97C2E']),
    edge: (ctx) => sweep(ctx, 200, 200, 880, 800, GOLD),
    paint(ctx) {
      ctx.fillStyle = sweep(ctx, 0, 0, W, H, ['#1B3A7E', '#14285A', '#0B1A3E', '#0B1A3E']);
      ctx.fillRect(0, 0, W, H);
      glow(ctx, 540, 520, 620, '#3D66BE99');
      ctx.strokeStyle = '#D9B871';
      ctx.lineWidth = 1.6;
      for (const [cx, cy] of [[0, H], [W, 0]]) {
        for (let r = 60; r < 560; r += 25) {
          ctx.globalAlpha = 0.34 * (1 - r / 560);
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, 7);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.2;
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(540 + Math.cos(a) * 300, 545 + Math.sin(a) * 300);
        ctx.lineTo(540 + Math.cos(a) * (i % 2 ? 420 : 370), 545 + Math.sin(a) * (i % 2 ? 420 : 370));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = sweep(ctx, 0, 0, W, H, GOLD);
      ctx.lineWidth = 5;
      box(ctx, 36, 36, W - 72, H - 72, 46);
      ctx.stroke();
      ctx.lineWidth = 1.8;
      box(ctx, 52, 52, W - 104, H - 104, 34);
      ctx.stroke();
      [[180, 370, 30], [905, 330, 22], [925, 690, 34], [150, 740, 20], [235, 560, 12], [860, 500, 13]].forEach(([x, y, s]) => shape(ctx, STAR, x, y, s, '#F6E7C1'));
    }
  },
  {
    id: 'pink',
    name: 'หวานชมพู',
    dot: 'linear-gradient(135deg,#FFD9E6 50%,#E0245E 50%)',
    soft: '#8E1B45',
    title: (ctx) => sweep(ctx, 220, 0, 860, 0, ['#C8193C', '#F0386B', '#C8193C']),
    nameColor: '#14285A',
    pill: ['#C8193C', '#FFFFFF'],
    disc: () => '#FFFFFF',
    edge: () => '#FFFFFF',
    paint(ctx) {
      ctx.fillStyle = sweep(ctx, 0, 0, W, H, ['#FFF3E6', '#FFD9E6', '#FFC2D8']);
      ctx.fillRect(0, 0, W, H);
      glow(ctx, 540, 520, 560, '#FFFFFFCC');
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.55;
      for (let y = 30; y < H; y += 60) for (let x = (y / 60) % 2 < 1 ? 30 : 60; x < W; x += 60) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 14;
      box(ctx, 38, 38, W - 76, H - 76, 60);
      ctx.stroke();
      [[165, 380, 46, -0.3, '#F0386B'], [915, 350, 34, 0.3, '#FF7BA5'], [925, 690, 52, 0.25, '#F0386B'], [160, 720, 34, 0.2, '#FF7BA5'], [235, 560, 18, -0.2, '#FFFFFF'], [150, 960, 26, -0.3, '#FF9DBD'], [935, 930, 28, 0.3, '#FF9DBD']].forEach(([x, y, s, t, c]) => shape(ctx, HEART, x, y, s, c, t));
      [[245, 300, 20], [850, 500, 22], [220, 820, 16]].forEach(([x, y, s]) => shape(ctx, STAR, x, y, s, '#D9A441'));
    }
  },
  {
    id: 'neon',
    name: 'จี๊ดจ๊าด',
    dot: 'linear-gradient(135deg,#6D28D9,#F43F8E,#FFB03A)',
    soft: '#FFFFFF',
    title: () => '#FFFFFF',
    nameColor: '#FFE45C',
    pill: ['#FFE45C', '#3B1178'],
    disc: () => '#FFE45C',
    edge: () => '#FFFFFF',
    paint(ctx) {
      ctx.fillStyle = sweep(ctx, 0, 0, W, H, ['#2E1A8F', '#7A1FC9', '#D9277F', '#E2502F']);
      ctx.fillRect(0, 0, W, H);
      glow(ctx, 160, 180, 480, '#29B6FF88');
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 3;
      for (let i = 60; i < W; i += 80) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, H);
        ctx.stroke();
      }
      for (let i = 60; i < H; i += 80) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(W, i);
        ctx.stroke();
      }
      ctx.restore();
      ctx.lineCap = ctx.lineJoin = 'round';
      const zig = (x, y, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 13;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) ctx.lineTo(x + i * 28, y + (i % 2 ? 30 : 0));
        ctx.stroke();
      };
      zig(90, 700, '#5CF2E3');
      zig(850, 370, '#FFE45C');
      ctx.lineWidth = 13;
      ctx.strokeStyle = '#FFE45C';
      ctx.beginPath();
      ctx.arc(170, 390, 40, 0, 7);
      ctx.stroke();
      ctx.strokeStyle = '#5CF2E3';
      ctx.beginPath();
      ctx.moveTo(900, 640);
      ctx.lineTo(955, 735);
      ctx.lineTo(845, 735);
      ctx.closePath();
      ctx.stroke();
      [[240, 545, 30], [880, 520, 24], [150, 930, 28], [935, 960, 32]].forEach(([x, y, s]) => shape(ctx, STAR, x, y, s, '#FFFFFF'));
    }
  }
];

// ---------------------------------------------------------------------------
// วาดการ์ด
// ---------------------------------------------------------------------------
const loadImage = (src) =>
  new Promise((ok, fail) => {
    const img = new Image();
    if (/^https?:/.test(src)) img.crossOrigin = 'anonymous';
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error('image'));
    img.src = src;
  });

/** ตัวการ์ตูนไม่มีพื้นหลัง ให้ยืนล้นวงกลมออกมา */
const cutout = (a) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(avatarFile(a).replace(/<rect x="-7" y="-26"[^>]*\/>/, ''))}`;

function write(ctx, text, y, { size, font, weight = 700, color, max = 900 }) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  do ctx.font = `${weight} ${size}px ${font}`;
  while (ctx.measureText(text).width > max && (size -= 2) > 24);
  ctx.fillStyle = color;
  ctx.fillText(text, W / 2, y);
}

function drawCard(style, { picture, isPhoto, crest, name, room, caption }, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  style.paint(ctx);

  if (crest) ctx.drawImage(crest, 480, 78, 120, 120);
  write(ctx, 'โรงเรียนเฉลิมขวัญสตรี', 252, { size: 40, font: SANS, weight: 600, color: style.soft });

  const shadow = (on) => {
    ctx.shadowColor = on ? 'rgba(11,16,50,.38)' : 'transparent';
    ctx.shadowBlur = on ? 44 * scale : 0;
    ctx.shadowOffsetY = on ? 20 * scale : 0;
  };
  if (isPhoto) {
    // รูปจริงแสดงเต็มใบ ไม่ตัดหน้าใคร กรอบขยายตามสัดส่วนรูป
    const k = Math.min(640 / picture.width, 510 / picture.height);
    const w = picture.width * k;
    const h = picture.height * k;
    const x = (W - w) / 2;
    const y = 284 + (510 - h) / 2;
    shadow(true);
    ctx.fillStyle = style.edge(ctx);
    box(ctx, x - 11, y - 11, w + 22, h + 22, 45);
    ctx.fill();
    shadow(false);
    ctx.save();
    box(ctx, x, y, w, h, 34);
    ctx.clip();
    ctx.drawImage(picture, x, y, w, h);
    ctx.restore();
  } else {
    const y = 560;
    const r = 232;
    shadow(true);
    ctx.fillStyle = style.disc(ctx, y, r);
    ctx.beginPath();
    ctx.arc(540, y, r, 0, 7);
    ctx.fill();
    shadow(false);
    ctx.strokeStyle = style.edge(ctx);
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(540, y, r + 17, 0, 7);
    ctx.stroke();
    ctx.drawImage(picture, 540 - 205, 276, 410, 548);
  }

  write(ctx, 'ฉันคือ', 884, { size: 54, font: SANS, weight: 600, color: style.soft });
  shadow(style.id !== 'pink');
  write(ctx, 'ฉ.ส. 35', 1034, { size: 164, font: SERIF, weight: 600, color: style.title(ctx) });
  shadow(false);
  write(ctx, name, 1132, { size: 78, font: SANS, color: style.nameColor, max: 880 });
  if (room) {
    ctx.font = `600 38px ${SANS}`;
    const w = ctx.measureText(room).width + 64;
    ctx.fillStyle = style.pill[0];
    box(ctx, (W - w) / 2, 1172, w, 60, 30);
    ctx.fill();
    write(ctx, room, 1216, { size: 38, font: SANS, weight: 600, color: style.pill[1] });
  }
  write(ctx, caption, room ? 1284 : 1232, { size: 38, font: SANS, weight: 500, color: style.soft });
  return canvas;
}

/** รูปจริงโหลดแยกโดย js/faces.js รอจนรูปจริงมาแทนภาพว่าง */
function photoFrom(img) {
  return new Promise((ok, fail) => {
    const until = Date.now() + 12000;
    const look = () => {
      const src = img?.getAttribute('src') || '';
      if (!src) return fail(new Error('none'));
      if (!img.dataset.face && !src.startsWith('face:')) return /^data:image\/gif;base64,R0lGODlhAQAB/.test(src) ? fail(new Error('gone')) : ok(src);
      if (!img.isConnected || Date.now() > until) return fail(new Error('slow'));
      setTimeout(look, 150);
    };
    look();
  });
}

let crest = null;
const fontsFor = (text) => Promise.all([`600 40px ${SERIF}`, `500 40px ${SANS}`, `600 40px ${SANS}`, `700 40px ${SANS}`].map((f) => document.fonts?.load(f, text))).catch(() => {});

/** โหลดตัวหนังสือที่ต้องใช้ เน็ตช้าไม่รอเกิน 2.5 วินาที คืน { late } เมื่อควรวาดซ้ำภายหลัง */
export async function cardFonts(text) {
  const all = fontsFor(`ฉันคือ ฉ.ส. 35 โรงเรียนเฉลิมขวัญสตรี ${CAPTIONS.join('')} ${text}`);
  const slow = await Promise.race([all, new Promise((ok) => setTimeout(() => ok('slow'), 2500))]);
  return { late: slow === 'slow' ? all : null };
}

/**
 * pick = { style, pic, caption } และ name, room ที่จะแสดง; photoImg = <img> ที่ถือรูปจริงของเจ้าของการ์ด
 * คืน { src, photoMissing } ถ้ารูปจริงโหลดไม่ได้จะใช้การ์ตูนแทน
 */
export async function drawPicture(pick, { name, room, photoImg, scale = 1, quality = 0.92 }) {
  crest ||= loadImage('./public/images/chslogo.png').catch(() => (crest = null));
  let picture = null;
  if (pick.pic === 'photo') {
    try {
      picture = await loadImage(await photoFrom(photoImg));
    } catch {}
  }
  const isPhoto = Boolean(picture);
  picture ||= await loadImage(cutout(AVATARS.find((a) => a.id === pick.pic) || AVATARS.find((a) => a.id === 'student')));
  const style = STYLES.find((s) => s.id === pick.style) || STYLES[0];
  const canvas = drawCard(style, { picture, isPhoto, crest: await crest, name, room, caption: CAPTIONS[pick.caption] || CAPTIONS[0] }, scale);
  return { src: canvas.toDataURL('image/jpeg', quality), photoMissing: pick.pic === 'photo' && !isPhoto };
}
