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

const STORAGE_KEY = 'chs35_app_state_v8';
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
    polls: clone(INITIAL_POLLS),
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

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultState();
    const merged = { ...defaults, ...parsed };
    // Auto-prune old chats beyond chatRetentionDays (default 90 days / 3 months) to keep storage tiny!
    pruneOldChats(merged, false);
    return merged;
  } catch {
    return createDefaultState();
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
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('LocalStorage quota warning:', err);
  }
}

export function resetDemoState() {
  localStorage.removeItem(STORAGE_KEY);
  return createDefaultState();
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

/**
 * Sync shared class state with real Supabase Cloud (`chs35_live_state`)
 * so classmates across all 12 rooms share live data on any phone without local bloat!
 */
export async function pullStateFromCloud() {
  const cfg = loadCloudConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return null;
  try {
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/chs35_live_state?id=eq.main&select=payload,updated_at`, {
      headers: {
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${cfg.supabaseAnonKey}`
      }
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (Array.isArray(rows) && rows[0]?.payload && Object.keys(rows[0].payload).length > 0) {
      return rows[0].payload;
    }
    return null;
  } catch {
    return null;
  }
}

let cloudSyncTimer = null;
export function pushStateToCloud(state) {
  const cfg = loadCloudConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return;
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(async () => {
    try {
      // Share collective class data; keep local UI preferences (activeProfileId, fontScale, theme) per device!
      const shared = { ...state };
      delete shared.activeProfileId;
      delete shared.fontScale;
      delete shared.theme;
      delete shared.customAccent;
      await fetch(`${cfg.supabaseUrl}/rest/v1/chs35_live_state`, {
        method: 'POST',
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${cfg.supabaseAnonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          id: 'main',
          payload: shared,
          updated_at: new Date().toISOString()
        })
      });
    } catch {
      // Offline fallback remains saved safely in LocalStorage
    }
  }, 550);
}

// ============================================================================
// RBAC & Query Helpers
// ============================================================================

export function getActiveProfile(state) {
  return state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0];
}

export function getActiveEvent(state) {
  return state.events.find((e) => e.id === state.activeEventId) || state.events[0];
}

export function isPresident(profile) {
  return profile?.role === 'president';
}

export function canManageRoom(profile, roomId) {
  if (!profile) return false;
  if (profile.role === 'president') return true;
  return profile.role === 'room_rep' && Number(profile.roomId) === Number(roomId);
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
  if (profile.role === 'president') return true;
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

  const rankedByMembers = [...roomRows].sort((a, b) => b.totalProfiles - a.totalProfiles || b.going - a.going);
  const topRoom = rankedByMembers[0];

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
    rankedByMembers,
    topRoom,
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
    rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CHS35-Report-${event.buddhistYear}-${roomFilter === 'all' ? 'All12Rooms' : `Room6-${roomFilter}`}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
