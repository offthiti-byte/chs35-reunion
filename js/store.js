/**
 * ฉ.ส. 35 — State Store (LocalStorage Instant Mode + Plug-and-Play Supabase Cloud Config)
 * Supports 3 RBAC Roles: president (Super Admin), room_rep (Co-Reps per Room), alumni (Member)
 */

import {
  INITIAL_ROOMS,
  INITIAL_EVENTS,
  INITIAL_PROFILES,
  INITIAL_ROOM_MESSAGES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_POLLS,
  INITIAL_BROADCAST,
  INITIAL_STORIES,
  INITIAL_GLOBAL_CHAT,
  INITIAL_HEALTH_QA,
  THAI_REGIONS,
  getRegionForProvince,
  INITIAL_REGISTRATIONS,
  INITIAL_TRIPS,
  INITIAL_CARE_POSTS,
  INITIAL_RALLIES,
  INITIAL_MEETINGS
} from './data.js';
import { diff, apply, sanitize } from './sync.js';
import { SONG_POLL, hasSongPoll } from './songs.js';

// ?demo=1 ใช้ข้อมูลสมมติล้วน ไม่อ่านและไม่เขียนข้อมูลเพื่อนจริง (ใช้กับคลิปสาธิต)
export const IS_DEMO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('demo');

const STORAGE_KEY = 'chs35_app_state_v10';
const ACCESS_KEY = 'chs35_access_v1';
const DEVICE_KEY = 'chs35_dev_v1';
const PENDING_KEY = 'chs35_pending_v1';
const CACHE_KEY = 'chs35_server_copy_v1'; // คำตอบล่าสุดจากเซิร์ฟเวอร์ ใช้ขอเฉพาะส่วนที่เปลี่ยน
const CLOUD_CFG_KEY = 'chs35_cloud_config_v1';

// Pre-connected FREE Supabase Cloud Project for CHS 35 (Singapore region)
export const DEFAULT_CLOUD_CONFIG = {
  supabaseUrl: 'https://jftvsllggrxveihlviyp.supabase.co',
  supabaseAnonKey: 'sb_publishable_-L1qI6NbXz-JGZqvCWGxpg_Zvp1FgsY',
  lineLiffId: ''
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function createDefaultState() {
  return {
    activeProfileId: 'p-president', // เริ่มต้นในโหมดประธานรุ่นเพื่อให้เจ้าของโปรเจกต์เห็นสิทธิ์จัดการครบทุกส่วนทันที
    activeEventId: 'evt-2569',
    fontScale: 1, // 0 = ปกติ, 1 = ใหญ่ (แนะนำ Gen X), 2 = ใหญ่มาก
    theme: 'aurora', // 'aurora' | 'royal' | 'midnight' | 'noir'
    customAccent: '', // ผู้ใช้เลือกสีไฮไลท์เองได้
    customLogoDataUrl: '', // ประธานรุ่นอัปโหลดโลโก้ประจำรุ่นจากหน้าจัดการได้ทันที
    futureMerchEnabled: false, // เตรียมไว้สำหรับอนาคต (ปิดไว้ก่อนตามคำสั่งประธานรุ่น)
    chatRetentionDays: 90, // รีเซต/ล้างแชทเก่าอัตโนมัติทุก 3 เดือน (90 วัน) เพื่อลดพื้นที่
    lastPrunedAt: 'อัตโนมัติ (คงเฉพาะ 90 วันล่าสุด)',
    globalBroadcast: clone(INITIAL_BROADCAST),
    rooms: clone(INITIAL_ROOMS),
    events: clone(INITIAL_EVENTS),
    profiles: clone(INITIAL_PROFILES),
    roomMessages: clone(INITIAL_ROOM_MESSAGES).map((m) => ({ ...m, createdAtMs: Date.now() - 3600 * 1000 })),
    stories: clone(INITIAL_STORIES),
    globalChat: clone(INITIAL_GLOBAL_CHAT).map((m) => ({ ...m, createdAtMs: Date.now() - 3600 * 1000 })),
    healthQA: clone(INITIAL_HEALTH_QA),
    announcements: clone(INITIAL_ANNOUNCEMENTS),
    polls: [...clone(INITIAL_POLLS), clone(SONG_POLL)],
    registrations: clone(INITIAL_REGISTRATIONS),
    trips: clone(INITIAL_TRIPS),
    carePosts: clone(INITIAL_CARE_POSTS),
    rallies: clone(INITIAL_RALLIES),
    meetings: clone(INITIAL_MEETINGS),
    roomAccessRequests: [
      {
        id: 'rar-demo-1',
        profileId: 'p-103',
        targetRoomId: 5,
        reason: 'อยากแวะไปทักทายเพื่อนเก่าสมัย ม.ต้น ห้อง 6/5 ค่ะ',
        status: 'pending',
        requestedAt: 'วันนี้ 10:15 น.'
      }
    ],
    reminderLogs: [
      { id: 'rl-1', sentAt: 'วันนี้ 09:00 น.', channel: 'Google Calendar + อีเมล', subject: 'เปิดโหวตและนัดเลี้ยงรุ่น ฉ.ส. 35 ปี 2569', count: 15 }
    ]
  };
}

function blankState() {
  const s = createDefaultState();
  for (const k of Object.keys(s)) if (Array.isArray(s[k]) && !['rooms', 'events'].includes(k)) s[k] = [];
  s.activeProfileId = '';
  s.globalBroadcast = { ...s.globalBroadcast, isActive: false };
  return tidy(s);
}

export function loadState() {
  if (IS_DEMO) return tidy(createDefaultState());
  try {
    localStorage.removeItem('chs35_app_state_v9'); // เวอร์ชันเก่าให้ทุกเครื่องเป็นประธานรุ่น
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return blankState();
    const parsed = JSON.parse(raw);
    const defaults = blankState();
    const merged = tidy({ ...defaults, ...parsed });
    // Auto-prune old chats beyond chatRetentionDays (default 90 days / 3 months) to keep storage tiny!
    pruneOldChats(merged, false);
    return merged;
  } catch {
    return blankState();
  }
}

/**
 * Automatically prune chat messages older than retention window (default 90 days = 3 months)
 * Keeps permanent Yearbook profiles, registrations, polls, and Health Q&A intact!
 */
export function pruneOldChats(state, forceAll = false) {
  const days = Number(state.chatRetentionDays || 90);
  const cutoff = Date.now() - days * 86400000;
  const beforeRoom = (state.roomMessages || []).length;
  const beforeGlobal = (state.globalChat || []).length;

  if (forceAll) {
    state.roomMessages = [];
    state.globalChat = [];
  } else {
    state.roomMessages = (state.roomMessages || []).filter((m) => !m.createdAtMs || m.createdAtMs >= cutoff);
    state.globalChat = (state.globalChat || []).filter((m) => !m.createdAtMs || m.createdAtMs >= cutoff);
  }
  const removed = beforeRoom - state.roomMessages.length + (beforeGlobal - state.globalChat.length);
  if (removed > 0 || forceAll) {
    state.lastPrunedAt = `ล้างล่าสุดเมื่อสักครู่ (ลบ ${removed} ข้อความแชท)`;
  }
  return removed;
}

export function saveState(state) {
  if (IS_DEMO) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('LocalStorage quota warning:', err);
  }
}

export function resetDemoState() {
  return tidy(createDefaultState());
}

export function loadCloudConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || '{}');
    return {
      supabaseUrl: saved.supabaseUrl || DEFAULT_CLOUD_CONFIG.supabaseUrl,
      supabaseAnonKey: saved.supabaseAnonKey || DEFAULT_CLOUD_CONFIG.supabaseAnonKey,
      lineLiffId: saved.lineLiffId || ''
    };
  } catch {
    return { ...DEFAULT_CLOUD_CONFIG };
  }
}

export function saveCloudConfig(cfg) {
  localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cfg));
}

// ============================================================================
// รหัสเข้าใช้งาน + ซิงก์ผ่านฟังก์ชันที่ตรวจสิทธิ์บนเซิร์ฟเวอร์ (supabase/security_lockdown.sql)
// ============================================================================

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
  } catch {}
};

/** code = รหัสที่กรอก, role = 'member' | 'committee', mine = ชื่อที่ผูกกับเครื่องนี้, claims = คำขอรอกรรมการยืนยัน */
export const access = {
  code: '', role: '', room: 0, repRooms: [], device: '', mine: [], claims: [],
  ...(IS_DEMO ? {} : read(ACCESS_KEY) || {})
};
if (!access.device && !IS_DEMO) {
  const savedDev = read(DEVICE_KEY);
  access.device = typeof savedDev === 'string' && /^[a-f0-9]{48}$/.test(savedDev)
    ? savedDev
    : Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('');
  write(DEVICE_KEY, access.device);
} else if (access.device && !IS_DEMO) {
  write(DEVICE_KEY, access.device);
}

export const FACE_CACHE = 'chs35-faces'; // รูปเพื่อนที่เคยดูแล้วในเครื่องนี้ (js/faces.js)

export function signOutDevice() {
  [ACCESS_KEY, DEVICE_KEY, STORAGE_KEY, PENDING_KEY, CACHE_KEY].forEach((k) => localStorage.removeItem(k));
  globalThis.caches?.delete(FACE_CACHE).catch(() => {});
  ['chs35_chat_read', 'chs35_push_rooms'].forEach((k) => localStorage.removeItem(k));
  navigator.serviceWorker?.getRegistration?.().then((r) => r?.pushManager?.getSubscription()).then((s) => s?.unsubscribe()).catch(() => {});
}

// เลขบัญชีตัวอย่างที่ติดมากับโค้ด ห้ามแสดงหรือสร้าง QR เพราะอาจเป็นบัญชีของคนอื่น
const SAMPLE_ACCOUNTS = new Set(['0812345678', '6010885352', '0852218890', '0453772198']);
const isSample = (x) => SAMPLE_ACCOUNTS.has(String(x || '').replace(/\D/g, ''));

// ห้องพิเศษของเพื่อนที่เรียนด้วยกันถึง ม.3 ฐานข้อมูลเดิมมีแค่ 12 ห้อง จึงเติมให้ตอนโหลด
const JUNIOR_ROOM = {
  id: 13, code: 'เพื่อนเก่า ม.ต้น', motto: 'เรียนด้วยกันถึง ม.3 คิดถึงกันเสมอ', targetMembers: 40, lineGroupName: '', lineGroupUrl: ''
};
const hasJuniorRoom = (rooms) => (rooms || []).some((r) => Number(r.id) === JUNIOR_ROOM.id);

function tidy(raw) {
  const s = sanitize(raw);
  if (s.rooms?.length && !hasJuniorRoom(s.rooms)) s.rooms.push({ ...JUNIOR_ROOM });
  // ลิงก์กลุ่ม LINE ตัวอย่างที่ติดมากับโค้ด กดแล้วไม่เจอกลุ่มจริง จึงถือว่ายังไม่ได้ใส่
  if (!IS_DEMO) for (const r of s.rooms || []) if (/\/ti\/g\/chs35-room\d+$/.test(r.lineGroupUrl)) r.lineGroupUrl = '';
  for (const ev of s.events || []) {
    if (isSample(ev.promptpayId)) ev.promptpayId = '';
    if (isSample(ev.bankAccountNo)) ev.bankAccountNo = '';
  }
  for (const key of ['announcements', 'trips', 'rallies']) {
    for (const x of s[key] || []) {
      if (x.paymentInfo && (isSample(x.paymentInfo.promptpayId) || isSample(x.paymentInfo.accountNo))) x.paymentInfo = null;
    }
  }
  return s;
}

const LOCAL_ONLY = ['activeProfileId', 'activeEventId', 'fontScale', 'theme', 'customAccent', 'lastPrunedAt'];
const sharedOf = (state) => {
  const s = clone(state);
  LOCAL_ONLY.forEach((k) => delete s[k]);
  return s;
};

let base = null; // ข้อมูลล่าสุดที่ได้จากเซิร์ฟเวอร์ ถ้ายังไม่เคยโหลดสำเร็จจะไม่มีการเขียนขึ้นไปเด็ดขาด
let getState = () => null;
let onRemote = () => {};
let onSyncError = () => {};
export function connectSync(handlers) {
  ({ getState, onRemote, onSyncError } = handlers);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** เรียกฟังก์ชันบนเซิร์ฟเวอร์ ถ้าคนใช้พร้อมกันมากจนเซิร์ฟเวอร์ตอบไม่ทัน จะรอสั้นๆ แล้วลองใหม่เอง (ส่งซ้ำไม่ทำให้ข้อมูลซ้ำ เพราะรวมตาม id) */
export const callServer = (name, body) => callPlain(name, { p_code: access.code, p_device: access.device, ...body });

/** เหมือน callServer แต่ไม่แนบรหัส ใช้กับฟังก์ชันที่ตรวจบัตรผ่านเอง (js/live-chat.js) */
export async function callPlain(name, body, tries = 4) {
  const cfg = loadCloudConfig();
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (res.status >= 500 && tries > 1) {
    await wait((5 - tries) * 500 + Math.random() * 1500);
    return callPlain(name, body, tries - 1);
  }
  if (!res.ok) throw new Error(`server ${res.status}`);
  const out = await res.json();
  if (!out?.ok) {
    const err = new Error(out?.error || 'code');
    err.denied = true;
    throw err;
  }
  return out;
}

// คำตอบล่าสุด: { out: คำตอบเต็ม, have: { profiles: { 'p-1': รหัสย่อ } } }
let copy = IS_DEMO ? null : read(CACHE_KEY);

/** ประกอบคำตอบเต็มจากรายการที่เปลี่ยน (คู่กับ chs35_delta ใน supabase/photo_split.sql) */
function rebuild(out, old) {
  const payload = {};
  const have = {};
  for (const [key, part] of Object.entries(out.payload)) {
    if (!part.ids) {
      payload[key] = part.v;
      continue;
    }
    const items = new Map((old?.out.payload[key] || []).map((x) => [String(x?.id), x]));
    const hashes = { ...old?.have[key] };
    for (const [hash, item] of part.up) {
      items.set(String(item.id), item);
      hashes[item.id] = hash;
    }
    payload[key] = part.ids.map((id) => items.get(id));
    have[key] = Object.fromEntries(part.ids.map((id) => [id, hashes[id]]));
  }
  return { out: { ...out, payload }, have };
}

/** คืนคำตอบเต็มเสมอ แต่รับส่งเฉพาะส่วนที่เปลี่ยน */
async function rpc(action, args = {}) {
  const ask = (extra) => callServer('chs35_sync', { p_do: action, p_args: args, ...extra });
  if (action === 'pull' && copy) {
    if ((await ask({ p_seen: copy.out.ver })).same) return copy.out;
  }
  const out = await ask({ p_have: copy?.have || {} });
  if (out.saved) return rpc('pull');
  const { newCode, ...rest } = out;
  copy = rebuild(rest, copy);
  write(CACHE_KEY, copy);
  return newCode ? { ...copy.out, newCode } : copy.out;
}

function accept(out, unsent = null) {
  Object.assign(access, { role: out.role, room: Number(out.room) || 0, repRooms: out.repRooms || [], mine: out.mine || [], claims: out.claims || [] });
  write(ACCESS_KEY, { code: access.code, role: access.role, room: access.room, device: access.device, mine: access.mine });
  const remote = tidy(out.payload || {});
  base = sharedOf({ ...blankState(), ...remote });
  // ฐานข้อมูลว่าง: ให้กรรมการเป็นผู้ส่งโครงห้องและงานเริ่มต้นขึ้นไป
  if (!remote.rooms?.length) base = { ...base, rooms: [], events: [] };
  const seed = remote.rooms?.length ? base : { ...base, rooms: blankState().rooms, events: blankState().events };
  // ฐานข้อมูลยังไม่มีห้อง ม.ต้น: ให้เครื่องกรรมการส่งขึ้นไปครั้งเดียว (เพื่อนทั่วไปแก้รายชื่อห้องไม่ได้)
  const addJunior = access.role === 'committee' && remote.rooms?.length > 0 && !hasJuniorRoom(out.payload.rooms);
  if (addJunior) base = { ...base, rooms: base.rooms.filter((r) => Number(r.id) !== JUNIOR_ROOM.id) };
  // หัวข้อโหวตเพลงก็เช่นกัน: เครื่องกรรมการสร้างให้ครั้งเดียว (เพื่อนทั่วไปสร้างโพลใหม่ไม่ได้)
  const addSongs = access.role === 'committee' && remote.rooms?.length > 0 && !hasSongPoll(seed.polls);
  const start = addSongs ? { ...seed, polls: [...seed.polls, clone(SONG_POLL)] } : seed;
  onRemote(clone(unsent ? apply(start, unsent) : start));
  if (addJunior || addSongs) pushStateToCloud();
}

let queue = Promise.resolve();
const enqueue = (job) => (queue = queue.then(job, job));

async function flush() {
  if (!base) return;
  const sent = sharedOf(getState());
  const patch = diff(base, sent);
  if (!patch) return write(PENDING_KEY, null);
  write(PENDING_KEY, patch);
  const out = await rpc('push', { p_patch: patch });
  write(PENDING_KEY, null);
  accept(out, diff(sent, sharedOf(getState())));
}

const report = (err) => {
  onSyncError(err);
  return false;
};

/** โหลดข้อมูลล่าสุด โดยส่งงานที่ค้างอยู่ก่อน */
export function pullStateFromCloud() {
  if (IS_DEMO || !access.code) return Promise.resolve(false);
  return enqueue(async () => {
    clearTimeout(cloudSyncTimer);
    if (base) await flush();
    const pending = base ? null : read(PENDING_KEY);
    const shown = copy?.out;
    const out = await rpc('pull');
    if (!base || pending || out !== shown) accept(out, pending); // ไม่มีอะไรใหม่ ไม่ต้องวาดหน้าซ้ำ
    if (pending) await flush();
    return true;
  }).catch(report);
}

let cloudSyncTimer = null;
export function pushStateToCloud() {
  if (IS_DEMO || !access.code || !base) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => enqueue(flush).catch(report), 550);
}
export function pushNow() {
  clearTimeout(cloudSyncTimer);
  return enqueue(async () => {
    await flush();
    return true;
  }).catch(report);
}

export async function enterCode(code) {
  const before = access.code;
  access.code = code.trim();
  try {
    const out = await rpc('pull');
    base = null;
    accept(out);
  } catch (err) {
    access.code = before;
    throw err;
  }
}
export const claimProfile = (id) => enqueue(async () => accept(await rpc('claim', { p_profile: id })));
/** คืนรหัสใหม่ (แสดงครั้งเดียว) หรือยกเลิกรหัสตัวแทนของห้อง */
export const setRepCode = (room, on) =>
  enqueue(async () => {
    await flush();
    const out = await rpc('rep_code', { p_room: room, p_on: on });
    accept(out);
    return out.newCode;
  });
export const decideClaim = (key, id, ok) =>
  enqueue(async () => {
    await flush();
    accept(await rpc('decide', { p_key: key, p_profile: id, p_ok: ok }));
  });

// ============================================================================
// RBAC & Query Helpers
// ============================================================================

export function getActiveProfile(state) {
  return (
    state.profiles.find((p) => p.id === state.activeProfileId) || {
      id: 'guest', roomId: 0, nickname: isCommittee() ? 'กรรมการรุ่น' : 'เพื่อนใหม่', maidenName: '', currentName: '',
      role: 'alumni', isVerified: false, friendshipNotes: []
    }
  );
}

export function getActiveEvent(state) {
  return state.events.find((e) => e.id === state.activeEventId) || state.events[0];
}

/** สิทธิ์กรรมการมาจากรหัสที่เซิร์ฟเวอร์ตรวจแล้ว ไม่ใช่จากชื่อที่เลือกในเครื่อง */
export function isCommittee() {
  return !IS_DEMO && access.role === 'committee';
}

/** ตัวแทนห้องที่เข้าด้วยรหัสตัวแทน ดูแลได้เฉพาะ access.room */
export function isRoomRep() {
  return !IS_DEMO && access.role === 'rep' && access.room > 0;
}

export function isPresident(profile) {
  return IS_DEMO ? profile?.role === 'president' : isCommittee();
}

export function canManageRoom(profile, roomId) {
  if (!profile) return false;
  if (isPresident(profile)) return true;
  if (isRoomRep()) return Number(roomId) === access.room;
  return IS_DEMO && profile.role === 'room_rep' && Number(profile.roomId) === Number(roomId);
}

/**
 * Check if a user is allowed to enter & view a specific classroom (ม.6.1–ม.6.12).
 * Allowed ONLY if:
 *  1. President (Super Admin)
 *  2. Belongs to that room
 *  3. Explicitly approved by President via roomAccessRequests
 */
export function canAccessRoom(state, profile, roomId) {
  if (!profile) return false;
  if (isPresident(profile)) return true;
  if (isRoomRep() && Number(roomId) === access.room) return true;
  if (Number(profile.roomId) === Number(roomId)) return true;
  return (state.roomAccessRequests || []).some(
    (req) => req.profileId === profile.id && Number(req.targetRoomId) === Number(roomId) && req.status === 'approved'
  );
}

export function getRoomAccessRequest(state, profileId, roomId) {
  return (state.roomAccessRequests || []).find(
    (req) => req.profileId === profileId && Number(req.targetRoomId) === Number(roomId)
  );
}

export function getRoomCode(state, roomId) {
  if (Number(roomId) === 0) return 'ยังไม่ระบุห้อง (จำไม่ได้)';
  const r = state.rooms.find((x) => Number(x.id) === Number(roomId));
  return r ? r.code : `ม.6.${roomId}`;
}

export function getRoomReps(state, roomId) {
  return state.profiles.filter(
    (p) => Number(p.roomId) === Number(roomId) && (p.role === 'room_rep' || p.role === 'president')
  );
}

export function getRegistrationFor(state, profileId, eventId = state.activeEventId) {
  return state.registrations.find((r) => r.eventId === eventId && r.profileId === profileId);
}

export function getRoomSummary(state, roomId, eventId = state.activeEventId) {
  const room = state.rooms.find((r) => Number(r.id) === Number(roomId));
  const members = state.profiles.filter((p) => Number(p.roomId) === Number(roomId));
  const verifiedMembers = members.filter((m) => m.isVerified);
  const pendingVerify = members.filter((m) => !m.isVerified);

  let going = 0;
  let maybe = 0;
  let guests = 0;
  let paidCount = 0;
  let pendingSlipCount = 0;
  let paidAmount = 0;
  let expectedAmount = 0;

  for (const m of members) {
    const reg = getRegistrationFor(state, m.id, eventId);
    if (!reg) continue;
    if (reg.rsvpStatus === 'going') {
      going += 1;
      guests += Number(reg.guestCount || 0);
      expectedAmount += Number(reg.totalAmount || 0);
      if (reg.paymentStatus === 'verified') {
        paidCount += 1;
        paidAmount += Number(reg.totalAmount || 0);
      } else if (reg.paymentStatus === 'pending') {
        pendingSlipCount += 1;
      }
    } else if (reg.rsvpStatus === 'maybe') {
      maybe += 1;
    }
  }

  return {
    room,
    totalProfiles: members.length,
    verifiedCount: verifiedMembers.length,
    pendingVerifyCount: pendingVerify.length,
    going,
    maybe,
    guests,
    paidCount,
    pendingSlipCount,
    paidAmount,
    expectedAmount
  };
}

/**
 * Evaluate live poll status based on configurable opensAt / closesAt schedule
 */
export function getPollScheduleState(poll) {
  const now = Date.now();
  const opensTs = poll.opensAt ? new Date(poll.opensAt).getTime() : 0;
  const closesTs = poll.closesAt ? new Date(poll.closesAt).getTime() : Infinity;

  if (poll.manualClosed) {
    return { status: 'closed', canVote: false, label: '🔴 ปิดโหวตแล้ว (โดยประธานรุ่น)' };
  }
  if (opensTs && now < opensTs) {
    return { status: 'upcoming', canVote: false, label: `⏳ รอเปิดโหวต (${formatThaiDateTime(poll.opensAt)})` };
  }
  if (closesTs && now > closesTs) {
    return { status: 'closed', canVote: false, label: `🔴 ปิดโหวตอัตโนมัติแล้ว (${formatThaiDateTime(poll.closesAt)})` };
  }
  return {
    status: 'open',
    canVote: true,
    label: poll.closesAt ? `🟢 กำลังเปิดโหวต • ปิด ${formatThaiDateTime(poll.closesAt)}` : '🟢 กำลังเปิดโหวต'
  };
}

export function formatThaiDateTime(isoLike) {
  if (!isoLike) return '-';
  const d = new Date(isoLike);
  if (Number.isNaN(d.getTime())) return isoLike;
  const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const thYear = d.getFullYear() + 543;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${months[d.getMonth()]} ${thYear} ${hh}:${mm} น.`;
}

/**
 * Compute Executive Class Dashboard Statistics across all 12 rooms + Provinces
 */
export function getClassDashboardStats(state) {
  const event = getActiveEvent(state);
  const roomRows = state.rooms.map((r) => getRoomSummary(state, r.id, event.id));
  const totalMembers = state.profiles.length;
  const verifiedMembers = state.profiles.filter((p) => p.isVerified).length;
  const totalGoing = roomRows.reduce((s, r) => s + r.going, 0);
  const totalGuests = roomRows.reduce((s, r) => s + r.guests, 0);
  const totalPaidAmount = roomRows.reduce((s, r) => s + r.paidAmount, 0);
  const totalPaidCount = roomRows.reduce((s, r) => s + r.paidCount, 0);

  // Province map (Opt-in geographic distribution for travel & visiting friends)
  const provinceMap = {};
  for (const p of state.profiles) {
    const prov = (p.province || 'พิษณุโลก').trim();
    provinceMap[prov] = (provinceMap[prov] || 0) + 1;
  }
  const provinces = Object.entries(provinceMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Regional Grouping (for Out-of-Province Reunions & Retirement Tours!)
  const regions = THAI_REGIONS.map((reg) => {
    const membersInReg = state.profiles.filter((p) => getRegionForProvince(p.province).id === reg.id);
    const provCounts = {};
    for (const m of membersInReg) {
      const pv = (m.province || 'พิษณุโลก').trim();
      provCounts[pv] = (provCounts[pv] || 0) + 1;
    }
    return {
      id: reg.id,
      name: reg.name,
      total: membersInReg.length,
      provinces: Object.entries(provCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
    };
  }).filter((r) => r.total > 0 || r.id !== 'abroad');

  return {
    roomRows,
    totalMembers,
    verifiedMembers,
    totalGoing,
    totalGuests,
    totalPaidAmount,
    totalPaidCount,
    provinces,
    regions
  };
}

/**
 * Generate a 1-click LINE summary text for a specific Room Rep to paste into their LINE group
 */
export function buildLineRoomSummaryText(state, roomId) {
  const event = getActiveEvent(state);
  const room = state.rooms.find((r) => Number(r.id) === Number(roomId));
  const members = state.profiles.filter((p) => Number(p.roomId) === Number(roomId));
  const paidList = [];
  const pendingList = [];
  const unpaidList = [];

  for (const m of members) {
    const reg = getRegistrationFor(state, m.id);
    if (reg?.rsvpStatus === 'going' && reg.paymentStatus === 'verified') {
      paidList.push(`✅ ${m.nickname}${reg.guestCount ? ` (+${reg.guestCount})` : ''}`);
    } else if (reg?.paymentStatus === 'pending') {
      pendingList.push(`⏳ ${m.nickname} (ส่งสลิปแล้ว รอตรวจ)`);
    } else {
      const label = reg?.rsvpStatus === 'maybe' ? ' (รอเช็กคิว)' : reg?.rsvpStatus === 'not_going' ? ' (ติดภารกิจ)' : '';
      unpaidList.push(`• ${m.nickname}${label}`);
    }
  }

  return [
    `📣 อัปเดตความพร้อม ${room.code} — ${event.title}`,
    `📅 ${event.displayDate}`,
    `📍 ${event.venueName}`,
    '',
    `💚 ยืนยันและโอนแล้ว (${paidList.length} คน):`,
    paidList.length ? paidList.join('\n') : '- ยังไม่มีผู้โอน',
    pendingList.length ? `\n🟡 แนบสลิปแล้วรอตรวจ (${pendingList.length} คน):\n${pendingList.join('\n')}` : '',
    unpaidList.length ? `\n📌 เพื่อนที่รอยืนยัน/รอโอน (${unpaidList.length} คน):\n${unpaidList.join('\n')}` : '',
    '',
    `👉 กดโหวต ลงทะเบียน แนบสลิป และดูหนังสือรุ่น ${room.code} ได้ที่เว็บแอป ฉ.ส. 35`,
    room.lineGroupUrl ? `💬 กลุ่ม LINE ห้องเรา: ${room.lineGroupUrl}` : ''
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Export all 12 rooms registration & payment report as UTF-8 BOM CSV (opens perfectly in Thai Excel!)
 */
export function exportReportCsv(state, roomFilter = 'all') {
  const event = getActiveEvent(state);
  const rows = [
    [
      'ห้อง',
      'ชื่อเล่น',
      'ชื่อ-สกุลเดิม',
      'ชื่อ-สกุลปัจจุบัน',
      'เบอร์โทร',
      'LINE ID',
      'อีเมล',
      'จังหวัด',
      'สถานะเข้าร่วม',
      'ผู้ติดตาม',
      'อาหารพิเศษ',
      'ยอดรวม (บาท)',
      'สถานะโอนเงิน'
    ]
  ];

  const statusMap = { going: 'ไปร่วมงาน', maybe: 'รอเช็กคิว', not_going: 'ไม่สะดวก' };
  const payMap = { verified: 'ยืนยันโอนแล้ว', pending: 'แนบสลิป-รอตรวจ', unpaid: 'ยังไม่โอน', rejected: 'แจ้งโอนใหม่' };

  const filtered = state.profiles
    .filter((p) => roomFilter === 'all' || Number(p.roomId) === Number(roomFilter))
    .sort((a, b) => a.roomId - b.roomId || a.nickname.localeCompare(b.nickname, 'th'));

  for (const p of filtered) {
    const reg = getRegistrationFor(state, p.id);
    rows.push([
      getRoomCode(state, p.roomId),
      p.nickname,
      p.maidenName,
      p.currentName || p.maidenName,
      p.phone || '-',
      p.lineId || '-',
      p.email || '-',
      p.province || '-',
      reg ? statusMap[reg.rsvpStatus] || '-' : 'ยังไม่ลงทะเบียน',
      reg ? reg.guestCount : 0,
      reg?.dietaryNote || '-',
      reg?.rsvpStatus === 'going' ? reg.totalAmount : 0,
      reg ? payMap[reg.paymentStatus] || '-' : '-'
    ]);
  }

  const csvContent =
    '\uFEFF' +
    rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/^(?=[=+@\t\r]|-.)/, "'").replace(/"/g, '""')}"`).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CHS35-Report-${event.buddhistYear}-${roomFilter === 'all' ? 'AllRooms' : Number(roomFilter) === JUNIOR_ROOM.id ? 'JuniorHigh' : `Room6-${roomFilter}`}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
