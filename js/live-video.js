/**
 * ฉ.ส. 35 — "ห้องไลฟ์เปิดกล้อง (Google Meet / Zoom)"
 * - แสดงป้ายไฟแดงกะพริบ LIVE NOW เมื่อประธานหรือตัวแทนห้องเปิดห้องคุยเห็นหน้า
 * - ซ่อนลิงก์จากผู้เยี่ยมชม / คนที่ยังไม่ยืนยัน เพื่อความปลอดภัย
 * - ใช้ array state.meetings เดิม จึงไม่ต้องเพิ่มตารางบน Supabase
 */
import { icon } from './icons.js';

const SAFE_LIVE_URL = /^https:\/\/(meet\.google\.com|([a-z0-9-]+\.)?zoom\.us|meet\.jit\.si|teams\.microsoft\.com|teams\.live\.com)\/[^\s"<>]+$/i;
const MAX_LIVE_HOURS = 6;

const isActiveLive = (mt) => {
  if (!mt || !mt.isLive || !SAFE_LIVE_URL.test(String(mt.meetUrl || ''))) return false;
  if (mt.liveStartedAtMs && Date.now() - Number(mt.liveStartedAtMs) > MAX_LIVE_HOURS * 3600000) return false;
  return true;
};

/** ห้องไลฟ์ที่เปิดอยู่และคนนี้มีสิทธิ์เห็น */
export function activeLiveMeetings(ctx) {
  if (!ctx?.trusted) return [];
  const all = ctx.getState().meetings || [];
  return all.filter((mt) => {
    if (!isActiveLive(mt)) return false;
    if (ctx.committee || mt.scope === 'all' || !mt.roomId) return true;
    return Number(mt.roomId) === Number(ctx.me.roomId);
  });
}

export function liveMarqueeText(ctx) {
  const active = activeLiveMeetings(ctx);
  if (!active.length) return '';
  return `🔴 LIVE NOW! กำลังเปิดกล้องคุยกันอยู่: ${active[0].title} — กดเข้าร่วมได้เลย!`;
}

const canHostLive = (ctx) => Boolean(ctx?.committee || ctx?.me?.role === 'room_rep');

const CSS = `
.lv-banner{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 14px;border-radius:20px;background:linear-gradient(125deg,#FF2E63,#FF70A6 55%,#FFD670);color:#111;border:2.5px solid #111;box-shadow:5px 5px 0 #111;margin:0 0 14px;overflow:hidden}
.lv-poster{width:100%;border-radius:14px;border:2px solid #111;box-shadow:3px 3px 0 #111;display:block;margin-bottom:8px;background:#fff}
.lv-banner.compact{margin:6px 0 12px;padding:8px 12px;border-width:2px;box-shadow:2px 2px 0 #111}
.lv-pill{display:inline-flex;align-items:center;gap:6px;background:#111;color:#C6F135;padding:2px 10px;border-radius:999px;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:.76rem;letter-spacing:.04em}
.lv-dot{width:9px;height:9px;border-radius:50%;background:#FF2E63;box-shadow:0 0 0 0 rgba(255,46,99,.8);animation:lvPulse 1.3s ease-out infinite}
@keyframes lvPulse{0%{box-shadow:0 0 0 0 rgba(255,46,99,.85)}70%{box-shadow:0 0 0 7px rgba(255,46,99,0)}100%{box-shadow:0 0 0 0 rgba(255,46,99,0)}}
.lv-host-row{display:flex;justify-content:flex-end;margin:6px 0 20px}
@media (prefers-reduced-motion:reduce){.lv-dot{animation:none}}
`;

function ensureCss() {
  if (!document.getElementById('liveVideoCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="liveVideoCss">${CSS}</style>`);
  }
}

/** การ์ด LIVE ด้านบนหน้าแรก / ในกล่องห้องคุย ฉ.ส. 35 */
export function renderLiveVideoBanner(ctx, { insideChat = false } = {}) {
  ensureCss();
  if (!ctx?.trusted) return '';
  const active = activeLiveMeetings(ctx);
  const { esc } = ctx;
  const hostOk = canHostLive(ctx);

  const liveHtml = active
    .map((mt) => {
      const canStop = ctx.committee || (ctx.me.role === 'room_rep' && Number(mt.roomId) === Number(ctx.me.roomId));
      const roomTag = mt.scope === 'all' || !mt.roomId ? 'ทั้งรุ่น 12 ห้อง' : ctx.roomCode(mt.roomId);
      const appUrl = `${location.origin}${location.pathname}?openExternalBrowser=1`;
      const shareMsg = `🔴 LIVE NOW! เปิดห้องกล้องสด ฉ.ส. 35 แล้วจ้าา\n${mt.title} (${roomTag})\nใครว่างแวะเข้ามาเห็นหน้าทักทายกันเลย เปิด/ปิดกล้อง ไมค์ แชร์หน้าจอได้ครบ!\n👉 แตะปุ่ม "เข้าเปิดกล้องเลย" ในแอพ:\n${appUrl}`;
      return `<div class="lv-banner${insideChat ? ' compact' : ''}" role="region" aria-label="กำลังไลฟ์เปิดกล้อง">
        ${insideChat ? '' : '<img src="./public/images/live-meet-poster.svg" alt="ฉ.ส. 35 กำลังไลฟ์เปิดกล้องคุยกันสดๆ" class="lv-poster" loading="lazy" />'}
        <div style="min-width:0;flex:1 1 180px;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="lv-pill"><i class="lv-dot"></i>LIVE NOW</span>
            <span style="font-size:.78rem;font-weight:700;background:#fff;color:#111;border:1.5px solid #111;padding:1px 8px;border-radius:999px;">${esc(roomTag)}</span>
          </div>
          <strong style="display:inline-block;font-size:1.02rem;line-height:1.35;color:#111;background:#fff;padding:2px 10px;border-radius:10px;border:2px solid #111;box-shadow:2px 2px 0 #111;">${esc(mt.title)}</strong>
        </div>
        <div class="btn-row" style="gap:6px;flex:0 0 auto;flex-wrap:wrap;">
          <a href="${esc(mt.meetUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-green btn-sm" style="min-height:42px;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;">${icon('video', 18)}<span>เข้าเปิดกล้องเลย</span></a>
          <a href="https://line.me/R/share?text=${encodeURIComponent(shareMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm" style="min-height:42px;white-space:nowrap;">ชวนเพื่อนใน LINE</a>
          ${canStop ? `<button type="button" class="btn btn-outline btn-sm" data-lv-stop="${esc(mt.id)}" style="min-height:42px;">⏹ จบไลฟ์</button>` : ''}
        </div>
      </div>`;
    })
    .join('');

  if (insideChat) return liveHtml;

  const startBtn = hostOk
    ? `<div class="lv-host-row"><button type="button" class="btn btn-outline btn-sm" data-lv-start style="min-height:40px;background:#FFE4EE !important;">📹 เปิดห้องไลฟ์เห็นหน้า (Meet / Zoom)</button></div>`
    : '';
  return `${liveHtml}${startBtn}`;
}

/** หน้าต่างเปิดห้องไลฟ์เห็นหน้า (ประธาน / ตัวแทนห้อง) */
export function openStartLiveModal(getCtx, onChange) {
  ensureCss();
  const ctx = getCtx();
  if (!canHostLive(ctx)) return ctx.toast('เฉพาะประธาน กรรมการ หรือตัวแทนห้องที่เปิดห้องไลฟ์ได้ค่ะ');
  const { esc } = ctx;
  const isPres = Boolean(ctx.committee);
  const myRoom = Number(ctx.me.roomId) || 1;
  ctx.openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h3 style="margin:0;">📹 เปิดห้องไลฟ์เห็นหน้า (Google Meet / Zoom)</h3>
      <button type="button" class="icon-circle-btn" id="lvClose" aria-label="ปิด">✕</button>
    </div>
    <p style="margin:0 0 10px;font-size:.9rem;color:var(--ink-muted);">สร้างห้องใน Google Meet (ฟรี!) แล้ววางลิงก์ที่นี่ เพื่อนจะเห็นป้ายไฟแดง <strong>LIVE NOW</strong> กดเข้ามาเปิดกล้องคุยกันได้เลย</p>
    <div class="btn-row" style="margin-bottom:12px;">
      <a href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm" style="flex:1;text-align:center;">+ สร้างห้อง Google Meet ใหม่</a>
    </div>
    <form id="lvForm" style="display:flex;flex-direction:column;gap:10px;">
      <div class="form-group">
        <label for="lvTitle">ชื่อห้องไลฟ์ *</label>
        <input id="lvTitle" class="input" maxlength="80" required placeholder="เช่น เมาท์เปิดกล้องวันเสาร์ คิดถึงเพื่อน!" value="เมาท์เปิดกล้อง ฉ.ส. 35" />
      </div>
      <div class="form-group">
        <label for="lvUrl">วางลิงก์ Google Meet / Zoom *</label>
        <input id="lvUrl" class="input" type="url" required placeholder="https://meet.google.com/xxx-xxxx-xxx" />
      </div>
      ${
        isPres
          ? `<div class="form-group">
              <label for="lvScope">เปิดให้ใครเข้าบ้าง</label>
              <select id="lvScope" class="input">
                <option value="all">ทั้งรุ่น (ม.6.1 – ม.6.12 + ม.ต้น)</option>
                ${(ctx.getState().rooms || []).map((r) => `<option value="room-${r.id}">เฉพาะห้อง ${esc(r.code)}</option>`).join('')}
              </select>
            </div>`
          : `<div style="font-size:.88rem;font-weight:600;">เปิดเฉพาะห้อง: <strong>${esc(ctx.roomCode(myRoom))}</strong></div>`
      }
      <div class="btn-row" style="margin-top:4px;">
        <button type="submit" class="btn btn-primary" style="flex:1;">🔴 เริ่มไลฟ์เลย!</button>
        <button type="button" class="btn btn-outline" id="lvCancel">ยกเลิก</button>
      </div>
    </form>
  `);
  document.getElementById('lvClose').onclick = ctx.closeModal;
  document.getElementById('lvCancel').onclick = ctx.closeModal;
  document.getElementById('lvForm').onsubmit = (e) => {
    e.preventDefault();
    const title = document.getElementById('lvTitle').value.trim();
    const meetUrl = document.getElementById('lvUrl').value.trim();
    if (!SAFE_LIVE_URL.test(meetUrl)) {
      return ctx.toast('กรุณาวางลิงก์ของ Google Meet, Zoom, Jitsi หรือ Teams ที่ขึ้นต้นด้วย https:// เท่านั้นค่ะ');
    }
    const scopeVal = isPres ? document.getElementById('lvScope').value : `room-${myRoom}`;
    const isAll = scopeVal === 'all';
    const roomId = isAll ? null : Number(scopeVal.replace('room-', ''));
    const st = ctx.getState();
    st.meetings = st.meetings || [];
    st.meetings.unshift({
      id: `live-${Date.now()}`,
      title,
      dateLabel: 'กำลังไลฟ์สดตอนนี้!',
      scope: isAll ? 'all' : 'room',
      scopeLabel: isAll ? 'ทั้งรุ่น' : ctx.roomCode(roomId),
      roomId,
      meetUrl,
      agenda: 'เปิดกล้องทักทายพูดคุยกันสดๆ',
      minutesNote: '',
      attendeeIds: [ctx.me.id],
      isLive: true,
      liveStartedAtMs: Date.now()
    });
    ctx.save();
    ctx.closeModal();
    onChange?.();
    ctx.toast('เปิดห้องไลฟ์แล้ว! เพื่อนจะเห็นป้าย LIVE NOW ทันที 🔴');
  };
}

export function bindLiveVideoButtons(getCtx, onChange) {
  document.querySelectorAll('[data-lv-start]').forEach((b) => {
    b.onclick = () => openStartLiveModal(getCtx, onChange);
  });
  document.querySelectorAll('[data-lv-stop]').forEach((b) => {
    b.onclick = () => {
      const ctx = getCtx();
      const id = b.dataset.lvStop;
      const mt = (ctx.getState().meetings || []).find((x) => x.id === id);
      if (!mt) return;
      mt.isLive = false;
      mt.dateLabel = 'จบการไลฟ์แล้ว';
      ctx.save();
      onChange?.();
      ctx.toast('จบการไลฟ์เรียบร้อยแล้วค่ะ');
    };
  });
}
