/**
 * ฉ.ส. 35 — ภาพประกอบโหวตและประกาศ (คู่กับ supabase/member_posts.sql)
 * ใน state เก็บแค่รหัสภาพ ตัวภาพโหลดแยกเมื่อต้องแสดง แอพจึงไม่หนักขึ้นตามจำนวนภาพ
 */
import { IS_DEMO, access, loadCloudConfig } from './store.js';
import { shrinkPhoto } from './photos.js';

const cache = new Map(); // รหัสภาพ -> data URL, '' = ไม่มีภาพแล้ว
const asking = new Set();
const isImage = (s) => /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s || '');

async function rpc(name, body) {
  const cfg = loadCloudConfig();
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/chs35_pic_${name}`, {
    method: 'POST',
    headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_code: access.code, p_device: access.device, ...body })
  });
  if (!res.ok) throw new Error(`server ${res.status}`);
  const out = await res.json();
  if (!out?.ok) throw new Error(out?.error || 'server');
  return out;
}

export const shrinkPic = async (file) => (await shrinkPhoto(file, 900, 90)).dataUrl;

/** ส่งภาพขึ้นระบบ คืนรหัสภาพ */
export async function savePic(dataUrl) {
  const id = IS_DEMO ? `pic-demo${Date.now()}${cache.size}` : (await rpc('add', { p_photo: dataUrl.slice(dataUrl.indexOf(',') + 1) })).id;
  cache.set(id, dataUrl);
  return id;
}

export const picError = (err) =>
  ({
    image: 'เปิดภาพนี้ไม่ได้ ลองเลือกภาพอื่นค่ะ',
    too_big: 'ภาพใหญ่เกินไป ลองเลือกภาพอื่นค่ะ',
    full: 'พื้นที่ภาพเต็มแล้ว ลองลบโหวตหรือประกาศเก่าที่มีภาพก่อนค่ะ',
    wait: 'แนบภาพได้เมื่อกรรมการยืนยันคุณแล้วค่ะ'
  })[err?.message] || 'ส่งภาพไม่สำเร็จ ลองกดบันทึกอีกครั้งค่ะ';

/** รูปของตัวเลือกหรือประกาศ: ภาพใหม่ใช้ photoId ของเดิมใช้ photoUrl */
export function picTag(x, alt, style, esc) {
  const src = x.photoId ? cache.get(x.photoId) : x.photoUrl;
  if (src) return `<img src="${esc(src)}" alt="${esc(alt)}" style="${style}" />`;
  return x.photoId && src === undefined ? `<img data-pic="${esc(x.photoId)}" alt="${esc(alt)}" style="${style}visibility:hidden;" />` : '';
}
export const hasPic = (x) => Boolean(x.photoId ? cache.get(x.photoId) !== '' : x.photoUrl);

function fill() {
  document.querySelectorAll('img[data-pic]').forEach((img) => {
    const src = cache.get(img.dataset.pic);
    if (src === undefined) return;
    img.removeAttribute('data-pic');
    if (src) {
      img.src = src;
      img.style.visibility = '';
    } else img.remove();
  });
}

/** เรียกหลังวาดหน้า: โหลดเฉพาะภาพที่ยังไม่มีในเครื่อง */
export async function loadPics() {
  fill();
  const ids = [...new Set([...document.querySelectorAll('img[data-pic]')].map((i) => i.dataset.pic))].filter((id) => !asking.has(id)).slice(0, 20);
  if (!ids.length || IS_DEMO) return;
  ids.forEach((id) => asking.add(id));
  let ok = false;
  try {
    const { pics } = await rpc('get', { p_ids: ids });
    ids.forEach((id) => cache.set(id, isImage(pics[id]) ? pics[id] : ''));
    ok = true;
  } catch {
    // ยังไม่ผ่านการยืนยันหรือเน็ตหลุด: หน้าใช้งานได้โดยไม่มีภาพ จะลองใหม่เมื่อวาดหน้าครั้งถัดไป
  }
  ids.forEach((id) => asking.delete(id));
  fill();
  if (ok) loadPics();
}
