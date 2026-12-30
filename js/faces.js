/**
 * ฉ.ส. 35 — รูปประวัติและสลิป (คู่กับ supabase/photo_split.sql)
 * ข้อมูลหลักมีแค่รหัส 'face:...' หน้าเว็บเขียน <img src="${p.photoNowUrl}"> ได้ตามปกติ
 * ไฟล์นี้จะใส่รูปจริงให้เมื่อรูปเลื่อนมาใกล้จอ และเก็บไว้ในเครื่อง ครั้งต่อไปไม่ต้องโหลดซ้ำ
 */
import { IS_DEMO, FACE_CACHE, callServer } from './store.js';

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const isImage = (s) => /^data:image\/(png|jpe?g|webp|gif)[^,"<>]*;base64,[A-Za-z0-9+/=]+$/.test(s || '');
const keyOf = (id) => `./face/${id.slice(5)}`;
const known = new Map(); // รหัสรูป -> data URL, '' = ไม่มีรูปนี้แล้ว
const wanted = new Set();
let busy = false;

const openStore = () => globalThis.caches?.open(FACE_CACHE).catch(() => null);
let near = null;

function show(img) {
  const data = known.get(img.dataset.face);
  if (data === undefined) return false;
  if (data) img.src = data;
  delete img.dataset.face;
  return true;
}

async function loadWanted() {
  if (busy || !wanted.size) return;
  busy = true;
  const ids = [...wanted].slice(0, 8);
  ids.forEach((id) => wanted.delete(id));
  let failed = false;
  try {
    const store = await openStore();
    await Promise.all(ids.map(async (id) => {
      const text = await (await store?.match(keyOf(id)))?.text();
      if (isImage(text)) known.set(id, text);
    }));
    const missing = ids.filter((id) => !known.has(id));
    if (missing.length) {
      const { faces } = await callServer('chs35_face_get', { p_ids: missing });
      for (const id of missing) {
        const data = isImage(faces[id]) ? faces[id] : '';
        known.set(id, data);
        if (data) store?.put(keyOf(id), new Response(data)).catch(() => {});
      }
    }
  } catch {
    failed = true; // เน็ตหลุด: ช่องรูปว่างไว้ก่อน จะลองใหม่เมื่อวาดหน้าครั้งถัดไป
  }
  busy = false;
  document.querySelectorAll('img[data-face]').forEach(show);
  if (!failed) loadWanted();
}

function adopt(root) {
  const list = root.matches?.('img[src^="face:"]') ? [root] : root.querySelectorAll?.('img[src^="face:"]') || [];
  for (const img of list) {
    img.dataset.face = img.getAttribute('src');
    if (show(img)) continue;
    img.src = BLANK;
    if (near) near.observe(img);
    else wanted.add(img.dataset.face);
  }
  if (list.length) loadWanted();
}

/** รูปที่ไม่มีใครใช้แล้ว เช่นเพื่อนเปลี่ยนรูปหรือถูกลบ เอาออกจากเครื่องด้วย */
export async function forgetUnusedFaces(state) {
  const used = new Set([...state.profiles, ...state.registrations].flatMap((x) => [x.photoNowUrl, x.photoThenUrl, x.slipDataUrl]).filter((u) => u?.startsWith('face:')));
  const store = await openStore();
  for (const req of (await store?.keys()) || []) if (!used.has(`face:${req.url.split('/').pop()}`)) store.delete(req);
}

export function startFaces() {
  if (IS_DEMO) return;
  if ('IntersectionObserver' in window) {
    near = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        near.unobserve(target);
        if (target.dataset.face) wanted.add(target.dataset.face);
      }
      loadWanted();
    }, { rootMargin: '300px' });
  }
  // ทำงานก่อนเบราว์เซอร์วาดจอ จึงไม่เห็นรูปแตก
  new MutationObserver((changes) => changes.forEach((c) => (c.type === 'attributes' ? adopt(c.target) : c.addedNodes.forEach(adopt)))).observe(document.body, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['src']
  });
  adopt(document.body);
}
