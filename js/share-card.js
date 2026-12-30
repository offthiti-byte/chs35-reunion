/**
 * ฉ.ส. 35 — การ์ดแชร์ "ฉันคือ ฉ.ส. 35"
 * วาดบนเครื่องผู้ใช้ทั้งหมด ไม่ส่งภาพขึ้นระบบ
 * การ์ดออกไปนอกรุ่น จึงมีเฉพาะข้อมูลของเจ้าของการ์ด ห้ามใส่รหัสรุ่น ลิงก์แอพ QR หรือข้อมูลการเงิน
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง css เก่าจะได้แสดงถูกต้อง
 */
import { AVATARS, avatarOf, avatarFile, realPhoto } from './avatars.js';
import { realNameOf } from './account.js';

const W = 1080;
const H = 1350;
const SERIF = '"Noto Serif Thai", "Prompt", serif';
const SANS = '"Prompt", "Sarabun", sans-serif';
const CAPTIONS = [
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

const STYLES = [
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

function drawCard(style, { picture, isPhoto, crest, name, room, caption }) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  style.paint(ctx);

  if (crest) ctx.drawImage(crest, 480, 78, 120, 120);
  write(ctx, 'โรงเรียนเฉลิมขวัญสตรี', 252, { size: 40, font: SANS, weight: 600, color: style.soft });

  const shadow = (on) => {
    ctx.shadowColor = on ? 'rgba(11,16,50,.38)' : 'transparent';
    ctx.shadowBlur = on ? 44 : 0;
    ctx.shadowOffsetY = on ? 20 : 0;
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

// ---------------------------------------------------------------------------
// ส่งออกจากเครื่อง
// ---------------------------------------------------------------------------
const ua = navigator.userAgent;
const IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
/** เบราว์เซอร์ในแอพอื่น (LINE, Facebook ฯลฯ) มักโหลดไฟล์ไม่ได้ */
const IN_APP = /\bLine\/|FBAN|FBAV|FB_IAB|Instagram|; wv\)/i.test(ua);

/** ทางสำรองที่ใช้ได้ทุกเครื่อง: ภาพเต็มจอให้กดค้าง หรือถ่ายภาพหน้าจอ */
function showBig(src) {
  document.getElementById('scBig')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div id="scBig" role="dialog" aria-modal="true" aria-label="บันทึกการ์ด" style="position:fixed;inset:0;z-index:100000;overflow-y:auto;background:#0B1A3E;color:#FFFFFF;padding:14px 14px calc(18px + env(safe-area-inset-bottom,0px));text-align:center;">
    <p style="margin:0 0 10px;font-size:1.15rem;font-weight:700;line-height:1.5;color:#FFFFFF;">👇 กดค้างที่ภาพ แล้วเลือก “บันทึกภาพ”</p>
    <img src="${src}" alt="การ์ดฉันคือ ฉ.ส. 35 ของฉัน" style="display:block;width:auto;max-width:100%;max-height:66vh;margin:0 auto;border-radius:14px;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto;" />
    <p style="margin:12px auto;max-width:420px;font-size:1rem;line-height:1.6;color:#FFFFFF;">จากนั้นเปิด LINE หรือ Facebook แล้วเลือกภาพนี้จากคลังภาพ<br/>ถ้ากดค้างแล้วไม่ขึ้นอะไร ถ่ายภาพหน้าจอนี้ได้เลยค่ะ</p>
    <button type="button" id="scBigClose" style="min-height:52px;width:100%;max-width:420px;border:0;border-radius:16px;background:#FFFFFF;color:#14285A;font:inherit;font-size:1.1rem;font-weight:700;">เสร็จแล้ว</button>
  </div>`);
  document.getElementById('scBigClose').onclick = () => document.getElementById('scBig').remove();
}

function download(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

const canShare = (file) => {
  try {
    return Boolean(navigator.share && navigator.canShare?.({ files: [file] }));
  } catch {
    return false;
  }
};

/** แปลงภาพเป็นไฟล์แบบทันที เพื่อให้ปุ่มแชร์ทำงานในจังหวะที่นิ้วแตะ (iPhone บังคับ) */
function toFile(dataUrl) {
  const bytes = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
  return new File([Uint8Array.from(bytes, (c) => c.charCodeAt(0))], 'chs35-card.jpg', { type: 'image/jpeg' });
}

// ---------------------------------------------------------------------------
// หน้าต่างทำการ์ด
// ---------------------------------------------------------------------------
const chip = (on) => `flex:0 0 auto;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:6px 14px;border-radius:24px;border:3px solid ${on ? '#C8193C' : '#D5DEEE'};background:${on ? '#FFF1F1' : '#FFFFFF'};color:#14285A;font:inherit;font-weight:700;cursor:pointer;`;
const ROW = 'display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;-webkit-overflow-scrolling:touch;';

export function openShareCard(getCtx) {
  const { me, esc, openModal, closeModal, toast, roomCode } = getCtx();
  const photo = realPhoto(me.photoNowUrl);
  const real = realNameOf(me);
  const room = Number(me.roomId) ? roomCode(me.roomId) : '';
  // ชื่อเล่นเป็นค่าเริ่มต้นเสมอ เพราะการ์ดนี้คนนอกรุ่นเห็นได้
  const pick = { style: 'gold', pic: photo ? 'photo' : avatarOf(me.photoNowUrl)?.id || 'student', real: false, room: Boolean(room), caption: 0 };
  let ready = null;
  let turn = 0;

  const group = (label, inner) => `<div role="group" aria-label="${label}" style="${ROW}">${inner}</div>`;
  openModal(`
    <div id="scRoot">
      <h3 style="margin:0 0 10px;">💌 การ์ดของฉัน</h3>
      <img id="scPreview" alt="ตัวอย่างการ์ดฉันคือ ฉ.ส. 35" width="${W}" height="${H}" style="display:block;width:auto;height:auto;max-width:100%;max-height:46vh;aspect-ratio:4/5;min-height:220px;margin:0 auto 10px;border-radius:16px;background:#14285A;box-shadow:0 14px 30px -14px rgba(11,26,62,.6);" />
      ${group('แบบการ์ด', STYLES.map((s) => `<button type="button" data-sc="style" data-value="${s.id}"><span aria-hidden="true" style="width:24px;height:24px;border-radius:50%;background:${s.dot};"></span>${s.name}</button>`).join(''))}
      ${group('ภาพบนการ์ด', `${photo ? `<button type="button" data-sc="pic" data-value="photo" aria-label="รูปของฉัน"><img id="scPhoto" src="${esc(photo)}" alt="" style="width:46px;height:60px;object-fit:contain;" /></button>` : ''}${AVATARS.map((a) => `<button type="button" data-sc="pic" data-value="${a.id}" aria-label="${esc(a.name)}"><img src="./public/avatars/${a.id}.svg" alt="" width="46" height="61" style="width:46px;height:61px;border-radius:8px;" /></button>`).join('')}`)}
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 6px;">
        <button type="button" data-sc="caption">🔀 เปลี่ยนคำคม</button>
        ${real && real !== me.nickname ? '<button type="button" data-sc="real"></button>' : ''}
        ${room ? '<button type="button" data-sc="room"></button>' : ''}
      </div>
      <p style="margin:0 0 6px;font-size:0.95rem;">คนนอกรุ่นก็เห็นการ์ดนี้ได้ จึงใส่ชื่อเล่นไว้ให้ก่อนค่ะ</p>
      <div style="position:sticky;bottom:-26px;margin:0 -4px -10px;padding:10px 4px 14px;background:var(--surface,#FFFFFF);display:flex;flex-direction:column;gap:8px;">
        <button type="button" class="btn btn-primary" id="scShare" disabled style="width:100%;min-height:54px;font-size:1.1rem;">📤 ส่งไป LINE หรือ Facebook</button>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-outline" id="scSave" disabled style="flex:1 1 0;min-width:0;">💾 บันทึกภาพ</button>
          <button type="button" class="btn btn-outline" id="scClose" style="flex:1 1 0;min-width:0;">ปิด</button>
        </div>
      </div>
    </div>`);
  const root = document.getElementById('scRoot');
  const $ = (id) => root.querySelector(`#${id}`);
  const share = $('scShare');
  const save = $('scSave');

  const mark = () =>
    root.querySelectorAll('[data-sc]').forEach((b) => {
      const { sc, value } = b.dataset;
      const on = value ? pick[sc] === value : sc !== 'caption' && pick[sc];
      if (sc === 'real') b.textContent = `${on ? '✓ ' : ''}ใช้ชื่อจริง`;
      if (sc === 'room') b.textContent = `${on ? '✓ ' : ''}บอกห้อง`;
      if (sc !== 'caption') b.setAttribute('aria-pressed', String(on));
      b.style.cssText = chip(on) + (sc === 'pic' ? 'padding:4px;border-radius:14px;' : '');
    });

  /** รูปจริงโหลดแยกโดย js/faces.js รอจนรูปจริงมาแทนภาพว่าง */
  const ownPhoto = () =>
    new Promise((ok, fail) => {
      const img = $('scPhoto');
      const until = Date.now() + 12000;
      const look = () => {
        const src = img.getAttribute('src') || '';
        if (!img.dataset.face && !src.startsWith('face:')) return /^data:image\/gif;base64,R0lGODlhAQAB/.test(src) ? fail(new Error('gone')) : ok(src);
        if (!img.isConnected || Date.now() > until) return fail(new Error('slow'));
        setTimeout(look, 150);
      };
      look();
    });

  const text = () => `ฉันคือ ฉ.ส. 35 ${me.nickname} ${real} ${room} ${CAPTIONS.join('')} โรงเรียนเฉลิมขวัญสตรี`;
  const fonts = Promise.all([`600 40px ${SERIF}`, `500 40px ${SANS}`, `600 40px ${SANS}`, `700 40px ${SANS}`].map((f) => document.fonts?.load(f, text()))).catch(() => {});
  const crest = loadImage('./public/images/chslogo.png').catch(() => null);

  async function paint() {
    const mine = ++turn;
    ready = null;
    share.disabled = save.disabled = true;
    try {
      let picture;
      let isPhoto = pick.pic === 'photo';
      if (isPhoto) {
        try {
          picture = await loadImage(await ownPhoto());
        } catch {
          if (mine !== turn || !root.isConnected) return;
          toast('ยังโหลดรูปของคุณไม่ได้ ใช้การ์ตูนไปก่อนนะคะ');
          pick.pic = 'student';
          isPhoto = false;
          mark();
        }
      }
      picture ||= await loadImage(cutout(AVATARS.find((a) => a.id === pick.pic) || AVATARS[0]));
      const logo = await crest;
      if (mine !== turn || !root.isConnected) return;
      const canvas = drawCard(STYLES.find((s) => s.id === pick.style), {
        picture, isPhoto, crest: logo,
        name: pick.real ? real : me.nickname,
        room: pick.room ? room : '',
        caption: CAPTIONS[pick.caption]
      });
      const src = canvas.toDataURL('image/jpeg', 0.92);
      ready = { src, file: toFile(src) };
      $('scPreview').src = src;
      share.disabled = save.disabled = false;
    } catch {
      if (mine === turn && root.isConnected) toast('ทำการ์ดไม่สำเร็จ ลองปิดแล้วเปิดใหม่ค่ะ');
    }
  }

  root.querySelectorAll('[data-sc]').forEach((b) => {
    b.onclick = () => {
      const { sc, value } = b.dataset;
      if (sc === 'caption') pick.caption = (pick.caption + 1) % CAPTIONS.length;
      else pick[sc] = value || !pick[sc];
      mark();
      paint();
    };
  });
  share.onclick = async () => {
    if (!ready) return;
    const { src, file } = ready;
    if (!canShare(file)) {
      if (IN_APP || IOS) return showBig(src);
      download(file);
      return toast('บันทึกการ์ดลงเครื่องแล้ว เปิด LINE หรือ Facebook แล้วแนบภาพได้เลยค่ะ');
    }
    share.disabled = true;
    try {
      await navigator.share({ files: [file] });
    } catch (err) {
      if (err?.name !== 'AbortError') showBig(src); // กดยกเลิกเองไม่ต้องเตือน
    }
    share.disabled = !ready;
  };
  save.onclick = () => {
    if (!ready) return;
    if (IN_APP || IOS) return showBig(ready.src);
    download(ready.file);
    toast('บันทึกการ์ดลงเครื่องแล้วค่ะ');
  };
  $('scClose').onclick = closeModal;

  mark();
  root.querySelector('[data-sc="pic"][aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  // เน็ตช้าไม่ต้องรอตัวหนังสือสวย วาดให้ก่อน พอมาถึงแล้ววาดซ้ำ
  let late = false;
  Promise.race([fonts, new Promise((ok) => setTimeout(() => ok((late = true)), 2500))]).then(paint);
  fonts.then(() => late && root.isConnected && paint());
}
