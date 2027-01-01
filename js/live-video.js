/**
 * ฉ.ส. 35 — "ห้องไลฟ์ & นัดประชุมเปิดกล้อง (Google Meet / Zoom)"
 * สูตร "24–1–LIVE":
 *  - นัดล่วงหน้าได้ (เลือกวัน-เวลา) พร้อมปุ่มเพิ่มลงปฏิทิน (เตือนอัตโนมัติ 24 ชม. + 1 ชม.)
 *  - ปุ่มส่งอีเมลนัด/เรียกเพื่อนแบบ BCC อัตโนมัติ (ดึงอีเมลเพื่อนที่มีในระบบ ปลอดภัยไม่เห็นอีเมลกันเอง)
 *  - แสดงป้ายไฟแดงกะพริบ LIVE NOW เมื่อเริ่มไลฟ์จริง
 *  - ส่งเฉพาะลิงก์แอพทางอีเมล/LINE (ไม่ส่งลิงก์ Meet ดิบออกนอกแอพ)
 */
import { icon } from './icons.js';

const SAFE_LIVE_URL = /^https:\/\/(meet\.google\.com|([a-z0-9-]+\.)?zoom\.us|meet\.jit\.si|teams\.microsoft\.com|teams\.live\.com)\/[^\s"<>]+$/i;
const MAX_LIVE_HOURS = 6;
const APP_URL = () => `${location.origin}${location.pathname}?openExternalBrowser=1`;

const isActiveLive = (mt) => {
  if (!mt || !mt.isLive || !SAFE_LIVE_URL.test(String(mt.meetUrl || ''))) return false;
  if (mt.liveStartedAtMs && Date.now() - Number(mt.liveStartedAtMs) > MAX_LIVE_HOURS * 3600000) return false;
  return true;
};

const isUpcomingMeet = (mt) => {
  if (!mt || mt.isLive || !mt.scheduledAtIso || !SAFE_LIVE_URL.test(String(mt.meetUrl || ''))) return false;
  const t = new Date(mt.scheduledAtIso).getTime();
  return Number.isFinite(t) && t > Date.now() - 2 * 3600000;
};

const visibleFor = (mt, ctx) => {
  if (ctx.committee || mt.scope === 'all' || !mt.roomId) return true;
  return Number(mt.roomId) === Number(ctx.me.roomId);
};

export function activeLiveMeetings(ctx) {
  if (!ctx?.trusted) return [];
  return (ctx.getState().meetings || []).filter((mt) => isActiveLive(mt) && visibleFor(mt, ctx));
}

export function upcomingLiveMeetings(ctx) {
  if (!ctx?.trusted) return [];
  return (ctx.getState().meetings || [])
    .filter((mt) => isUpcomingMeet(mt) && visibleFor(mt, ctx))
    .sort((a, b) => new Date(a.scheduledAtIso).getTime() - new Date(b.scheduledAtIso).getTime());
}

export function liveMarqueeText(ctx) {
  const active = activeLiveMeetings(ctx);
  if (active.length) return `🔴 LIVE NOW! กำลังเปิดกล้องคุยกันอยู่: ${active[0].title} — กดเข้าร่วมได้เลย!`;
  const next = upcomingLiveMeetings(ctx);
  if (next.length) return `📅 นัดไลฟ์ครั้งหน้า: ${next[0].title} (${next[0].dateLabel})`;
  return '';
}

const canHostLive = (ctx) => Boolean(ctx?.committee || ctx?.me?.role === 'room_rep');

function emailsFor(mt, ctx) {
  const isAll = mt.scope === 'all' || !mt.roomId;
  const list = (ctx.getState().profiles || [])
    .filter((p) => (isAll || Number(p.roomId) === Number(mt.roomId)) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.email || '').trim()))
    .map((p) => String(p.email).trim());
  return [...new Set(list)];
}

function formatThaiMeetDate(iso) {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return d.toLocaleString('th-TH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' น.';
}

function buildBccMailto(mt, ctx) {
  const emails = emailsFor(mt, ctx);
  const roomTag = mt.scope === 'all' || !mt.roomId ? 'ทั้งรุ่น 12 ห้อง' : ctx.roomCode(mt.roomId);
  const appUrl = APP_URL();
  const liveNow = isActiveLive(mt);
  const subject = liveNow
    ? `[LIVE NOW] เปิดกล้องคุยสดแล้ว! ${mt.title} (ฉ.ส. 35)`
    : `[นัดไลฟ์ ฉ.ส. 35] ${mt.title} • ${mt.dateLabel || ''}`;
  const body = liveNow
    ? [
        `สวัสดีเพื่อนๆ ฉ.ส. 35 (${roomTag})`,
        '',
        `ตอนนี้กำลังเปิดกล้องคุยสดกันอยู่แล้วในห้อง "${mt.title}"`,
        'เข้ามาเปิด/ปิดกล้อง ไมค์ และแชร์หน้าจอนำเสนอร่วมกันได้เลยค่ะ!',
        '',
        `เข้าผ่านแอพ ฉ.ส. 35 (แตะปุ่ม "เข้าเปิดกล้องเลย" บนป้าย LIVE NOW):`,
        appUrl,
        '',
        '(ใช้รหัสรุ่นเดิม • เพื่อความปลอดภัยไม่ส่งลิงก์ห้องประชุมตรงในอีเมลนะคะ)'
      ].join('\n')
    : [
        `สวัสดีเพื่อนๆ ฉ.ส. 35 (${roomTag})`,
        '',
        `ขอนัดเปิดกล้องคุยกันผ่าน Google Meet: "${mt.title}"`,
        `วันและเวลา: ${mt.dateLabel || 'ตามนัดหมาย'}`,
        '',
        'ถึงเวลาแล้ว เปิดแอพ ฉ.ส. 35 แล้วแตะปุ่ม "เข้าเปิดกล้องเลย" ได้เลยค่ะ',
        appUrl,
        '',
        'หมายเหตุ: เปิดลิงก์จากในแอพเพื่อความปลอดภัยของรุ่น และกด "เพิ่มลงปฏิทิน" ในแอพเพื่อให้มือถือเด้งเตือนล่วงหน้า 24 ชม. และ 1 ชม. นะคะ!'
      ].join('\n');
  return {
    count: emails.length,
    href: `mailto:?bcc=${encodeURIComponent(emails.join(','))}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  };
}

function toIcsUtc(d) {
  return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function downloadMeetIcs(mt) {
  const start = new Date(mt.scheduledAtIso || Date.now() + 3600000);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const appUrl = APP_URL();
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CHS35 Alumni//Live Meet//TH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${mt.id}@chs35.alumni`,
    `DTSTAMP:${toIcsUtc(new Date())}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:[ฉ.ส. 35] ${mt.title}`,
    `LOCATION:${appUrl}`,
    `DESCRIPTION:นัดเปิดกล้องคุยสด ฉ.ส. 35 — เปิดแอพแล้วแตะปุ่มเข้าเปิดกล้องเลย: ${appUrl}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:พรุ่งนี้มีนัดไลฟ์ ฉ.ส. 35: ${mt.title}`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    `DESCRIPTION:อีก 1 ชั่วโมง! นัดไลฟ์ ฉ.ส. 35: ${mt.title}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CHS35-Live-${mt.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function googleCalUrl(mt) {
  const start = new Date(mt.scheduledAtIso || Date.now() + 3600000);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const appUrl = APP_URL();
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: `[ฉ.ส. 35] ${mt.title}`,
    dates: `${toIcsUtc(start)}/${toIcsUtc(end)}`,
    details: `นัดเปิดกล้องคุยสด ฉ.ส. 35 — เปิดแอพแล้วแตะปุ่ม "เข้าเปิดกล้องเลย":\n${appUrl}`,
    location: appUrl
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

const CSS = `
.lv-banner{display:flex;flex-direction:column;align-items:stretch;gap:10px;padding:12px 14px;border-radius:20px;background:linear-gradient(125deg,#FF2E63,#FF70A6 55%,#FFD670);color:#111;border:2.5px solid #111;box-shadow:5px 5px 0 #111;margin:0 0 14px;overflow:hidden;width:100%;min-width:0;max-width:100%;box-sizing:border-box}
.lv-banner.upcoming{background:linear-gradient(125deg,#70D6FF,#FFFFFF 58%,#FFD670)}
.lv-poster{width:100%;height:auto;border-radius:14px;border:2px solid #111;box-shadow:3px 3px 0 #111;display:block;background:#fff}
.lv-banner.compact{margin:6px 0 12px;padding:10px 12px;border-width:2px;box-shadow:2px 2px 0 #111}
.lv-head{min-width:0;width:100%;display:flex;flex-direction:column;gap:5px;align-items:flex-start}
.lv-pill{display:inline-flex;align-items:center;gap:6px;background:#111111 !important;color:#C6F135 !important;padding:4px 12px;border-radius:999px;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:700;font-size:.78rem;line-height:1.35;letter-spacing:.03em;white-space:nowrap}
.lv-pill.sched{background:#FFD670 !important;color:#111111 !important;border:1.5px solid #111;font-family:'Mitr',sans-serif;font-weight:600}
.lv-pill svg,.lv-pill.sched svg{flex:0 0 auto;display:block}
.lv-dot{width:9px;height:9px;border-radius:50%;background:#FF2E63;flex:0 0 auto;box-shadow:0 0 0 0 rgba(255,46,99,.8);animation:lvPulse 1.3s ease-out infinite}
@keyframes lvPulse{0%{box-shadow:0 0 0 0 rgba(255,46,99,.85)}70%{box-shadow:0 0 0 7px rgba(255,46,99,0)}100%{box-shadow:0 0 0 0 rgba(255,46,99,0)}}
.lv-time{display:inline-flex;align-items:center;gap:5px;font-size:.88rem;font-weight:700;color:#111}
.lv-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%;min-width:0;max-width:100%;box-sizing:border-box}
.lv-actions .btn{min-width:0;width:100%;min-height:42px;white-space:normal;text-align:center;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:8px 8px !important;font-size:.84rem !important;line-height:1.25;box-sizing:border-box}
.lv-actions .btn.lv-span2{grid-column:1 / -1;min-height:44px;font-size:.94rem !important}
.lv-actions .btn svg{flex:0 0 auto}
.lv-host-row{display:flex;justify-content:flex-end;margin:6px 0 20px}
.lv-mode-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px}
.lv-mode-row label{display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 8px;border-radius:14px;border:2px solid #111;background:#fff;color:#111;font-weight:700;cursor:pointer;font-size:.9rem}
.lv-mode-row input:checked+span{text-decoration:underline}
.lv-mode-row label:has(input:checked){background:#C6F135;box-shadow:2px 2px 0 #111}
@media (prefers-reduced-motion:reduce){.lv-dot{animation:none}}
`;

function ensureCss() {
  if (!document.getElementById('liveVideoCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="liveVideoCss">${CSS}</style>`);
  }
}

export function renderLiveVideoBanner(ctx, { insideChat = false } = {}) {
  ensureCss();
  if (!ctx?.trusted) return '';
  const active = activeLiveMeetings(ctx);
  const upcoming = insideChat ? [] : upcomingLiveMeetings(ctx).slice(0, 2);
  const { esc } = ctx;
  const hostOk = canHostLive(ctx);
  const appUrl = APP_URL();

  const liveHtml = active
    .map((mt) => {
      const canStop = ctx.committee || (ctx.me.role === 'room_rep' && Number(mt.roomId) === Number(ctx.me.roomId));
      const roomTag = mt.scope === 'all' || !mt.roomId ? 'ทั้งรุ่น 12 ห้อง' : ctx.roomCode(mt.roomId);
      const shareMsg = `🔴 LIVE NOW! เปิดห้องกล้องสด ฉ.ส. 35 แล้วจ้าา\n${mt.title} (${roomTag})\nใครว่างแวะเข้ามาเห็นหน้าทักทายกันเลย เปิด/ปิดกล้อง ไมค์ แชร์หน้าจอได้ครบ!\n👉 แตะปุ่ม "เข้าเปิดกล้องเลย" ในแอพ:\n${appUrl}`;
      const mail = canStop ? buildBccMailto(mt, ctx) : null;
      return `<div class="lv-banner${insideChat ? ' compact' : ''}" role="region" aria-label="กำลังไลฟ์เปิดกล้อง">
        ${insideChat ? '' : '<img src="./public/images/live-meet-poster.svg" alt="ฉ.ส. 35 กำลังไลฟ์เปิดกล้องคุยกันสดๆ" class="lv-poster" loading="lazy" />'}
        <div class="lv-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="lv-pill"><i class="lv-dot"></i>LIVE NOW</span>
            <span style="font-size:.78rem;font-weight:700;background:#fff;color:#111;border:1.5px solid #111;padding:2px 8px;border-radius:999px;">${esc(roomTag)}</span>
          </div>
          <strong style="display:inline-block;font-size:1.02rem;line-height:1.35;color:#111;background:#fff;padding:3px 10px;border-radius:10px;border:2px solid #111;box-shadow:2px 2px 0 #111;max-width:100%;word-break:break-word;">${esc(mt.title)}</strong>
        </div>
        <div class="lv-actions">
          <a href="${esc(mt.meetUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-green btn-sm lv-span2">${icon('video', 18)}<span>เข้าเปิดกล้องเลย</span></a>
          <a href="https://line.me/R/share?text=${encodeURIComponent(shareMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm"><span>ชวนเพื่อนใน LINE</span></a>
          ${mail && mail.count > 0 && !insideChat ? `<a href="${esc(mail.href)}" class="btn btn-outline btn-sm">${icon('mail', 15)}<span>ส่งเมลเรียก (${mail.count})</span></a>` : ''}
          ${canStop ? `<button type="button" class="btn btn-outline btn-sm${!(mail && mail.count > 0 && !insideChat) ? '' : ' lv-span2'}" data-lv-stop="${esc(mt.id)}">${icon('stop', 15)}<span>จบไลฟ์</span></button>` : ''}
        </div>
      </div>`;
    })
    .join('');

  const upHtml = upcoming
    .map((mt) => {
      const canManage = ctx.committee || (ctx.me.role === 'room_rep' && Number(mt.roomId) === Number(ctx.me.roomId));
      const roomTag = mt.scope === 'all' || !mt.roomId ? 'ทั้งรุ่น 12 ห้อง' : ctx.roomCode(mt.roomId);
      const shareMsg = `📅 นัดไลฟ์เปิดกล้อง ฉ.ส. 35\n${mt.title} (${roomTag})\nเวลา: ${mt.dateLabel}\nเปิดแอพแล้วกด "เพิ่มลงปฏิทิน" เพื่อให้มือถือเตือนล่วงหน้า 24 ชม. และ 1 ชม. นะคะ!\n👉 ${appUrl}`;
      const mail = canManage ? buildBccMailto(mt, ctx) : null;
      return `<div class="lv-banner upcoming" role="region" aria-label="นัดไลฟ์เปิดกล้องครั้งหน้า">
        <div class="lv-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="lv-pill sched">${icon('calendar', 14)}<span>นัดไลฟ์ครั้งหน้า</span></span>
            <span style="font-size:.78rem;font-weight:700;background:#fff;color:#111;border:1.5px solid #111;padding:2px 8px;border-radius:999px;">${esc(roomTag)}</span>
          </div>
          <strong style="display:block;font-size:1.06rem;line-height:1.35;color:#111;word-break:break-word;">${esc(mt.title)}</strong>
          <div class="lv-time">${icon('clock', 15)}<span>${esc(mt.dateLabel)}</span></div>
        </div>
        <div class="lv-actions">
          <button type="button" class="btn btn-gold btn-sm" data-lv-ics="${esc(mt.id)}">${icon('calendar', 15)}<span>เตือนลงปฏิทิน</span></button>
          <a href="${esc(googleCalUrl(mt))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm"><span>Google Calendar</span></a>
          <a href="https://line.me/R/share?text=${encodeURIComponent(shareMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn-green btn-sm"><span>ชวนใน LINE</span></a>
          ${mail && mail.count > 0 ? `<a href="${esc(mail.href)}" class="btn btn-primary btn-sm">${icon('mail', 15)}<span>ส่งเมล BCC (${mail.count})</span></a>` : ''}
          ${canManage ? `<button type="button" class="btn btn-green btn-sm" data-lv-golive="${esc(mt.id)}">${icon('video', 15)}<span>เริ่มไลฟ์เลย</span></button><button type="button" class="btn btn-outline btn-sm" data-lv-cancel="${esc(mt.id)}">${icon('trash', 15)}<span>ลบ</span></button>` : ''}
        </div>
      </div>`;
    })
    .join('');

  if (insideChat) return liveHtml;

  const startBtn = hostOk
    ? `<div class="lv-host-row"><button type="button" class="btn btn-outline btn-sm" data-lv-start style="min-height:40px;background:#FFE4EE !important;">${icon('video', 18)} เปิด/นัดห้องไลฟ์ (Meet / Zoom)</button></div>`
    : '';
  return `${liveHtml}${upHtml}${startBtn}`;
}

export function openStartLiveModal(getCtx, onChange) {
  ensureCss();
  const ctx = getCtx();
  if (!canHostLive(ctx)) return ctx.toast('เฉพาะประธาน กรรมการ หรือตัวแทนห้องที่เปิดหรือนัดไลฟ์ได้ค่ะ');
  const { esc } = ctx;
  const isPres = Boolean(ctx.committee);
  const myRoom = Number(ctx.me.roomId) || 1;
  const defaultDt = (() => {
    const d = new Date(Date.now() + 24 * 3600000);
    d.setMinutes(0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
  })();
  ctx.openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h3 style="margin:0;">📹 เปิด/นัดห้องไลฟ์ (Google Meet / Zoom)</h3>
      <button type="button" class="icon-circle-btn" id="lvClose" aria-label="ปิด">✕</button>
    </div>
    <p style="margin:0 0 10px;font-size:.88rem;color:var(--ink-muted);">สูตร <strong>24–1–LIVE:</strong> นัดล่วงหน้าแล้วกดส่งเมล BCC + ปฏิทิน เพื่อนจะได้รับการแจ้งเตือนก่อนเวลา 24 ชม. และ 1 ชม. ค่ะ</p>
    <div class="btn-row" style="margin-bottom:10px;">
      <a href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm" style="flex:1;text-align:center;">+ สร้างห้อง Google Meet ใหม่</a>
    </div>
    <form id="lvForm" style="display:flex;flex-direction:column;gap:10px;">
      <div class="lv-mode-row">
        <label><input type="radio" name="lvMode" value="now" checked hidden /><span>🔴 เริ่มไลฟ์ตอนนี้</span></label>
        <label><input type="radio" name="lvMode" value="later" hidden /><span>📅 นัดวัน-เวลาล่วงหน้า</span></label>
      </div>
      <div class="form-group" id="lvWhenWrap" style="display:none;">
        <label for="lvWhen">วันและเวลานัดไลฟ์ *</label>
        <input id="lvWhen" class="input" type="datetime-local" value="${defaultDt}" />
      </div>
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
        <button type="submit" class="btn btn-primary" id="lvSubmit" style="flex:1;">🔴 เริ่มไลฟ์เลย!</button>
        <button type="button" class="btn btn-outline" id="lvCancel">ยกเลิก</button>
      </div>
    </form>
  `);
  document.getElementById('lvClose').onclick = ctx.closeModal;
  document.getElementById('lvCancel').onclick = ctx.closeModal;
  const whenWrap = document.getElementById('lvWhenWrap');
  const submitBtn = document.getElementById('lvSubmit');
  document.querySelectorAll('input[name="lvMode"]').forEach((r) => {
    r.onchange = () => {
      const later = r.value === 'later' && r.checked;
      whenWrap.style.display = later ? '' : 'none';
      submitBtn.textContent = later ? '📅 บันทึกนัดไลฟ์ & เตรียมส่งเมล' : '🔴 เริ่มไลฟ์เลย!';
    };
  });
  document.getElementById('lvForm').onsubmit = (e) => {
    e.preventDefault();
    const title = document.getElementById('lvTitle').value.trim();
    const meetUrl = document.getElementById('lvUrl').value.trim();
    if (!SAFE_LIVE_URL.test(meetUrl)) {
      return ctx.toast('กรุณาวางลิงก์ของ Google Meet, Zoom, Jitsi หรือ Teams ที่ขึ้นต้นด้วย https:// เท่านั้นค่ะ');
    }
    const isLater = document.querySelector('input[name="lvMode"]:checked')?.value === 'later';
    let scheduledAtIso = '';
    let dateLabel = 'กำลังไลฟ์สดตอนนี้!';
    if (isLater) {
      const raw = document.getElementById('lvWhen').value;
      const d = raw ? new Date(raw) : null;
      if (!d || !Number.isFinite(d.getTime())) return ctx.toast('กรุณาเลือกวันและเวลานัดให้ถูกต้องค่ะ');
      scheduledAtIso = d.toISOString();
      dateLabel = formatThaiMeetDate(scheduledAtIso);
    }
    const scopeVal = isPres ? document.getElementById('lvScope').value : `room-${myRoom}`;
    const isAll = scopeVal === 'all';
    const roomId = isAll ? null : Number(scopeVal.replace('room-', ''));
    const st = ctx.getState();
    st.meetings = st.meetings || [];
    st.meetings.unshift({
      id: `${isLater ? 'meet' : 'live'}-${Date.now()}`,
      title,
      dateLabel,
      scheduledAtIso,
      scope: isAll ? 'all' : 'room',
      scopeLabel: isAll ? 'ทั้งรุ่น' : ctx.roomCode(roomId),
      roomId,
      meetUrl,
      agenda: 'เปิดกล้องทักทายพูดคุยกันสดๆ',
      minutesNote: '',
      attendeeIds: [ctx.me.id],
      isLive: !isLater,
      liveStartedAtMs: isLater ? 0 : Date.now()
    });
    ctx.save();
    ctx.closeModal();
    onChange?.();
    ctx.toast(
      isLater
        ? 'บันทึกนัดไลฟ์แล้ว! แตะปุ่ม "ส่งเมลนัด BCC" และ "ชวนใน LINE" บนการ์ดได้เลยค่ะ 📅'
        : 'เปิดห้องไลฟ์แล้ว! เพื่อนจะเห็นป้าย LIVE NOW ทันที 🔴'
    );
  };
}

export function bindLiveVideoButtons(getCtx, onChange) {
  document.querySelectorAll('[data-lv-start]').forEach((b) => {
    b.onclick = () => openStartLiveModal(getCtx, onChange);
  });
  document.querySelectorAll('[data-lv-ics]').forEach((b) => {
    b.onclick = () => {
      const mt = (getCtx().getState().meetings || []).find((x) => x.id === b.dataset.lvIcs);
      if (!mt) return;
      downloadMeetIcs(mt);
      getCtx().toast('ดาวน์โหลดนัดลงปฏิทินแล้ว! (เตือนอัตโนมัติ 24 ชม. และ 1 ชม.) 📅');
    };
  });
  document.querySelectorAll('[data-lv-golive]').forEach((b) => {
    b.onclick = () => {
      const mt = (getCtx().getState().meetings || []).find((x) => x.id === b.dataset.lvGolive);
      if (!mt) return;
      mt.isLive = true;
      mt.dateLabel = 'กำลังไลฟ์สดตอนนี้!';
      mt.liveStartedAtMs = Date.now();
      getCtx().save();
      onChange?.();
      getCtx().toast('เริ่มไลฟ์แล้ว! ป้าย LIVE NOW ขึ้นทั่วแอพแล้วค่ะ 🔴');
    };
  });
  document.querySelectorAll('[data-lv-cancel]').forEach((b) => {
    b.onclick = () => {
      const st = getCtx().getState();
      st.meetings = (st.meetings || []).filter((x) => x.id !== b.dataset.lvCancel);
      getCtx().save();
      onChange?.();
      getCtx().toast('ลบนัดไลฟ์แล้วค่ะ');
    };
  });
  document.querySelectorAll('[data-lv-stop]').forEach((b) => {
    b.onclick = () => {
      const mt = (getCtx().getState().meetings || []).find((x) => x.id === b.dataset.lvStop);
      if (!mt) return;
      mt.isLive = false;
      mt.scheduledAtIso = '';
      mt.dateLabel = 'จบการไลฟ์แล้ว';
      getCtx().save();
      onChange?.();
      getCtx().toast('จบการไลฟ์เรียบร้อยแล้วค่ะ');
    };
  });
}
