/**
 * ฉ.ส. 35 — แจ้งเตือนแชทเข้ามือถือตอนปิดแอพ (คู่กับ sw.js, supabase/live_chat.sql และ supabase/functions/chat-push)
 * Android: Chrome เปิดได้เลย  iPhone: iOS 16.4 ขึ้นไป และต้องเปิดแอพจากไอคอนบนหน้าจอโฮม
 */
import { IS_DEMO, loadCloudConfig } from './store.js';

const KEY = 'chs35_push_rooms';
const ua = navigator.userAgent;
const isIos = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const installed = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
let demoRooms = null;

export const pushRooms = () => {
  if (IS_DEMO) return demoRooms;
  try {
    return globalThis.Notification?.permission === 'granted' ? JSON.parse(localStorage.getItem(KEY) || 'null') : null;
  } catch {
    return null;
  }
};
const remember = (rooms) => {
  if (IS_DEMO) demoRooms = rooms;
  else if (rooms) localStorage.setItem(KEY, JSON.stringify(rooms));
  else localStorage.removeItem(KEY);
};

/** on | off | denied | line | ios | none */
export function pushStatus() {
  if (pushRooms()) return 'on';
  if (IS_DEMO) return 'off';
  if (/\bLine\//i.test(ua)) return 'line';
  const able = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (isIos && !(able && installed())) return 'ios';
  if (!able) return 'none';
  return Notification.permission === 'denied' ? 'denied' : 'off';
}

const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** api = ผู้เรียกฟังก์ชันของแชท, rooms = ห้องที่รับแจ้งเตือน, ว่าง = ปิด */
export async function setPush(api, pushKey, rooms) {
  if (IS_DEMO) return remember(rooms.length ? rooms : null);
  if (!rooms.length) {
    remember(null);
    await api('chs35_push_set', { p_endpoint: '', p_p256dh: '', p_auth: '', p_rooms: [] });
    const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
    await sub?.unsubscribe();
    return;
  }
  // iPhone ให้ถามได้เฉพาะทันทีหลังแตะปุ่ม จึงต้องถามก่อนทำอย่างอื่น
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('denied');
  const manager = (await navigator.serviceWorker.ready).pushManager;
  const want = bytes(pushKey);
  let sub = await manager.getSubscription();
  const has = sub?.options?.applicationServerKey;
  if (sub && has && String(new Uint8Array(has)) !== String(want)) {
    await sub.unsubscribe();
    sub = null;
  }
  sub ||= await manager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
  const { endpoint, keys } = sub.toJSON();
  await api('chs35_push_set', { p_endpoint: endpoint, p_p256dh: keys.p256dh, p_auth: keys.auth, p_rooms: rooms });
  remember(rooms);
}

/** หลังส่งข้อความสำเร็จ บอกเซิร์ฟเวอร์ให้แจ้งคนที่ปิดแอพอยู่ ไม่ต้องรอผล */
export function notifyOthers(token, id) {
  const cfg = loadCloudConfig();
  fetch(`${cfg.supabaseUrl}/functions/v1/chat-push`, {
    method: 'POST', keepalive: true,
    headers: { apikey: cfg.supabaseAnonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, id })
  }).catch(() => {});
}
