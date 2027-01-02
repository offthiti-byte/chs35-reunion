/**
 * ฉ.ส. 35 — มุมอวดภาพ (คู่กับ supabase/photo_corner.sql)
 * ภาพไม่อยู่ใน state หลัก และไม่ถูกเก็บลงเครื่อง โหลดทีละ 12 ภาพย่อ ภาพใหญ่โหลดเมื่อแตะดู
 * สไตล์อยู่ในไฟล์นี้ เพื่อให้หน้าไม่เพี้ยนบนเครื่องที่ยังค้าง styles.css เก่า
 */
import { IS_DEMO, access, loadCloudConfig } from './store.js';
import { icon } from './icons.js';

const STYLE = `<style>
.ph-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-top:14px}
.ph-card{background:var(--surface);border:1px solid var(--border);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.ph-frame{position:relative;display:block;width:100%;aspect-ratio:1;padding:0;border:0;overflow:hidden;background:#EBF0FA;cursor:pointer}
.ph-frame img{position:absolute;inset:0;width:100%;height:100%;max-width:none;border-radius:0}
.ph-frame .ph-back{object-fit:cover;filter:blur(16px) brightness(.85);transform:scale(1.2)}
.ph-frame .ph-front{object-fit:contain}
.ph-info{padding:10px;display:flex;flex-direction:column;gap:6px;flex:1;min-width:0}
.ph-cap{margin:0;font-weight:600;line-height:1.35;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ph-by{margin:0;font-size:.8rem;color:var(--ink-muted);overflow-wrap:anywhere}
.ph-acts{display:flex;gap:6px;margin-top:auto}
.ph-acts .react-chip{flex:1;padding:6px 4px;min-height:44px;white-space:nowrap}
.ph-like[aria-pressed="true"]{background:#FDECEC;border-color:#D62828;color:#B3261E}
.ph-note{padding:10px 12px;border-radius:12px;background:var(--cream);margin-bottom:8px;overflow-wrap:anywhere}
.ph-note p{margin:2px 0 0}
</style>`;

const TWO_MONTHS_NOTE = 'ภาพจะลบเองเมื่อครบ 2 เดือนนับจากวันที่ลง ภาพไหนอยากเก็บไว้ ให้เซฟลงเครื่องก่อนนะคะ';
const ERRORS = {
  wait: 'มุมอวดภาพเปิดให้เพื่อนที่กรรมการยืนยันแล้วค่ะ',
  code: 'รหัสใช้ไม่ได้แล้ว กรุณาขอรหัสใหม่จากกลุ่ม LINE ห้องค่ะ',
  blocked: 'ใส่รหัสผิดหลายครั้ง กรุณารอ 15 นาทีค่ะ',
  quota: 'ลงได้คนละไม่เกิน 20 ภาพในช่วง 2 เดือน ลบภาพเก่าของคุณก่อน แล้วลงใหม่ได้ค่ะ',
  full: 'ตอนนี้มุมอวดภาพเต็ม รอภาพเก่าครบกำหนดลบก่อนนะคะ',
  gone: 'ภาพนี้ถูกลบไปแล้วค่ะ',
  bad_text: 'กรุณาพิมพ์ข้อความก่อนกดบันทึกค่ะ',
  too_big: 'ภาพใหญ่เกินไป ลองเลือกภาพอื่นค่ะ',
  image: 'เปิดภาพนี้ไม่ได้ ลองเลือกภาพอื่นค่ะ'
};
export const photoError = (err) => ERRORS[err?.message] || 'เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งค่ะ';

/** ย่อภาพให้ไม่เกิน maxKb โดยลดคุณภาพก่อน แล้วจึงลดขนาด การวาดใหม่ทำให้พิกัดสถานที่ที่ติดมากับภาพหายไปด้วย */
export async function shrinkPhoto(file, maxSide, maxKb) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('image'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    let side = maxSide;
    let dataUrl = '';
    for (let round = 0; round < 6; round++, side *= 0.8) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.78, 0.68, 0.58]) {
        dataUrl = canvas.toDataURL('image/webp', quality);
        // iPhone สร้าง WebP ไม่ได้ จึงใช้ JPEG
        if (!dataUrl.startsWith('data:image/webp')) dataUrl = canvas.toDataURL('image/jpeg', quality);
        const approxKb = Math.round((dataUrl.length * 3) / 4 / 1024);
        if (approxKb <= maxKb) return { dataUrl, approxKb };
      }
    }
    throw new Error('too_big');
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function rpc(name, body) {
  const cfg = loadCloudConfig();
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/chs35_photo_${name}`, {
    method: 'POST',
    headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_code: access.code, p_device: access.device, ...body })
  });
  if (!res.ok) throw new Error(`server ${res.status}`);
  const out = await res.json();
  if (!out?.ok) throw new Error(out?.error || 'server');
  return out;
}

// โหมดสาธิต: ภาพและไลก์อยู่ในหน่วยความจำ ไม่ส่งไปไหน
const DAY = 86400000;
const plus2Months = (ms) => {
  const d = new Date(ms);
  const day = d.getDate();
  d.setMonth(d.getMonth() + 2);
  if (d.getDate() !== day) d.setDate(0);
  return d.toISOString();
};
const demoItem = (id, author, caption, daysAgo, likes, src, notes = []) => {
  const at = Date.now() - daysAgo * DAY;
  return { id, author, caption, at: new Date(at).toISOString(), expires: plus2Months(at), likes, liked: false, canDelete: false, thumb: src, notes };
};
let demo = !IS_DEMO ? [] : [
  { ...demoItem(7, 'นก (ม.6.5)', 'ซ้อมถ่ายภาพหมู่ก่อนวันจริง สวยทุกคนเลย', 0.2, 14, './public/images/hero-chs35.jpg', [
    { id: 'n1', author: 'อ้อย (ม.6.4)', text: 'คิดถึงทุกคนเลย เจอกันวันงานนะ', at: new Date(Date.now() - DAY / 4).toISOString(), canDelete: true }
  ]), canDelete: true },
  demoItem(6, 'เก๋ (ม.6.1)', 'เตรียมโปสเตอร์ไลฟ์เปิดกล้องทั้งรุ่นพร้อมแล้ว!', 1, 19, './public/images/live-meet-poster.svg', [
    { id: 'n2', author: 'ตุ๊กตา (ม.6.2)', text: 'น่ารักมาก รอเข้าไลฟ์เลย', at: new Date(Date.now() - DAY / 3).toISOString() }
  ]),
  demoItem(5, 'น้อย (ม.6.8)', 'เปิดกรุอัลบั้มเก่า ใครจำวันนี้ได้บ้าง', 3, 21, './public/images/yearbook-scrapbook.jpg'),
  demoItem(4, 'เอ๋ (ม.6.1)', 'ภาพการ์ตูนรวมรุ่น น่ารักสดใสสุดๆ', 5, 11, './public/images/happy-genx-animated.svg'),
  demoItem(3, 'ติ๋ม (ม.6.7)', 'แวะกินก๋วยเตี๋ยวเจ้าเดิมหน้าโรงเรียน', 8, 16, './public/images/hero-chs35.jpg'),
  demoItem(2, 'หมวย (ม.6.12)', 'ย้อนวัย ฉ.ส. สมุดเฟรนด์ชิปยังเก็บไว้เลย', 12, 24, './public/images/yearbook-scrapbook.jpg')
];
const demoCard = ({ notes, ...x }) => ({ ...x, comments: notes.length });
const demoApi = {
  feed: async () => ({ items: demo.map(demoCard) }),
  list: async () => ({ items: demo.map(demoCard), total: demo.length, more: false }),
  get: async (id) => {
    const x = demo.find((d) => d.id === id);
    if (!x) throw new Error('gone');
    return { item: demoCard(x), photo: x.photo || x.thumb, notes: x.notes };
  },
  add: async (thumb, photo, caption, author) => {
    demo.unshift({ ...demoItem(Date.now(), author, caption, 0, 0, thumb), photo, canDelete: true });
  },
  act: async (id, act, text, author) => {
    const x = demo.find((d) => d.id === id);
    if (act === 'delete') demo = demo.filter((d) => d.id !== id);
    if (act === 'caption' && x) x.caption = String(text || '').trim().slice(0, 300);
    if (act === 'like' || act === 'unlike') {
      x.liked = act === 'like';
      x.likes += x.liked ? 1 : -1;
    }
    if (act === 'comment') x.notes.push({ id: `n${Date.now()}`, author, text, at: new Date().toISOString(), canDelete: true });
    if (act === 'edit_comment' && x) {
      const p = JSON.parse(text || '{}');
      const n = x.notes.find((it) => it.id === p.id);
      if (!n || !String(p.text || '').trim()) throw new Error('bad_text');
      n.text = String(p.text).trim().slice(0, 300);
      n.edited = true;
    }
    if (act === 'uncomment') x.notes = x.notes.filter((n) => n.id !== text);
    return { item: demoCard(x) };
  }
};
const bare = (dataUrl) => dataUrl.slice(dataUrl.indexOf(',') + 1);
export const photoApi = IS_DEMO ? demoApi : {
  list: (before) => rpc('list', { p_before: before }),
  get: (id) => rpc('get', { p_id: id }),
  add: (thumb, photo, caption) => rpc('add', { p_thumb: bare(thumb), p_photo: bare(photo), p_caption: caption }),
  act: (id, act, text = '') => rpc('act', { p_id: id, p_act: act, p_text: text }),
  feed: () => rpc('feed', {})
};

/** กรรมการลบสมาชิกพร้อมโพสต์: ลบภาพ ไลก์ และความเห็นในมุมอวดภาพด้วย */
export const removePhotosOf = async (profileId) => {
  if (!IS_DEMO) await rpc('act', { p_id: 0, p_act: 'remove_author', p_text: profileId });
};

const PAGE = 12;
let items = null;
let more = false;
let error = '';
let loading = false;
let loadedAt = 0;

async function load(app, next = false) {
  if (loading) return;
  loading = true;
  try {
    const out = await photoApi.list(next ? items.at(-1)?.id ?? null : null);
    items = next ? [...items, ...out.items] : out.items;
    more = out.more;
    error = '';
    // กรรมการลบได้ทุกภาพ จึงดูชื่อด้วย
    if (items.some((x) => x.canDelete && x.author === app.myName())) document.dispatchEvent(new Event('chs35:myphoto')); // js/badges.js
  } catch (err) {
    if (next) app.showToast(photoError(err));
    else {
      error = photoError(err);
      // หมดสิทธิ์ดูแล้ว ไม่ค้างภาพเดิมไว้บนจอ
      if (['wait', 'code'].includes(err.message)) items = null;
      loadedAt = 0; // ลองดึงใหม่ได้ทันทีเมื่อซิงก์สิทธิ์เสร็จ
    }
  }
  loading = false;
  if (!error) loadedAt = Date.now();
  redraw(app);
}

/** เรียกหลังซิงก์ข้อมูล/ยืนยันสิทธิ์เสร็จ เพื่อให้ภาพในหน้าแรกขึ้นทันทีโดยไม่ต้องรอ 60 วินาที */
export function refreshHomePhotos(app) {
  if (!loading && (!items || !items.length || error) && document.getElementById('homePhotoSpotlight')) {
    loadedAt = 0;
    load(app);
  }
}

const redraw = (app) => {
  if (document.getElementById('photoCorner') || document.getElementById('homePhotoSpotlight')) app.render();
};
const src = (s) => (/^(data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+|\.\/public\/[\w./-]+)$/.test(s) ? s : '');
const dateOf = (iso) => new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
const likeLabel = (x) => `${x.liked ? '❤️' : '🤍'} ${Number(x.likes)}`;
const likeButton = (x) =>
  `<button type="button" class="react-chip ph-like" data-ph-like="${Number(x.id)}" aria-pressed="${!!x.liked}" aria-label="ถูกใจ">${likeLabel(x)}</button>`;

export function renderPhotoCorner({ esc }) {
  const cards = (items || []).map((x) => `
    <article class="ph-card">
      <button type="button" class="ph-frame" data-ph-open="${Number(x.id)}" aria-label="ดูภาพใหญ่ของ ${esc(x.author)}">
        <img class="ph-back" src="${src(x.thumb)}" alt="" aria-hidden="true" /><img class="ph-front" src="${src(x.thumb)}" alt="${esc(x.caption || `ภาพของ ${x.author}`)}" />
      </button>
      <div class="ph-info">
        <p class="ph-cap" data-ph-cap="${Number(x.id)}" style="${x.caption ? '' : 'display:none;'}">${esc(x.caption)}</p>
        <p class="ph-by">${esc(x.author)}<br />${dateOf(x.at)}</p>
        <div class="ph-acts">${likeButton(x)}<button type="button" class="react-chip" data-ph-open="${Number(x.id)}" aria-label="ความเห็น">💬 ${Number(x.comments)}</button></div>
      </div>
    </article>`).join('');
  return `${STYLE}
    <div id="photoCorner">
      <div class="card card-warm" style="margin-bottom:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <h3 style="font-size:1.2rem;">📸 อวดภาพให้เพื่อนดู</h3>
            <p style="font-size:0.9rem;margin:4px 0 0;">เห็นเฉพาะเพื่อนที่กรรมการยืนยันแล้ว<br />⏳ ${TWO_MONTHS_NOTE}</p>
          </div>
          <button type="button" class="btn btn-primary" id="phAddBtn">📷 ลงภาพ</button>
        </div>
      </div>
      ${error ? `<div class="card" role="alert" style="text-align:center;margin-top:14px;"><p>${esc(error)}</p><button type="button" class="btn btn-outline btn-sm" id="phRetryBtn">ลองใหม่</button></div>` : ''}
      ${!items && !error ? '<p style="text-align:center;padding:28px;" role="status">กำลังโหลดภาพ...</p>' : ''}
      ${items && !items.length && !error ? '<div class="card" style="text-align:center;padding:28px;margin-top:14px;"><h3>ยังไม่มีภาพ</h3><p>ลงภาพสวย ๆ ให้เพื่อนดูเป็นคนแรกเลยค่ะ</p></div>' : ''}
      ${cards ? `<div class="ph-grid">${cards}</div>` : ''}
      ${more ? '<div style="text-align:center;margin-top:16px;"><button type="button" class="btn btn-outline" id="phMoreBtn">ดูภาพเก่ากว่านี้</button></div>' : ''}
    </div>`;
}

export function bindPhotoCorner(app) {
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  on('phAddBtn', () => openAddPhoto(app));
  on('phRetryBtn', () => load(app));
  on('phMoreBtn', (e) => {
    e.currentTarget.disabled = true;
    load(app, true);
  });
  document.querySelectorAll('#photoCorner [data-ph-open]').forEach((b) => (b.onclick = () => openPhoto(app, Number(b.dataset.phOpen))));
  bindLikes(app, document.getElementById('photoCorner'));
  // เปิดดูใหม่หลัง 1 นาทีให้ดึงภาพล่าสุด ยกเว้นตอนเลื่อนดูภาพเก่าอยู่
  if (Date.now() - loadedAt > 60000 && (!items || items.length <= PAGE)) load(app);
}

function bindLikes(app, root) {
  root.querySelectorAll('[data-ph-like]').forEach((b) => {
    b.onclick = async () => {
      const liked = b.getAttribute('aria-pressed') !== 'true';
      b.disabled = true;
      try {
        update((await photoApi.act(Number(b.dataset.phLike), liked ? 'like' : 'unlike')).item);
      } catch (err) {
        app.showToast(photoError(err));
      }
      b.disabled = false;
    };
  });
}

/** ปรับตัวเลขบนหน้าโดยไม่วาดใหม่ทั้งหน้า */
function update(item) {
  const old = items?.find((x) => x.id === item.id);
  if (old) Object.assign(old, item);
  document.querySelectorAll(`[data-ph-like="${Number(item.id)}"]`).forEach((b) => {
    b.setAttribute('aria-pressed', String(!!item.liked));
    b.textContent = likeLabel(item);
  });
  document.querySelectorAll(`#photoCorner .react-chip[data-ph-open="${Number(item.id)}"]`).forEach((b) => (b.textContent = `💬 ${Number(item.comments)}`));
  document.querySelectorAll(`[data-phs-cmt="${Number(item.id)}"]`).forEach((el) => (el.innerHTML = `${icon('chat', 12)} ${Number(item.comments)}`));
  document.querySelectorAll(`[data-phs-like="${Number(item.id)}"]`).forEach((el) => (el.innerHTML = `${icon('heart', 12)} ${Number(item.likes)}`));
  document.querySelectorAll(`#photoCorner [data-ph-cap="${Number(item.id)}"]`).forEach((el) => {
    el.textContent = item.caption || '';
    el.style.display = item.caption ? '' : 'none';
  });
}

/* ==========================================================================
 * ไฮไลท์ "อวดภาพ" บนหน้าแรก:
 * - มี 1–5 ภาพ: โชว์ภาพล่าสุดครบทั้งหมด (สูงสุด 5 ภาพ)
 * - มีมากกว่า 5 ภาพ: ดัน 2 ภาพใหม่ล่าสุด + สุ่ม 3 ภาพเก่าหมุนเวียน (รวม 5 ภาพเด่น!)
 *   พร้อมปุ่ม "สุ่มภาพอื่น" ให้เพื่อนกดดูภาพวนไปได้เรื่อยๆ
 * - แตะภาพไหนก็เปิดดูภาพใหญ่ กดไลก์ และคอมเมนต์พูดคุยใต้ภาพได้ทันที!
 * ========================================================================== */
const SPOT_CSS = `
.phs-spot{position:relative;background:linear-gradient(145deg,#FFE4EE 0%,#FFFDF5 52%,#FFF3B0 100%);border:2.5px solid #111;border-radius:26px;box-shadow:6px 6px 0 #111;padding:15px 15px 14px;color:#111;min-width:0;max-width:100%;box-sizing:border-box}
.phs-badge{position:absolute;top:-12px;right:14px;background:#FF2E63;color:#FFF;border:2px solid #111;border-radius:999px;padding:3px 12px;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:.75rem;transform:rotate(3deg);box-shadow:2px 2px 0 #111}
.phs-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.phs-head h2{margin:0;font-family:'Sriracha','Mitr',cursive !important;font-size:clamp(1.28rem,4.6vw,1.58rem);line-height:1.18;color:#111 !important;text-shadow:2px 2px 0 #FFF}
.phs-sub{margin:3px 0 0;font-size:.86rem;font-weight:600;color:#333;line-height:1.35}
.phs-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.phs-acts .btn{min-height:38px;padding:6px 11px !important;font-size:.84rem !important;white-space:nowrap}
.phs-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;width:100%}
.phs-grid.phs-n1{grid-template-columns:1fr}
.phs-grid.phs-n2{grid-template-columns:1fr}
@media (min-width:600px){.phs-grid.phs-n2{grid-template-columns:repeat(2,minmax(0,1fr))}}
.phs-grid.phs-n2 .phs-card.is-hero{grid-column:auto;grid-row:auto;box-shadow:4px 4px 0 #FF2E63}
.phs-grid.phs-n2 .phs-imgwrap,.phs-grid.phs-n2 .phs-card.is-hero .phs-imgwrap{aspect-ratio:4/3;min-height:170px}
@media (min-width:720px){.phs-grid.phs-n3{grid-template-columns:repeat(3,minmax(0,1fr))}.phs-grid.phs-n3 .phs-card.is-hero{grid-column:auto;grid-row:auto}.phs-grid.phs-n4,.phs-grid.phs-n5{grid-template-columns:repeat(4,minmax(0,1fr))}.phs-grid.phs-n4 .phs-card.is-hero,.phs-grid.phs-n5 .phs-card.is-hero{grid-column:span 2;grid-row:span 2}}
.phs-card{position:relative;display:flex;flex-direction:column;border:2.5px solid #111;border-radius:18px;background:#FFF;box-shadow:4px 4px 0 #111;overflow:hidden;padding:0;text-align:left;cursor:pointer;color:#111;font-family:inherit;min-width:0;transition:transform .12s ease,box-shadow .12s ease}
.phs-card:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
.phs-card.is-hero{grid-column:1 / -1;border-color:#111;box-shadow:5px 5px 0 #FF2E63}
.phs-imgwrap{position:relative;width:100%;aspect-ratio:4/3;background:#F1F5F9;overflow:hidden}
.phs-card.is-hero .phs-imgwrap{aspect-ratio:16/10}
@media (min-width:720px){.phs-card.is-hero .phs-imgwrap{aspect-ratio:auto;flex:1;min-height:220px}}
.phs-imgwrap img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 35%;display:block}
.phs-tag{position:absolute;top:7px;left:7px;padding:2px 8px;border-radius:999px;border:1.5px solid #111;font-family:'Space Grotesk','Mitr',sans-serif;font-size:.7rem;font-weight:800;line-height:1.25;background:#C6F135;color:#111;box-shadow:1.5px 1.5px 0 #111}
.phs-tag.rand{background:#70D6FF}
.phs-meta{padding:7px 9px 8px;display:flex;flex-direction:column;gap:3px;min-width:0;background:#FFF}
.phs-cap{margin:0;font-size:.84rem;font-weight:700;line-height:1.28;color:#111;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.phs-card.is-hero .phs-cap{font-size:.94rem}
.phs-row{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:.76rem;font-weight:700;color:#444}
.phs-row .phs-by{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.phs-pills{display:inline-flex;gap:6px;flex:0 0 auto;color:#111}
.phs-pills > span{display:inline-flex;align-items:center;gap:2px}
.phs-pills svg{flex:0 0 auto;display:block}
.phs-empty{padding:18px 12px;border-radius:16px;border:2px dashed #111;background:rgba(255,255,255,.75);text-align:center;font-weight:700}
`;
function ensureSpotCss() {
  if (!document.getElementById('phsSpotCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="phsSpotCss">${SPOT_CSS}</style>`);
  }
}

let spotSeed = Math.floor(Math.random() * 1e6);
let spotPickIds = null;

function shuffleWithSeed(list, seed) {
  const arr = [...list];
  let s = seed || 1;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickSpotlightPhotos(all) {
  if (!all || !all.length) return [];
  const newest = [...all].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  if (newest.length <= 5) {
    return newest.map((x, i) => ({ x, kind: i === 0 ? 'latest' : 'new' }));
  }
  // มีมากกว่า 5 ภาพ: ดัน 2 ภาพใหม่ล่าสุด + สุ่ม 3 ภาพจากที่เหลือ (จำชุดไว้จนกว่าจะกดสุ่มใหม่)
  const top2 = newest.slice(0, 2);
  const rest = newest.slice(2);
  let pickedRest;
  if (spotPickIds && spotPickIds.length === 3) {
    const byId = new Map(rest.map((r) => [r.id, r]));
    const kept = spotPickIds.map((id) => byId.get(id)).filter(Boolean);
    pickedRest = kept.length === 3 ? kept : shuffleWithSeed(rest, spotSeed).slice(0, 3);
  } else {
    pickedRest = shuffleWithSeed(rest, spotSeed).slice(0, 3);
  }
  spotPickIds = pickedRest.map((r) => r.id);
  return [
    { x: top2[0], kind: 'latest' },
    { x: top2[1], kind: 'new' },
    ...pickedRest.map((x) => ({ x, kind: 'rand' }))
  ];
}

export function renderHomePhotoSpotlight(ctx) {
  if (!ctx?.trusted) return '';
  ensureSpotCss();
  const { esc } = ctx;
  const total = items?.length || 0;
  const shown = pickSpotlightPhotos(items);
  const hasMany = total > 5;
  const sub = !items && !error
    ? 'กำลังดึงภาพล่าสุดจากเพื่อนๆ...'
    : error
      ? 'เปิดดูภาพจากปุ่ม “ดูทั้งหมด” ได้ค่ะ'
      : total === 0
        ? 'ยังไม่มีภาพเลย มาลงภาพแรกให้เพื่อนคอมเมนต์กัน!'
        : hasMany
          ? `ไฮไลท์ 2 ภาพล่าสุด + สุ่ม 3 ภาพจาก ${total} ภาพ • แตะภาพเพื่อคอมเมนต์ได้เลย!`
          : `แสดงภาพล่าสุด ${total} ภาพ • แตะภาพเพื่อกดไลก์และคอมเมนต์ได้เลย!`;

  const grid = shown.length
    ? `<div class="phs-grid phs-n${shown.length}">
        ${shown
          .map(({ x, kind }, idx) => {
            const isHero = idx === 0;
            const badge = kind === 'latest' ? 'ใหม่ล่าสุด!' : kind === 'new' ? 'ใหม่' : 'สุ่มเด่น';
            return `<button type="button" class="phs-card${isHero ? ' is-hero' : ''}" data-ph-open="${Number(x.id)}" aria-label="ดูภาพและคอมเมนต์ ${esc(x.caption || x.author)}">
              <div class="phs-imgwrap">
                <img src="${src(x.thumb)}" alt="${esc(x.caption || `ภาพของ ${x.author}`)}" loading="lazy" />
                <span class="phs-tag${kind === 'rand' ? ' rand' : ''}">${badge}</span>
              </div>
              <div class="phs-meta">
                <p class="phs-cap">${esc(x.caption || 'แตะดูภาพใหญ่และคอมเมนต์')}</p>
                <div class="phs-row">
                  <span class="phs-by">${esc(x.author)}</span>
                  <span class="phs-pills"><span data-phs-like="${Number(x.id)}">${icon('heart', 12)} ${Number(x.likes)}</span><span data-phs-cmt="${Number(x.id)}">${icon('chat', 12)} ${Number(x.comments)}</span></span>
                </div>
              </div>
            </button>`;
          })
          .join('')}
      </div>`
    : `<div class="phs-empty">${!items && !error ? 'กำลังโหลดภาพ...' : error ? `${esc(error)}<br/><button type="button" class="btn btn-outline btn-sm" id="phsRetryBtn" style="margin-top:8px;">🔄 ลองโหลดภาพใหม่</button>` : 'กดปุ่ม “ลงภาพ” เพื่ออวดภาพแรกให้เพื่อนๆ แซวและคอมเมนต์ได้เลยค่ะ'}</div>`;

  return `<section id="homePhotoSpotlight" class="phs-spot" aria-label="อวดภาพเด่นของรุ่น">
      <span class="phs-badge">HOT! ★</span>
      <div class="phs-head">
        <div style="min-width:0;flex:1 1 200px;">
          <h2>📸 อวดภาพเด่นของรุ่น</h2>
          <p class="phs-sub">${esc(sub)}</p>
        </div>
        <div class="phs-acts">
          <button type="button" class="btn btn-primary btn-sm" id="phsAddBtn">ลงภาพ</button>
          <button type="button" class="btn btn-green btn-sm" id="phsCardBtn">สร้างการ์ด</button>
          ${hasMany ? '<button type="button" class="btn btn-gold btn-sm" id="phsShuffleBtn">สุ่มภาพอื่น</button>' : ''}
          <button type="button" class="btn btn-outline btn-sm" id="phsAllBtn">ดูทั้งหมด ›</button>
        </div>
      </div>
      ${grid}
    </section>`;
}

export function bindHomePhotoSpotlight(app, goAllPhotos, openMakeCard) {
  const root = document.getElementById('homePhotoSpotlight');
  if (!root) return;
  const add = document.getElementById('phsAddBtn');
  if (add) add.onclick = () => openAddPhoto(app);
  const card = document.getElementById('phsCardBtn');
  if (card) card.onclick = () => openMakeCard?.();
  const all = document.getElementById('phsAllBtn');
  if (all) all.onclick = () => goAllPhotos?.();
  const retry = document.getElementById('phsRetryBtn');
  if (retry) retry.onclick = () => { loadedAt = 0; load(app); };
  const shuf = document.getElementById('phsShuffleBtn');
  if (shuf) {
    shuf.onclick = () => {
      spotSeed = Math.floor(Math.random() * 1e6);
      spotPickIds = null;
      app.render();
    };
  }
  root.querySelectorAll('[data-ph-open]').forEach((b) => {
    b.onclick = () => openPhoto(app, Number(b.dataset.phOpen));
  });
  if (!loading && (!items || Date.now() - loadedAt > 60000)) {
    load(app);
  }
}

export function openAddPhoto(app) {
  app.openModal(`
    <h3>📷 ลงภาพอวดเพื่อน</h3>
    <form id="phForm" class="form-grid" style="margin-top:12px;">
      <div class="form-group">
        <label for="phFile">เลือกภาพ</label>
        <input type="file" accept="image/*" id="phFile" class="input" style="padding:8px;" required />
        <small id="phInfo" role="status"></small>
        <img id="phPreview" alt="ภาพที่เลือก" style="display:none;width:100%;max-height:40vh;object-fit:contain;border-radius:12px;margin-top:8px;" />
      </div>
      <div class="form-group"><label for="phCaption">คำบรรยาย (ไม่ใส่ก็ได้)</label><input class="input" id="phCaption" maxlength="200" placeholder="เช่น เที่ยวเชียงใหม่กับแก๊งเดิม" /></div>
      <p style="margin:0;padding:10px 12px;border-radius:12px;background:#FFF3CD;color:#5F4500;">⏳ ${TWO_MONTHS_NOTE}</p>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="phCancel">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm" id="phSend" disabled>ลงภาพ</button>
      </div>
    </form>`);
  const el = (id) => document.getElementById(id);
  const info = el('phInfo');
  const send = el('phSend');
  const preview = el('phPreview');
  let ready = null;
  let pick = 0;
  el('phCancel').onclick = app.closeModal;
  el('phFile').onchange = async (e) => {
    const file = e.target.files?.[0];
    const turn = ++pick;
    ready = null;
    send.disabled = true;
    preview.style.display = 'none';
    info.textContent = file ? 'กำลังย่อภาพ...' : '';
    if (!file) return;
    try {
      const photo = await shrinkPhoto(file, 1080, 170);
      const thumb = await shrinkPhoto(file, 420, 28);
      if (turn !== pick) return;
      ready = { photo: photo.dataUrl, thumb: thumb.dataUrl };
      preview.src = photo.dataUrl;
      preview.style.display = 'block';
      info.textContent = `ย่อภาพแล้ว เหลือ ${photo.approxKb} KB`;
      send.disabled = false;
    } catch (err) {
      if (turn === pick) info.textContent = photoError(err);
    }
  };
  el('phForm').onsubmit = async (e) => {
    e.preventDefault();
    if (!ready || send.disabled) return;
    send.disabled = true;
    send.textContent = 'กำลังลงภาพ...';
    try {
      await photoApi.add(ready.thumb, ready.photo, el('phCaption').value.trim(), app.myName());
    } catch (err) {
      app.showToast(photoError(err));
      send.disabled = false;
      send.textContent = 'ลงภาพ';
      return;
    }
    // ปิดเฉพาะหน้าต่างนี้ ถ้าเพื่อนปิดไปแล้วและเปิดอย่างอื่นอยู่ จะไม่ไปปิดของใหม่
    if (send.isConnected) app.closeModal();
    app.showToast('ลงภาพแล้วค่ะ');
    document.dispatchEvent(new Event('chs35:myphoto')); // js/badges.js
    load(app);
    app.onPhotoAdded?.();
  };
}

async function openPhoto(app, id) {
  const { esc } = app;
  const known = items?.find((x) => x.id === id);
  if (!known) return;
  app.openModal(`${STYLE}<div id="phView" data-id="${id}">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
      <strong style="font-size:1.02rem;color:var(--navy);">📸 ดูภาพ &amp; คอมเมนต์</strong>
      <button type="button" class="icon-circle-btn" id="phTopClose" aria-label="ปิดหน้าภาพ" style="width:auto;padding:0 12px;border-radius:999px;font-weight:800;font-size:.88rem;">✕ ปิด</button>
    </div>
    <img id="phBig" src="${src(known.thumb)}" alt="${esc(known.caption || `ภาพของ ${known.author}`)}" style="display:block;width:100%;max-height:58vh;object-fit:contain;border-radius:12px;background:#EBF0FA;" />
    <div id="phCapBox" style="margin:12px 0 0;">
      <p id="phCapText" style="font-weight:600;margin:0;overflow-wrap:anywhere;${known.caption ? '' : 'display:none;'}">${esc(known.caption)}</p>
      <form id="phCapForm" style="display:none;margin-top:6px;flex-direction:column;gap:8px;">
        <textarea class="input" id="phCapInput" maxlength="300" rows="3" aria-label="แก้ไขคำพูดใต้ภาพ" placeholder="เขียนคำบรรยายใต้ภาพ..."></textarea>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button type="button" class="btn btn-outline btn-sm" id="phCapCancel">ยกเลิก</button>
          <button type="submit" class="btn btn-primary btn-sm" id="phCapSave">💾 บันทึกคำพูด</button>
        </div>
      </form>
    </div>
    <p class="ph-by" style="margin:6px 0 10px;">${esc(known.author)} • ลงเมื่อ ${dateOf(known.at)} • ลบเอง ${dateOf(known.expires)}</p>
    <div class="btn-row" style="align-items:center;">${likeButton(known)}
      ${known.canDelete ? `<button type="button" class="btn btn-outline btn-sm" id="phCapEdit">✏️ ${known.caption ? 'แก้คำพูด' : 'เพิ่มคำพูด'}</button><button type="button" class="btn btn-outline btn-sm" id="phDelete">🗑️ ลบภาพ</button>` : ''}
      <button type="button" class="btn btn-outline btn-sm" id="phClose" style="margin-left:auto;">ปิด</button></div>
    <div id="phNotes" style="margin-top:14px;"><p role="status">กำลังโหลด...</p></div>
    <form id="phNoteForm" style="display:flex;gap:8px;flex-wrap:wrap;">
      <input class="input" id="phNoteText" maxlength="300" required aria-label="ความเห็น" placeholder="เขียนถึงเพื่อน..." style="flex:1;min-width:180px;" />
      <button type="submit" class="btn btn-primary btn-sm">ส่ง</button>
    </form></div>`);
  const view = document.getElementById('phView');
  const part = (sel) => view.querySelector(sel);

  const paintCaption = (text) => {
    const capEl = part('#phCapText');
    if (capEl) {
      capEl.textContent = text || '';
      capEl.style.display = text ? '' : 'none';
    }
    const editBtn = part('#phCapEdit');
    if (editBtn) editBtn.textContent = text ? '✏️ แก้คำพูด' : '✏️ เพิ่มคำพูด';
  };

  let curNotes = [];
  const refresh = async () => {
    const out = await photoApi.get(id);
    known.caption = out.item.caption;
    update(out.item);
    if (!view.isConnected) return;
    part('#phBig').src = src(out.photo);
    paintCaption(out.item.caption);
    curNotes = out.notes || [];
    part('#phNotes').innerHTML = curNotes.map((n) => `
      <div class="ph-note" data-note-card="${esc(n.id)}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;">
        <span class="ph-by"><strong>${esc(n.author)}</strong> • ${dateOf(n.at)}${n.edited ? ' • แก้ไขแล้ว' : ''}</span>
        ${n.canDelete ? `<span style="display:inline-flex;gap:6px;"><button type="button" class="btn btn-outline btn-sm" data-note-edit="${esc(n.id)}" style="min-height:32px;padding:2px 10px;">✏️ แก้ไข</button><button type="button" class="btn btn-outline btn-sm" data-note-del="${esc(n.id)}" style="min-height:32px;padding:2px 10px;">ลบ</button></span>` : ''}
      </div><p data-note-text="${esc(n.id)}">${esc(n.text)}</p></div>`).join('');
    view.querySelectorAll('[data-note-del]').forEach((b) => (b.onclick = () => run(b, () => photoApi.act(id, 'uncomment', b.dataset.noteDel))));
    view.querySelectorAll('[data-note-edit]').forEach((b) => {
      b.onclick = () => {
        const nid = b.dataset.noteEdit;
        const note = curNotes.find((x) => x.id === nid);
        const card = view.querySelector(`[data-note-card="${nid}"]`);
        if (!note || !card || card.querySelector('form')) return;
        const pEl = card.querySelector(`[data-note-text="${nid}"]`);
        if (pEl) pEl.style.display = 'none';
        b.style.display = 'none';
        card.insertAdjacentHTML('beforeend', `
          <form data-note-editform="${esc(nid)}" style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
            <input class="input" maxlength="300" required value="${esc(note.text)}" style="width:100%;" />
            <div style="display:flex;gap:6px;justify-content:flex-end;">
              <button type="button" class="btn btn-outline btn-sm" data-edit-cancel style="min-height:32px;padding:2px 10px;">ยกเลิก</button>
              <button type="submit" class="btn btn-primary btn-sm" style="min-height:32px;padding:2px 10px;">บันทึก</button>
            </div>
          </form>`);
        const ef = card.querySelector('form');
        const inp = ef.querySelector('input');
        inp.focus();
        ef.querySelector('[data-edit-cancel]').onclick = () => {
          ef.remove();
          if (pEl) pEl.style.display = '';
          b.style.display = '';
        };
        ef.onsubmit = async (ev) => {
          ev.preventDefault();
          const newText = inp.value.trim();
          if (!newText) return app.showToast('กรุณาพิมพ์ข้อความก่อนกดบันทึกค่ะ');
          const saveBtn = ef.querySelector('button[type="submit"]');
          if (await run(saveBtn, () => photoApi.act(id, 'edit_comment', JSON.stringify({ id: nid, text: newText })))) {
            app.showToast('แก้ไขคอมเมนต์แล้วค่ะ');
          }
        };
      };
    });
  };
  const run = async (button, job) => {
    button.disabled = true;
    let done = false;
    try {
      await job();
      done = true;
      await refresh();
    } catch (err) {
      app.showToast(photoError(err));
    }
    button.disabled = false;
    return done;
  };

  bindLikes(app, view);
  part('#phClose').onclick = app.closeModal;
  const topClose = part('#phTopClose');
  if (topClose) topClose.onclick = app.closeModal;
  const capEdit = part('#phCapEdit');
  const capForm = part('#phCapForm');
  const capInput = part('#phCapInput');
  const capCancel = part('#phCapCancel');
  if (capEdit && capForm && capInput && capCancel) {
    capEdit.onclick = () => {
      capInput.value = known.caption || '';
      capForm.style.display = 'flex';
      if (part('#phCapText')) part('#phCapText').style.display = 'none';
      capEdit.style.display = 'none';
      capInput.focus();
    };
    capCancel.onclick = () => {
      capForm.style.display = 'none';
      capEdit.style.display = '';
      paintCaption(known.caption);
    };
    capForm.onsubmit = async (e) => {
      e.preventDefault();
      const saveBtn = part('#phCapSave');
      const newCap = capInput.value.trim();
      saveBtn.disabled = true;
      try {
        const out = await photoApi.act(id, 'caption', newCap);
        known.caption = out.item.caption;
        update(out.item);
        paintCaption(known.caption);
        capForm.style.display = 'none';
        capEdit.style.display = '';
        redraw(app);
        app.showToast('แก้ไขคำพูดใต้ภาพแล้วค่ะ');
      } catch (err) {
        app.showToast(photoError(err));
      }
      saveBtn.disabled = false;
    };
  }
  part('#phNoteForm').onsubmit = async (e) => {
    e.preventDefault();
    const input = part('#phNoteText');
    const text = input.value.trim();
    const button = e.target.querySelector('button');
    if (!text || button.disabled) return;
    if (await run(button, () => photoApi.act(id, 'comment', text, app.myName()))) input.value = '';
  };
  const del = part('#phDelete');
  if (del)
    del.onclick = async () => {
      if (!del.dataset.sure) {
        del.dataset.sure = '1';
        del.textContent = 'แตะอีกครั้งเพื่อลบ';
        return;
      }
      del.disabled = true;
      try {
        await photoApi.act(id, 'delete');
      } catch (err) {
        app.showToast(photoError(err));
        del.disabled = false;
        return;
      }
      items = items.filter((x) => x.id !== id);
      if (view.isConnected) app.closeModal();
      redraw(app);
      app.showToast('ลบภาพแล้วค่ะ');
    };
  try {
    await refresh();
  } catch (err) {
    if (view.isConnected) part('#phNotes').innerHTML = `<p role="alert">${esc(photoError(err))}</p>`;
  }
}
