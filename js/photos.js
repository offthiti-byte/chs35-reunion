/**
 * ฉ.ส. 35 — มุมอวดภาพ (คู่กับ supabase/photo_corner.sql)
 * ภาพไม่อยู่ใน state หลัก และไม่ถูกเก็บลงเครื่อง โหลดทีละ 12 ภาพย่อ ภาพใหญ่โหลดเมื่อแตะดู
 * สไตล์อยู่ในไฟล์นี้ เพื่อให้หน้าไม่เพี้ยนบนเครื่องที่ยังค้าง styles.css เก่า
 */
import { IS_DEMO, access, loadCloudConfig } from './store.js';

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
  demoItem(3, 'นก (ม.6.5)', 'ซ้อมถ่ายภาพหมู่ก่อนวันจริง สวยทุกคนเลย', 1, 14, './public/images/hero-chs35.jpg', [
    { id: 'n1', author: 'อ้อย (ม.6.4)', text: 'คิดถึงทุกคนเลย เจอกันวันงานนะ', at: new Date(Date.now() - DAY / 2).toISOString() }
  ]),
  demoItem(2, 'น้อย (ม.6.8)', 'เปิดกรุอัลบั้มเก่า ใครจำวันนี้ได้บ้าง', 9, 21, './public/images/yearbook-scrapbook.jpg')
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
    if (act === 'like' || act === 'unlike') {
      x.liked = act === 'like';
      x.likes += x.liked ? 1 : -1;
    }
    if (act === 'comment') x.notes.push({ id: `n${Date.now()}`, author, text, at: new Date().toISOString(), canDelete: true });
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
    }
  }
  loading = false;
  loadedAt = Date.now();
  redraw(app);
}

const redraw = (app) => document.getElementById('photoCorner') && app.render();
const src = (s) => (/^(data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+|\.\/public\/[\w./-]+)$/.test(s) ? s : '');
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
        ${x.caption ? `<p class="ph-cap">${esc(x.caption)}</p>` : ''}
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
    <img id="phBig" src="${src(known.thumb)}" alt="${esc(known.caption || `ภาพของ ${known.author}`)}" style="display:block;width:100%;max-height:60vh;object-fit:contain;border-radius:12px;background:#EBF0FA;" />
    ${known.caption ? `<p style="font-weight:600;margin:12px 0 0;overflow-wrap:anywhere;">${esc(known.caption)}</p>` : ''}
    <p class="ph-by" style="margin:6px 0 10px;">${esc(known.author)} • ลงเมื่อ ${dateOf(known.at)} • ลบเอง ${dateOf(known.expires)}</p>
    <div class="btn-row" style="align-items:center;">${likeButton(known)}
      ${known.canDelete ? '<button type="button" class="btn btn-outline btn-sm" id="phDelete">🗑️ ลบภาพ</button>' : ''}
      <button type="button" class="btn btn-outline btn-sm" id="phClose" style="margin-left:auto;">ปิด</button></div>
    <div id="phNotes" style="margin-top:14px;"><p role="status">กำลังโหลด...</p></div>
    <form id="phNoteForm" style="display:flex;gap:8px;flex-wrap:wrap;">
      <input class="input" id="phNoteText" maxlength="300" required aria-label="ความเห็น" placeholder="เขียนถึงเพื่อน..." style="flex:1;min-width:180px;" />
      <button type="submit" class="btn btn-primary btn-sm">ส่ง</button>
    </form></div>`);
  const view = document.getElementById('phView');
  const part = (sel) => view.querySelector(sel);

  const refresh = async () => {
    const out = await photoApi.get(id);
    update(out.item);
    if (!view.isConnected) return;
    part('#phBig').src = src(out.photo);
    part('#phNotes').innerHTML = out.notes.map((n) => `
      <div class="ph-note"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
        <span class="ph-by"><strong>${esc(n.author)}</strong> • ${dateOf(n.at)}</span>
        ${n.canDelete ? `<button type="button" class="btn btn-outline btn-sm" data-note-del="${esc(n.id)}" style="min-height:32px;padding:2px 10px;">ลบ</button>` : ''}
      </div><p>${esc(n.text)}</p></div>`).join('');
    view.querySelectorAll('[data-note-del]').forEach((b) => (b.onclick = () => run(b, () => photoApi.act(id, 'uncomment', b.dataset.noteDel))));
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
