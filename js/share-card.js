/**
 * ฉ.ส. 35 — หน้าต่างทำการ์ด "ฉันคือ ฉ.ส. 35" ส่งไป LINE/Facebook บันทึก หรือโพสต์ให้เพื่อนในแอพดู
 * วาดบนเครื่องผู้ใช้ทั้งหมด (js/card-art.js) ไม่ส่งภาพขึ้นระบบ
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง css เก่าจะได้แสดงถูกต้อง
 */
import { AVATARS, avatarOf, realPhoto } from './avatars.js';
import { realNameOf } from './account.js';
import { W, H, STYLES, CAPTIONS, cardFonts, drawPicture } from './card-art.js';
import { myCard, postCard } from './class-cards.js';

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
const MAIN = 'flex:1 1 0;min-width:0;min-height:54px;padding:8px 6px;white-space:normal;line-height:1.3;font-size:1.02rem;';
const chip = (on) => `flex:0 0 auto;display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:5px 13px;border-radius:24px;border:3px solid ${on ? '#C8193C' : '#D5DEEE'};background:${on ? '#FFF1F1' : '#FFFFFF'};color:#14285A;font:inherit;font-weight:700;cursor:pointer;`;
const ROW = 'display:flex;gap:8px;overflow-x:auto;padding:2px 2px 6px;-webkit-overflow-scrolling:touch;';

export function openShareCard(getCtx) {
  const { me, esc, openModal, closeModal, toast, roomCode } = getCtx();
  const photo = realPhoto(me.photoNowUrl);
  const real = realNameOf(me);
  const room = Number(me.roomId) ? roomCode(me.roomId) : '';
  // เคยโพสต์ไว้แล้ว เริ่มจากแบบเดิม; ชื่อเล่นเป็นค่าเริ่มต้นเสมอ เพราะการ์ดนี้คนนอกรุ่นเห็นได้
  const posted = myCard(me.id);
  const pick = posted?.pick || { style: 'gold', pic: photo ? 'photo' : avatarOf(me.photoNowUrl)?.id || 'student', real: false, room: true, caption: 0 };
  if (pick.pic === 'photo' && !photo) pick.pic = 'student';
  let ready = null;
  let turn = 0;

  const group = (label, inner) => `<div role="group" aria-label="${label}" style="${ROW}">${inner}</div>`;
  const side = 'flex:0 0 auto;min-height:44px;padding:6px 14px;';
  openModal(`
    <div id="scRoot">
      <div style="display:flex;align-items:center;gap:8px;margin:0 0 8px;">
        <h3 style="margin:0;flex:1 1 0;min-width:0;font-size:1.2rem;">💌 การ์ดของฉัน</h3>
        <button type="button" class="btn btn-outline btn-sm" id="scSave" disabled style="${side}">💾 บันทึก</button>
        <button type="button" class="btn btn-outline btn-sm" id="scClose" aria-label="ปิด" style="${side}">✕</button>
      </div>
      <img id="scPreview" alt="ตัวอย่างการ์ดฉันคือ ฉ.ส. 35" width="${W}" height="${H}" style="display:block;width:auto;height:36vh;height:clamp(200px,calc(88dvh - 425px),560px);max-width:100%;aspect-ratio:4/5;object-fit:contain;margin:0 auto 8px;border-radius:16px;box-shadow:0 14px 30px -14px rgba(11,26,62,.6);" />
      ${group('แบบการ์ด', STYLES.map((s) => `<button type="button" data-sc="style" data-value="${s.id}"><span aria-hidden="true" style="width:24px;height:24px;border-radius:50%;background:${s.dot};"></span>${s.name}</button>`).join(''))}
      ${group('ภาพบนการ์ด', `${photo ? `<button type="button" data-sc="pic" data-value="photo" aria-label="รูปของฉัน"><img id="scPhoto" src="${esc(photo)}" alt="" style="width:42px;height:56px;object-fit:contain;" /></button>` : ''}${AVATARS.map((a) => `<button type="button" data-sc="pic" data-value="${a.id}" aria-label="${esc(a.name)}"><img src="./public/avatars/${a.id}.svg" alt="" width="42" height="56" style="width:42px;height:56px;border-radius:8px;" /></button>`).join('')}`)}
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px;">
        <button type="button" data-sc="caption">🔀 คำคม</button>
        ${real && real !== me.nickname ? '<button type="button" data-sc="real"></button>' : ''}
        ${room ? '<button type="button" data-sc="room"></button>' : ''}
      </div>
      <p style="margin:0;font-size:0.9rem;line-height:1.4;">ในแอพ: โชว์หน้าแรก 1 วัน ลบออกจากระบบต้นสัปดาห์ใหม่<br/>LINE / Facebook: คนนอกรุ่นก็เห็นได้</p>
      <div style="position:sticky;bottom:0;padding:10px 0 12px;background:var(--surface,#FFFFFF);display:flex;gap:8px;">
        <button type="button" class="btn btn-primary" id="scPost" style="${MAIN}">📣 ${posted ? 'เปลี่ยนการ์ดในแอพ' : 'โพสต์ในแอพ'}</button>
        <button type="button" class="btn btn-navy" id="scShare" disabled style="${MAIN}">📤 LINE / Facebook</button>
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
      if (sc === 'real') b.textContent = `${on ? '✓ ' : ''}ชื่อจริง`;
      if (sc === 'room') b.textContent = `${on ? '✓ ' : ''}บอกห้อง`;
      if (sc !== 'caption') b.setAttribute('aria-pressed', String(on));
      b.style.cssText = chip(on) + (sc === 'pic' ? 'padding:3px;border-radius:14px;' : '');
    });

  async function paint() {
    const mine = ++turn;
    ready = null;
    share.disabled = save.disabled = true;
    try {
      const { src, photoMissing } = await drawPicture(pick, { name: pick.real ? real : me.nickname, room: pick.room ? room : '', photoImg: $('scPhoto') });
      if (mine !== turn || !root.isConnected) return;
      if (photoMissing) {
        toast('ยังโหลดรูปของคุณไม่ได้ ใช้การ์ตูนไปก่อนนะคะ');
        pick.pic = 'student';
        mark();
      }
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
  $('scPost').onclick = async () => {
    const post = $('scPost');
    post.disabled = true;
    if (!(await postCard(getCtx, pick))) post.disabled = false;
  };
  $('scClose').onclick = closeModal;

  mark();
  root.querySelector('[data-sc="pic"][aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  cardFonts(`${me.nickname} ${real} ${room}`).then(({ late }) => {
    if (root.isConnected) paint();
    late?.then(() => root.isConnected && paint());
  });
}
