/**
 * ฉ.ส. 35 — Main Interactive Application Engine (V2: Blue-White-Red Edition)
 * Features:
 *  - Global Breaking Broadcast Banner visible on ALL pages & rooms + 1-click 12-room share
 *  - Custom Official Logo Support (uploadable directly by Class President)
 *  - Executive 12-Room Summary Dashboard (member counts per room, top room, active polls, provinces)
 *  - 12-Room Hub (ม.6.1–ม.6.12): Direct "Add Member to This Room", LINE Group link + QR, Room Lounge Chat, 3D Flip Yearbook
 *  - Room Stories (Polaroid + Photo <150KB + Reactions) & Whole-Class Group Chat (แชทรวมทั้งรุ่น)
 *  - Scheduled Visual Polls (Photo + Description "ดีอย่างไร" + Video Link + Open/Close Date-Time + Friend Suggestions)
 *  - Multi-Year RSVP + Genuine PromptPay QR + Slip Upload + E-Ticket + Google Calendar & .ics + Retirement Travel Club
 *  - President Super Admin & Co-Room-Reps Console + Future-Ready Merch Toggle (OFF by default)
 */

import { REMINDER_TIMELINE, THAI_REGIONS } from './data.js';
import { thaiDay, FIRST_DAY, questionOf, answersOf, topScores, buildRound, STORY_PROMPTS, LIFE_TOPICS, ACTIVITY_PLAN, planStatus } from './activities.js';
import { renderRoomStudentAvatarSvg } from './room-avatars.js';
import {
  loadState,
  saveState,
  resetDemoState,
  pruneOldChats,
  loadCloudConfig,
  saveCloudConfig,
  pullStateFromCloud,
  pushStateToCloud,
  pushNow,
  IS_DEMO,
  access,
  isCommittee,
  connectSync,
  enterCode,
  claimProfile,
  decideClaim,
  isRoomRep,
  setRepCode,
  signOutDevice,
  getActiveProfile,
  getActiveEvent,
  isPresident,
  canManageRoom,
  canAccessRoom,
  getRoomAccessRequest,
  getRoomCode,
  getRoomReps,
  getRegistrationFor,
  getRoomSummary,
  getPollScheduleState,
  formatThaiDateTime,
  getClassDashboardStats,
  buildLineRoomSummaryText,
  exportReportCsv
} from './store.js';
import { generatePromptPayPayload, renderQrSvg, downloadPromptPayQrImage } from './promptpay.js';
import {
  compressImageFile,
  hashStringSha256,
  downloadETicketPng,
  buildGoogleCalendarUrl,
  downloadIcsCalendarFile,
  buildReminderEmail
} from './image-utils.js';
import { renderBirthdayStage, renderBirthdayInvite, bindBirthday, openMyBirthday, forgetBirthdays } from './birthday.js';
import { callName, shortName, usesRealName, setNameChoice, STATUS_BADGE, facePic, renderHello, nameChoice, paintOwner, myPosts, renderMyPosts, findByName, findSamePerson } from './account.js';
import { renderClassCards, bindClassCards } from './class-cards.js';
import { openShareCard } from './share-card.js';
import { renderShops, bindShops, hasShop, isShop } from './shops.js';
import { renderNews, bindNews, postedAt } from './news.js';
import { renderStories, bindStories } from './stories.js';
import { startFaces, forgetUnusedFaces } from './faces.js';
import { renderMusicCard, bindMusicCard } from './music-admin.js';
import { initMusic, holdMusic } from './music.js';
import { openWall, wishSeason } from './newyear.js';
import { icon, titleIcon } from './icons.js';
import { initEmojiIcons } from './emoji-icons.js';
import { tile, stack, ART } from './bento.js';
import { countVotes, renderChoices } from './daily-poll.js';
import { confetti } from './confetti.js';
import { fold, more, bindFolds, keepOpen } from './home-parts.js';
import { enterPage, moveNavGlow, setDigits, initMotion } from './motion.js';
import { avatarOf, avatarPicker, bindAvatarPicker, realPhoto } from './avatars.js';
import { renderPhotoCorner, bindPhotoCorner, renderHomePhotoSpotlight, bindHomePhotoSpotlight, refreshHomePhotos, removePhotosOf, shrinkPhoto } from './photos.js?v=72';
import { isLost, renderLostRoom, bindLostRoom } from './lost-room.js';
import { renderRegulars, bindRegulars } from './regulars.js';
import { renderRoomRace, bindRoomRace, raceOf, leaderLabel } from './room-race.js';
import { renderLineGroup, inviteLink, LINK_HELP } from './line-group.js';
import { bindFriendProfileClicks, openFriendModal, openInboxModal, refreshNoteBadge, getUnreadNoteCount, onUnreadChange } from './friend-notes.js';
import { renderLiveVideoBanner, bindLiveVideoButtons, liveMarqueeText } from './live-video.js';
import { openBingoNicknameGame } from './bingo-game.js';
import { renderWelcomeSpotlight, bindWelcomeSpotlight, markJustRegistered, speakWelcome } from './welcome-spotlight.js';
import { renderPlkWeatherStrip, bindPlkWeatherStrip } from './plk-weather.js';
import { openHelpAiModal } from './help-ai.js';
import { openAdminFindModal } from './admin-find.js';
import { renderGameHubCard, bindGameHubCard } from './game-hub.js';
import { openMultiCardLobby } from './multi-card-table.js';
import { pinApi, openPinSettingsModal, openPinUnlockModal } from './member-pin.js';
import { openPollEditor, askDeletePoll, openAnnouncementEditor, askDeleteAnnouncement, confirmDelete, canEditPost } from './editors.js';
import { initChat, refreshChat, chatUserChanged, renderOnlineBar, renderChatTile, renderChatList, renderRoomTile, openChat, sentCount, lastShared, chatPurge } from './live-chat.js';
import { renderBadgeRow, bindBadgeRow, badgeButton, openBadges, watchBadges, awardBadge, forgetBadges } from './badges.js';
import { loadPics, picTag, hasPic, shrinkPic, savePic, picError } from './pics.js';

import {
  SONG_POLL,
  SONG_POLL_ID,
  SONGS_PER_PERSON,
  HITS_PLAYLIST,
  withoutSongPoll,
  parseTrackId,
  trackIdOf,
  songLink,
  showTrackPreview,
  openPlayer
} from './songs.js';

let state = loadState();
let currentTab = 'home';
let selectedRoomFilter = 1;
let yearbookSearch = '';
let storiesSubTab = 'global_chat'; // 'global_chat' | 'stories' | 'photos' | 'health_qa'
let storyRoomFilter = 'all';
let pollsSubTab = 'polls'; // 'polls' | 'songs'
let registerSubTab = 'rsvp'; // 'rsvp' | 'travel' | 'shops'
let careFilter = 'all';
let adminRoomFilter = 'all';
let showAllFeelings = false;
let showAllAnnouncements = false;
let hideInstallCard = localStorage.getItem('chs35_hide_install_card') === '1';
let deferredInstallPrompt = null;
let countdownInterval = null;

function hapticTap(ms = 10) {
  try {
    if (window.self !== window.top) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch {}
}

const isStandaloneApp = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const btn = document.getElementById('installAppActionBtn');
  if (btn) btn.textContent = '📲 ติดตั้งเลย (1 คลิก)';
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  document.getElementById('installAppCard')?.remove();
  showToast('ติดตั้งแอพ “ฉ.ส. 35” ลงเครื่องเรียบร้อยแล้วค่ะ! 🎉');
});

if ('storage' in navigator && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}
const APP_VERSION = 72;
function showPwaUpdateBanner(reg, newLabel = '') {
  if (document.getElementById('pwaUpdateBar')) return;
  const bar = document.createElement('div');
  bar.id = 'pwaUpdateBar';
  bar.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:9999;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:9px 14px;border-radius:18px;background:#111;color:#C6F135;border:2.5px solid #C6F135;box-shadow:4px 4px 0 #FF2E63;font-family:Mitr,Anuphan,sans-serif;font-size:.84rem;font-weight:700;width:max-content;max-width:calc(100vw - 24px);text-align:center;';
  const msg = newLabel ? `ใช้เวอร์ชันเก่า (v${APP_VERSION}) • มี ${newLabel} แล้ว!` : 'มีเวอร์ชันใหม่แล้ว!';
  bar.innerHTML = `<span style="line-height:1.25;white-space:nowrap;">${msg}</span><button type="button" id="pwaReloadBtn" style="border:2px solid #111;border-radius:999px;background:#C6F135;color:#111;padding:6px 12px;font:inherit;font-weight:800;cursor:pointer;white-space:nowrap;flex:0 0 auto;">แตะอัปเดตเลย</button>`;
  document.body.appendChild(bar);
  document.getElementById('pwaReloadBtn').onclick = async () => {
    try {
      if (reg?.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k.startsWith('chs35-pwa-')).map((k) => caches.delete(k)));
      }
    } catch { /* ignore */ }
    const u = new URL(location.href);
    u.searchParams.set('v', String(Date.now()).slice(-6));
    location.replace(u.toString());
  };
}
let activeSwReg = null;
async function checkAppVersion() {
  if (!location.protocol.startsWith('http')) return;
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const info = await res.json();
    if (Number(info?.version) > APP_VERSION) {
      showPwaUpdateBanner(activeSwReg, String(info.label || `v${info.version}`));
    }
  } catch { /* ignore offline */ }
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  let hadSw = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    activeSwReg = reg;
    if (reg.waiting && hadSw) showPwaUpdateBanner(reg);
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && hadSw) showPwaUpdateBanner(reg);
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        reg.update().catch(() => {});
        checkAppVersion();
      }
    });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadSw) showPwaUpdateBanner(activeSwReg);
    hadSw = true;
  });
}
if (location.protocol.startsWith('http')) {
  setTimeout(checkAppVersion, 1500);
  setInterval(checkAppVersion, 15 * 60 * 1000);
}

// เตือนทันทีเมื่อเปิดผ่านเบราว์เซอร์ในแอพ LINE (สาเหตุอันดับ 1 ที่ชื่อหลุดและต้องลงทะเบียนซ้ำบ่อยๆ)
function initLineBrowserBanner() {
  const isLineInApp = /\bLine\//i.test(navigator.userAgent || '') || (IS_DEMO && new URLSearchParams(location.search).has('testline'));
  if (!isLineInApp || document.getElementById('lineBrowserBar')) return;
  const extUrl = new URL(location.href);
  extUrl.searchParams.set('openExternalBrowser', '1');
  const bar = document.createElement('div');
  bar.id = 'lineBrowserBar';
  bar.role = 'alert';
  bar.style.cssText = 'position:relative;z-index:45;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;padding:10px 14px;background:#FFD670;color:#111;border-bottom:2.5px solid #111;font-family:Mitr,Anuphan,sans-serif;font-size:.88rem;font-weight:600;line-height:1.35;text-align:center;';
  bar.innerHTML = `
    <span>📱 <strong>เปิดผ่าน LINE อยู่</strong> — ปิดแชทแล้วชื่ออาจหลุดต้องเลือกใหม่บ่อยๆ</span>
    <a href="${extUrl.toString()}" style="display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border-radius:999px;background:#111;color:#C6F135;border:2px solid #111;text-decoration:none;font-weight:700;white-space:nowrap;">เปิดใน Safari / Chrome ↗</a>
    <button type="button" id="lineBarClose" aria-label="ซ่อนแถบเตือน" style="padding:4px 10px;border-radius:999px;background:#fff;color:#111;border:2px solid #111;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;">ซ่อน</button>
  `;
  const anchor = document.getElementById('pendingBar') || document.getElementById('appMain');
  if (anchor?.parentNode) anchor.parentNode.insertBefore(bar, anchor);
  else document.body.prepend(bar);
  document.getElementById('lineBarClose').onclick = () => bar.remove();
}
initLineBrowserBanner();

// ============================================================================
// Core Helpers
// ============================================================================

// ขนาดรูปเพื่อนกำหนดไว้ในหน้าเลย เครื่องที่ยังค้าง styles.css เก่ารูปจะได้ไม่ขยายล้นจอ
const WHOLE_PHOTO_STYLE = 'width:100%;height:100%;object-fit:contain;';
function memberThumbStyle(width, height) {
  return `width:${width}px;height:${height}px;box-sizing:border-box;flex-shrink:0;overflow:hidden;`;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const THAI_BANKS = [
  'ธนาคารกรุงไทย (KTB)',
  'ธนาคารกสิกรไทย (KBANK)',
  'ธนาคารไทยพาณิชย์ (SCB)',
  'ธนาคารกรุงเทพ (BBL)',
  'ธนาคารกรุงศรีอยุธยา (BAY)',
  'ธนาคารออมสิน (GSB)',
  'ธนาคารทหารไทยธนชาต (ttb)',
  'ธนาคารเพื่อการเกษตรและสหกรณ์ฯ (ธ.ก.ส.)'
];

function renderPaymentAttachmentBox(payInfo, title = 'โอนเงิน ฉ.ส. 35', uid = 'pay') {
  if (!payInfo || (!payInfo.accountNo && !payInfo.promptpayId && !payInfo.qrImageUrl)) return '';
  const payload = payInfo.promptpayId ? generatePromptPayPayload(payInfo.promptpayId, Number(payInfo.amount || 0)) : '';
  return `
    <div class="payment-attach-box">
      <div style="text-align:center;">
        ${
          payInfo.qrImageUrl
            ? `<img src="${payInfo.qrImageUrl}" alt="QR โอนเงิน" style="width:128px;height:128px;object-fit:contain;border-radius:10px;border:1.5px solid var(--border);background:#FFF;" />`
            : payload
            ? `<div style="width:128px;height:128px;padding:6px;border-radius:10px;border:1.5px solid var(--coral);background:#FFF;">${renderQrSvg(payload, 3, 2)}</div>`
            : ''
        }
      </div>
      <div>
        <span class="badge-soft badge-coral" style="margin-bottom:6px;">💳 ช่องทางโอนเงิน ${payInfo.amount ? `• ${Number(payInfo.amount).toLocaleString('th-TH')} บาท` : ''}</span>
        <div style="font-weight:700;color:var(--navy);font-size:0.98rem;">🏦 ${esc(payInfo.bankName || 'พร้อมเพย์')}</div>
        <div style="font-size:0.92rem;color:var(--ink);">👤 <strong>ชื่อบัญชี:</strong> ${esc(payInfo.accountHolder || '-')}</div>
        ${payInfo.accountNo ? `<div style="font-size:1.02rem;color:var(--coral);font-weight:700;letter-spacing:0.02em;">🔢 เลขบัญชี: ${esc(payInfo.accountNo)}</div>` : ''}
        ${payInfo.promptpayId ? `<div style="font-size:0.86rem;color:var(--ink-muted);">📱 พร้อมเพย์: ${esc(payInfo.promptpayId)}</div>` : ''}
        <div class="btn-row" style="margin-top:8px;gap:6px;">
          ${payInfo.accountNo ? `<button type="button" class="btn btn-navy btn-sm" data-copy-acct="${esc(payInfo.accountNo)}" style="min-height:36px;padding:4px 10px;">📋 คัดลอกเลขบัญชี</button>` : ''}
          ${payInfo.promptpayId ? `<button type="button" class="btn btn-outline btn-sm" data-dl-attach-qr="${esc(uid)}" data-qr-pp="${esc(payInfo.promptpayId)}" data-qr-name="${esc(payInfo.accountHolder || '')}" data-qr-bank="${esc(payInfo.bankName || '')}" data-qr-acct="${esc(payInfo.accountNo || '')}" data-qr-amt="${Number(payInfo.amount || 0)}" data-qr-title="${esc(title)}" style="min-height:36px;padding:4px 10px;">💾 บันทึก QR</button>` : ''}
        </div>
        ${PAY_WARNING}
      </div>
    </div>
  `;
}

/** เฉพาะกรรมการแนบบัญชีรับเงินได้ (เซิร์ฟเวอร์ตัดออกซ้ำอีกชั้น) */
function hidePaymentFields(acctInputId) {
  if (IS_DEMO || isCommittee()) return;
  const box = document.getElementById(acctInputId)?.closest('.form-grid.two-col')?.parentElement;
  if (!box) return;
  [...box.children].forEach((c) => (c.style.display = 'none'));
  box.insertAdjacentHTML('beforeend', '<span>🛡️ เพื่อความปลอดภัย เฉพาะกรรมการรุ่นเท่านั้นที่แนบบัญชีรับเงินได้ กรุณาติดต่อกรรมการค่ะ</span>');
}

const PAY_WARNING =
  '<div style="margin-top:10px;padding:10px 12px;border-radius:12px;background:#FFF3CD;color:#5F4500;font-size:0.92rem;font-weight:600;text-align:left;">🛡️ ก่อนโอน ตรวจชื่อบัญชีในแอปธนาคารให้ตรงกับที่ประกาศ ถ้ามีคนแจ้งเปลี่ยนบัญชีทางแชทหรือ LINE อย่าโอน ให้โทรถามกรรมการด้วยเบอร์ที่รู้จักก่อน</div>';

function bindPaymentAttachmentButtons() {
  document.querySelectorAll('[data-copy-acct]').forEach((btn) => {
    btn.onclick = () => copyText(btn.dataset.copyAcct, `คัดลอกเลขบัญชี ${btn.dataset.copyAcct} แล้ว นำไปวางในแอปธนาคารได้เลย!`);
  });
  document.querySelectorAll('[data-dl-attach-qr]').forEach((btn) => {
    btn.onclick = () => {
      downloadPromptPayQrImage({
        target: btn.dataset.qrPp,
        accountName: btn.dataset.qrName,
        bankName: btn.dataset.qrBank,
        accountNo: btn.dataset.qrAcct,
        amount: Number(btn.dataset.qrAmt || 0),
        eventTitle: btn.dataset.qrTitle
      });
      showToast('บันทึกรูป QR พร้อมชื่อบัญชีและเลขบัญชีแล้ว!');
    };
  });
}

function buildProvinceSelectOptions(selectedProvince = 'พิษณุโลก') {
  const clean = String(selectedProvince || 'พิษณุโลก').trim();
  return THAI_REGIONS.map(
    (reg) => `
      <optgroup label="${esc(reg.name)}">
        ${reg.provinces
          .map((pv) => `<option value="${esc(pv)}" ${pv === clean ? 'selected' : ''}>${esc(pv)}</option>`)
          .join('')}
      </optgroup>`
  ).join('');
}

function renderRegionalDistributionCard(dash) {
  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <div>
          <h3 style="font-size:1.1rem;">แตะจังหวัดเพื่อดูรายชื่อเพื่อน</h3>
        </div>
        <span class="badge-soft badge-navy">${dash.provinces.length} จังหวัด</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-top:12px;">
        ${dash.regions
          .map(
            (reg) => `
          <div style="background:var(--cream);border:1px solid var(--border);border-radius:14px;padding:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong style="color:var(--navy);font-family:var(--font-display);font-size:0.95rem;">${esc(reg.name)}</strong>
              <span class="badge-soft ${reg.total > 0 ? 'badge-coral' : ''}" style="font-size:0.76rem;">${reg.total} คน</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${
                reg.provinces.length
                  ? reg.provinces
                      .map(
                        (pv) => `<button type="button" class="province-pill" data-find-prov="${esc(pv.name)}" style="padding:5px 10px;font-size:0.82rem;cursor:pointer;">${esc(pv.name)} <strong>(${pv.count})</strong></button>`
                      )
                      .join('')
                  : '<span style="font-size:0.8rem;color:var(--ink-muted);">ยังไม่มีสมาชิกในภาคนี้</span>'
              }
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function getLogoSrc() {
  return state.customLogoDataUrl || './public/images/chslogo.png';
}

function syncHeaderLogo() {
  const img = document.getElementById('headerLogoImg');
  if (img) img.src = getLogoSrc();
}

// ในแอพจริงสิทธิ์ตัวแทนห้องมาจากรหัสตัวแทน ส่วนบทบาทแบบสลับได้มีเฉพาะโหมดสาธิต
const isDemoRep = (me) => IS_DEMO && me?.role === 'room_rep';
const isRep = (me) => isDemoRep(me) || isRoomRep();
const repRoomId = (me) => (isRoomRep() ? access.room : Number(me.roomId));

function persist() {
  saveState(state);
  pushStateToCloud();
}

function showToast(msg) {
  const root = document.getElementById('toastRoot');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 220);
  }, 3200);
}

const celebrateBlossoms = () => confetti();

async function copyText(text, successMsg = 'คัดลอกเรียบร้อยแล้ว!') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(successMsg);
  }
}

function openModal(html) {
  const root = document.getElementById('modalRoot');
  const fresh = root.childElementCount ? '' : ' fresh'; // เลื่อนขึ้นเฉพาะตอนเปิดใหม่ ไม่ใช่ตอนเปลี่ยนขั้นในหน้าต่างเดิม
  root.innerHTML = `<div class="modal-backdrop${fresh}" id="modalBackdrop"><div class="modal-sheet">${html}</div></div>`;
  document.getElementById('modalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });
}

function closeModal() {
  document.getElementById('modalRoot').innerHTML = '';
}

function applyFontScale() {
  document.documentElement.setAttribute('data-font-scale', String(state.fontScale ?? 1));
}

function applyTheme() {
  const theme = state.theme || 'aurora';
  document.documentElement.setAttribute('data-theme', theme);
  const dark = theme === 'midnight';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0A0D18' : '#0B1A3E');
  const darkBtn = document.getElementById('darkBtn');
  if (darkBtn) {
    darkBtn.innerHTML = icon(dark ? 'sun' : 'moon', 21);
    darkBtn.title = dark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด';
    darkBtn.setAttribute('aria-label', darkBtn.title);
  }
  if (state.customAccent) {
    document.documentElement.style.setProperty('--coral', state.customAccent);
    document.documentElement.style.setProperty('--gold', state.customAccent);
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(state.customAccent.slice(i, i + 2), 16));
    document.documentElement.style.setProperty('--on-coral', r * 0.299 + g * 0.587 + b * 0.114 > 165 ? '#14203F' : '#FFFFFF'); // สีปุ่มอ่อน ใช้ตัวหนังสือเข้ม
  } else {
    document.documentElement.style.removeProperty('--coral');
    document.documentElement.style.removeProperty('--gold');
    document.documentElement.style.removeProperty('--on-coral');
  }
}

const LIGHT_KEY = 'chs35_light_theme_v1'; // สีเดิมก่อนเข้าโหมดมืด ไว้กลับมาใช้
function toggleDark() {
  const theme = state.theme || 'aurora';
  let back = 'aurora';
  try {
    if (theme === 'midnight') back = localStorage.getItem(LIGHT_KEY) || 'aurora';
    else localStorage.setItem(LIGHT_KEY, theme);
  } catch {}
  state.theme = theme === 'midnight' ? back : 'midnight';
  persist();
  hapticTap(10);
  if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(applyTheme);
  else applyTheme();
}

function spawnHeartBurst(ev, emoji = '❤️') {
  const x = ev?.clientX || window.innerWidth / 2;
  const y = ev?.clientY || window.innerHeight / 2;
  for (let i = 0; i < 4; i++) {
    const el = document.createElement('span');
    el.className = 'heart-burst';
    el.textContent = i === 1 ? '✨' : emoji;
    el.style.left = `${x + (Math.random() * 44 - 22)}px`;
    el.style.top = `${y - 8}px`;
    el.style.animationDelay = `${i * 0.08}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }
}

function openThemeSwitcherModal() {
  const themes = [
    {
      id: 'aurora',
      name: '👑 ฉ.ส. พรีเมียม (แนะนำ อ่านชัด)',
      desc: 'กรมท่าเข้ม ขาวมุก แดงโรงเรียน ตัดด้วยทองแชมเปญ',
      swatches: ['#0B1A3E', '#17336F', '#C8193C', '#D9B871', '#FFFFFF']
    },
    {
      id: 'midnight',
      name: '🟣 Midnight Violet & Black (โหมดมืดหรู ม่วง-ดำ-แดง)',
      desc: 'ธีมมืดสไตล์วัยรุ่น Gen Z พื้นดำอมม่วง การ์ดกำมะหยี่ ตัวอักษรขาวคมชัด',
      swatches: ['#0C0D18', '#141628', '#7C3AED', '#F43F5E', '#F3F4FA']
    },
    {
      id: 'noir',
      name: '🖤 Obsidian Gala (ดำหรู-ขาว-แดง-ทอง งานกาล่า 5 ดาว)',
      desc: 'หัวเว็บดำขลับตัดขาว-แดง-ทอง สง่างามระดับบัตรเชิญโรงแรมหรู',
      swatches: ['#07080C', '#151824', '#DC2626', '#D4AF37', '#FFFFFF']
    },
    {
      id: 'royal',
      name: '💙 Royal CHS Classic (น้ำเงิน-ขาว-ไฮไลท์แดงคลาสสิก)',
      desc: 'สีประจำโรงเรียนเฉลิมขวัญสตรี คมชัด ภูมิฐาน อ่านง่ายสุดๆ',
      swatches: ['#123370', '#1E4A99', '#D62828', '#F6F8FC', '#FFFFFF']
    }
  ];

  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h3>🎨 เปลี่ยนสไตล์และโทนสีเพจ ฉ.ส. 35</h3>
      <button class="icon-circle-btn" id="closeThemeModal">✕</button>
    </div>
    <p style="font-size:0.88rem;color:var(--ink-muted);">เลือกสไตล์ที่ถูกใจได้เลย ทั้งแนว <strong>หรูหรา Gen Z (ม่วง-ดำ-น้ำเงิน-แดง)</strong> หรือ <strong>คลาสสิก ฉ.ส.</strong> เปลี่ยนสีได้ทันที!</p>
    <div style="display:flex;flex-direction:column;gap:10px;margin:12px 0;">
      ${themes
        .map(
          (t) => `
        <button type="button" class="card" data-pick-theme="${t.id}"
          style="text-align:left;margin:0;padding:14px;cursor:pointer;border:${(state.theme || 'aurora') === t.id ? '2.5px solid var(--coral)' : '1.5px solid var(--border)'};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="color:var(--navy);">${t.name}</strong>
            ${(state.theme || 'aurora') === t.id ? '<span class="badge-soft badge-coral">ใช้อยู่</span>' : ''}
          </div>
          <div style="font-size:0.84rem;color:var(--ink-muted);margin:4px 0 8px;">${t.desc}</div>
          <div style="display:flex;gap:6px;">
            ${t.swatches.map((hex) => `<span style="width:24px;height:24px;border-radius:50%;background:${hex};border:1.5px solid rgba(128,128,128,0.35);display:inline-block;"></span>`).join('')}
          </div>
        </button>`
        )
        .join('')}
    </div>
    <div class="toggle-row" style="margin-top:10px;flex-wrap:wrap;">
      <div>
        <strong style="color:var(--navy);">✨ ปรับสีไฮไลท์ปุ่มเอง (Custom Accent)</strong>
        <div style="font-size:0.8rem;color:var(--ink-muted);">ลองเลือกสีแดง ม่วง บานเย็น หรือทองตามชอบ</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <input type="color" id="customAccentInput" value="${state.customAccent || '#C8193C'}" style="width:44px;height:38px;border:none;border-radius:8px;cursor:pointer;" />
        <button type="button" class="btn btn-outline btn-sm" id="resetAccentBtn" style="min-height:36px;">รีเซ็ตสีปุ่ม</button>
      </div>
    </div>
  `);

  document.getElementById('closeThemeModal').onclick = closeModal;
  document.querySelectorAll('[data-pick-theme]').forEach((b) => {
    b.onclick = () => {
      state.theme = b.dataset.pickTheme;
      state.customAccent = '';
      persist();
      applyTheme();
      closeModal();
      showToast('เปลี่ยนธีมสีเพจเรียบร้อยแล้ว! ✨');
    };
  });
  document.getElementById('customAccentInput').oninput = (e) => {
    state.customAccent = e.target.value;
    persist();
    applyTheme();
  };
  document.getElementById('resetAccentBtn').onclick = () => {
    state.customAccent = '';
    persist();
    applyTheme();
    showToast('รีเซ็ตสีไฮไลท์กลับตามธีมแล้ว');
  };
}

function updateHeaderRoleBadge() {
  const me = getActiveProfile(state);
  const btn = document.getElementById('roleSwitchBtn');
  if (!btn || !me) return;
  const status = myStatus();
  const staff = isPresident(me) ? '👑' : isRep(me) ? '🤝' : '';
  const guestText = isPresident(me) ? '👤 เลือกชื่อของคุณ' : isRep(me) ? `🤝 ตัวแทน ${getRoomCode(state, repRoomId(me))}` : '👤 เลือกชื่อ';
  paintOwner(btn, {
    me, status, esc,
    room: Number(me.roomId) ? getRoomCode(state, me.roomId) : 'หาห้อง',
    icon: status === 'guest' ? guestText : status === 'confirmed' ? staff : '⏳'
  });
}

function updateNotificationBadge() {
  const badge = document.getElementById('notifBadge');
  if (!badge) return;
  const me = getActiveProfile(state);
  let count = getUnreadNoteCount() + state.announcements.filter((a) => a.isPinned).length + (state.meetings || []).length;
  if (isPresident(me)) {
    count += (state.roomAccessRequests || []).filter((r) => r.status === 'pending').length;
    count += state.registrations.filter((r) => r.paymentStatus === 'pending').length;
  }
  badge.textContent = String(count);
  badge.style.display = count > 0 ? 'inline-flex' : 'none';
}

function openGlobalSearchModal() {
  hapticTap(10);
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h3>🔍 ค้นหาด่วนทั่วทั้งแอพ ฉ.ส. 35</h3>
      <button class="icon-circle-btn" id="closeGsModal">✕</button>
    </div>
    <input type="search" id="gsQueryInput" class="input" placeholder="พิมพ์ชื่อเล่นเพื่อน, จังหวัด, ห้อง ม.6.x, ทริป หรือประกาศ..." autofocus />
    <div id="gsResultsBox" style="margin-top:12px;display:flex;flex-direction:column;gap:8px;max-height:55dvh;overflow-y:auto;"></div>
  `);
  document.getElementById('closeGsModal').onclick = closeModal;
  const inp = document.getElementById('gsQueryInput');
  const box = document.getElementById('gsResultsBox');
  const runSearch = () => {
    const q = inp.value.trim().toLowerCase();
    if (!q) {
      box.innerHTML = `<p style="color:var(--ink-muted);font-size:0.9rem;">ลองพิมพ์เช่น <strong>“พิษณุโลก”</strong>, <strong>“หมอต้อม”</strong>, <strong>“ญี่ปุ่น”</strong>, <strong>“ผ้าป่า”</strong> หรือชื่อเล่นเพื่อนได้เลยครับ</p>`;
      return;
    }
    const items = [];
    state.profiles
      .filter((p) => `${p.nickname} ${p.maidenName} ${p.currentName} ${p.province} ${p.occupation} ${getRoomCode(state, p.roomId)}`.toLowerCase().includes(q))
      .slice(0, 6)
      .forEach((p) => items.push({ icon: '👧', title: `${p.nickname} (${getRoomCode(state, p.roomId)})`, sub: `${p.currentName || p.maidenName} • ${p.province || ''}`, action: () => { selectedRoomFilter = Number(p.roomId) || 'all'; yearbookSearch = p.nickname; closeModal(); setTab('yearbook'); } }));
    state.trips
      .filter((t) => `${t.title} ${t.description}`.toLowerCase().includes(q))
      .forEach((t) => items.push({ icon: '✈️', title: t.title, sub: t.dateLabel, action: () => { registerSubTab = 'travel'; closeModal(); setTab('register'); } }));
    (state.rallies || [])
      .filter((r) => `${r.title} ${r.description}`.toLowerCase().includes(q))
      .forEach((r) => items.push({ icon: '🙏', title: r.title, sub: r.dateLabel, action: () => { registerSubTab = 'travel'; closeModal(); setTab('register'); } }));
    state.announcements
      .filter((a) => `${a.title} ${a.body}`.toLowerCase().includes(q))
      .forEach((a) => items.push({ icon: '📣', title: a.title, sub: a.createdAt, action: () => { closeModal(); setTab('home'); } }));

    box.innerHTML = items.length
      ? items.map((it, i) => `<button type="button" class="card" data-gs-idx="${i}" style="margin:0;padding:12px;text-align:left;cursor:pointer;"><strong>${it.icon} ${esc(it.title)}</strong><div style="font-size:0.82rem;color:var(--ink-muted);">${esc(it.sub)}</div></button>`).join('')
      : `<p style="color:var(--ink-muted);">ไม่พบข้อมูลที่ตรงกับ “${esc(q)}”</p>`;
    items.forEach((it, i) => {
      const btn = box.querySelector(`[data-gs-idx="${i}"]`);
      if (btn) btn.onclick = it.action;
    });
  };
  inp.oninput = runSearch;
  runSearch();
}

function openNotificationsModal() {
  hapticTap(10);
  const me = getActiveProfile(state);
  const unreadNotes = getUnreadNoteCount();
  const pendingReq = isPresident(me) ? (state.roomAccessRequests || []).filter((r) => r.status === 'pending').length : 0;
  const pendingSlip = isPresident(me) ? state.registrations.filter((r) => r.paymentStatus === 'pending').length : 0;
  const openPolls = withoutSongPoll(state.polls).filter((p) => getPollScheduleState(p).canVote);
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h3>🔔 ศูนย์แจ้งเตือน ฉ.ส. 35</h3>
      <button class="icon-circle-btn" id="closeNotifModal">✕</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;">
      ${
        unreadNotes > 0
          ? `<button type="button" class="card" id="nfGoInbox" style="margin:0;padding:12px;text-align:left;cursor:pointer;background:#FF70A6;color:#111;">
               <strong>💌 มีโน้ตลับใหม่ ${unreadNotes} ฉบับ!</strong>
               <div style="font-size:0.84rem;">แตะเพื่อเปิดกล่องจดหมายส่วนตัว →</div>
             </button>`
          : ''
      }
      <div class="card card-warm" style="margin:0;padding:12px;">
        <strong>🟢 สถานะระบบ Cloud: ซิงก์เรียลไทม์ปกติ</strong>
        <div style="font-size:0.82rem;color:var(--ink-muted);">ข้อมูลทั้ง 12 ห้องเชื่อมกับ Supabase Cloud (สิงคโปร์) แล้ว</div>
      </div>
      ${
        pendingReq > 0
          ? `<button type="button" class="card" id="nfGoRar" style="margin:0;padding:12px;text-align:left;cursor:pointer;border-color:var(--coral);">
               <strong>🔑 มีคำขออนุญาตเข้าเยี่ยมห้องอื่น ${pendingReq} รายการ</strong>
               <div style="font-size:0.82rem;color:var(--coral);">แตะเพื่อเข้าไปกดอนุมัติในหน้าจัดการรุ่น →</div>
             </button>`
          : ''
      }
      ${
        pendingSlip > 0
          ? `<button type="button" class="card" id="nfGoSlip" style="margin:0;padding:12px;text-align:left;cursor:pointer;border-color:var(--coral);">
               <strong>💳 มีสลิปโอนเงินรอตรวจสอบ ${pendingSlip} รายการ</strong>
               <div style="font-size:0.82rem;color:var(--coral);">แตะเพื่อตรวจสลิปและยืนยันรับเงิน →</div>
             </button>`
          : ''
      }
      ${(state.meetings || [])
        .map((mt) => `<button type="button" class="card" data-nf-go="home" style="margin:0;padding:12px;text-align:left;cursor:pointer;">
        <strong>📹 ${esc(mt.title)}</strong>
        <div style="font-size:0.82rem;color:var(--ink-muted);">${esc(mt.dateLabel)}</div>
      </button>`)
        .join('')}
      ${openPolls
        .map((p) => `<button type="button" class="card" data-nf-go="polls" style="margin:0;padding:12px;text-align:left;cursor:pointer;">
        <strong>🗳️ ${esc(p.question)}</strong>
        <div style="font-size:0.82rem;color:var(--ink-muted);">แตะเพื่อเข้าไปโหวต →</div>
      </button>`)
        .join('')}
    </div>
  `);
  document.getElementById('closeNotifModal').onclick = closeModal;
  const gInbox = document.getElementById('nfGoInbox');
  if (gInbox) gInbox.onclick = () => { closeModal(); openInboxModal(newsContext); };
  const gRar = document.getElementById('nfGoRar');
  if (gRar) gRar.onclick = () => { closeModal(); setTab('admin'); };
  const gSlip = document.getElementById('nfGoSlip');
  if (gSlip) gSlip.onclick = () => { closeModal(); setTab('admin'); };
  document.querySelectorAll('[data-nf-go]').forEach((b) => {
    b.onclick = () => {
      if (b.dataset.nfGo === 'polls') pollsSubTab = 'polls';
      closeModal();
      setTab(b.dataset.nfGo);
    };
  });
}

function setTab(tabName) {
  hapticTap(10);
  currentTab = tabName;
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });
  moveNavGlow(tabName);
  window.scrollTo({ top: 0, behavior: 'instant' }); // เริ่มหน้าใหม่ที่ด้านบนทันที ไม่ต้องรอเลื่อนผ่านหน้ายาว
  render();
  enterPage(document.getElementById('appMain'));

  pullStateFromCloud();
}

// ============================================================================
// Global Breaking Broadcast Banner (Visible on ALL tabs & ALL 12 rooms)
// ============================================================================

function renderGlobalBroadcast() {
  const bar = document.getElementById('globalBroadcastBar');
  const mqTrack = document.getElementById('neoMarqueeTrack');
  const bc = state.globalBroadcast;
  if (mqTrack) {
    const liveMq = liveMarqueeText(newsContext());
    const items = [
      ...(liveMq ? [liveMq] : []),
      bc?.isActive && bc.headline ? `📢 ${bc.headline}` : '⚡ ยินดีต้อนรับสู่ ฉ.ส. 35 REUNION HUB',
      '🔥 แตะชื่อเพื่อนเพื่อฝากโพสต์อิท หรือส่งโน้ตลับหากันได้เลย!',
      '💖 คิดถึงเพื่อนทั้ง 12 ห้อง แวะมาคุยสดกันนะ',
      '✨ เตรียมพบกันวันงานเลี้ยงรุ่น 2570'
    ];
    const line = [...items, ...items].map((t) => `<span>${esc(t)}</span>`).join('');
    if (mqTrack.dataset.html !== line) {
      mqTrack.dataset.html = line;
      mqTrack.innerHTML = line;
    }
  }
  if (!bar) return;
  if (!bc || !bc.isActive) {
    bar.innerHTML = '';
    return;
  }
  bar.innerHTML = `
    <div class="broadcast-bar" id="openBroadcastModalBtn" role="button" tabindex="0">
      <div class="broadcast-inner">
        <div class="broadcast-text">${esc(bc.headline)}</div>
        <span class="broadcast-more" style="white-space:nowrap;">อ่านต่อ ›</span>
      </div>
    </div>
  `;
  document.getElementById('openBroadcastModalBtn').onclick = () => {
    const shareMsg = `📣 ประกาศกลาง ฉ.ส. 35 (ถึงเพื่อนทั้ง 12 ห้อง ม.6.1–ม.6.12)\n${bc.headline}\n\n${bc.detail}\n\n👉 เปิดเว็บแอป ฉ.ส. 35: ${location.href.split('#')[0]}`;
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span class="badge-gold">📣 ประกาศประชาสัมพันธ์กลาง (เห็นครบทุกกลุ่ม)</span>
        <button class="icon-circle-btn" id="closeBcModal">✕</button>
      </div>
      <h3 style="font-size:1.25rem;margin-bottom:8px;">${esc(bc.headline)}</h3>
      <p style="font-size:0.84rem;color:var(--ink-muted);">${esc(bc.updatedAt)}</p>
      <div class="card card-warm" style="margin:12px 0;">
        <p style="margin:0;white-space:pre-line;">${esc(bc.detail)}</p>
      </div>
      <div class="btn-row">
        <button class="btn btn-line btn-sm" id="copyBcShareBtn">📋 คัดลอกประกาศส่ง LINE 12 ห้อง / Facebook</button>
        ${isPresident(getActiveProfile(state)) ? '<button class="btn btn-primary btn-sm" id="emailBcAllBtn">👑📧 ส่งอีเมลประกาศนี้ถึงผู้ลงทะเบียน</button>' : ''}
        <button class="btn btn-navy btn-sm" id="doneBcModal">รับทราบ</button>
      </div>
    `);
    document.getElementById('closeBcModal').onclick = closeModal;
    document.getElementById('doneBcModal').onclick = closeModal;
    document.getElementById('copyBcShareBtn').onclick = () =>
      copyText(shareMsg, 'คัดลอกข้อความประกาศพร้อมส่งลง LINE ทั้ง 12 ห้องและ Facebook แล้ว!');
    const emailBcBtn = document.getElementById('emailBcAllBtn');
    if (emailBcBtn) {
      emailBcBtn.onclick = () => openAnnouncementEmailModal({ title: bc.headline, body: bc.detail, paymentInfo: null });
    }
  };
}

// ============================================================================
// Role Switcher Modal
// ============================================================================

function openRoleSwitcherModal() {
  if (!IS_DEMO) return isCommittee() && getActiveProfile(state).id === 'guest' ? askWhoAreYou() : openAccountModal();
  const me = getActiveProfile(state);
  const sampleAccounts = [
    state.profiles.find((p) => p.role === 'president'),
    state.profiles.find((p) => p.id === 'p-102'),
    state.profiles.find((p) => p.id === 'p-501'),
    state.profiles.find((p) => p.id === 'p-103')
  ].filter(Boolean);

  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <h3>🎭 สลับมุมมองบทบาท (ทดสอบสิทธิ์)</h3>
      <button class="icon-circle-btn" id="closeRoleModal">✕</button>
    </div>
    <p style="color:var(--ink-muted);font-size:0.9rem;">
      ในโหมดทดลองคุณสามารถสลับดูมุมมองของ <strong>ประธานรุ่น</strong>, <strong>ตัวแทนห้อง</strong> และ <strong>เพื่อนร่วมรุ่น</strong> (รวมถึงทดสอบว่ายอดเงินรวมถูกซ่อนจากคนทั่วไปตามที่ตั้งค่าไว้) ได้ทันทีครับ:
    </p>
    <div style="display:flex;flex-direction:column;gap:10px;margin:14px 0;">
      ${sampleAccounts
        .map((acc) => {
          const roleLabel =
            acc.role === 'president'
              ? '👑 ประธานรุ่น (Super Admin — จัดการทุกห้อง เปลี่ยนโลโก้ ประกาศข่าว ตั้งเวลาปิดโหวต เห็นยอดเงิน)'
              : acc.role === 'room_rep'
              ? `🤝 ตัวแทนห้อง ${getRoomCode(state, acc.roomId)} (ดูแลห้องตน เพิ่มสมาชิก/ลิงก์ LINE เห็นยอดเงินห้อง)`
              : `🎓 เพื่อนร่วมรุ่น ${getRoomCode(state, acc.roomId)} (เพิ่มตัวเองเข้าห้อง โหวต เสนอร้าน โพสต์เรื่องเล่า)`;
          const isMe = acc.id === me.id;
          return `
            <button type="button" class="card" data-switch-profile="${acc.id}"
              style="text-align:left;cursor:pointer;margin:0;padding:14px;border:${isMe ? '2px solid var(--coral)' : '1.5px solid var(--border)'};background:${isMe ? '#FFF6F6' : '#FFF'};">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong style="color:var(--navy);">${esc(acc.nickname)} — ${esc(acc.currentName || acc.maidenName)}</strong>
                ${isMe ? '<span class="badge-soft badge-coral">กำลังใช้งาน</span>' : ''}
              </div>
              <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:4px;">${roleLabel}</div>
            </button>
          `;
        })
        .join('')}
    </div>
    <div class="btn-row" style="justify-content:space-between;margin-top:16px;">
      <button type="button" class="btn btn-primary btn-sm" id="demoAccountBtn">👤 บัญชีของฉัน</button>
      <button type="button" class="btn btn-outline btn-sm" id="resetDemoBtn">🔄 รีเซ็ตข้อมูลตัวอย่าง</button>
      <button type="button" class="btn btn-navy btn-sm" id="doneRoleModal">ปิดหน้าต่าง</button>
    </div>
  `);

  document.getElementById('closeRoleModal').onclick = closeModal;
  document.getElementById('doneRoleModal').onclick = closeModal;
  document.getElementById('demoAccountBtn').onclick = openAccountModal;
  document.getElementById('resetDemoBtn').onclick = () => {
    state = resetDemoState();
    applyFontScale();
    syncHeaderLogo();
    updateHeaderRoleBadge();
    closeModal();
    render();
    showToast('รีเซ็ตข้อมูลตัวอย่าง ฉ.ส. 35 เรียบร้อยแล้ว');
  };
  document.querySelectorAll('[data-switch-profile]').forEach((btn) => {
    btn.onclick = () => {
      state.activeProfileId = btn.dataset.switchProfile;
      persist();
      updateHeaderRoleBadge();
      closeModal();
      render();
      showToast(`สลับเป็นบัญชี “${getActiveProfile(state).nickname}” แล้ว`);
    };
  });
}

// ============================================================================
// TAB 1: HOME & CLASS EXECUTIVE DASHBOARD (12 Rooms Stats + Active Polls + PR)
// ============================================================================

// ============================================================================
// รหัสเข้าแอพ การยืนยันตัวตน และการรับข้อมูลจากเซิร์ฟเวอร์
// ============================================================================

/** ชื่อที่ผูกกับเครื่องนี้และยังอยู่ในทำเนียบ (ชื่อที่กรรมการลบแล้วไม่นับ) */
const myLinks = (profiles) => access.mine.filter((m) => profiles.some((p) => p.id === m.id));

/** คำขอที่รอกดยืนยัน (ตัวแทนห้องได้รับจากเซิร์ฟเวอร์เฉพาะห้องตัวเอง) */
const waitingClaims = () => access.claims.filter((c) => state.profiles.some((p) => p.id === c.profileId));

/** คนที่สมัครไว้แต่ไม่มีคำขอจากเครื่องใดค้างอยู่ */
const unverifiedProfiles = () =>
  state.profiles.filter(
    (p) => !p.isVerified && canManageRoom(getActiveProfile(state), p.roomId) && !access.claims.some((c) => c.profileId === p.id)
  );

/** guest = ยังไม่บอกว่าเป็นใคร, new = สมัครใหม่รอยืนยัน, claiming = ขอใช้ชื่อเดิมบนเครื่องนี้ (ยังไม่ใช่เจ้าของชื่อ) */
function myStatus() {
  const me = getActiveProfile(state);
  if (me.id === 'guest') return 'guest';
  const link = access.mine.find((m) => m.id === me.id);
  if (link ? link.approved : me.isVerified) return 'confirmed';
  return me.isVerified ? 'claiming' : 'new';
}

const isWaiting = () => access.mine.length > 0 && !access.mine.some((m) => m.approved);
let wasWaiting = !IS_DEMO && isWaiting();
let justApproved = false;

function adoptRemote(shared) {
  chatUserChanged();
  const links = myLinks(shared.profiles);
  if (wasWaiting && links.some((m) => m.approved)) justApproved = true;
  wasWaiting = isWaiting();
  const mine = links.find((m) => m.approved) || links[0];
  const committeeId = isCommittee() && shared.profiles.some((p) => p.id === 'p-president') ? 'p-president' : '';
  state = {
    ...state,
    ...shared,
    activeProfileId: mine?.id || committeeId,
    activeEventId: shared.events.some((e) => e.id === state.activeEventId) ? state.activeEventId : shared.events[0]?.id
  };
  pruneOldChats(state, false);
  saveState(state);
  updateHeaderRoleBadge();
  refreshHomePhotos(photoApp);
  // ไม่วาดหน้าใหม่ขณะเพื่อนกำลังพิมพ์
  if (!document.activeElement?.closest?.('#appMain input, #appMain textarea')) render();
  renderPendingBar();
  // เครื่องกรรมการที่ยังไม่มีชื่อ: ถามทันทีครั้งเดียวต่อการเปิดแอพ
  if (!askedWho && isCommittee() && getActiveProfile(state).id === 'guest' && !document.getElementById('modalRoot').innerHTML) {
    askedWho = true;
    askWhoAreYou();
  }
}

let askedWho = false;

/** ทุกคนใช้รหัสกรรมการเดียวกัน แอพจึงต้องถามว่าเครื่องนี้เป็นของใคร */
function askWhoAreYou() {
  const chief = state.profiles.find((p) => p.role === 'president' && p.isVerified);
  openModal(`
    <h3 style="font-size:1.5rem;">👋 คุณคือใครคะ?</h3>
    <p style="font-size:1.1rem;">เลือกครั้งเดียว แล้วชื่อของคุณจะขึ้นด้านบนแอพทุกครั้ง และเขียนทักทายหรืออวยพรได้</p>
    <div style="display:flex;flex-direction:column;gap:12px;">
      ${chief ? `<button type="button" class="btn btn-primary" id="whoChief" style="min-height:60px;font-size:1.15rem;">👑 ฉันคือ${esc(chief.nickname)} ประธานรุ่น</button>` : ''}
      <button type="button" class="btn btn-navy" id="whoOther" style="min-height:60px;font-size:1.15rem;">🤝 ฉันเป็นกรรมการหรือตัวแทนห้อง</button>
      <button type="button" class="btn btn-outline" id="whoLater">ไว้ทีหลัง</button>
      <button type="button" class="btn btn-outline btn-sm" id="whoOut">🚪 ออกจากบัญชีบนเครื่องนี้</button>
    </div>`);
  if (chief) document.getElementById('whoChief').onclick = () => confirmPresident(chief);
  document.getElementById('whoOther').onclick = () => openIdentityModal();
  document.getElementById('whoLater').onclick = closeModal;
  document.getElementById('whoOut').onclick = openSignOutModal;
}

function handleSyncError(err) {
  if (err?.denied && err.message === 'code') return openGate('', 'รหัสถูกเปลี่ยนแล้ว กรุณาขอรหัสใหม่จากกลุ่ม LINE ห้องค่ะ');
  showToast(err?.message === 'blocked' ? 'ใส่รหัสผิดหลายครั้ง กรุณารอ 15 นาทีค่ะ' : '⚠️ ยังส่งข้อมูลขึ้นระบบไม่ได้ ระบบจะลองใหม่เมื่อเปลี่ยนหน้า');
}

function renderPendingBar() {
  const staff = isCommittee() || isRoomRep();
  const waiting = staff ? waitingClaims().length + unverifiedProfiles().length : 0;
  document.querySelectorAll('[data-tab="admin"]').forEach((tab) => {
    let badge = tab.querySelector('.wait-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'notif-badge wait-badge';
      tab.appendChild(badge);
    }
    badge.textContent = waiting > 99 ? '99+' : String(waiting);
    badge.setAttribute('aria-label', `รอยืนยัน ${waiting} คน`);
    badge.style.display = waiting ? 'inline-flex' : 'none';
  });

  const bar = document.getElementById('pendingBar');
  if (!bar) return;
  const show = (html, color = '#5F4500', bg = '#FFF3CD') => {
    bar.style.display = html ? 'block' : 'none';
    bar.style.color = color;
    bar.style.background = bg;
    bar.innerHTML = html;
  };
  const on = (id, action) => {
    const el = document.getElementById(id);
    if (el) el.onclick = action;
  };
  if (IS_DEMO || !access.code) return show('');
  if (staff) {
    show(waiting && currentTab !== 'admin' ? `🔔 มีเพื่อนรอยืนยัน ${waiting} คน <button type="button" class="btn btn-primary btn-sm" id="goWaiting">ดูรายชื่อ</button>` : getActiveProfile(state).id === 'guest' ? '👤 เครื่องนี้ยังไม่มีชื่อ เลือกชื่อก่อนจึงจะเขียนทักทายหรืออวยพรได้ <button type="button" class="btn btn-primary btn-sm" id="whoAmIBtn">เลือกชื่อของคุณก่อน</button>' : '');
    on('whoAmIBtn', openIdentityModal);
    return on('goWaiting', () => setTab('admin'));
  }
  const links = myLinks(state.profiles);
  if (links.some((m) => m.approved)) {
    show(justApproved ? '✅ กรรมการยืนยันคุณแล้ว ใช้แอพได้ครบทุกส่วนค่ะ <button type="button" class="btn btn-outline btn-sm" id="okApproved">รับทราบ</button>' : '', '#14532D', '#DCFCE7');
    return on('okApproved', () => {
      justApproved = false;
      renderPendingBar();
    });
  }
  if (links.length) {
    show(`⏳ ${myStatus() === 'claiming' ? 'ขอกลับเข้าบัญชีเดิมแล้ว' : 'ลงทะเบียนแล้ว'} รอกรรมการยืนยัน เมื่อยืนยันแล้วจะเห็นแชท เบอร์เพื่อน และโหวตได้ค่ะ <button type="button" class="btn btn-line btn-sm" id="notifyBtn">💬 แจ้งกรรมการใน LINE</button>`);
    return on('notifyBtn', () => openNotifyModal());
  }
  show('👋 ยังไม่ได้บอกว่าคุณเป็นใคร <button type="button" class="btn btn-primary btn-sm" id="whoAmIBtn">แตะเพื่อลงทะเบียนหรือเลือกชื่อ</button>');
  on('whoAmIBtn', openIdentityModal);
}

// คำทักทายหลังลงทะเบียน ตอนนี้เป็นเสียงสังเคราะห์ ถ้าประธานอัดเสียงเอง ให้วางไฟล์ใหม่ทับที่เดิม
const GREETING_AUDIO = './public/audio/greeting.mp3';
const SILENT_AUDIO = 'data:audio/wav;base64,UklGRiUAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQEAAACA';
let greetingAudio = null;

/** ต้องเรียกตอนเพื่อนแตะปุ่ม เพราะ iPhone ไม่ยอมให้เล่นเสียงหลังรอเซิร์ฟเวอร์ ถ้าไม่ได้เริ่มจากการแตะ */
function unlockGreeting() {
  greetingAudio = new Audio(SILENT_AUDIO);
  holdMusic('greeting', true);
  greetingAudio.play().catch(() => {});
}

const greetingCard = () => `
  <div id="greetingCard" style="text-align:center;padding:16px;margin-bottom:14px;border-radius:16px;background:#FFF1F1;border:2px solid var(--coral);">
    <div style="font-size:1.35rem;font-weight:700;color:var(--navy);">“สวัสดีเพื่อน คิดถึงแกนะ” ❤️</div>
    <div style="margin:4px 0 10px;">💌 ข้อความจากประธานอ๊อฟ</div>
    <button type="button" class="btn btn-primary" id="greetingPlay">🔊 แตะฟังคำทักทาย</button>
  </div>`;

/** เล่นทันทีหนึ่งครั้ง แล้วให้แตะฟังซ้ำได้ ถ้าไม่มีไฟล์เสียงจะเหลือแค่ข้อความ */
function startGreeting() {
  const btn = document.getElementById('greetingPlay');
  if (!btn || !greetingAudio) return holdMusic('greeting', false);
  const audio = greetingAudio;
  audio.onerror = () => {
    btn.remove();
    holdMusic('greeting', false);
  };
  audio.onplaying = () => {
    btn.textContent = '🔊 กำลังเล่น...';
    holdMusic('greeting', true);
  };
  audio.onpause = () => holdMusic('greeting', false);
  audio.onended = () => {
    btn.textContent = '🔊 ฟังอีกครั้ง';
    holdMusic('greeting', false);
  };
  btn.onclick = () => {
    audio.currentTime = 0;
    audio.play().catch(() => {});
  };
  audio.src = GREETING_AUDIO;
  audio.play().catch(() => holdMusic('greeting', false));
}

function openGreetingModal() {
  openModal(`${greetingCard()}<button type="button" class="btn btn-outline" id="greetingClose" style="width:100%;">เข้าไปดูเพื่อนๆ</button>`);
  document.getElementById('greetingClose').onclick = closeModal;
  startGreeting();
}

/** แอพส่ง LINE เองไม่ได้ จึงเตรียมข้อความให้เพื่อนส่งเข้ากลุ่มห้อง */
function openNotifyModal({ greet = false } = {}) {
  const me = getActiveProfile(state);
  const room = Number(me.roomId) ? `ห้อง ${getRoomCode(state, me.roomId)}` : 'จำห้องไม่ได้';
  const back = myStatus() === 'claiming';
  const text = `🙋 ${me.nickname} (${me.maidenName}) ${room} ${back ? 'ขอกลับเข้าบัญชีเดิมในแอพ ฉ.ส. 35 บนเครื่องใหม่ค่ะ' : 'ลงทะเบียนแอพ ฉ.ส. 35 แล้วค่ะ'}\nรบกวนกรรมการเปิดแอพ กดเมนู “จัดการ” แล้วยืนยันให้ด้วยนะคะ\n${location.origin}${location.pathname}`;
  openModal(`
    ${greet ? greetingCard() : ''}
    <h3>${back ? '⏳ ส่งคำขอแล้ว รอกรรมการยืนยันว่าเป็นคุณ' : '✅ ลงทะเบียนแล้ว เหลือรอกรรมการยืนยัน'}</h3>
    <p>ส่งข้อความนี้ในกลุ่ม LINE ห้อง กรรมการจะได้รู้ว่าคุณรออยู่ค่ะ</p>
    <div id="notifyText" style="white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;border-radius:12px;background:var(--cream);">${esc(text)}</div>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
      <a class="btn btn-line" id="notifyLine" href="https://line.me/R/share?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">💬 แจ้งกรรมการใน LINE</a>
      <button type="button" class="btn btn-outline" id="notifyCopy">📋 คัดลอกข้อความ</button>
      <button type="button" class="btn btn-outline" id="notifyClose">ไว้ทีหลัง</button>
    </div>
  `);
  document.getElementById('notifyCopy').onclick = () => copyText(text, 'คัดลอกแล้ว นำไปวางในกลุ่ม LINE ห้องได้เลย');
  document.getElementById('notifyClose').onclick = closeModal;
  if (greet) startGreeting();
}

function openGate(kind = '', note = '') {
  const root = document.getElementById('gateRoot');
  const committee = kind === 'committee';
  root.innerHTML = `
    <div style="position:fixed;inset:0;z-index:9000;background:linear-gradient(160deg,#123370,#1E4A99);display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto;">
      <form id="gateForm" class="card" style="max-width:420px;width:100%;text-align:center;margin:0;">
        <img src="./public/images/chslogo.png" alt="" style="width:76px;height:76px;border-radius:50%;margin:0 auto 8px;" />
        <h2>${committee ? '👑 สำหรับกรรมการและตัวแทนห้อง' : 'บ้านกลาง ฉ.ส. 35'}</h2>
        <p style="font-size:1.02rem;">${committee ? 'ใส่รหัสกรรมการหรือรหัสตัวแทนห้อง ห้ามส่งต่อให้ใคร' : 'ใส่รหัสรุ่นที่ส่งไว้ในกลุ่ม LINE ห้องของคุณ'}</p>
        <label for="gateCode" style="font-weight:700;">${committee ? 'รหัสของคุณ' : 'รหัสรุ่น'}</label>
        <input id="gateCode" class="input" type="${committee ? 'password' : 'text'}" autocomplete="off" autocapitalize="none" spellcheck="false" required style="text-align:center;font-size:1.3rem;margin:6px 0 10px;" />
        <div id="gateMsg" role="alert" style="color:var(--coral-hover);font-weight:600;min-height:1.6em;">${esc(note)}</div>
        <button class="btn btn-primary" style="width:100%;">เข้าแอพ</button>
        ${committee ? '<button type="button" id="gateCancel" class="btn btn-outline" style="width:100%;margin-top:8px;">ยกเลิก</button>' : ''}
        <div style="margin:12px 0 0;padding:10px 12px;border-radius:12px;background:#FFF3B0;border:2px solid #111;color:#111;font-size:.82rem;line-height:1.45;text-align:left;">
          <strong>💡 คำแนะนำสำหรับสมาชิก &amp; กรรมการ (กันชื่อหลุด):</strong><br/>
          1) แนะนำติดตั้งเป็นแอพบน <strong>มือถือ, iPad, คอม หรือ MacBook</strong> จาก <strong>Safari / Chrome</strong> แล้วเปิดจากไอคอนนั้นเพียงที่เดียว (จำชื่อยาว ไม่หลุดเหมือนแชท LINE)<br/>
          2) เข้าแอพแล้ว สามารถตั้ง <strong>🔐 PIN 4 หลัก (ไม่บังคับ)</strong> ใน <em>บัญชีของฉัน</em> เพื่อให้เปลี่ยนเครื่องแล้วเข้าได้ทันทีไม่ต้องรอยืนยันซ้ำ<br/>
          3) หากไม่ตั้ง PIN แล้วเข้าเครื่องอื่น → กดเลือก <strong>ชื่อเดิม</strong> (ห้ามสมัครซ้ำ!) แล้วทักกรรมการยืนยัน 1 ครั้งค่ะ
        </div>
        <p style="font-size:0.86rem;color:var(--ink-muted);margin:10px 0 0;">🛡️ แอพนี้ไม่เคยขอรหัส OTP รหัสธนาคาร หรือเลขบัตรประชาชน</p>
      </form>
    </div>`;
  const cancel = document.getElementById('gateCancel');
  if (cancel) cancel.onclick = () => (root.innerHTML = '');
  document.getElementById('gateForm').onsubmit = async (e) => {
    e.preventDefault();
    const msg = document.getElementById('gateMsg');
    msg.textContent = 'กำลังตรวจรหัส...';
    try {
      await enterCode(document.getElementById('gateCode').value);
      root.innerHTML = '';
      render();
      if (!isCommittee() && !access.mine.length) openIdentityModal();
    } catch (err) {
      msg.textContent = !err.denied
        ? 'เชื่อมต่อระบบไม่ได้ กรุณาลองใหม่หรือแจ้งกรรมการค่ะ'
        : err.message === 'blocked'
        ? 'ใส่รหัสผิดหลายครั้ง กรุณารอ 15 นาทีค่ะ'
        : 'รหัสไม่ถูกต้อง ลองดูในกลุ่ม LINE ห้องอีกครั้งค่ะ';
    }
  };
}

/** next = งานที่กำลังจะทำก่อนถูกถามชื่อ (เช่น เขียนอวยพร) เปิดต่อให้เมื่อเครื่องกรรมการเลือกชื่อแล้ว */
function openIdentityModal(next) {
  const rooms = state.rooms.map((r) => `<option value="${r.id}">${esc(r.code)}</option>`).join('') + '<option value="0">จำห้องไม่ได้</option>';
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <h3 style="margin:0;">${isCommittee() ? '👤 เลือกชื่อของคุณก่อน' : '👋 คุณคือเพื่อนคนไหนคะ?'}</h3>
      <button type="button" class="icon-circle-btn" id="idCloseBtn" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
    </div>
    <div style="margin:4px 0 10px;padding:12px 13px;border-radius:14px;background:#FFF3B0;border:2px solid #111;font-size:.9rem;line-height:1.45;color:#111;">
      <strong>① เคยลงทะเบียนแล้ว / เปลี่ยนเครื่อง / ชื่อหลุด?</strong><br/>
      <strong>ไม่ต้องสมัครซ้ำค่ะ!</strong> พิมพ์ค้นหาแล้วแตะ<strong>ชื่อเดิมของคุณ</strong>ได้เลย ${isCommittee() ? 'เครื่องนี้จะใช้ชื่อนั้นทันที' : 'กรรมการจะยืนยันให้ ข้อมูลเดิมกลับมาครบ'}
    </div>
    <input class="input" id="idSearch" type="search" autocomplete="off" aria-label="ค้นหาชื่อของคุณ" placeholder="🔍 พิมพ์ชื่อเล่น หรือชื่อ-สกุลเดิมเพื่อหาชื่อเดิม" />
    <select class="input" id="idRoom" aria-label="หรือเลือกจากห้อง" style="margin-top:8px;">${rooms}</select>
    <div id="idList" style="display:flex;flex-direction:column;gap:8px;margin-top:10px;max-height:260px;overflow:auto;"></div>
    <div style="margin:14px 0 8px;padding-top:12px;border-top:2px dashed rgba(17,17,17,.18);text-align:center;">
      <div style="font-size:.84rem;color:var(--ink-muted);margin-bottom:8px;">② ยังไม่เคยสมัครในแอพ ฉ.ส. 35 เลยจริงๆ ใช่ไหมคะ?</div>
      <button type="button" class="btn btn-outline" id="idNewBtn" style="width:100%;margin:0;">🆕 ลงทะเบียนครั้งแรก (ยังไม่เคยมีชื่อในระบบ)</button>
    </div>
    <div style="margin-top:8px;font-size:.78rem;color:var(--ink-muted);text-align:center;line-height:1.4;">
      💡 ทริคไม่ให้ชื่อหลุด: เปิดจาก <strong>Safari / Chrome</strong> แล้วกด <strong>เพิ่มไปยังหน้าจอโฮม</strong> (อย่าเข้าผ่านแชท LINE ทุกครั้ง)
    </div>
  `);
  document.getElementById('idCloseBtn').onclick = closeModal;
  document.getElementById('idNewBtn').onclick = () => openOnboardingModal();
  const search = document.getElementById('idSearch');
  const sel = document.getElementById('idRoom');
  const list = document.getElementById('idList');
  const show = () => {
    const q = search.value.trim();
    const found = (q ? findByName(state.profiles, q) : state.profiles.filter((p) => String(p.roomId) === sel.value)).filter((p) => (p.role !== 'president' || isCommittee()) && (p.isVerified || q));
    list.innerHTML = found.length
      ? found
          .map((p) =>
            p.isVerified
              ? `<button type="button" class="btn btn-outline" data-claim="${p.id}">${esc(p.nickname)} — ${esc(p.maidenName)}${q ? ` (${getRoomCode(state, p.roomId)})` : ''}</button>`
              : `<div style="padding:10px;border-radius:12px;background:var(--cream);">⏳ <strong>${esc(p.nickname)}</strong> — ${esc(p.maidenName)}<br/><small>ชื่อนี้ยังรอกรรมการยืนยัน เมื่อยืนยันแล้วกลับมาแตะเลือกได้ ไม่ต้องลงทะเบียนซ้ำ</small></div>`
          )
          .join('')
      : `<p>${q ? 'ไม่พบชื่อนี้ ลองพิมพ์ชื่อเล่นหรือนามสกุลเดิมค่ะ' : 'ยังไม่มีรายชื่อในห้องนี้'}</p>`;
    list.querySelectorAll('[data-claim]').forEach((b) => (b.onclick = () => claimOldName(b, next)));
  };
  search.oninput = show;
  sel.onchange = () => {
    search.value = '';
    show();
  };
  show();
}

/** ขอใช้ชื่อเดิมบนเครื่องนี้ ยังไม่มีสิทธิ์ใดๆ จนกว่ากรรมการจะยืนยัน (เครื่องกรรมการผูกชื่อได้ทันที) */
async function claimOldName(btn, next) {
  const id = btn.dataset.claim;
  const chief = isCommittee() && !btn.dataset.sure && state.profiles.find((p) => p.id === id && p.role === 'president');
  if (chief) return confirmPresident(chief, next);
  btn.disabled = true;
  try {
    if (isCommittee()) {
      await bindOwnProfile(id);
      if (getActiveProfile(state).id !== id) return (btn.disabled = false);
      closeModal();
      showToast(`เครื่องนี้ใช้ชื่อ “${getActiveProfile(state).nickname}” แล้วค่ะ`);
      if (typeof next === 'function') next();
      return;
    }
    if (!IS_DEMO) {
      try {
        const st = await pinApi.status(id);
        const prof = state.profiles.find((x) => x.id === id);
        if (st?.hasPin && prof) {
          btn.disabled = false;
          return openPinUnlockModal(
            { esc, openModal, closeModal, toast: showToast },
            prof,
            {
              onSuccess: async () => {
                await pullStateFromCloud();
                closeModal();
                render();
                if (typeof next === 'function') next();
              },
              onFallbackClaim: async () => {
                try {
                  await claimProfile(id);
                  openNotifyModal();
                } catch (err) {
                  handleSyncError(err);
                }
              }
            }
          );
        }
      } catch { /* fallback to standard committee approval */ }
    }
    await claimProfile(id);
    openNotifyModal();
  } catch (err) {
    btn.disabled = false;
    handleSyncError(err);
  }
}

/** กรรมการทุกคนใช้รหัสเดียวกัน จึงถามก่อนใช้ชื่อประธาน กันแตะผิดคน (ไม่ใช่การพิสูจน์ตัวตน) */
function confirmPresident(chief, next) {
  openModal(`
    <h3>👑 คุณคือประธานรุ่นใช่ไหมคะ?</h3>
    <p style="font-size:1.05rem;"><strong>${esc(chief.nickname)} — ${esc(chief.maidenName)}</strong> คือประธานรุ่น ถ้าคุณเป็นกรรมการหรือตัวแทนห้อง กรุณาเลือกชื่อของคุณเองค่ะ</p>
    <div style="display:flex;flex-direction:column;gap:10px;">
      <button type="button" class="btn btn-primary" id="chiefYes" data-claim="${esc(chief.id)}" data-sure="1">ใช่ ฉันคือ${esc(chief.nickname)}</button>
      <button type="button" class="btn btn-outline" id="chiefNo">ไม่ใช่ เลือกชื่ออื่น</button>
    </div>`);
  const yes = document.getElementById('chiefYes');
  yes.onclick = () => claimOldName(yes, next);
  document.getElementById('chiefNo').onclick = () => openIdentityModal(next);
}

/** กรรมการผูกชื่อตัวเองกับเครื่องนี้ได้ทันที */
async function bindOwnProfile(id) {
  try {
    await claimProfile(id);
    const mine = access.claims.filter((c) => c.profileId === id);
    if (mine.length === 1) await decideClaim(mine[0].key, id, true);
  } catch (err) {
    handleSyncError(err);
  }
}

function openAvatarModal() {
  const me = getActiveProfile(state);
  const oldPhoto = realPhoto(me.photoNowUrl);
  let pick = me.photoNowUrl || '';
  openModal(`
    <h3>🎭 เลือกการ์ตูนแทนตัวคุณ</h3>
    <p>การ์ตูนตัวนี้จะพูดแทนคุณบนเวทีทักทาย และขึ้นแทนรูปโปรไฟล์ เปลี่ยนได้ตลอด${oldPhoto ? ' <strong>ตอนนี้คุณใช้รูปจริงอยู่ ถ้าบันทึกการ์ตูน รูปจริงจะถูกแทนที่</strong>' : ''}</p>
    ${avatarPicker(pick)}
    <div class="btn-row" style="justify-content:flex-end;position:sticky;bottom:-24px;background:var(--surface);padding:12px 0 24px;margin:8px 0 -24px;">
      <button type="button" class="btn btn-outline" id="avCancel">ยกเลิก</button>
      <button type="button" class="btn btn-primary" id="avSave">ใช้ตัวนี้</button>
    </div>
  `);
  bindAvatarPicker(document.querySelector('[data-avatars]'), (url) => {
    pick = url || oldPhoto;
  });
  document.getElementById('avCancel').onclick = closeModal;
  document.getElementById('avSave').onclick = () => {
    const mine = state.profiles.find((p) => p.id === me.id);
    if (!mine) return;
    mine.photoNowUrl = pick;
    persist();
    closeModal();
    render();
    showToast(avatarOf(pick) ? `“${avatarOf(pick).name}” เป็นตัวแทนของคุณแล้ว 🎉` : 'บันทึกแล้ว');
  };
}

/** ทางลัดไปของของฉันทุกอย่าง คนที่ยังรอยืนยันแก้ได้เฉพาะการลงทะเบียนงาน */
function accountShortcuts(confirmed, posts) {
  const count = (list, label) => posts.filter((p) => p.kind.list === list && (!label || p.kind.label === label)).length;
  const items = [
    ['acRsvp', '🎟️', 'ลงทะเบียนงาน'],
    ...(confirmed
      ? [
          ['acPosts', '📝', `โพสต์ของฉัน (${posts.length})`],
          ['acShop', '🛍️', count('carePosts', 'ร้านของฉัน') ? 'แก้ร้านของฉัน' : 'ฝากร้าน'],
          ['acShare', '💌', 'การ์ดของฉัน'],
          ['acPhotos', '📸', 'อวดภาพ'],
          ['acPolls', '🗳️', count('polls') ? `โหวตที่ฉันตั้ง (${count('polls')})` : 'ตั้งโหวต'],
          ...(wishSeason() ? [['acWish', '🎆', 'คำอวยพรปีใหม่']] : [])
        ]
      : [])
  ];
  return `<div role="group" aria-label="ของของฉัน" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${items
    .map(([id, ico, label]) => `<button type="button" class="btn btn-outline" id="${id}" style="min-width:0;padding:8px;white-space:normal;line-height:1.35;">${ico} ${label}</button>`)
    .join('')}</div>`;
}

function openAccountModal() {
  const me = getActiveProfile(state);
  const status = myStatus();
  const guest = status === 'guest';
  const own = status === 'confirmed' || status === 'new'; // ขอใช้ชื่อเดิมแต่ยังไม่ยืนยัน ยังแก้อะไรในชื่อนั้นไม่ได้
  const posts = own ? myPosts(state, me.id) : [];
  const role = isPresident(me) ? '👑 กรรมการ' : isRoomRep() ? `🤝 ตัวแทนห้อง ${getRoomCode(state, access.room)}` : '';
  openModal(`
    <h3 style="margin-bottom:10px;">👤 บัญชีของฉัน</h3>
    <div style="display:flex;align-items:center;gap:14px;">
      ${guest ? '' : facePic(me, esc, 66)}
      <div style="min-width:0;overflow-wrap:anywhere;line-height:1.5;">
        <strong style="font-size:1.3rem;color:var(--navy);">${esc(callName(me))}</strong><br/>
        ${guest ? '' : `${usesRealName() ? `ชื่อเล่น ${esc(me.nickname)} • ` : ''}${getRoomCode(state, me.roomId)}<br/>${STATUS_BADGE[status]}`} ${role}
      </div>
    </div>
    ${own ? nameChoice(me, esc) : ''}
    ${status === 'claiming' ? '<p style="margin:12px 0;">ชื่อนี้มีเจ้าของอยู่แล้ว กรรมการจะโทรถามเจ้าของชื่อก่อนยืนยัน ระหว่างนี้ยังแก้ข้อมูลไม่ได้ค่ะ</p>' : ''}
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
      ${guest ? '<button type="button" class="btn btn-primary" id="acWho">ลงทะเบียนหรือเลือกชื่อของฉัน</button>' : ''}
      ${guest || status === 'confirmed' ? '' : '<button type="button" class="btn btn-line" id="acNotify">💬 แจ้งกรรมการใน LINE</button>'}
      ${status === 'claiming' ? '<button type="button" class="btn btn-outline" id="acNotMe">ไม่ใช่ชื่อของฉัน เลือกใหม่</button>' : ''}
      ${isCommittee() && !IS_DEMO && !guest && status !== 'claiming' ? '<button type="button" class="btn btn-outline" id="acNotMe">🔄 ไม่ใช่ชื่อฉัน เลือกใหม่</button>' : ''}
      ${own ? '<button type="button" class="btn btn-primary" id="acEdit">✏️ แก้ข้อมูลและรูปของฉัน</button>' : ''}
      ${!guest && own && newsContext().trusted ? `<button type="button" class="btn btn-primary" id="acInbox" style="display:flex;align-items:center;justify-content:center;gap:8px;">💌 กล่องจดหมายส่วนตัว (Inbox) ${getUnreadNoteCount() ? `<span class="fn-red-badge">${getUnreadNoteCount()}</span>` : ''}</button><button type="button" class="btn btn-outline" id="acAvatar">🎭 เลือกการ์ตูนแทนตัวฉัน</button><button type="button" class="btn btn-outline" id="acBirthday">🎂 วันเกิดของฉัน</button><button type="button" class="btn btn-outline" id="acPinBtn">🔐 รหัส PIN 4 หลักส่วนตัว</button>` : ''}
      ${badgeButton(badgeContext())}
      ${own ? accountShortcuts(status === 'confirmed', posts) : ''}
      ${IS_DEMO || isCommittee() ? '' : '<button type="button" class="btn btn-navy" id="acCommittee">👑 ใส่รหัสกรรมการหรือตัวแทนห้อง</button>'}
      ${guest ? '' : `<details style="padding:10px 12px;border-radius:12px;background:#FFF3B0;border:2px solid #111;color:#111;">
        <summary style="cursor:pointer;font-weight:700;">💡 คำแนะนำสำคัญในการใช้แอพ (อ่านไว 10 วิ)</summary>
        <ul style="margin:8px 0 0;padding-left:18px;font-size:.88rem;line-height:1.55;">
          <li><strong>ติดตั้งเป็นแอพไว้เปิดที่เดียว:</strong> ติดตั้งลง <strong>มือถือ, iPad, คอม หรือ MacBook</strong> แล้วเปิดจากไอคอน จะจำชื่อไว้ตลอด ไม่หลุดเหมือนเปิดผ่าน LINE</li>
          <li><strong>ตั้ง PIN 4 หลัก (ไม่บังคับ):</strong> ตั้งไว้เพื่อเปลี่ยนเครื่อง/เปิดใน LINE หรือคอมแล้วเข้าได้ทันทีไม่ต้องรอแอดมิน • ถ้าไม่ตั้ง ให้เปิดจากไอคอนหน้าจอโฮมที่เดิม (ชื่อไม่หลุด) และหากเข้าเครื่องอื่นให้เลือก <strong>ชื่อเดิม</strong> แล้วทักกรรมการยืนยัน 1 ครั้ง (ห้ามสมัครซ้ำ!)</li>
          <li><strong>อ่านสบายตา:</strong> แตะ <strong>ก+</strong> ด้านบนขยายตัวหนังสือ / ปุ่มพระจันทร์สลับโหมดมืดได้</li>
          <li><strong>ออกจากห้องแชท/รูป:</strong> มองหาปุ่มสีชมพู <strong>✕ ปิด</strong> ด้านบนได้เลย</li>
          <li><strong>ความปลอดภัย:</strong> ห้ามส่งรหัสรุ่นให้คนนอกรุ่น และเช็กเรื่องโอนเงินเฉพาะประกาศที่มีกล่องบัญชีทางการเท่านั้น</li>
        </ul>
      </details>`}
      <button type="button" class="btn btn-gold" id="acHelpAi">🤖 ถามผู้ช่วย AI วิธีใช้แอพ</button>
      <button type="button" class="btn btn-outline" id="acTheme">🎨 เปลี่ยนสีแอพ</button>
      ${IS_DEMO ? '' : '<button type="button" class="btn btn-outline" id="acOut">🚪 ออกจากบัญชีบนเครื่องนี้</button>'}
      <button type="button" class="btn btn-outline" id="acClose">✕ ปิด</button>
      <div style="text-align:center;font-size:.76rem;color:var(--ink-muted);margin-top:2px;">เวอร์ชันแอพปัจจุบัน: <strong>v${APP_VERSION}</strong> (เช็กอัปเดตอัตโนมัติทุกครั้งที่เปิดแอพ)</div>
    </div>
  `);
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  document.querySelectorAll('[data-call]').forEach((b) => {
    b.onclick = () => {
      setNameChoice(b.dataset.call === 'real');
      updateHeaderRoleBadge();
      render();
      openAccountModal();
    };
  });
  on('acTheme', openThemeSwitcherModal);
  on('acHelpAi', () => openHelpAiModal({ esc, openModal, closeModal }));
  on('acWho', openIdentityModal);
  on('acNotMe', openIdentityModal);
  on('acNotify', () => openNotifyModal());
  on('acEdit', () => openProfileEditorModal(getActiveProfile(state), me.roomId, true));
  on('acInbox', () => openInboxModal(newsContext));
  on('acAvatar', openAvatarModal);
  on('acBirthday', () => openMyBirthday(newsContext));
  on('acPinBtn', () => openPinSettingsModal({ esc, openModal, closeModal, toast: showToast }));
  on('acShare', () => openShareCard(newsContext));
  on('acPosts', openMyPostsModal);
  const medals = document.querySelector('#modalRoot [data-badges]');
  if (medals) medals.onclick = () => openBadges(badgeContext);
  const go = (id, open) =>
    on(id, () => {
      closeModal();
      open();
    });
  go('acWish', () => {
    setTab('home');
    openWall(newsContext, () => {});
  });
  go('acRsvp', () => {
    registerSubTab = 'rsvp';
    setTab('register');
  });
  go('acShop', goShops);
  go('acPhotos', () => newsContext().go('stories', { stories: 'photos' }));
  go('acPolls', () => {
    pollsSubTab = 'polls';
    setTab('polls');
  });
  on('acCommittee', () => {
    closeModal();
    openGate('committee');
  });
  on('acOut', openSignOutModal);
  on('acClose', closeModal);
}

function openMyPostsModal() {
  const ctx = newsContext();
  const posts = myPosts(state, ctx.me.id);
  openModal(`
    <h3 style="margin-bottom:4px;">📝 โพสต์ของฉัน</h3>
    <p style="margin-bottom:12px;">แตะเพื่อไปที่โพสต์นั้น แชทในห้องของตัวเองดูได้ที่หน้าห้องค่ะ</p>
    ${renderMyPosts(posts, ctx)}
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:12px;">
      <button type="button" class="btn btn-outline" id="mpPhotos">📸 ไปที่มุมอวดภาพ</button>
      <button type="button" class="btn btn-outline" id="mpBack">กลับ</button>
    </div>
  `);
  const leave = (tab, view, id) => {
    closeModal();
    if (tab === 'polls') pollsSubTab = 'polls';
    ctx.go(tab, view, id);
  };
  document.querySelectorAll('[data-my-post]').forEach((b) => {
    const { kind, id } = posts[Number(b.dataset.myPost)];
    b.onclick = () => leave(kind.tab, kind.view, id);
  });
  document.getElementById('mpPhotos').onclick = () => leave('stories', { stories: 'photos' });
  document.getElementById('mpBack').onclick = openAccountModal;
}

/** ออกแล้วต้องรอกรรมการยืนยันใหม่ จึงถามก่อน และส่งงานที่ค้างขึ้นระบบให้เรียบร้อย */
function openSignOutModal() {
  const guest = getActiveProfile(state).id === 'guest';
  openModal(`
    <h3>🚪 ออกจากบัญชีบนเครื่องนี้?</h3>
    <p>${guest ? 'ครั้งหน้าต้องใส่รหัสเข้าแอพใหม่ค่ะ' : 'ข้อมูลและโพสต์ของคุณยังอยู่ครบ แต่ครั้งหน้าต้องใส่รหัสรุ่น เลือกชื่อเดิม และ<strong>รอกรรมการยืนยันใหม่</strong>'}</p>
    <p>ถ้าเป็นมือถือของคุณเอง แค่ปิดแอพก็พอ ไม่ต้องกดออกค่ะ</p>
    <p id="soMsg" role="alert" style="color:var(--coral-hover);font-weight:600;"></p>
    <div style="display:flex;flex-direction:column;gap:10px;">
      <button type="button" class="btn btn-primary" id="soStay">ไม่ออก ใช้ต่อ</button>
      <button type="button" class="btn btn-outline" id="soGo">ออกจากบัญชี</button>
    </div>
  `);
  document.getElementById('soStay').onclick = closeModal;
  const go = document.getElementById('soGo');
  const leave = () => {
    signOutDevice();
    forgetBadges();
    setNameChoice(false);
    location.reload();
  };
  go.onclick = async () => {
    go.disabled = true;
    go.textContent = 'กำลังบันทึก...';
    if (await pullStateFromCloud()) return leave();
    go.disabled = false;
    go.textContent = 'ออกเลย';
    go.onclick = leave;
    document.getElementById('soMsg').textContent = 'ตอนนี้เชื่อมต่อระบบไม่ได้ ถ้าออกเลย สิ่งที่เพิ่งแก้อาจหายไป';
  };
}

// ============================================================================
// กิจกรรมหน้ารวม: คำถามวันนี้ + เกมทายชื่อเล่น (คำถามและการสุ่มอยู่ใน activities.js)
// ============================================================================

let questionBack = 0; // ดูคำถามย้อนหลังกี่วัน
let showAllAnswers = false;
let answerDraft = '';

/** เซิร์ฟเวอร์รับข้อความจากเพื่อนที่ยืนยันแล้วเท่านั้น จึงไม่เปิดช่องให้พิมพ์แล้วข้อความหาย */
const canJoinActivities = () => IS_DEMO || isCommittee() || access.mine.some((m) => m.approved);

function postToGlobalChat(topic, content, extra = {}) {
  const me = getActiveProfile(state);
  state.globalChat.push({
    id: `gc-${Date.now()}`,
    authorId: me.id,
    authorName: me.id === 'guest' ? me.nickname : `${me.nickname} (${getRoomCode(state, me.roomId)})`,
    topic,
    content,
    createdAt: formatThaiDateTime(new Date().toISOString()),
    createdAtMs: Date.now(),
    ...extra
  });
  persist();
}

// คำตอบเก็บเป็นเรื่องเล่ารวมทั้งรุ่น จึงกดหัวใจได้และไม่ถูกล้างตามแชทเก่า
function postAnswer(day, text) {
  const me = getActiveProfile(state);
  state.stories.unshift({
    id: `qa-${Date.now()}`,
    roomId: 0,
    authorId: me.id,
    authorName: me.id === 'guest' ? me.nickname : `${me.nickname} (${getRoomCode(state, me.roomId)})`,
    tag: '#คำถามชวนคุย',
    title: questionOf(day).text,
    body: text,
    photoUrl: '',
    questionId: `dq-${day}`,
    reactions: { heart: 0, laugh: 0, fire: 0, teacher: 0 },
    createdAt: formatThaiDateTime(new Date().toISOString())
  });
  persist();
}

const LIKED_KEY = 'chs35_liked_v1';
let likedAnswers = [];
try {
  likedAnswers = IS_DEMO ? [] : JSON.parse(localStorage.getItem(LIKED_KEY) || '[]');
} catch {}

const activityLineUrl = (text) => `https://line.me/R/share?text=${encodeURIComponent(`${text}\n👉 ${location.origin}${location.pathname}`)}`;

function renderActivities() {
  const day = thaiDay() - questionBack;
  const { text: question, quick = [] } = questionOf(day);
  const answers = answersOf(state.stories, day);
  const me = getActiveProfile(state);
  const canDelete = (a) => a.authorId === me.id || isPresident(me);
  const vote = countVotes(answers, quick, me.id);
  const talk = vote.comments;
  const shown = showAllAnswers ? talk : talk.slice(0, 2);
  const joined = canJoinActivities();
  const when = questionBack === 0 ? 'วันนี้' : questionBack === 1 ? 'เมื่อวาน' : `${questionBack} วันก่อน`;
  return `
    <div class="card" id="sec-play" style="margin-bottom:18px;scroll-margin-top:130px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="badge-soft badge-coral">💭 โหวตประจำวัน • ${when}</span>
        <div style="display:flex;gap:6px;">
          ${questionBack < 6 && day > FIRST_DAY ? '<button type="button" class="btn btn-outline btn-sm" id="olderQuestionBtn">‹ วันก่อนหน้า</button>' : ''}
          ${questionBack > 0 ? '<button type="button" class="btn btn-outline btn-sm" id="todayQuestionBtn">คำถามวันนี้</button>' : ''}
        </div>
      </div>
      <h2 style="font-size:1.3rem;line-height:1.5;margin:10px 0 12px;">${esc(question)}</h2>
      ${
        joined
          ? `${quick.length ? renderChoices(vote, esc) : ''}
             <h3 style="font-size:1.02rem;margin:16px 0 8px;">💬 คอมเมนต์${talk.length ? ` (${talk.length})` : ''}</h3>
             <form id="dailyAnswerForm" style="display:flex;gap:8px;flex-wrap:wrap;">
               <input type="text" class="input" id="dailyAnswerInput" maxlength="500" required aria-label="คอมเมนต์ของคุณ" value="${esc(answerDraft)}" placeholder="ตอบเพิ่ม หรือแซวเพื่อน..." style="flex:1 1 220px;min-width:0;min-height:48px;" />
               <button type="submit" class="btn btn-primary">ส่ง</button>
             </form>
             <p style="margin:6px 0 0;font-size:0.84rem;color:var(--ink-muted);">เห็นเฉพาะเพื่อนที่กรรมการยืนยันแล้ว</p>`
          : '<p style="margin:0;color:var(--ink-muted);">🔒 ลงทะเบียนและรอกรรมการยืนยันก่อน จึงจะอ่านคำตอบ ร่วมตอบ และเล่นเกมได้ค่ะ</p>'
      }
      ${
        joined
          ? `<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
               ${
                 shown
                   .map(
                     (a) => `<div style="padding:10px 14px;border-radius:12px;background:var(--cream);border:1px solid var(--border);overflow-wrap:anywhere;">
                       <strong style="color:var(--navy);">${esc(a.authorName)}</strong>
                       <p style="margin:2px 0 6px;">${esc(a.body)}</p>
                       <div style="display:flex;gap:8px;">
                         <button type="button" class="react-chip" data-like-answer="${a.id}" aria-pressed="${likedAnswers.includes(a.id)}">${likedAnswers.includes(a.id) ? '❤️ ถูกใจแล้ว' : '🤍 ถูกใจ'} (${Number(a.reactions?.heart) || 0})</button>
                         ${canDelete(a) ? `<button type="button" class="btn btn-outline btn-sm" data-del-answer="${a.id}" style="min-height:32px;padding:2px 10px;">${a.authorId === me.id ? 'ลบคำตอบของฉัน' : 'ลบ'}</button>` : ''}
                       </div>
                     </div>`
                   )
                   .join('') || `<p style="margin:0;color:var(--ink-muted);">${questionBack ? 'วันนั้นยังไม่มีคอมเมนต์ คุยย้อนหลังได้ค่ะ' : 'ยังไม่มีคอมเมนต์ มาเปิดวงคุยเป็นคนแรกกันค่ะ'}</p>`
               }
             </div>`
          : ''
      }
      <div class="btn-row" style="margin-top:12px;">
        ${joined && talk.length > 2 ? `<button type="button" class="btn btn-outline btn-sm" id="allAnswersBtn">${showAllAnswers ? 'ย่อคอมเมนต์' : `ดูทั้งหมด ${talk.length} คอมเมนต์`}</button>` : ''}
        <a class="btn btn-line btn-sm" href="${activityLineUrl(`💭 คำถามชวนคุย ฉ.ส. 35: ${question}\nแวะมาตอบกันในแอพนะ`)}" target="_blank" rel="noopener">💬 ชวนเพื่อนมาตอบ</a>
      </div>

    </div>

`;
}

function renderStoryInvite() {
  const latest = state.stories.find((x) => !x.questionId && !x.replyTo);
  return `
    <div class="card">
      <p style="margin:0 0 10px;font-weight:600;">แตะหัวข้อที่ชอบ แล้วเล่าได้เลย</p>
      ${renderStoryPrompts()}
      ${
        latest
          ? `<div style="margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--cream);border:1px solid var(--border);overflow-wrap:anywhere;">
               <strong style="color:var(--navy);">${esc(latest.title)}</strong>
               <p style="margin:2px 0;">${esc(latest.body.length > 140 ? `${latest.body.slice(0, 140)}…` : latest.body)}</p>
               <span style="font-size:0.84rem;color:var(--ink-muted);">${esc(latest.authorName)}</span>
             </div>`
          : ''
      }
      <div class="btn-row" style="margin-top:12px;"><button type="button" class="btn btn-navy btn-sm" id="readStoriesBtn">อ่านเรื่องของเพื่อนทั้งหมด</button></div>
    </div>`;
}

const renderStoryPrompts = () =>
  `<div style="display:flex;gap:8px;flex-wrap:wrap;">${STORY_PROMPTS.map((t) => `<button type="button" class="react-chip" data-story-prompt="${esc(t)}" style="min-height:44px;">${esc(t)}</button>`).join('')}</div>`;

function bindStoryPrompts() {
  document.querySelectorAll('[data-story-prompt]').forEach((b) => {
    b.onclick = () => openStoryModal(b.dataset.storyPrompt);
  });
}

function renderActivityPlan() {
  return `
    <div class="card">
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${ACTIVITY_PLAN.map((step) => {
          const status = planStatus(step);
          return `<div style="padding:12px 14px;border-radius:12px;border:${status === 'now' ? '2px solid var(--coral)' : '1px solid var(--border)'};background:${status === 'now' ? 'var(--coral-soft)' : 'var(--cream)'};${status === 'past' ? 'opacity:.6;' : ''}">
            <strong style="color:var(--navy);">${step.when} ${step.title}</strong>
            ${status === 'now' ? '<span class="badge-soft badge-coral" style="margin-left:6px;">ตอนนี้</span>' : status === 'past' ? '<span class="badge-soft" style="margin-left:6px;">ผ่านแล้ว</span>' : ''}
            <ul style="margin:4px 0 0;padding-left:1.2em;">${step.items.map((t) => `<li>${t}</li>`).join('')}</ul>
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

function bindActivities() {
  const on = (id, action) => {
    const el = document.getElementById(id);
    if (el) el.onclick = action;
  };
  const show = (back) => () => {
    questionBack = back;
    showAllAnswers = false;
    render();
  };
  on('olderQuestionBtn', show(questionBack + 1));
  on('todayQuestionBtn', show(0));
  on('allAnswersBtn', () => {
    showAllAnswers = !showAllAnswers;
    render();
  });
  on('readStoriesBtn', () => {
    storiesSubTab = 'stories';
    setTab('stories');
  });
  bindStoryPrompts();
  document.querySelectorAll('[data-like-answer]').forEach((b) => {
    b.onclick = () => {
      const a = state.stories.find((x) => x.id === b.dataset.likeAnswer);
      if (!a || likedAnswers.includes(a.id)) return;
      a.reactions = { ...a.reactions, heart: (Number(a.reactions?.heart) || 0) + 1 };
      likedAnswers = [...likedAnswers, a.id].slice(-500);
      if (!IS_DEMO) localStorage.setItem(LIKED_KEY, JSON.stringify(likedAnswers));
      persist();
      render();
    };
  });
  document.querySelectorAll('[data-del-answer]').forEach((b) => {
    b.onclick = () => {
      state.stories = state.stories.filter((x) => x.id !== b.dataset.delAnswer);
      persist();
      render();
      showToast('ลบคำตอบแล้วค่ะ');
    };
  });
  const form = document.getElementById('dailyAnswerForm');
  if (!form) return;
  const input = document.getElementById('dailyAnswerInput');
  // วันอาจเปลี่ยนตอนเที่ยงคืนขณะพิมพ์ จึงผูกคำตอบกับข้อที่เห็นอยู่
  const day = thaiDay() - questionBack;
  input.oninput = () => {
    answerDraft = input.value;
  };
  const send = (text) => {
    if (!text) return;
    answerDraft = '';
    postAnswer(day, text);
    render();
    showToast('ส่งแล้วค่ะ เพื่อนทุกห้องอ่านและกดถูกใจได้ที่หน้านี้');
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    send(input.value.trim());
  };
  document.querySelectorAll('[data-quick-answer]').forEach((b) => {
    b.onclick = () => {
      const pick = b.dataset.quickAnswer;
      const choices = questionOf(day).quick || [];
      const meId = getActiveProfile(state).id;
      if (countVotes(answersOf(state.stories, day), choices, meId).mine === pick) return;
      // เปลี่ยนใจ = เอาเสียงเดิมออกก่อน จึงนับคนละ 1 เสียงเสมอ (คนที่ยังไม่มีชื่อใช้รหัสร่วม ไม่ลบของกัน)
      if (meId !== 'guest') state.stories = state.stories.filter((x) => !(x.questionId === `dq-${day}` && x.authorId === meId && choices.includes(x.body)));
      hapticTap(12);
      postAnswer(day, pick);
      render();
      document.querySelector('.dq-list')?.classList.add('fresh');
    };
  });
}

function openNicknameGame() {
  const me = getActiveProfile(state);
  openBingoNicknameGame({
    profiles: state.profiles,
    meId: me.id,
    canSeePhoto: (p) => canAccessRoom(state, me, p.roomId),
    roomCode: (id) => getRoomCode(state, id),
    esc,
    openModal,
    closeModal,
    showToast,
    celebrate: celebrateBlossoms,
    haptic: hapticTap,
    awardBadge,
    lineUrl: activityLineUrl,
    postScore: (topic, text, meta) => {
      postToGlobalChat(topic, text, meta);
      render();
    }
  });
}

/** "ฉันอยู่ไหน?" ป้ายเต็มบนหน้าแรก และป้ายย่อในหน้าแชทรวม */
function lostRoomBanner(opts) {
  const me = getActiveProfile(state);
  return renderLostRoom(
    {
      state, me, esc,
      trusted: IS_DEMO || isCommittee() || access.mine.some((m) => m.approved),
      committee: isPresident(me),
      roomCode: (id) => getRoomCode(state, id)
    },
    opts
  );
}

function bindLostRoomBanner() {
  bindLostRoom({
    esc, openModal, closeModal,
    toast: showToast,
    celebrate: celebrateBlossoms,
    getState: () => state,
    liveChats: sentCount(),
    lastShared: lastShared(),
    dropOld: (list, id) => {
      state[list] = state[list].filter((x) => x.id !== id);
      persist();
    },
    getMe: () => getActiveProfile(state),
    roomCode: (id) => getRoomCode(state, id),
    pickPhoto: async (file) => (await compressImageFile(file, 720, 0.74)).dataUrl,
    save: () => {
      persist();
      render();
    },
    go: () => {
      keepOpen('fold-lost');
      setTab('home');
      setTimeout(() => document.getElementById('sec-lost')?.scrollIntoView(), 50);
    },
    join: () => {
      const me = getActiveProfile(state);
      if (!IS_DEMO && me.id !== 'guest') {
        return showToast(`ตอนนี้คุณอยู่ห้อง ${getRoomCode(state, me.roomId)} ถ้าไม่ใช่ แจ้งกรรมการให้ช่วยแก้นะคะ`);
      }
      openOnboardingModal({ forgot: true });
    },
    share: () => {
      // ไม่ใส่ชื่อหรือรูปเพื่อนในข้อความ เพราะ LINE ส่งต่อออกนอกรุ่นได้
      const text = `🙋‍♀️ “ฉันอยู่ไหน?”\nเพื่อน ฉ.ส. 35 บางคนจำห้อง ม.ปลาย ตัวเองไม่ได้ เข้าไปดูรูปแล้วช่วยกันทายหน่อย ใครเคยเรียนห้องเดียวกันมาเรียกเพื่อนกลับห้องที!\n${location.origin}${location.pathname}`;
      openModal(`
        <h3>💬 ชวนเพื่อนมาช่วยทาย</h3>
        <div style="white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;border-radius:12px;background:var(--cream);">${esc(text)}</div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
          <a class="btn btn-line" href="https://line.me/R/share?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">💬 ส่งใน LINE</a>
          <button type="button" class="btn btn-outline" id="lostCopy">📋 คัดลอกข้อความ</button>
          <button type="button" class="btn btn-outline" id="lostClose">ปิด</button>
        </div>`);
      document.getElementById('lostCopy').onclick = () => copyText(text, 'คัดลอกแล้ว นำไปวางในกลุ่ม LINE ได้เลย');
      document.getElementById('lostClose').onclick = closeModal;
    }
  });
}

/** ข้อมูลและคำสั่งที่เวทีทักทายและข่าวใหม่ใช้ (js/news.js) */
function newsContext() {
  const me = getActiveProfile(state);
  return {
    state, me, esc, openModal, closeModal, render,
    demo: IS_DEMO,
    pickAvatar: openAvatarModal,
    pickName: openIdentityModal,
    tellCommittee: () => openNotifyModal(),
    committee: isPresident(me),
    trusted: IS_DEMO || isCommittee() || isRoomRep() || access.mine.some((m) => m.approved),
    toast: showToast,
    getState: () => state,
    roomCode: (id) => getRoomCode(state, id),
    canAccessRoom: (id) => canAccessRoom(state, me, id),
    myName: me.id === 'guest' ? me.nickname : `${me.nickname} (${getRoomCode(state, me.roomId)})`,
    formatTime: formatThaiDateTime,
    save: () => {
      persist();
      render();
    },
    openProfile: (p) => {
      selectedRoomFilter = Number(p.roomId);
      yearbookSearch = p.nickname;
      setTab('yearbook');
    },
    go: (tab, view, id) => {
      if (view.stories) storiesSubTab = view.stories;
      if (view.stories === 'stories') storyRoomFilter = 'all';
      if (view.register) registerSubTab = view.register;
      if (view.register === 'travel') careFilter = 'all';
      if (view.allAnnouncements) {
        showAllAnnouncements = true;
        ['ann', 'com'].forEach((k) => keepOpen(`${k}-${id}`));
      }
      setTab(tab);
      if (!id) return;
      // เลื่อนไปที่โพสต์นั้น โดยหาจากปุ่มหรือฟอร์มในการ์ดที่ถือรหัสเดียวกัน
      setTimeout(() => {
        const el = [...document.querySelectorAll('#appMain button, #appMain form')].find(
          (x) => !x.dataset.newsId && Object.values(x.dataset).includes(id)
        );
        for (let d = el?.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
        const card = el?.closest('article, .card');
        if (!card) return;
        card.style.scrollMarginTop = '130px';
        card.scrollIntoView();
      }, 80);
    }
  };
}

/** ข้อมูลและทางไปทำเหรียญแต่ละแบบ (js/badges.js) */
function badgeContext() {
  const { go, ...ctx } = newsContext();
  const goHome = (pick) => () => {
    setTab('home');
    pick();
  };
  return {
    ...ctx,
    status: myStatus(),
    url: `${location.origin}${location.pathname}`,
    acts: {
      hello: goHome(() => document.getElementById('helloWrite')?.click()),
      wish: goHome(() => openWall(newsContext, () => {})),
      play: goHome(() => document.getElementById('sec-play')?.scrollIntoView()),
      game: openNicknameGame,
      friends: () => setTab('yearbook'),
      chat: () => go('stories', { stories: 'global_chat' }),
      stories: () => go('stories', { stories: 'stories' }),
      photos: () => go('stories', { stories: 'photos' }),
      songs: goSongs,
      polls: () => ((pollsSubTab = 'polls'), setTab('polls')),
      rsvp: () => go('register', { register: 'rsvp' })
    }
  };
}

// กล่องบนหน้าแรก: แตะแล้วไปไหน
const TILE_GO = {
  yearbook: () => setTab('yearbook'),
  chat: () => openChat(0),
  photos: () => ((storiesSubTab = 'photos'), setTab('stories')),
  polls: () => ((pollsSubTab = 'polls'), setTab('polls')),
  songs: () => goSongs(),
  shops: () => goShops(),
  game: () => (canJoinActivities() ? openNicknameGame() : showToast('ลงทะเบียนและรอกรรมการยืนยันก่อน จึงจะเล่นเกมได้ค่ะ')),
  lost: () => {
    keepOpen('fold-lost');
    render();
    document.getElementById('fold-lost')?.scrollIntoView({ behavior: 'smooth' });
  }
};

function homeTiles(lostCount, dash) {
  const open = withoutSongPoll(state.polls).filter((p) => getPollScheduleState(p).canVote);
  const top = songPoll()?.options.slice().sort((a, b) => b.votes.length - a.votes.length)[0];
  const best = topScores(state.globalChat)[0];
  const shops = state.carePosts.filter((x) => isShop(x) && !state.carePosts.some((q) => q.replaces === x.id && q.authorId === x.authorId)).length;
  const faces = state.profiles.filter((p) => p.isVerified && p.photoNowUrl).slice(0, 3);
  return {
    yearbook: tile({ go: 'yearbook', ico: 'book', tone: '#3B4FCB', title: 'หนังสือรุ่น', line: `เพื่อน ${dash.totalMembers} คน`, art: faces.length === 3 ? stack(faces.map((p) => facePic(p, esc, 40))) : ART.yearbook }),
    photos: tile({ go: 'photos', ico: 'camera', tone: '#A21CAF', title: 'อวดภาพ', line: 'ภาพเก่า ภาพใหม่ มาอวดกัน', art: ART.photos }),
    polls: tile({ go: 'polls', ico: 'vote', tone: '#C2570C', size: 'w', title: open.length ? esc(open[0].question) : 'โหวตของรุ่น', line: open.length ? `เปิดโหวตอยู่ ${open.length} เรื่อง • เรื่องนี้ ${open[0].options.reduce((n, o) => n + o.votes.length, 0)} เสียง` : 'ดูผลโหวต หรือตั้งหัวข้อใหม่' }),
    game: tile({ go: 'game', ico: 'game', tone: '#BE185D', title: 'บิงโกทายชื่อเล่น', line: best ? `แชมป์ 7 วัน: ${esc(best.name)} • กดเล่นเลย!` : 'ทายชื่อเล่นเรียงครบ 3 ช่อง = BINGO!', art: ART.game }),
    songs: tile({ go: 'songs', ico: 'music', tone: '#6D28D9', title: 'เพลงรุ่นเรา', line: top?.votes.length ? `นำอยู่: ${esc(top.label)}` : 'ฟังและโหวตเพลง', art: ART.songs }),
    shops: tile({ go: 'shops', ico: 'shop', tone: '#047857', title: 'ร้านเพื่อน', line: shops ? `ฝากร้านไว้ ${shops} ร้าน` : 'ฝากร้านของคุณได้เลย', art: ART.shops }),
    lost: tile({ go: 'lost', ico: 'search', tone: '#0E7490', title: 'ฉันอยู่ไหน?', line: lostCount ? `ช่วยทายห้องเพื่อน ${lostCount} คน` : 'จำห้องไม่ได้ ให้เพื่อนช่วยทาย', art: ART.lost })
  };
}

const PIN_GUIDE_KEY = 'chs35_pin_guide_seen_v70';
function renderPinGuideBanner() {
  if (IS_DEMO) return '';
  if (!(myStatus() === 'confirmed' || isCommittee() || isRoomRep())) return '';
  try { if (localStorage.getItem(PIN_GUIDE_KEY)) return ''; } catch { return ''; }
  return `
    <div id="pinGuideBanner" role="region" aria-label="คำแนะนำการใช้แอพและ PIN 4 หลัก" style="padding:12px 14px;border-radius:18px;background:#FFF3B0;border:2.5px solid #111;box-shadow:4px 4px 0 #111;color:#111;line-height:1.45;font-size:.86rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
        <strong>💡 คำแนะนำสำหรับสมาชิก &amp; กรรมการ (อ่านไว 10 วิ)</strong>
        <button type="button" id="pinGuideClose" aria-label="ปิดคำแนะนำ" style="border:1.5px solid #111;border-radius:999px;background:#FFF;color:#111;font-weight:800;font-size:.76rem;padding:2px 9px;cursor:pointer;">✕</button>
      </div>
      • แนะนำติดตั้งเป็นแอพบน <strong>มือถือ, iPad, คอม หรือ MacBook</strong> แล้วเปิดจากไอคอนที่เดิม (จำชื่อตลอด ไม่หลุดเหมือนใน LINE)<br/>
      • อยากเปลี่ยนเครื่อง/เข้าคอมแล้ว <strong>ไม่ต้องรอแอดมินยืนยันซ้ำ</strong> → ตั้ง <strong>🔐 PIN 4 หลัก (ไม่บังคับ)</strong><br/>
      • ถ้าไม่ตั้ง PIN → เข้าเครื่องอื่นให้แตะ <strong>เลือกชื่อเดิม</strong> (ห้ามสมัครซ้ำ!) แล้วทักในกลุ่ม LINE 1 ครั้ง
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">
        <button type="button" class="btn btn-primary btn-sm" id="pinGuideOpenBtn">🔐 ตั้ง PIN 4 หลักเลย</button>
        <button type="button" class="btn btn-outline btn-sm" id="pinGuideOkBtn" style="background:#FFF;color:#111;">รับทราบแล้ว</button>
      </div>
    </div>`;
}
function bindPinGuideBanner() {
  const dismiss = () => {
    try { localStorage.setItem(PIN_GUIDE_KEY, '1'); } catch {}
    document.getElementById('pinGuideBanner')?.remove();
  };
  const close = document.getElementById('pinGuideClose');
  const ok = document.getElementById('pinGuideOkBtn');
  const open = document.getElementById('pinGuideOpenBtn');
  if (close) close.onclick = dismiss;
  if (ok) ok.onclick = dismiss;
  if (open) open.onclick = () => {
    dismiss();
    openPinSettingsModal({ esc, openModal, closeModal, toast: showToast });
  };
}

function renderHome() {
  const me = getActiveProfile(state);
  const event = getActiveEvent(state);
  const dash = getClassDashboardStats(state);
  const canSeeMoney = isPresident(me) || isDemoRep(me);
  const race = raceOf(dash.roomRows);
  const roomsWithLine = state.rooms.filter((r) => Boolean(r.lineGroupUrl)).length;

  const lostCount = state.profiles.filter((p) => isLost(p) && p.isVerified).length;
  const tiles = homeTiles(lostCount, dash);
  const going = getRegistrationFor(state, me.id, event.id)?.rsvpStatus === 'going' && me.id !== 'guest';
  const folded = {
    rooms: `      <div class="btn-row" style="margin-bottom:12px;"><button class="btn btn-primary btn-sm" id="dashQuickAddMemberBtn">➕ เพิ่มสมาชิกเข้าห้องฉัน</button></div>

      <div class="stats-grid">
        <div class="stat-tile">
          <div class="stat-num" style="color:var(--navy);"><span data-countup="${dash.totalMembers}">${dash.totalMembers}</span> คน</div>
          <div class="stat-label">สมาชิกในระบบทุกห้อง</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num" style="color:var(--coral);"><span data-countup="${dash.totalGoing + dash.totalGuests}">${dash.totalGoing + dash.totalGuests}</span> คน</div>
          <div class="stat-label">ลงทะเบียนร่วมงาน (${dash.totalGoing} เพื่อน + ${dash.totalGuests} ผู้ติดตาม)</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num" style="color:var(--green);">🏆 ${esc(leaderLabel(race))}</div>
          <div class="stat-label">ห้องที่มาเยอะที่สุด (${race.leaders.length > 1 ? 'ห้องละ ' : ''}${race.max} คน)</div>
        </div>
        ${
          canSeeMoney
            ? `<div class="stat-tile" style="border-color:var(--coral);">
                 <div class="stat-num" style="color:var(--green);">฿${dash.totalPaidAmount.toLocaleString('th-TH')}</div>
                 <div class="stat-label">🔒 ยอดโอนยืนยัน (เฉพาะประธาน/ตัวแทน)</div>
               </div>`
            : `<div class="stat-tile">
                 <div class="stat-num" style="color:var(--navy);">${roomsWithLine}/${state.rooms.length} ห้อง</div>
                 <div class="stat-label">เชื่อมต่อกลุ่ม LINE ห้องแล้ว</div>
               </div>`
        }
      </div>

      <div class="card">
        <h3 style="font-size:1.1rem;margin-bottom:12px;">แตะห้องเพื่อดูเพื่อน</h3>

        <div class="room-cute-grid">
          ${dash.roomRows
            .map((r) => {
              const widthPct = Math.max(14, Math.round((r.verifiedCount / Math.max(1, race.max)) * 100));
              const isLeader = race.leaders.includes(r);
              const unlocked = canAccessRoom(state, me, r.room.id);
              const reps = getRoomReps(state, r.room.id);
              return `
                <div class="room-cute-card ${isLeader ? 'is-leader' : ''}" data-open-room="${r.room.id}">
                  ${isLeader ? '<span class="badge-soft badge-coral" style="position:absolute;top:8px;right:8px;font-size:0.68rem;padding:2px 7px;">👑 นำอยู่</span>' : ''}
                  ${!unlocked ? '<span style="position:absolute;top:8px;left:8px;font-size:0.85rem;" title="ล็อกห้อง (ขออนุญาตแอดมิน)">🔒</span>' : ''}
                  <div style="margin-top:4px;">${renderRoomStudentAvatarSvg(r.room.id, 78)}</div>
                  <strong style="font-family:var(--font-display);color:var(--navy);font-size:1.05rem;">ห้อง ${r.room.code}</strong>
                  <div style="font-size:0.76rem;color:var(--ink-muted);">ตัวแทน: ${reps.length ? reps.map((x) => esc(x.nickname)).join(', ') : 'รอแต่งตั้ง'}</div>
                  <div class="leaderboard-bar-bg" style="width:100%;height:9px;">
                    <div class="leaderboard-bar-fill" style="width:${widthPct}%;"></div>
                  </div>
                  <div style="display:flex;justify-content:space-between;width:100%;font-size:0.78rem;font-weight:700;">
                    <span style="color:var(--coral);">มา ${r.verifiedCount} คน</span>
                    <span style="color:var(--green);">ไปงาน ${r.going}</span>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

`,
    feel: `      <div class="btn-row" style="margin-bottom:12px;"><div class="btn-row">
          <button type="button" class="btn btn-outline btn-sm" id="toggleAllFeelingsBtn">${showAllFeelings ? 'ย่อแสดง 4 คน' : `ดูทั้งหมด (${state.profiles.filter((p) => p.bioQuote).length})`}</button>
          <button type="button" class="btn btn-primary btn-sm" id="writeMyFeelingBtn">✍️ เขียนความรู้สึกขึ้นแดชบอร์ด</button>
        </div></div>
      <div class="swipe-track" style="padding-bottom:14px;margin-bottom:16px;">
        ${state.profiles
          .filter((p) => p.bioQuote)
          .slice(0, showAllFeelings ? 24 : 4)
          .map(
            (p) => `
          <article class="card card-warm" style="scroll-snap-align:start;flex:0 0 290px;margin:0;display:flex;flex-direction:column;justify-content:space-between;border-top:4px solid var(--coral);">
            <div>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                <div class="member-thumb member-thumb-feeling" style="${memberThumbStyle(66, 88)}background:${p.photoNowUrl ? '#EAF0FB' : p.avatarTone || '#123370'};">
                  ${p.photoNowUrl ? `<img src="${p.photoNowUrl}" alt="${esc(p.nickname)}" style="${WHOLE_PHOTO_STYLE}" />` : esc((p.nickname || '?').slice(0, 2))}
                </div>
                <div>
                  <strong style="color:var(--navy);font-family:var(--font-display);font-size:1rem;">“${esc(p.nickname)}”</strong>
                  <div style="font-size:0.78rem;color:var(--ink-muted);">${getRoomCode(state, p.roomId)} • ${esc(p.province || 'พิษณุโลก')}</div>
                </div>
              </div>
              <div class="yb-quote-box" style="margin-bottom:10px;font-size:0.92rem;">
                ${p.feelingMood ? `<span style="font-style:normal;margin-right:4px;">${esc(p.feelingMood)}</span>` : ''}“${esc(p.bioQuote)}”
              </div>
            </div>
            <div class="btn-row" style="justify-content:space-between;gap:6px;">
              <button type="button" class="btn btn-outline btn-sm" data-dash-heart="${p.id}" style="min-height:36px;padding:4px 10px;">❤️ ให้กำลังใจ (${p.heartsCount || 0})</button>
              <button type="button" class="btn btn-navy btn-sm" data-dash-view-yb="${p.id}" style="min-height:36px;padding:4px 10px;">👀 กดดูหนังสือรุ่น</button>
            </div>
          </article>`
          )
          .join('')}
      </div>

`,
    meet: `      <div class="btn-row" style="margin-bottom:12px;">${isPresident(me) ? '<button type="button" class="btn btn-primary btn-sm" id="homeCreateMeetBtn">➕ สร้างนัดประชุม Google Meet</button>' : ''}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-bottom:20px;">
        ${(state.meetings || [])
          .filter((mt) => mt.scope === 'all' || isPresident(me) || isRep(me))
          .map((mt) => {
            const joined = (mt.attendeeIds || []).includes(me.id);
            const meetLineText = `📹 นัดประชุมออนไลน์ ฉ.ส. 35\n${mt.title}\n📅 ${mt.dateLabel}\n🔗 กดเข้า Google Meet: ${mt.meetUrl}\n\nวาระ:\n${mt.agenda}`;
            return `
              <article class="card card-warm" style="margin:0;border-top:4px solid var(--purple);display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                    <span class="badge-soft badge-navy">${esc(mt.scopeLabel)}</span>
                    <span class="badge-soft badge-green">เข้าร่วม ${(mt.attendeeIds || []).length} คน</span>
                  </div>
                  <h3 style="font-size:1.08rem;margin-bottom:6px;">${esc(mt.title)}</h3>
                  <div style="font-size:0.86rem;color:var(--coral);font-weight:700;margin-bottom:6px;">📅 ${esc(mt.dateLabel)}</div>
                  <div style="font-size:0.86rem;color:var(--ink);white-space:pre-line;background:var(--surface);padding:10px 12px;border-radius:10px;border:1px solid var(--border);margin-bottom:8px;">${esc(mt.agenda)}</div>
                  ${
                    mt.minutesNote
                      ? `<div style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:10px;">📝 <strong>มติ/บันทึก:</strong> ${esc(mt.minutesNote)}</div>`
                      : ''
                  }
                </div>
                <div class="btn-row" style="gap:6px;">
                  <a href="${esc(mt.meetUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">📹 เข้า Google Meet</a>
                  <button type="button" class="btn ${joined ? 'btn-green' : 'btn-outline'} btn-sm" data-rsvp-meet="${mt.id}">
                    ${joined ? '✅ ลงชื่อแล้ว' : '🙋‍♀️ เข้าประชุม'}
                  </button>
                  <button type="button" class="btn btn-outline btn-sm" data-cal-meet="${mt.id}">📅 ปฏิทิน</button>
                  <a href="https://line.me/R/msg/text/?${encodeURIComponent(meetLineText)}" target="_blank" rel="noopener" class="btn btn-line btn-sm">💬 ส่ง LINE</a>
                  ${isPresident(me) ? `<button type="button" class="btn btn-outline btn-sm" data-edit-meet="${mt.id}">✏️ แก้ลิงก์/มติ</button>` : ''}
                </div>
              </article>
            `;
          })
          .join('')}
      </div>

`,
    first: `      <div class="card card-warm" style="padding:16px;margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <h3 style="font-size:1.15rem;margin-bottom:2px;">เพิ่งเข้ามาครั้งแรก?</h3>
            <p style="margin:0;color:var(--ink-muted);">กรอกชื่อแล้วเลือกห้อง จำห้องไม่ได้ก็ลงทะเบียนได้ค่ะ</p>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-primary btn-sm" id="homeOnboardBtn">👋 ลงทะเบียนสมาชิกใหม่</button>
            <a class="btn btn-outline btn-sm" href="${esc(event.externalAlbumUrl || '#')}" target="_blank" rel="noopener">📘 กลุ่ม Facebook ของรุ่น</a>
            <button type="button" class="btn btn-outline btn-sm" id="homeJumpHealthQaBtn">🌿 วัยเรา คุยกันได้</button>
          </div>
        </div>
      </div>
    `,
    help: `${
        window.self === window.top
          ? `
        <div class="card card-navy" style="padding:18px;margin-bottom:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <span class="badge-gold">🎬 3.5 นาที มีเสียงบรรยาย</span>
              <h3 style="font-size:1.15rem;margin-top:4px;">คลิปสอนใช้แอพทีละขั้น</h3>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-primary btn-sm" id="toggleInlineDemoBtn">▶ เปิดเล่นคลิปสาธิตในหน้านี้</button>
              <a href="./demo-guide.html" target="_blank" rel="noopener" class="btn btn-gold btn-sm">⛶ เปิดเต็มจอ</a>
            </div>
          </div>
          <div id="inlineDemoContainer" style="display:none;margin-top:14px;border-radius:16px;overflow:hidden;border:2px solid #FACC15;background:#080C1C;">
            <iframe id="inlineDemoIframe" data-src="./demo-guide.html" title="คลิปสาธิตการใช้งาน ฉ.ส. 35" style="width:100%;height:760px;border:0;display:block;"></iframe>
          </div>
        </div>
      `
          : ''
      }

`
  };

  const daysLeft = (() => {
    const ms = new Date(event.eventDateIso || '2027-03-13T17:30:00+07:00').getTime() - Date.now();
    return Math.max(0, Math.ceil(ms / 86400000));
  })();
  const heroSpotlight = `
    <section class="nb-hero" id="heroSpotlight" aria-label="ฉ.ส. 35 Reunion Hub">
      <span class="nb-hero-tag">CLASS OF 1992</span>
      <span class="nb-hero-tag right">✦ ฉ.ส. 35</span>
      <div class="nb-hero-top">
        <img src="${getLogoSrc()}" alt="ตราโรงเรียนเฉลิมขวัญสตรี" class="nb-hero-logo" />
        <div style="min-width:0;flex:1;">
          <h1 class="nb-hero-title">ฉ.ส. 35 Reunion Hub</h1>
          <p class="nb-hero-sub">เฉลิมขวัญสตรี รุ่นปี 2535 • คุยสด ฝากโพสต์อิท นัดเลี้ยงรุ่นครบ 12 ห้อง!</p>
        </div>
      </div>
      <div class="nb-hero-art">
        <img src="./public/images/happy-genx-animated.svg" alt="การ์ตูนเพื่อน ฉ.ส. 35 สีสันสดใส" />
      </div>
      <div class="nb-hero-stats">
        <div class="nb-stat-chip lime"><strong>${dash.totalMembers}</strong><span>เพื่อนกลับมาแล้ว</span></div>
        <div class="nb-stat-chip sky"><strong>${state.rooms.length}</strong><span>ห้องในรุ่น</span></div>
        <div class="nb-stat-chip"><strong>${daysLeft}</strong><span>วันเจอกัน!</span></div>
      </div>
      <div class="nb-hero-cta">
        <button type="button" class="btn btn-green" id="heroGoChatBtn">💬 เข้าห้องแชทสด</button>
        <button type="button" class="btn btn-outline" data-go-rsvp>${going ? '🎟️ ดูบัตรของฉัน' : '🎉 ไปงานเลี้ยงรุ่น'}</button>
      </div>
    </section>`;

  const installCardFront =
    !hideInstallCard && !isStandaloneApp() && window.self === window.top
      ? `<div class="install-app-card" id="installAppCard" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 16px;">
          <div style="display:flex;align-items:center;gap:10px;flex:1 1 220px;min-width:0;">
            <img src="${getLogoSrc()}" alt="ไอคอน ฉ.ส. 35" style="width:44px;height:44px;border-radius:14px;background:#FFF;padding:2px;border:2px solid #111;box-shadow:2px 2px 0 #111;flex:0 0 auto;" />
            <div style="min-width:0;">
              <strong style="display:block;font-family:var(--font-display);font-size:0.98rem;line-height:1.35;">📲 ติดตั้งแอพ “ฉ.ส. 35” ลงมือถือ / คอม / Mac</strong>
              <div style="font-size:0.82rem;">กดครั้งเดียวเข้าได้เลย ไม่ต้องค้นหาลิงก์ใน LINE อีก</div>
            </div>
          </div>
          <div class="btn-row" style="gap:6px;flex:0 0 auto;">
            <button type="button" class="btn btn-primary btn-sm" id="installAppActionBtn" style="min-height:42px;">${deferredInstallPrompt ? '📲 ติดตั้งเลย (1 คลิก)' : '📲 ติดตั้ง / วิธีเพิ่ม'}</button>
            <button type="button" class="btn btn-outline btn-sm" id="dismissInstallBtn" aria-label="ซ่อนแถบติดตั้ง" style="min-height:42px;min-width:42px;padding:0 10px;">✕</button>
          </div>
        </div>`
      : '';

  return `
    <section class="view-section">
      <div class="bento">
      ${renderRoomRace({ rows: dash.roomRows, me, esc, unlocked: (id) => canAccessRoom(state, me, id), url: `${location.origin}${location.pathname}` })}
      ${heroSpotlight}
      ${renderPinGuideBanner()}
      ${renderWelcomeSpotlight(newsContext())}
      ${renderHello({ me, status: myStatus(), room: getRoomCode(state, me.roomId), esc, extra: renderBadgeRow(badgeContext()) })}
      ${installCardFront}
      ${myStatus() === 'guest' ? folded.first : ''}
      <div data-slot="chat">${renderLiveVideoBanner(newsContext())}${renderChatTile()}</div>
      ${renderHomePhotoSpotlight(newsContext())}
      ${tiles.yearbook}
      ${tiles.photos}
      ${renderBirthdayInvite(newsContext())}
      <section class="nb-nostalgia" id="homeNostalgiaCard" aria-label="มุมย้อนวันวาน ฉ.ส. 35">
        <h2>📖 มุมย้อนวันวาน ฉ.ส. 35</h2>
        <p style="margin:0;font-size:.9rem;font-weight:600;color:#222;">วัย Gen X ชวนคุยเรื่องเก่า เติมเสียงหัวเราะ &amp; ฟังเพลงประจำรุ่นยุค 90</p>
        <div class="nb-nostalgia-grid">
          <a href="https://www.youtube.com/results?search_query=%E0%B8%AA%E0%B8%9A%E0%B8%B2%E0%B8%A2%E0%B8%94%E0%B8%B5%E0%B8%AB%E0%B8%A3%E0%B8%B7%E0%B8%AD%E0%B9%80%E0%B8%9B%E0%B8%A5%E0%B9%88%E0%B8%B2+XYZ" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">🎵 เพลงรุ่น: สบายดีหรือเปล่า — XYZ</a>
          <button type="button" class="btn btn-gold btn-sm" id="nosSongsBtn">🎧 โหวตเพลงยุค 90</button>
          <button type="button" class="btn btn-outline btn-sm" data-nos-prompt="🍜 ร้านประจำและขนมหน้าโรงเรียนที่อยากกินอีก">🍜 ขนมหน้าโรงเรียน</button>
          <button type="button" class="btn btn-outline btn-sm" data-nos-prompt="👩‍🏫 คำติดปากของคุณครูที่ยังจำได้">👩‍🏫 คำติดปากครู</button>
          <button type="button" class="btn btn-outline btn-sm" data-nos-prompt="🏃‍♀️ วีรกรรมสมัยเรียนที่ครูไม่เคยรู้">😂 วีรกรรมครูไม่รู้</button>
        </div>
        ${dash.provinces?.length ? `<div style="margin-top:11px;padding-top:9px;border-top:2px dashed rgba(17,17,17,.22);display:flex;flex-wrap:wrap;gap:6px;align-items:center;"><strong style="font-size:.82rem;">📍 เพื่อนกระจายอยู่:</strong>${dash.provinces.slice(0, 7).map((pv) => `<span style="padding:2px 9px;border-radius:999px;background:#FFF;border:1.5px solid #111;font-size:.78rem;font-weight:700;">${esc(pv.name)} (${pv.count})</span>`).join('')}</div>` : ''}
      </section>
      ${renderGameHubCard()}
      ${renderStories(newsContext())}
      ${renderBirthdayStage(newsContext())}

      <!-- การ์ดเชิญงานเลี้ยงรุ่น: วัน เวลานับถอยหลัง และปุ่มลงทะเบียน รายละเอียดพับไว้ -->
      <article class="hero-slide invite half" id="sec-event" style="border-radius:26px;overflow:hidden;background-image:url('./public/images/hero-chs35.jpg');">
        <div class="petals" aria-hidden="true">${'<i></i>'.repeat(6)}</div>
        <div class="hero-slide-content">
          <h2 style="font-size:1.55rem;margin-bottom:6px;">${esc(event.title)}</h2>
          <p style="font-size:1.05rem;font-weight:600;margin:0;">${esc(event.displayDate.split('•')[0].trim())}</p>
          <div class="countdown-grid" id="countdownGrid">
            <div class="countdown-box"><div class="countdown-num" id="cdDays">--</div><div class="countdown-lbl">วัน</div></div>
            <div class="countdown-box"><div class="countdown-num" id="cdHours">--</div><div class="countdown-lbl">ชั่วโมง</div></div>
            <div class="countdown-box"><div class="countdown-num" id="cdMins">--</div><div class="countdown-lbl">นาที</div></div>
            <div class="countdown-box"><div class="countdown-num" id="cdSecs">--</div><div class="countdown-lbl">วินาที</div></div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" style="flex:1 1 auto;" data-go-rsvp>${going ? '✅ คุณยืนยันไปแล้ว ดูบัตร' : 'ยืนยันไปร่วมงาน'}</button>
            <button class="btn btn-gold" id="homeAddCalBtn">📅 เตือนฉัน</button>
          </div>
          ${more('event', 'สถานที่ ธีมชุด และวันปิดโอน', `
              <p style="margin:0;line-height:1.8;">📅 ${esc(event.displayDate)}<br/>📍 ${esc(event.venueName)}<br/>👗 ${esc(event.themeName)}<br/>⏰ ปิดโอน ${esc(event.paymentDeadlineDisplay || '-')}</p>`)}
        </div>
      </article>

      ${renderPlkWeatherStrip()}
      <div class="half">${renderActivities()}</div>
      ${tiles.songs}
      ${renderNews(newsContext())}
      ${tiles.polls}

      ${me.id === 'guest' ? '' : renderLineGroup({ room: state.rooms.find((r) => Number(r.id) === Number(me.roomId)), canEdit: canManageRoom(me, me.roomId), esc })}
      ${tiles.shops}
      ${tiles.lost}
      ${renderRegulars(newsContext())}
      </div>

      <!-- Central PR Announcements & School Activities (with Delegate Posting + Comments/Consensus) -->
      <div class="section-head" id="sec-pr">
        <div>
          <h2 class="section-title">${titleIcon('megaphone')}<span>ประกาศของรุ่น</span></h2>
          <p class="section-sub">⚠️ เรื่องโอนเงิน เชื่อเฉพาะประกาศที่มีกล่อง 💳 ช่องทางโอนเงิน เท่านั้น</p>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-sm" id="homePostAnnBtn">📢 ลงประกาศ</button>
          <a href="${esc(event.venueMapUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">🗺️ แผนที่งาน</a>
        </div>
      </div>
      <div>
        ${[...state.announcements]
          .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)))
          .slice(0, showAllAnnouncements ? 50 : 2)
          .map((a) => {
            const comments = a.comments || [];
            const joinedList = a.participants || [];
            const isJoined = joinedList.includes(me.id);
            const isVip = Boolean(a.isPinned || a.authorId === 'p-president' || /ด่วน|สำคัญ/.test(`${a.tag} ${a.title}`));
            return `
          <article class="card ${a.isPinned ? 'card-warm' : ''}${isVip ? ' nb-ann-vip' : ''}">
            ${isVip ? '<div class="nb-ann-ribbon"><span>👑 ประกาศสำคัญจากแอดมิน</span></div>' : ''}
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="badge-soft ${a.isPinned ? 'badge-coral' : 'badge-navy'}">${a.isPinned ? '📌 ' : ''}${esc(a.tag)}</span>
              <span style="font-size:0.82rem;color:var(--ink-muted);">${postedAt(a) && String(a.createdAt).startsWith('โดย ') ? `${formatThaiDateTime(postedAt(a))} • ` : ''}${esc(a.createdAt)}</span>
            </div>
            <h3 class="${isVip ? 'nb-ann-title' : ''}" style="font-size:${isVip ? '1.28rem' : '1.14rem'};margin-bottom:6px;overflow-wrap:anywhere;">${esc(a.title)}</h3>
            ${a.whenAt ? `<p style="margin-bottom:6px;font-weight:700;color:var(--navy);">📅 ${esc(formatThaiDateTime(a.whenAt))}</p>` : ''}
            ${
              a.body.length > 150
                ? more(`ann-${a.id}`, `<span class="more-text">${esc(a.body)}</span><span class="more-word"></span>`, '')
                : `<p style="margin-bottom:10px;color:var(--ink);white-space:pre-line;overflow-wrap:anywhere;">${esc(a.body)}</p>`
            }
            ${picTag(a, `ภาพประกอบ ${a.title}`, 'display:block;max-width:100%;max-height:420px;border-radius:14px;margin-bottom:12px;', esc)}
            ${renderPaymentAttachmentBox(a.paymentInfo, a.title, a.id)}
            <div class="btn-row" style="margin-bottom:12px;">
              <button type="button" class="btn ${isJoined ? 'btn-green' : 'btn-outline'} btn-sm" data-join-ann="${a.id}">
                ${isJoined ? `✅ ลงชื่อร่วมแล้ว (${joinedList.length} คน)` : `🙋‍♀️ ลงชื่อไปร่วม (${joinedList.length})`}
              </button>
              <a href="https://line.me/R/msg/text/?${encodeURIComponent(`📣 ${a.title}\n${a.body}\n👉 ${location.href.split('#')[0]}`)}" target="_blank" rel="noopener" class="btn btn-line btn-sm">💬 ส่งเข้า LINE</a>
            </div>

            ${more(`com-${a.id}`, `💬 ความคิดเห็น (${comments.length})`, `
            <div style="background:var(--cream);border:1px solid var(--border);border-radius:14px;padding:12px;">
              ${
                comments.length
                  ? `<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
                      ${comments
                        .map(
                          (c) => `
                        <div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:8px 10px;font-size:0.88rem;">
                          <div style="display:flex;justify-content:space-between;gap:6px;font-size:0.78rem;color:var(--ink-muted);">
                            <strong style="color:var(--navy);">${esc(c.authorName)}</strong>
                            <span>${esc(c.createdAt)}</span>
                          </div>
                          <div>${esc(c.text)}</div>
                        </div>`
                        )
                        .join('')}
                    </div>`
                  : '<p style="font-size:0.84rem;color:var(--ink-muted);margin-bottom:8px;">ยังไม่มีความคิดเห็น — พิมพ์ตกลงเวลานัดหรือเสนอไอเดียร่วมกันได้เลย!</p>'
              }
              <form class="ann-comment-form" data-ann-id="${a.id}" style="display:flex;gap:8px;flex-wrap:wrap;">
                <input type="text" class="input" style="flex:1;min-width:200px;min-height:40px;padding:6px 12px;" required
                  placeholder="แสดงความคิดเห็น / นัดแนะตกลงร่วมกัน..." />
                <button type="submit" class="btn btn-navy btn-sm" style="min-height:40px;">ส่งความเห็น</button>
              </form>
            </div>
            `)}
            ${more(`act-${a.id}`, '⋯ เพิ่มเติม', `<div class="btn-row">
              <button type="button" class="btn btn-outline btn-sm" data-share-ann="${a.id}">📋 คัดลอกส่ง LINE / FB</button>
              ${isPresident(me) ? `<button type="button" class="btn btn-outline btn-sm" data-email-ann="${a.id}">👑📧 ส่งอีเมลผู้ลงทะเบียน</button>` : ''}
              ${canEditPost(editorApp(), a) ? `<button type="button" class="btn btn-outline btn-sm" data-edit-ann="${a.id}">✏️ แก้ไข</button>
              <button type="button" class="btn btn-outline btn-sm" data-del-ann="${a.id}">🗑️ ลบ</button>` : ''}
            </div>`)}
          </article>
        `;
          })
          .join('') || '<div class="card" style="text-align:center;"><p style="margin:0;">ยังไม่มีประกาศค่ะ</p></div>'}
      </div>
      ${
        state.announcements.length > 2
          ? `<div style="text-align:center;margin-top:8px;">
               <button type="button" class="btn btn-outline btn-sm" id="toggleAllAnnBtn">
                 ${showAllAnnouncements ? '▲ ย่อแสดงเฉพาะประกาศล่าสุด 2 รายการ' : `▼ ดูประกาศทั้งหมด (${state.announcements.length} รายการ)`}
               </button>
             </div>`
          : ''
      }

      <!-- เนื้อหาที่เหลือ พับไว้ แตะแล้วกาง -->
      <h2 style="font-size:1.28rem;margin:32px 0 12px;">สำรวจเพิ่มเติม</h2>
      <div class="folds">
        ${fold({ id: 'fold-lost', ico: 'search', tone: '#0E7490', title: 'ฉันอยู่ไหน?', sub: lostCount ? `เพื่อน ${lostCount} คนจำห้องไม่ได้ ช่วยกันทาย` : 'จำห้องไม่ได้ ให้เพื่อนช่วยทาย', body: lostRoomBanner() })}
        ${fold({ id: 'sec-rooms', ico: 'chart', tone: '#1D4ED8', title: 'ภาพรวมทั้ง 13 ห้อง', sub: `สมาชิก ${dash.totalMembers} คน • ไปงาน ${dash.totalGoing} คน`, body: folded.rooms })}
        ${fold({ id: 'sec-feelings', ico: 'heart', tone: '#BE185D', title: 'ความในใจจากเพื่อน', sub: 'อ่านแล้วส่งหัวใจให้กัน', body: folded.feel })}
        ${canJoinActivities() ? fold({ id: 'sec-tell', ico: 'book', tone: '#B45309', title: 'เล่าเรื่องสมัยเรียน', sub: 'เล่าสั้นๆ แค่ 2-3 บรรทัดก็ได้', body: renderStoryInvite() }) : ''}
        ${fold({ id: 'sec-map', ico: 'pin', tone: '#047857', title: 'เพื่อนอยู่จังหวัดไหน', sub: `ตอนนี้มี ${dash.provinces.length} จังหวัด`, body: renderRegionalDistributionCard(dash) })}
        ${fold({ id: 'sec-plan', ico: 'calendar', tone: '#6D28D9', title: 'ปฏิทินกิจกรรม', sub: 'จากวันนี้ถึงวันเลี้ยงรุ่น', body: renderActivityPlan() })}
        ${fold({ id: 'sec-meet', ico: 'video', tone: '#0E7490', title: 'นัดคุยผ่าน Google Meet', sub: 'ประชุมงาน และทักทายเพื่อนต่างแดน', body: folded.meet })}
        ${fold({ id: 'sec-demo', ico: 'play', tone: '#C8193C', title: 'วิธีใช้แอพ', sub: 'คลิปสอนใช้ และติดตั้งบนมือถือ', body: (myStatus() === 'guest' ? '' : folded.first) + folded.help })}
      </div>
    </section>
  `;
}

function bindHomeEvents() {
  bindFolds();
  document.querySelectorAll('[data-go-rsvp]').forEach((b) => (b.onclick = () => ((registerSubTab = 'rsvp'), setTab('register'))));
  document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => TILE_GO[b.dataset.go]?.()));
  document.querySelectorAll('[data-go-shops]').forEach((b) => (b.onclick = goShops));
  bindActivities();
  bindNews(newsContext);
  bindStories(newsContext);
  bindBirthday(newsContext);
  bindRoomRace(copyText);
  const lineEdit = document.querySelector('[data-line-edit]');
  if (lineEdit) lineEdit.onclick = () => openRoomLineEditorModal(state.rooms.find((r) => Number(r.id) === Number(lineEdit.dataset.lineEdit)));
  bindRegulars(newsContext);
  bindClassCards(newsContext, () => openShareCard(newsContext), myStatus() === 'confirmed');
  const helloBtn = document.getElementById('helloAccount');
  if (helloBtn) helloBtn.onclick = openAccountModal;
  bindBadgeRow(badgeContext);
  const cardBtn = document.getElementById('helloShareCard');
  if (cardBtn) cardBtn.onclick = () => openShareCard(newsContext);
  bindLostRoomBanner();
  document.querySelectorAll('[data-jump-tab]').forEach((b) => {
    b.onclick = () => setTab(b.dataset.jumpTab);
  });
  document.querySelectorAll('[data-go-songs]').forEach((b) => (b.onclick = goSongs));

  document.querySelectorAll('[data-open-room]').forEach((card) => {
    card.onclick = () => {
      selectedRoomFilter = Number(card.dataset.openRoom);
      setTab('yearbook');
    };
  });

  document.querySelectorAll('[data-find-prov]').forEach((btn) => {
    btn.onclick = () => {
      selectedRoomFilter = 'all';
      yearbookSearch = btn.dataset.findProv;
      setTab('yearbook');
    };
  });

  const quickAdd = document.getElementById('dashQuickAddMemberBtn');
  if (quickAdd) {
    quickAdd.onclick = () => openProfileEditorModal(null, getActiveProfile(state).roomId, false);
  }

  const heroChatBtn = document.getElementById('heroGoChatBtn');
  if (heroChatBtn) heroChatBtn.onclick = () => (newsContext().trusted ? openChat(0) : openIdentityModal());
  const onboardBtn = document.getElementById('homeOnboardBtn');
  if (onboardBtn) onboardBtn.onclick = () => openOnboardingModal();

  const dismissInst = document.getElementById('dismissInstallBtn');
  if (dismissInst) {
    dismissInst.onclick = () => {
      hideInstallCard = true;
      localStorage.setItem('chs35_hide_install_card', '1');
      document.getElementById('installAppCard')?.remove();
    };
  }
  const installBtn = document.getElementById('installAppActionBtn');
  if (installBtn) {
    installBtn.onclick = async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
      } else {
        openModal(`
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3>📲 ติดตั้งแอพ “ฉ.ส. 35” ลงมือถือ / คอม / Mac</h3>
            <button class="icon-circle-btn" id="closeA2hsModal">✕</button>
          </div>
          ${
            /Line\/|LIFF/i.test(navigator.userAgent || '')
              ? '<div class="card" style="margin:8px 0;background:#FFD670;color:#111;"><strong>⚠️ ตอนนี้คุณเปิดอยู่ใน LINE</strong><br/>แตะเมนู <strong>⋮</strong> มุมจอ → เลือก <strong>“เปิดในเบราว์เซอร์อื่น” (Safari / Chrome)</strong> ก่อน แล้วค่อยติดตั้งนะคะ</div>'
              : ''
          }
          <div class="card card-warm" style="margin:10px 0;">
            <strong>🍎 iPhone / iPad (Safari):</strong>
            <ol style="margin:6px 0 0;padding-left:20px;font-size:0.94rem;line-height:1.7;">
              <li>แตะปุ่ม <strong>แชร์</strong> (สี่เหลี่ยมมีลูกศรชี้ขึ้น)</li>
              <li>เลือก <strong>“เพิ่มไปยังหน้าจอโฮม”</strong> → กด <strong>เพิ่ม</strong></li>
            </ol>
          </div>
          <div class="card" style="margin:10px 0;">
            <strong>🤖 Android (Chrome):</strong>
            <ol style="margin:6px 0 0;padding-left:20px;font-size:0.94rem;line-height:1.7;">
              <li>แตะจุด <strong>⋮</strong> มุมขวาบน</li>
              <li>เลือก <strong>“ติดตั้งแอพ”</strong> หรือ <strong>“เพิ่มลงหน้าจอหลัก”</strong></li>
            </ol>
          </div>
          <div class="card" style="margin:10px 0;">
            <strong>💻 Mac (Safari / Chrome) &amp; 🖥️ Windows (Chrome / Edge):</strong>
            <ol style="margin:6px 0 0;padding-left:20px;font-size:0.94rem;line-height:1.7;">
              <li><strong>Safari บน Mac:</strong> เมนู <strong>File → Add to Dock…</strong></li>
              <li><strong>Chrome / Edge:</strong> กดไอคอน <strong>ติดตั้งแอพ</strong> ด้านขวาของช่องที่อยู่เว็บ</li>
            </ol>
          </div>
        `);
        document.getElementById('closeA2hsModal').onclick = closeModal;
      }
    };
  }

  const inlineDemoBtn = document.getElementById('toggleInlineDemoBtn');
  const inlineDemoBox = document.getElementById('inlineDemoContainer');
  const inlineDemoFrame = document.getElementById('inlineDemoIframe');
  if (inlineDemoBtn && inlineDemoBox && inlineDemoFrame) {
    inlineDemoBtn.onclick = () => {
      const opening = inlineDemoBox.style.display === 'none';
      if (opening) {
        if (!inlineDemoFrame.src) inlineDemoFrame.src = inlineDemoFrame.dataset.src;
        inlineDemoBox.style.display = 'block';
        inlineDemoBtn.textContent = '▲ ซ่อนคลิปสาธิต';
        inlineDemoBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        inlineDemoBox.style.display = 'none';
        inlineDemoBtn.textContent = '▶ เปิดเล่นคลิปสาธิตในหน้านี้';
      }
    };
  }

  const healthJump = document.getElementById('homeJumpHealthQaBtn');
  if (healthJump) {
    healthJump.onclick = () => {
      storiesSubTab = 'health_qa';
      setTab('stories');
    };
  }

  const toggleFeelBtn = document.getElementById('toggleAllFeelingsBtn');
  if (toggleFeelBtn) {
    toggleFeelBtn.onclick = () => {
      showAllFeelings = !showAllFeelings;
      render();
    };
  }
  const toggleAnnBtn = document.getElementById('toggleAllAnnBtn');
  if (toggleAnnBtn) {
    toggleAnnBtn.onclick = () => {
      showAllAnnouncements = !showAllAnnouncements;
      render();
    };
  }

  // Yearbook Feelings Wall interactions on Home Dashboard
  const writeFeelBtn = document.getElementById('writeMyFeelingBtn');
  if (writeFeelBtn) {
    writeFeelBtn.onclick = () => {
      const me = getActiveProfile(state);
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h3>💝 เขียนความรู้สึกลงหนังสือรุ่น &amp; ขึ้นแดชบอร์ดกลุ่มรวม</h3>
          <button class="icon-circle-btn" id="closeFeelModal">✕</button>
        </div>
        <p style="font-size:0.88rem;color:var(--ink-muted);">ฝากข้อความความสุข ความคิดถึง หรือกำลังใจถึงเพื่อน ฉ.ส. 35 ทั้ง 12 ห้อง ข้อความจะอัปเดตขึ้นแดชบอร์ดหน้าแรกทันที!</p>
        <form id="myFeelingForm" class="form-grid" style="margin-top:10px;">
          <div class="form-group">
            <label>อารมณ์ความรู้สึกวันนี้</label>
            <select class="input" id="flMood">
              <option value="🌸">🌸 คิดถึงเพื่อนวันวาน</option>
              <option value="💪">💪 ส่งกำลังใจให้กันวัยเก๋า</option>
              <option value="🎉">🎉 ตื่นเต้นรอเจอวันเลี้ยงรุ่น</option>
              <option value="🙏">🙏 ขอบคุณมิตรภาพ 35 ปี</option>
              <option value="✈️">✈️ พร้อมจัดทริปเที่ยวด้วยกัน</option>
            </select>
          </div>
          <div class="form-group">
            <label>ความรู้สึก / ข้อความให้กำลังใจเพื่อนรุ่น 35 *</label>
            <textarea class="input" id="flQuote" required placeholder="พิมพ์ความรู้สึกถึงเพื่อนๆ ทั้ง 12 ห้อง...">${esc(me.bioQuote || '')}</textarea>
          </div>
          <div class="btn-row" style="justify-content:flex-end;">
            <button type="button" class="btn btn-outline btn-sm" id="cancelFeelBtn">ยกเลิก</button>
            <button type="submit" class="btn btn-primary btn-sm">💝 อัปเดตขึ้นแดชบอร์ดทันที</button>
          </div>
        </form>
      `);
      document.getElementById('closeFeelModal').onclick = closeModal;
      document.getElementById('cancelFeelBtn').onclick = closeModal;
      document.getElementById('myFeelingForm').onsubmit = (e) => {
        e.preventDefault();
        me.feelingMood = document.getElementById('flMood').value;
        me.bioQuote = document.getElementById('flQuote').value.trim();
        // Move updated profile to front so everyone sees the newest feeling right away
        state.profiles = [me, ...state.profiles.filter((x) => x.id !== me.id)];
        persist();
        closeModal();
        render();
        celebrateBlossoms();
        showToast('อัปเดตความรู้สึกขึ้นแดชบอร์ดหนังสือรุ่นกลุ่มรวมแล้ว! 💝');
      };
    };
  }

  document.querySelectorAll('[data-dash-heart]').forEach((btn) => {
    btn.onclick = (ev) => {
      const p = state.profiles.find((x) => x.id === btn.dataset.dashHeart);
      if (!p) return;
      p.heartsCount = (p.heartsCount || 0) + 1;
      spawnHeartBurst(ev, '❤️');
      persist();
      render();
      showToast(`ส่งกำลังใจให้ “${p.nickname}” เรียบร้อย ❤️`);
    };
  });

  document.querySelectorAll('[data-dash-view-yb]').forEach((btn) => {
    btn.onclick = () => {
      const p = state.profiles.find((x) => x.id === btn.dataset.dashViewYb);
      if (!p) return;
      selectedRoomFilter = Number(p.roomId) || 'all';
      yearbookSearch = p.nickname;
      setTab('yearbook');
    };
  });

  document.querySelectorAll('[data-share-ann]').forEach((btn) => {
    btn.onclick = () => {
      const a = state.announcements.find((x) => x.id === btn.dataset.shareAnn);
      if (!a) return;
      const p = a.paymentInfo;
      const payText = p && (p.accountNo || p.promptpayId)
        ? `\n\n💳 ข้อมูลโอนเงิน:\n🏦 ${p.bankName || '-'}\n👤 ชื่อบัญชี: ${p.accountHolder || '-'}\n🔢 เลขบัญชี: ${p.accountNo || '-'}${p.promptpayId ? `\n📱 พร้อมเพย์: ${p.promptpayId}` : ''}${p.amount ? `\n💰 ยอดโอน: ${Number(p.amount).toLocaleString('th-TH')} บาท` : ''}`
        : '';
      copyText(`📣 ${a.title}\n\n${a.body}${payText}\n\n👉 เปิดเว็บแอป ฉ.ส. 35 (มี QR สแกนได้เลย): ${location.href.split('#')[0]}`, 'คัดลอกประกาศพร้อมข้อมูลบัญชีส่งเข้า LINE / Facebook แล้ว!');
    };
  });
  document.querySelectorAll('[data-edit-ann]').forEach((btn) => {
    btn.onclick = () => openAnnouncementEditor(editorApp(), btn.dataset.editAnn);
  });
  document.querySelectorAll('[data-del-ann]').forEach((btn) => {
    btn.onclick = () => askDeleteAnnouncement(editorApp(), btn.dataset.delAnn);
  });
  loadPics();
  bindPaymentAttachmentButtons();
  document.querySelectorAll('[data-email-ann]').forEach((btn) => {
    btn.onclick = () => {
      const a = state.announcements.find((x) => x.id === btn.dataset.emailAnn);
      if (a) openAnnouncementEmailModal(a);
    };
  });

  const homePostAnn = document.getElementById('homePostAnnBtn');
  if (homePostAnn) homePostAnn.onclick = () => openNewAnnouncementModal();

  bindLiveVideoButtons(newsContext, () => { renderGlobalBroadcast(); render(); });
  bindWelcomeSpotlight(newsContext());
  bindPinGuideBanner();
  bindPlkWeatherStrip({ esc, openModal, closeModal, venueMapUrl: getActiveEvent(state)?.venueMapUrl || '' });
  bindHomePhotoSpotlight(photoApp, () => { storiesSubTab = 'photos'; setTab('stories'); }, () => (newsContext().trusted ? openShareCard(newsContext) : openIdentityModal()));
  const nosSongs = document.getElementById('nosSongsBtn');
  if (nosSongs) nosSongs.onclick = () => { pollsSubTab = 'songs'; setTab('polls'); };
  document.querySelectorAll('[data-nos-prompt]').forEach((b) => {
    b.onclick = () => (canJoinActivities() ? openStoryModal(b.dataset.nosPrompt) : openIdentityModal());
  });
  bindGameHubCard({
    me: getActiveProfile(state),
    profiles: state.profiles,
    roomCode: (rid) => getRoomCode(state, rid),
    esc,
    openModal,
    closeModal,
    toast: showToast,
    openBingo: openNicknameGame
  });
  // Google Meet Hub Handlers
  const createMeetBtn = document.getElementById('homeCreateMeetBtn');
  if (createMeetBtn) createMeetBtn.onclick = () => openMeetEditorModal(null);

  document.querySelectorAll('[data-edit-meet]').forEach((btn) => {
    btn.onclick = () => {
      const mt = (state.meetings || []).find((x) => x.id === btn.dataset.editMeet);
      if (mt) openMeetEditorModal(mt);
    };
  });

  document.querySelectorAll('[data-rsvp-meet]').forEach((btn) => {
    btn.onclick = (ev) => {
      const mt = (state.meetings || []).find((x) => x.id === btn.dataset.rsvpMeet);
      const me = getActiveProfile(state);
      if (!mt) return;
      mt.attendeeIds = mt.attendeeIds || [];
      if (mt.attendeeIds.includes(me.id)) {
        mt.attendeeIds = mt.attendeeIds.filter((id) => id !== me.id);
        showToast('ยกเลิกการลงชื่อเข้าประชุมแล้ว');
      } else {
        mt.attendeeIds.push(me.id);
        spawnHeartBurst(ev, '📹');
        showToast('ลงชื่อเข้าประชุม Google Meet เรียบร้อยแล้ว!');
      }
      persist();
      render();
    };
  });

  document.querySelectorAll('[data-cal-meet]').forEach((btn) => {
    btn.onclick = () => {
      const mt = (state.meetings || []).find((x) => x.id === btn.dataset.calMeet);
      if (!mt) return;
      downloadIcsCalendarFile({
        buddhistYear: 'Meet',
        title: `📹 Google Meet: ${mt.title}`,
        themeName: mt.scopeLabel,
        eventDateIso: mt.dateIso,
        venueName: mt.meetUrl,
        feeMember: 0,
        venueMapUrl: mt.meetUrl
      });
      showToast('ดาวน์โหลดนัดประชุม Google Meet ลงปฏิทิน (.ics) พร้อมเตือนอัตโนมัติแล้ว!');
    };
  });

  document.querySelectorAll('[data-join-ann]').forEach((btn) => {
    btn.onclick = (ev) => {
      const a = state.announcements.find((x) => x.id === btn.dataset.joinAnn);
      const me = getActiveProfile(state);
      if (!a) return;
      a.participants = a.participants || [];
      if (a.participants.includes(me.id)) {
        a.participants = a.participants.filter((id) => id !== me.id);
        showToast('ยกเลิกการลงชื่อร่วมกิจกรรมแล้ว');
      } else {
        a.participants.push(me.id);
        spawnHeartBurst(ev, '🙌');
        showToast('ลงชื่อร่วมกิจกรรมเรียบร้อยแล้ว! เจอกันนะเพื่อน 🏫');
      }
      persist();
      render();
    };
  });

  document.querySelectorAll('.ann-comment-form').forEach((form) => {
    form.onsubmit = (e) => {
      e.preventDefault();
      const a = state.announcements.find((x) => x.id === form.dataset.annId);
      const inp = form.querySelector('input');
      const text = inp.value.trim();
      if (!a || !text) return;
      const me = getActiveProfile(state);
      a.comments = a.comments || [];
      a.comments.push({
        id: `ac-${Date.now()}`,
        authorName: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
        text,
        createdAt: 'เมื่อสักครู่'
      });
      persist();
      render();
      showToast('เพิ่มความคิดเห็นใต้ประกาศแล้ว!');
    };
  });

  const calBtn = document.getElementById('homeAddCalBtn');
  if (calBtn) calBtn.onclick = () => openCalendarQuickModal(getActiveEvent(state));

  startCountdown(getActiveEvent(state).eventDateIso);
}

function startCountdown(targetIso) {
  if (countdownInterval) clearInterval(countdownInterval);
  const update = () => {
    const dEl = document.getElementById('cdDays');
    if (!dEl) return;
    const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
    setDigits(dEl, String(Math.floor(diff / 86400000)));
    setDigits(document.getElementById('cdHours'), String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'));
    setDigits(document.getElementById('cdMins'), String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'));
    setDigits(document.getElementById('cdSecs'), String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'));
  };
  update();
  countdownInterval = setInterval(update, 1000);
}

// ============================================================================
// TAB 2: 12-ROOM DIGITAL YEARBOOK + ADD MEMBER TO ROOM + LINE GROUP + ROOM CHAT
// ============================================================================

function renderYearbook() {
  const me = getActiveProfile(state);
  const isAll = selectedRoomFilter === 'all';
  const activeRoom = !isAll ? state.rooms.find((r) => r.id === Number(selectedRoomFilter)) : null;
  const hasRoomAccess = activeRoom ? canAccessRoom(state, me, activeRoom.id) : true;
  const existingReq = activeRoom && !hasRoomAccess ? getRoomAccessRequest(state, me.id, activeRoom.id) : null;
  const canEditActiveRoom = activeRoom ? canManageRoom(me, activeRoom.id) : isPresident(me);

  const query = yearbookSearch.trim().toLowerCase();
  const visibleProfiles = state.profiles.filter((p) => {
    if (!canAccessRoom(state, me, p.roomId) && Number(p.roomId) !== 0 && p.id !== me.id) return false;
    if (!isAll && Number(p.roomId) !== Number(selectedRoomFilter)) return false;
    if (!p.isVerified && !canManageRoom(me, p.roomId) && p.id !== me.id) return false;
    if (!query) return true;
    const hay = `${p.nickname} ${p.maidenName} ${p.currentName} ${p.schoolAlias} ${p.province} ${p.occupation} ${getRoomCode(state, p.roomId)}`.toLowerCase();
    return hay.includes(query);
  });

  const roomReps = activeRoom ? getRoomReps(state, activeRoom.id) : [];
  const activeRoomCount = activeRoom
    ? state.profiles.filter((p) => Number(p.roomId) === activeRoom.id).length
    : state.profiles.length;

  const unknownRoomProfiles = state.profiles.filter((p) => Number(p.roomId) === 0 && (p.isVerified || isPresident(me) || p.id === me.id));

  return `
    <section class="view-section">
      <div class="section-head" style="margin-top:4px;">
        <div>
          <h2 class="section-title">${titleIcon('book')}<span>หนังสือรุ่นของเรา</span></h2>
          <p class="section-sub">เห็นเฉพาะเพื่อนในห้องตัวเอง อยากดูห้องอื่นขออนุญาตกรรมการได้</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-outline btn-sm" id="ybOnboardForgotBtn">จำห้องไม่ได้</button>
          <button class="btn btn-primary btn-sm" id="addFriendCardBtn">
            ${activeRoom && hasRoomAccess ? `➕ เพิ่มเพื่อน ${activeRoom.code}` : `➕ เพิ่มเพื่อน ${getRoomCode(state, me.roomId)}`}
          </button>
        </div>
      </div>

      ${
        unknownRoomProfiles.length
          ? `<div class="card card-warm" style="border-color:var(--coral);">
               <h3 style="font-size:1.05rem;color:var(--coral);margin-bottom:8px;">🔍 เพื่อนที่กด “จำห้องไม่ได้” (${unknownRoomProfiles.length} คน) — ช่วยกันดูหน่อยว่าอยู่ห้องไหน!</h3>
               <div style="display:flex;flex-direction:column;gap:8px;">
                 ${unknownRoomProfiles
                   .map(
                     (u) => `
                   <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:var(--surface);padding:10px 12px;border-radius:12px;border:1px solid var(--border);">
                     <div>
                       <strong>${esc(u.nickname)}</strong> (${esc(u.maidenName)}) ${isPresident(me) ? `• 📞 ${esc(u.phone || '-')} • LINE: ${esc(u.lineId || '-')}` : ''}
                     </div>
                     <div style="display:${isPresident(me) ? 'flex' : 'none'};gap:6px;align-items:center;">
                       <select class="input" data-assign-room-sel="${u.id}" style="min-height:36px;padding:4px 8px;width:110px;">
                         ${state.rooms.map((r) => `<option value="${r.id}">${r.code}</option>`).join('')}
                       </select>
                       <button class="btn btn-navy btn-sm" data-assign-room-btn="${u.id}" style="min-height:36px;">ย้ายเข้าห้อง</button>
                     </div>
                   </div>`
                   )
                   .join('')}
               </div>
             </div>`
          : ''
      }

      <!-- 12-Room Pills (Shows Lock Icon 🔒 on other rooms without Admin approval) -->
      <div class="room-pills" role="tablist" aria-label="เลือกห้องเรียน">
        <button class="room-pill ${isAll ? 'active' : ''}" data-room-select="all">🏫 ห้องที่ฉันเข้าได้</button>
        ${state.rooms
          .map((r) => {
            const cnt = state.profiles.filter((p) => Number(p.roomId) === r.id).length;
            const unlocked = canAccessRoom(state, me, r.id);
            return `<button class="room-pill ${Number(selectedRoomFilter) === r.id ? 'active' : ''}" data-room-select="${r.id}">${unlocked ? '' : '🔒 '}${r.code} (${cnt})</button>`;
          })
          .join('')}
      </div>

      ${
        activeRoom && !hasRoomAccess
          ? `
        <!-- LOCKED CROSS-ROOM GATE (Must Request Admin Permission; Free to Chat in Whole-Class Chat!) -->
        <div class="card card-warm" style="text-align:center;padding:34px 22px;margin-top:14px;border:2px solid var(--coral);">
          <div style="font-size:2.8rem;margin-bottom:8px;">🔒</div>
          <span class="badge-soft badge-coral" style="margin-bottom:10px;">พื้นที่เฉพาะสมาชิกห้อง ${activeRoom.code}</span>
          <h3 style="font-size:1.32rem;margin-bottom:8px;">ห้องอื่นไม่สามารถเข้าดูภายในห้อง ${activeRoom.code} ได้โดยตรง</h3>
          <p style="color:var(--ink-muted);max-width:560px;margin:0 auto 12px;">
            เพื่อความเป็นส่วนตัวของเพื่อนแต่ละห้อง เฉพาะสมาชิก <strong>${activeRoom.code}</strong>, ตัวแทนห้อง (<strong>${roomReps.length ? roomReps.map((r) => esc(r.nickname)).join(', ') : 'รอแต่งตั้ง'}</strong>) และประธานรุ่นเท่านั้นที่เข้าดูรายชื่อ กลุ่ม LINE และแชทในห้องนี้ได้ครับ
          </p>
          ${
            existingReq?.status === 'pending'
              ? `<div class="badge-soft" style="background:#FFF3CD;color:#856404;padding:10px 18px;font-size:0.94rem;margin-bottom:16px;">⏳ ส่งคำขอเข้าห้อง ${activeRoom.code} ถึงแอดมิน (ประธานรุ่น) แล้ว — รอการอนุมัติครับ</div>`
              : existingReq?.status === 'rejected'
              ? `<div class="badge-soft badge-coral" style="padding:10px 18px;font-size:0.92rem;margin-bottom:16px;">❌ คำขอเข้าห้อง ${activeRoom.code} ไม่ได้รับการอนุมัติจากแอดมิน</div>`
              : `
                <form id="requestRoomAccessForm" style="max-width:460px;margin:14px auto 18px;display:flex;flex-direction:column;gap:10px;">
                  <input type="text" id="rarReasonInput" class="input" placeholder="ระบุเหตุผลสั้นๆ ถึงแอดมิน (เช่น ขอแวะทักทายเพื่อนเก่า ม.ต้น)" required />
                  <button type="submit" class="btn btn-primary">📩 ขออนุญาตแอดมิน (ประธานรุ่น) เข้าเยี่ยมห้อง ${activeRoom.code}</button>
                </form>
              `
          }
          <div class="btn-row" style="justify-content:center;padding-top:12px;border-top:1px dashed var(--border);">
            <button type="button" class="btn btn-navy btn-sm" id="lockedGoGlobalChatBtn">💬 ไปคุยกับเพื่อนทุกห้องใน “แชทรวมทั้งรุ่น 12 ห้อง”</button>
            <button type="button" class="btn btn-outline btn-sm" id="lockedGoMyRoomBtn">🏠 กลับเข้าห้องของฉัน (${getRoomCode(state, me.roomId)})</button>
          </div>
        </div>
      `
          : `
      <!-- Search -->
      <div class="card" style="padding:12px 14px;margin-top:8px;">
        <input type="search" id="yearbookSearchInput" class="input" value="${esc(yearbookSearch)}"
          placeholder="ค้นหาชื่อเล่น ฉายา จังหวัด อาชีพ" />
      </div>

      <!-- Dedicated Room Hub -->
      ${
        activeRoom
          ? `
        <div class="room-hub-banner">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="flex-shrink:0;border-radius:50%;padding:3px;background:#FFFFFF;box-shadow:0 6px 18px rgba(0,0,0,0.28);">
                ${renderRoomStudentAvatarSvg(activeRoom.id, 74)}
              </div>
              <div>
                <span class="badge-gold">🏠 ห้อง ${activeRoom.code} • สมาชิก ${activeRoomCount} คน</span>
                <h3 style="font-size:1.32rem;margin-bottom:4px;">${esc(activeRoom.motto)}</h3>
                <p style="color:#DCE7FF;font-size:0.9rem;margin:0;">
                  ตัวแทนห้อง <strong>${roomReps.length ? roomReps.map((r) => esc(r.nickname)).join(', ') : 'รอประธานรุ่นแต่งตั้ง'}</strong>
                </p>
              </div>
            </div>
            <div class="btn-row">
              ${
                activeRoom.lineGroupUrl
                  ? `<a href="${esc(activeRoom.lineGroupUrl)}" target="_blank" rel="noopener" class="btn btn-line btn-sm">💬 เข้ากลุ่ม LINE ${activeRoom.code}</a>
                     <button type="button" class="btn btn-gold btn-sm" id="showRoomLineQrBtn">📱 QR กลุ่ม LINE</button>`
                  : `<span class="badge-soft" style="background:rgba(255,255,255,0.18);color:#FFF;">รอตัวแทนห้องใส่ลิงก์กลุ่ม LINE</span>`
              }
            </div>
          </div>

          ${more('room-tools', 'เครื่องมือของห้อง', `<div class="btn-row tools">
              ${
                canEditActiveRoom
                  ? `<button type="button" class="btn btn-primary btn-sm" id="hubAddMemberToRoomBtn">➕ เพิ่มเพื่อน</button>`
                  : ''
              }
            ${
              canEditActiveRoom
                ? `<button type="button" class="btn btn-gold btn-sm" id="editRoomLineBtn">✏️ แก้ลิงก์กลุ่ม LINE</button>
                   <button type="button" class="btn btn-outline btn-sm" id="copyRoomSummaryBtn" style="background:#FFF;">📋 สรุปส่ง LINE</button>`
                : `<span style="font-size:0.84rem;color:#DCE7FF;">🔒 การตั้งค่ากลุ่ม LINE และส่งสรุปรวมห้องสงวนสิทธิ์เฉพาะตัวแทนห้อง ${activeRoom.code}</span>`
            }
            <button type="button" class="btn btn-outline btn-sm" id="copyRoomInviteBtn" style="background:#FFF;">🔗 ลิงก์ชวนเพื่อน</button>
            <button type="button" class="btn btn-outline btn-sm" id="jumpRoomStoriesBtn" style="background:#FFF;">📖 เรื่องเล่าของห้อง</button>
          </div>`)}
        </div>

        <!-- Classroom Photo Gallery Strip (Click any classmate photo to zoom!) -->
        <div class="card" style="padding:14px 16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h3 style="font-size:1.06rem;">🖼️ เพื่อนห้อง ${activeRoom.code}</h3>
            <span class="badge-soft badge-navy">${visibleProfiles.length} คน</span>
          </div>
          <div class="story-rings-strip" style="margin-bottom:0;padding-bottom:4px;">
            ${visibleProfiles
              .map(
                (m) => `
              <button type="button" class="story-ring-item" data-zoom-member="${m.id}" title="ดูภาพของ ${esc(m.nickname)}">
                <div class="member-thumb member-thumb-strip" style="${memberThumbStyle(96, 128)}background:${m.photoNowUrl ? '#EAF0FB' : m.avatarTone || '#123370'};">
                  ${
                    m.photoNowUrl
                      ? `<img src="${m.photoNowUrl}" alt="${esc(m.nickname)}" style="${WHOLE_PHOTO_STYLE}" />`
                      : `<span>${esc((m.nickname || '?').slice(0, 2))}</span>`
                  }
                </div>
                <span style="font-family:var(--font-display);font-size:0.78rem;font-weight:600;max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(m.nickname)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <!-- แชทสดของห้อง (js/live-chat.js) -->
        <div style="margin-bottom:18px;">${renderRoomTile(activeRoom.id)}</div>
      `
          : ''
      }

      <!-- Yearbook Cards -->
      <div class="yearbook-grid">
        ${
          visibleProfiles.length
            ? visibleProfiles.map((p) => renderYearbookCard(p, me)).join('')
            : `<div class="card" style="grid-column:1/-1;text-align:center;padding:30px;">
                 <h3>ยังไม่มีรายชื่อเพื่อนที่ตรงกับคำค้นหา</h3>
                 <p style="color:var(--ink-muted);">กดปุ่ม “เพิ่มสมาชิกเข้าห้อง” ด้านบนเพื่อเริ่มบันทึกเพื่อนร่วมห้องกันเลย!</p>
               </div>`
        }
      </div>
      `
      }
    </section>
  `;
}

function renderYearbookCard(p, me) {
  const roomCode = getRoomCode(state, p.roomId);
  const canSeePrivate = p.id === me.id || canManageRoom(me, p.roomId);
  const canEdit = p.id === me.id || canManageRoom(me, p.roomId);
  const reg = getRegistrationFor(state, p.id);
  const roleBadge =
    p.role === 'president'
      ? '<span class="badge-soft badge-navy">👑 ประธานรุ่น</span>'
      : p.role === 'room_rep'
      ? '<span class="badge-soft badge-green">🤝 ตัวแทนห้อง</span>'
      : '';
  const expertBadge = p.expertBadge ? `<span class="badge-soft badge-green">${esc(p.expertBadge)}</span>` : '';
  const rsvpBadge = reg?.rsvpStatus === 'going' ? '<span class="badge-soft badge-coral">🎟️ ไปเลี้ยงรุ่น</span>' : '';
  const initials = (p.nickname || '?').slice(0, 2);

  return `
    <article class="yb-card">
      <div class="yb-card-ribbon"></div>
      <div class="yb-card-body">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="badge-soft">${roomCode}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${!p.isVerified ? '<span class="badge-soft badge-coral">⏳ รอยืนยัน</span>' : !IS_DEMO && canManageRoom(me, p.roomId) && p.role !== 'president' ? '<span class="badge-soft badge-green">✅ ยืนยันแล้ว</span>' : ''}
            ${roleBadge}
            ${expertBadge}
            ${rsvpBadge}
          </div>
        </div>

        <div class="yb-photo-stage${p.photoNowUrl || p.photoThenUrl ? ' has-photo' : ''}" data-flip-card="${p.id}" role="button" tabindex="0">
          <div class="yb-photo-flipper">
            <div class="yb-photo-face" style="background:linear-gradient(135deg,#FFFFFF 0%,#EAF0FB 100%);">
              ${
                p.photoNowUrl
                  ? `<img src="${p.photoNowUrl}" alt="รูปปัจจุบัน ${esc(p.nickname)}" />`
                  : `<div class="yb-avatar-circle" style="background:${p.avatarTone || '#123370'};">${esc(initials)}</div>
                     <strong style="color:var(--navy);font-family:var(--font-display);font-size:1.1rem;">${esc(p.nickname)} (${roomCode})</strong>`
              }
              <span class="yb-photo-tag">🔄 แตะพลิกดูปี 2535</span>
            </div>
            <div class="yb-photo-face yb-photo-back" style="background:linear-gradient(135deg,#123370 0%,#1E4A99 100%);color:#FFF;">
              ${
                p.photoThenUrl
                  ? `<img src="${p.photoThenUrl}" alt="รูปสมัยเรียน ฉ.ส. ${esc(p.nickname)}" />`
                  : `<div class="yb-avatar-circle" style="background:#D62828;border-color:#FFF;">2535</div>
                     <strong style="color:#FFF;font-family:var(--font-display);">ความทรงจำสมัยเรียน ฉ.ส.</strong>
                     <span style="font-size:0.82rem;color:#DCE7FF;">ฉายา: “${esc(p.schoolAlias || 'เพื่อนรักรุ่น 35')}”</span>`
              }
              <span class="yb-photo-tag">📸 วันวาน 2535</span>
            </div>
          </div>
        </div>

        <div>
          <h3 style="font-size:1.3rem;" data-open-profile="${p.id}" title="แตะดูโปรไฟล์และฝากข้อความ">“${esc(p.nickname)}”</h3>
          <div style="font-weight:600;color:var(--ink);">${esc(p.currentName || p.maidenName)}</div>
          ${
            p.maidenName && p.currentName && p.maidenName !== p.currentName
              ? `<div style="font-size:0.84rem;color:var(--ink-muted);">ชื่อเดิมสมัยเรียน: ${esc(p.maidenName)}</div>`
              : ''
          }
          ${p.schoolAlias ? `<div style="font-size:0.85rem;color:var(--coral);margin-top:2px;">✨ ฉายาสมัยเรียน: ${esc(p.schoolAlias)}</div>` : ''}
        </div>

        <div class="yb-meta-list">
          <div>📍 <strong>อยู่ที่:</strong> ${esc(p.province || '-')}</div>
          <div>💼 <strong>ปัจจุบัน:</strong> ${esc(p.occupation || '-')}</div>
        </div>
        ${hasShop(state, p.id) ? '<button type="button" class="btn btn-gold btn-sm" data-go-shops>🛍️ ดูร้านของเพื่อนคนนี้</button>' : ''}

        ${p.bioQuote ? `<div class="yb-quote-box">“${esc(p.bioQuote)}”</div>` : ''}

        <div class="btn-row" style="margin-top:auto;padding-top:6px;">
          ${
            (p.showPhone || canSeePrivate) && p.phone
              ? `<a href="tel:${esc(p.phone.replace(/[^0-9+]/g, ''))}" class="btn btn-outline btn-sm">📞 ${esc(p.phone)}</a>`
              : `<span class="badge-soft" style="font-size:0.78rem;">🔒 ซ่อนเบอร์โทร (PDPA)</span>`
          }
          ${
            (p.showLine || canSeePrivate) && p.lineId
              ? `<button type="button" class="btn btn-line btn-sm" data-copy-line="${esc(p.lineId)}">💬 LINE: ${esc(p.lineId)}</button>`
              : ''
          }
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:10px;border-top:1px solid var(--border);flex-wrap:wrap;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" data-heart-profile="${p.id}">❤️ ${p.heartsCount || 0}</button>
            <button type="button" class="btn btn-gold btn-sm" data-open-profile="${p.id}">📌 โพสต์อิท / โน้ตลับ</button>
            ${(p.friendshipNotes || []).length ? `<button type="button" class="btn btn-outline btn-sm" data-write-note="${p.id}">📖 เฟรนด์ชิปเดิม (${p.friendshipNotes.length})</button>` : ''}
          </div>
          <div style="display:flex;margin-left:auto;">
          ${canEdit ? `<button type="button" class="btn btn-ghost btn-sm" data-edit-profile="${p.id}">✏️ แก้ไข</button>` : ''}
          ${isPresident(getActiveProfile(state)) && canRemove(p) ? `<button type="button" class="btn btn-ghost btn-sm" data-remove-profile="${p.id}" aria-label="ลบ ${esc(p.nickname)}" style="color:#B3261E;">🗑️ ลบ</button>` : ''}
          </div>
        </div>
      </div>
    </article>
  `;
}

function bindYearbookEvents() {
  document.querySelectorAll('[data-go-shops]').forEach((b) => (b.onclick = goShops));
  document.querySelectorAll('[data-room-select]').forEach((btn) => {
    btn.onclick = () => {
      selectedRoomFilter = btn.dataset.roomSelect === 'all' ? 'all' : Number(btn.dataset.roomSelect);
      render();
    };
  });

  const search = document.getElementById('yearbookSearchInput');
  if (search) {
    search.oninput = (e) => {
      yearbookSearch = e.target.value;
      render();
      const el = document.getElementById('yearbookSearchInput');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    };
  }

  const lockedRoom = selectedRoomFilter !== 'all';
  const defaultRm = lockedRoom ? Number(selectedRoomFilter) : getActiveProfile(state).roomId;
  document.getElementById('addFriendCardBtn').onclick = () => openProfileEditorModal(null, defaultRm, lockedRoom);
  const ybOnboard = document.getElementById('ybOnboardForgotBtn');
  if (ybOnboard) ybOnboard.onclick = () => openOnboardingModal();

  document.querySelectorAll('[data-assign-room-btn]').forEach((btn) => {
    btn.onclick = () => {
      const uid = btn.dataset.assignRoomBtn;
      const sel = document.querySelector(`[data-assign-room-sel="${uid}"]`);
      const p = state.profiles.find((x) => x.id === uid);
      if (!p || !sel) return;
      p.roomId = Number(sel.value);
      p.isVerified = true;
      p.foundAtMs = Date.now();
      persist();
      selectedRoomFilter = p.roomId;
      render();
      showToast(`ย้ายเพื่อน “${p.nickname}” เข้าห้อง ${getRoomCode(state, p.roomId)} และอัปเดตสถิติแล้ว!`);
    };
  });

  const hubAdd = document.getElementById('hubAddMemberToRoomBtn');
  if (hubAdd) hubAdd.onclick = () => openProfileEditorModal(null, defaultRm, true);

  document.querySelectorAll('[data-flip-card]').forEach((s) => (s.onclick = () => s.classList.toggle('flipped')));
  document.querySelectorAll('[data-zoom-member]').forEach((btn) => {
    btn.onclick = () => {
      const m = state.profiles.find((x) => x.id === btn.dataset.zoomMember);
      if (!m) return;
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3>📸 ภาพเพื่อนห้อง ${getRoomCode(state, m.roomId)} — “${esc(m.nickname)}”</h3>
          <button class="icon-circle-btn" id="closeZoomMem">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:14px;">
          <div style="text-align:center;background:var(--cream);padding:12px;border-radius:14px;border:1px solid var(--border);">
            <div style="font-size:0.82rem;font-weight:700;color:var(--navy);margin-bottom:8px;">📸 ภาพปัจจุบัน</div>
            ${
              m.photoNowUrl
                ? `<img src="${m.photoNowUrl}" alt="${esc(m.nickname)}" class="member-photo-full" style="display:block;max-width:100%;max-height:60vh;margin:0 auto;" />`
                : `<div class="yb-avatar-circle" style="background:${m.avatarTone || '#123370'};margin:24px auto;width:96px;height:96px;font-size:2rem;">${esc((m.nickname || '?').slice(0, 2))}</div><div style="font-size:0.82rem;color:var(--ink-muted);">ยังไม่ได้อัปโหลดภาพปัจจุบัน</div>`
            }
          </div>
          <div style="text-align:center;background:var(--cream);padding:12px;border-radius:14px;border:1px solid var(--border);">
            <div style="font-size:0.82rem;font-weight:700;color:var(--coral);margin-bottom:8px;">🎞️ ภาพวันวานสมัยเรียน ฉ.ส.</div>
            ${
              m.photoThenUrl
                ? `<img src="${m.photoThenUrl}" alt="${esc(m.nickname)} 2535" class="member-photo-full" style="display:block;max-width:100%;max-height:60vh;margin:0 auto;" />`
                : `<div class="yb-avatar-circle" style="background:#D62828;margin:24px auto;width:96px;height:96px;font-size:1.5rem;">2535</div><div style="font-size:0.82rem;color:var(--ink-muted);">ฉายา: ${esc(m.schoolAlias || 'เพื่อนรุ่น 35')}</div>`
            }
          </div>
        </div>
        <div style="font-size:0.94rem;margin-bottom:10px;">
          <strong>${esc(m.currentName || m.maidenName)}</strong> (ชื่อเดิม: ${esc(m.maidenName)})<br/>
          📍 ${esc(m.province || '-')} • 💼 ${esc(m.occupation || '-')}
        </div>
        ${m.bioQuote ? `<div class="yb-quote-box">“${esc(m.bioQuote)}”</div>` : ''}
      `);
      document.getElementById('closeZoomMem').onclick = closeModal;
    };
  });
  document.querySelectorAll('[data-copy-line]').forEach((b) => {
    b.onclick = () => copyText(b.dataset.copyLine, `คัดลอก LINE ID “${b.dataset.copyLine}” แล้ว!`);
  });
  document.querySelectorAll('[data-heart-profile]').forEach((b) => {
    b.onclick = (ev) => {
      const p = state.profiles.find((x) => x.id === b.dataset.heartProfile);
      if (!p) return;
      p.heartsCount = (p.heartsCount || 0) + 1;
      spawnHeartBurst(ev, '❤️');
      persist();
      render();
      showToast(`ส่งหัวใจคิดถึงให้ “${p.nickname}” แล้ว ❤️`);
    };
  });
  document.querySelectorAll('[data-write-note]').forEach((b) => {
    b.onclick = () => openFriendshipNoteModal(b.dataset.writeNote);
  });
  document.querySelectorAll('[data-remove-profile]').forEach((b) => {
    b.onclick = () => openRemoveConfirmModal([b.dataset.removeProfile]);
  });
  document.querySelectorAll('[data-edit-profile]').forEach((b) => {
    b.onclick = () => {
      const p = state.profiles.find((x) => x.id === b.dataset.editProfile);
      if (p) openProfileEditorModal(p, p.roomId, false);
    };
  });

  const activeRoom = selectedRoomFilter !== 'all' ? state.rooms.find((r) => r.id === Number(selectedRoomFilter)) : null;
  const me = getActiveProfile(state);

  const reqForm = document.getElementById('requestRoomAccessForm');
  if (reqForm && activeRoom) {
    reqForm.onsubmit = (e) => {
      e.preventDefault();
      const reason = document.getElementById('rarReasonInput').value.trim();
      state.roomAccessRequests = state.roomAccessRequests || [];
      state.roomAccessRequests = state.roomAccessRequests.filter(
        (x) => !(x.profileId === me.id && Number(x.targetRoomId) === activeRoom.id)
      );
      state.roomAccessRequests.unshift({
        id: `rar-${Date.now()}`,
        profileId: me.id,
        targetRoomId: activeRoom.id,
        reason,
        status: 'pending',
        requestedAt: 'เมื่อสักครู่'
      });
      persist();
      render();
      showToast(`ส่งคำขออนุญาตเข้าห้อง ${activeRoom.code} ถึงแอดมิน (ประธานรุ่น) เรียบร้อยแล้ว! 📩`);
    };
  }
  const goGlobal = document.getElementById('lockedGoGlobalChatBtn');
  if (goGlobal) {
    goGlobal.onclick = () => {
      storiesSubTab = 'global_chat';
      setTab('stories');
    };
  }
  const goMyRoom = document.getElementById('lockedGoMyRoomBtn');
  if (goMyRoom) {
    goMyRoom.onclick = () => {
      selectedRoomFilter = Number(me.roomId) || 1;
      render();
    };
  }

  if (activeRoom && canAccessRoom(state, me, activeRoom.id)) {
    const qrBtn = document.getElementById('showRoomLineQrBtn');
    if (qrBtn) {
      qrBtn.onclick = () => {
        openModal(`
          <div style="text-align:center;">
            <span class="badge-soft badge-green">กลุ่ม LINE ประจำห้อง ${activeRoom.code}</span>
            <h3 style="margin:8px 0 4px;">${esc(activeRoom.lineGroupName || `กลุ่ม LINE ${activeRoom.code}`)}</h3>
            <p style="font-size:0.9rem;color:var(--ink-muted);">ให้เพื่อนใช้แอป LINE สแกน QR นี้เพื่อเข้ากลุ่มห้อง ${activeRoom.code} ได้ทันที</p>
            <div class="qr-frame" style="margin:12px auto;">${renderQrSvg(activeRoom.lineGroupUrl, 5, 3)}</div>
            <div class="btn-row" style="justify-content:center;margin-top:14px;">
              <a href="${esc(activeRoom.lineGroupUrl)}" target="_blank" rel="noopener" class="btn btn-line btn-sm">เปิดใน LINE</a>
              <button class="btn btn-outline btn-sm" id="copyLineUrlModalBtn">คัดลอกลิงก์</button>
              <button class="btn btn-navy btn-sm" id="closeQrModalBtn">ปิด</button>
            </div>
          </div>
        `);
        document.getElementById('copyLineUrlModalBtn').onclick = () => copyText(activeRoom.lineGroupUrl, 'คัดลอกลิงก์กลุ่ม LINE แล้ว!');
        document.getElementById('closeQrModalBtn').onclick = closeModal;
      };
    }

    const editLineBtn = document.getElementById('editRoomLineBtn');
    if (editLineBtn) editLineBtn.onclick = () => openRoomLineEditorModal(activeRoom);

    const copySumBtn = document.getElementById('copyRoomSummaryBtn');
    if (copySumBtn) {
      copySumBtn.onclick = () => copyText(buildLineRoomSummaryText(state, activeRoom.id), `คัดลอกสรุปรายชื่อ ${activeRoom.code} ส่งเข้า LINE แล้ว!`);
    }

    const copyInvBtn = document.getElementById('copyRoomInviteBtn');
    if (copyInvBtn) {
      copyInvBtn.onclick = () => {
        copyText(
          `🌸 ชวนเพื่อน ฉ.ส. 35 ห้อง ${activeRoom.code} เข้าบ้านกลางรุ่นเรา!\nมาเพิ่มชื่อในห้อง โหวตสถานที่จัดงาน และเข้ากลุ่ม LINE ห้องกันนะ\n${location.href.split('#')[0]}#room-${activeRoom.id}`,
          `คัดลอกข้อความชวนเพื่อน ${activeRoom.code} แล้ว!`
        );
      };
    }

    const jumpStories = document.getElementById('jumpRoomStoriesBtn');
    if (jumpStories) {
      jumpStories.onclick = () => {
        storiesSubTab = 'stories';
        storyRoomFilter = String(activeRoom.id);
        setTab('stories');
      };
    }
  }
}

// ============================================================================
// TAB 3: STORIES (PER ROOM & ALL) + WHOLE-CLASS CHAT (แชทรวมทั้งรุ่น 12 ห้อง)
// ============================================================================

/** คำตอบกลับเก็บเป็นรายการในเรื่องเล่าของห้องเดียวกัน เรียงเก่าไปใหม่ */
function renderStoryReplies(story, me, canModerate) {
  const replies = state.stories.filter((x) => x.replyTo === story.id).reverse();
  return `
    <div style="margin-top:12px;display:flex;flex-direction:column;gap:8px;">
      ${replies
        .map(
          (x) => `<div style="padding:8px 12px;border-radius:12px;background:var(--cream);border:1px solid var(--border);overflow-wrap:anywhere;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><strong style="color:var(--navy);">${esc(x.authorName)}</strong>
            ${canModerate || x.authorId === me.id ? `<button type="button" class="btn btn-outline btn-sm" data-del-story="${x.id}" style="min-height:32px;padding:2px 10px;">ลบ</button>` : ''}</div>
            <p style="margin:0;">${esc(x.body)}</p>
          </div>`
        )
        .join('')}
      ${
        canJoinActivities()
          ? `<form data-reply-story="${story.id}" style="display:flex;gap:8px;flex-wrap:wrap;">
               <input type="text" class="input" maxlength="500" required aria-label="ตอบกลับเรื่องนี้" placeholder="คุยต่อกับเพื่อน..." style="flex:1 1 180px;min-width:0;min-height:44px;" />
               <button type="submit" class="btn btn-navy btn-sm">ตอบกลับ</button>
             </form>`
          : ''
      }
    </div>`;
}

function openStoryModal(prompt = '') {
  if (!canJoinActivities()) return showToast('ลงทะเบียนและรอกรรมการยืนยันก่อน จึงจะเล่าเรื่องได้ค่ะ');
  const me = getActiveProfile(state);
  if (me.id === 'guest') return openIdentityModal(() => openStoryModal(prompt));
  let tempStoryImg = '';
  openModal(`
    <h3>✍️ โพสต์เรื่องเล่าสู่กันฟัง (เก็บความทรงจำ ฉ.ส. 35)</h3>
    <form id="postStoryForm" class="form-grid" style="margin-top:12px;">
      <div class="form-group">
        <label>โพสต์ลงห้องไหน?</label>
        <select class="input" id="stRoom">
          <option value="0">✨ รวมทั้งรุ่น เห็นทุกห้อง</option>
          ${state.rooms
            .filter((r) => canAccessRoom(state, me, r.id))
            .map((r) => `<option value="${r.id}">เฉพาะห้อง ${r.code}</option>`)
            .join('')}
        </select>
      </div>
      <div class="form-group">
        <label>เลือกแท็กความหลัง</label>
        <select class="input" id="stTag">
          <option value="#รูปเก่าเล่าใหม่">#รูปเก่าเล่าใหม่</option>
          <option value="#ครูที่คิดถึง">#ครูที่คิดถึง</option>
          <option value="#ความลับม6">#ความลับม6</option>
          <option value="#วีรกรรมหลังห้อง">#วีรกรรมหลังห้อง</option>
        </select>
      </div>
      <div class="form-group"><label>หัวข้อเรื่องเล่า *</label><input class="input" id="stTitle" required value="${esc(prompt)}" placeholder="เช่น จำได้ไหมวันสอบปลายภาคปี 35..." /></div>
      <div class="form-group"><label>เนื้อหาเรื่องเล่า *</label><textarea class="input" id="stBody" required placeholder="เล่าสู่กันฟังแบบเป็นกันเองเลยเพื่อน..."></textarea></div>
      <div class="form-group">
        <label>📸 แนบรูปภาพประกอบ (ไม่บังคับ • ย่ออัตโนมัติ &lt;150KB)</label>
        <input type="file" accept="image/*" id="stPhotoFile" class="input" style="padding:8px;" />
        <small id="stPhotoInfo" style="color:var(--green);"></small>
      </div>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelStBtn">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm">🌸 โพสต์เรื่องเล่าทันที</button>
      </div>
    </form>
  `);
  document.getElementById('cancelStBtn').onclick = closeModal;
  document.getElementById('stPhotoFile').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await compressImageFile(f, 900, 0.7);
    tempStoryImg = res.dataUrl;
    document.getElementById('stPhotoInfo').textContent = `ย่อรูปสำเร็จ (${res.approxKb} KB) ✓`;
  };
  document.getElementById('postStoryForm').onsubmit = (e) => {
    e.preventDefault();
    state.stories.unshift({
      id: `st-${Date.now()}`,
      roomId: Number(document.getElementById('stRoom').value),
      authorId: me.id,
      authorName: me.id === 'guest' ? me.nickname : `${me.nickname} (${getRoomCode(state, me.roomId)})`,
      tag: document.getElementById('stTag').value,
      title: document.getElementById('stTitle').value.trim(),
      body: document.getElementById('stBody').value.trim(),
      photoUrl: tempStoryImg,
      reactions: { heart: 1, laugh: 0, fire: 0, teacher: 0 },
      createdAt: formatThaiDateTime(new Date().toISOString())
    });
    persist();
    closeModal();
    render();
    showToast('โพสต์เรื่องเล่าสู่กันฟังเรียบร้อยแล้ว!');
  };
}

const photoApp = {
  esc, openModal, closeModal, showToast, render,
  myName: () => {
    const me = getActiveProfile(state);
    return `${me.nickname} (${getRoomCode(state, me.roomId)})`;
  }
};

function renderStoriesAndChat() {
  const me = getActiveProfile(state);
  const canModerate = isPresident(me) || isDemoRep(me);

  const ownStories = state.stories.filter((s) => !s.questionId && !s.replyTo); // คำตอบของคำถามชวนคุยแสดงที่หน้าแรก
  const visibleStories = ownStories.filter((s) => {
    if (storyRoomFilter === 'all') return true;
    return String(s.roomId) === String(storyRoomFilter);
  });

  return `
    <section class="view-section">
      <div class="section-head" style="margin-top:4px;">
        <div>
          <h2 class="section-title">${titleIcon('chat')}<span>คุยกันทั้งรุ่น</span></h2>
          <p class="section-sub">ทักปุ๊บเห็นปั๊บ คุยสดได้ทั้งห้องรวมและห้องของเรา</p>
        </div>
      </div>

      ${lostRoomBanner({ compact: true })}

      <!-- 3 Large Gen-X Sub-Tabs: Stories | Global Chat | Doctor & Nurse Health Q&A -->
      <div class="subtab-bar">
        <button class="subtab-btn ${storiesSubTab === 'global_chat' ? 'active' : ''}" id="subGlobalChatBtn">${icon('chat', 20)}<span>แชทสด</span></button>
        <button class="subtab-btn ${storiesSubTab === 'stories' ? 'active' : ''}" id="subStoriesBtn">${icon('book', 20)}<span>เรื่องเล่า (${ownStories.length})</span></button>
        <button class="subtab-btn ${storiesSubTab === 'photos' ? 'active' : ''}" id="subPhotosBtn">${icon('camera', 20)}<span>อวดภาพ</span></button>
        <button class="subtab-btn ${storiesSubTab === 'health_qa' ? 'active' : ''}" id="subHealthQaBtn">${icon('leaf', 20)}<span>วัยเรา (${(state.healthQA || []).length})</span></button>
      </div>

      ${
        storiesSubTab === 'stories'
          ? `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div class="room-pills" style="flex:1;">
            <button class="room-pill ${storyRoomFilter === 'all' ? 'active' : ''}" data-story-room="all">🏫 ทุกห้อง</button>
            <button class="room-pill ${storyRoomFilter === '0' ? 'active' : ''}" data-story-room="0">✨ เรื่องรวมทั้งรุ่น</button>
            ${state.rooms
              .map((r) => `<button class="room-pill ${storyRoomFilter === String(r.id) ? 'active' : ''}" data-story-room="${r.id}">${r.code}</button>`)
              .join('')}
          </div>
          <button class="btn btn-primary btn-sm" id="newStoryBtn">✍️ เล่าเรื่องใหม่</button>
        </div>
        ${canJoinActivities() ? `<div class="card" style="padding:14px;"><strong>เล่าเรื่องอะไรดี? แตะหัวข้อเริ่มได้เลย</strong><div style="margin-top:8px;">${renderStoryPrompts()}</div></div>` : ''}

        <div>
          ${
            visibleStories.length
              ? visibleStories
                  .map((s) => {
                    const roomTag = s.roomId ? getRoomCode(state, s.roomId) : 'รวมทั้งรุ่น ฉ.ส. 35';
                    return `
                      <article class="story-polaroid">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <span class="badge-soft badge-navy">${roomTag}</span>
                            <span class="badge-soft badge-coral">${esc(s.tag)}</span>
                          </div>
                          <div style="display:flex;align-items:center;gap:8px;">
                            <span style="font-size:0.82rem;color:var(--ink-muted);">${esc(s.authorName)} • ${esc(s.createdAt)}</span>
                            ${canModerate || s.authorId === me.id ? `<button class="btn btn-outline btn-sm" data-del-story="${s.id}" style="min-height:32px;padding:2px 8px;">🗑️ ${s.authorId === me.id ? 'ลบเรื่องของฉัน' : 'ซ่อน'}</button>` : ''}
                          </div>
                        </div>
                        <h3 style="font-size:1.18rem;margin-bottom:6px;">${esc(s.title)}</h3>
                        ${s.photoUrl ? `<img src="${s.photoUrl}" alt="${esc(s.title)}" style="max-height:280px;border-radius:12px;margin:10px 0;border:3px solid #EBF0FA;" />` : ''}
                        <p style="margin:0;white-space:pre-line;">${esc(s.body)}</p>
                        <div class="reaction-row">
                          <button class="react-chip" data-react-story="${s.id}" data-react-key="heart">❤️ คิดถึง (${s.reactions.heart || 0})</button>
                          <button class="react-chip" data-react-story="${s.id}" data-react-key="laugh">😂 ขำน้ำตาไหล (${s.reactions.laugh || 0})</button>
                          <button class="react-chip" data-react-story="${s.id}" data-react-key="fire">🔥 ตัวแม่ (${s.reactions.fire || 0})</button>
                          <button class="react-chip" data-react-story="${s.id}" data-react-key="teacher">🙏 กราบครู (${s.reactions.teacher || 0})</button>
                        </div>
                        ${renderStoryReplies(s, me, canModerate)}
                      </article>
                    `;
                  })
                  .join('')
              : `<div class="card" style="text-align:center;padding:28px;">
                   <h3>ยังไม่มีเรื่องเล่าในห้องนี้</h3>
                   <p style="color:var(--ink-muted);">เริ่มเล่าความหลังสมัย ม.6 ปี 2535 ให้เพื่อนๆ อ่านกันเป็นคนแรกเลย!</p>
                 </div>`
          }
        </div>
      `
          : ''
      }
      ${storiesSubTab === 'photos' ? renderPhotoCorner(photoApp) + renderClassCards(newsContext()) : ''}
      ${
        storiesSubTab === 'global_chat'
          ? `
        ${renderChatList()}
        ${more('chat-safe', 'คุยอย่างปลอดภัย', '<p style="margin:0;">กรรมการไม่เคยขอรหัส OTP หรือให้โอนเงินทางแชท ถ้าเพื่อนขอยืมเงิน โทรถามด้วยเบอร์ที่รู้จักก่อนเสมอ ข้อความเก่าลบเองอัตโนมัติตามที่กรรมการตั้งไว้</p>')}
      `
          : ''
      }
      ${
        storiesSubTab === 'health_qa'
          ? `
        <div class="card card-warm">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
            <div>
              <h3 style="font-size:1.2rem;">🌿 วัยเรา คุยกันได้</h3>
              <p style="font-size:0.88rem;color:var(--ink-muted);margin:0;">สุขภาพ วัยทอง ดูแลพ่อแม่ ลูกโต เตรียมเกษียณ คุยกันฉันเพื่อน อาการที่กังวลควรปรึกษาแพทย์ประจำตัวด้วยนะคะ</p>
            </div>
            <button class="btn btn-primary btn-sm" id="askHealthQBtn">✍️ เริ่มเรื่องใหม่</button>
          </div>
          ${canJoinActivities() ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">${LIFE_TOPICS.map((t) => `<button type="button" class="react-chip" data-life-topic="${esc(t)}" style="min-height:44px;">${esc(t)}</button>`).join('')}</div>` : ''}
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${state.profiles
              .filter((p) => p.isHealthExpert)
              .map((d) => `<span class="badge-soft badge-green">${esc(d.expertBadge || '🩺 สายสุขภาพ')} • ${esc(d.nickname)} (${getRoomCode(state, d.roomId)})</span>`)
              .join('')}
          </div>
        </div>

        ${(state.healthQA || [])
          .map(
            (q) => `
          <article class="card">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="badge-soft badge-navy">${esc(q.category)}</span>
              <span style="font-size:0.82rem;color:var(--ink-muted);">โดย ${esc(q.authorName)} • ${esc(q.createdAt)}</span>
              ${canModerate || (q.authorId && q.authorId === me.id) ? `<button type="button" class="btn btn-outline btn-sm" data-del-life="${q.id}" style="min-height:32px;padding:2px 10px;">ลบ</button>` : ''}
            </div>
            <h3 style="font-size:1.12rem;margin-bottom:12px;">❓ ${esc(q.question)}</h3>

            <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
              ${(q.answers || [])
                .map(
                  (a) => `
                <div style="padding:12px 14px;border-radius:12px;background:${a.expertBadge ? '#E8F7F1' : 'var(--cream)'};border:1px solid ${a.expertBadge ? '#9AD8BF' : 'var(--border)'};">
                  <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;font-size:0.84rem;">
                    <div>
                      <strong style="color:var(--navy);">${esc(a.authorName)}</strong>
                      ${a.expertBadge ? `<span class="badge-soft badge-green" style="margin-left:6px;font-size:0.74rem;">${esc(a.expertBadge)}</span>` : ''}
                    </div>
                    <span style="color:var(--ink-muted);">${esc(a.createdAt)}</span>
                  </div>
                  <p style="margin:0;">${esc(a.text)}</p>
                </div>`
                )
                .join('')}
            </div>

            <form class="health-reply-form" data-qa-id="${q.id}" style="display:flex;gap:8px;flex-wrap:wrap;">
              <input type="text" class="input" style="flex:1;min-width:220px;min-height:42px;" required
                placeholder="ร่วมตอบคำถามหรือแบ่งปันประสบการณ์ให้เพื่อน..." />
              <button type="submit" class="btn btn-green btn-sm">💬 ตอบคำถาม</button>
            </form>
          </article>`
          )
          .join('')}
      `
          : ''
      }
    </section>
  `;
}

function bindStoriesEvents() {
  bindLostRoomBanner();
  const me = getActiveProfile(state);
  document.getElementById('subStoriesBtn').onclick = () => {
    storiesSubTab = 'stories';
    render();
  };
  document.getElementById('subPhotosBtn').onclick = () => {
    storiesSubTab = 'photos';
    render();
  };
  document.getElementById('subGlobalChatBtn').onclick = () => {
    storiesSubTab = 'global_chat';
    render();
  };
  document.getElementById('subHealthQaBtn').onclick = () => {
    storiesSubTab = 'health_qa';
    render();
  };

  if (storiesSubTab === 'photos') {
    bindClassCards(newsContext, () => openShareCard(newsContext), myStatus() === 'confirmed');
    bindPhotoCorner(photoApp);
  } else if (storiesSubTab === 'stories') {
    document.querySelectorAll('[data-story-room]').forEach((b) => {
      b.onclick = () => {
        storyRoomFilter = b.dataset.storyRoom;
        render();
      };
    });

    document.querySelectorAll('[data-react-story]').forEach((b) => {
      b.onclick = () => {
        const s = state.stories.find((x) => x.id === b.dataset.reactStory);
        if (!s) return;
        const k = b.dataset.reactKey;
        s.reactions[k] = (s.reactions[k] || 0) + 1;
        persist();
        render();
      };
    });

    document.querySelectorAll('[data-del-story]').forEach((b) => {
      b.onclick = () => {
        state.stories = state.stories.filter((x) => x.id !== b.dataset.delStory && x.replyTo !== b.dataset.delStory);
        persist();
        render();
        showToast('ลบเรียบร้อยแล้วค่ะ');
      };
    });

    document.getElementById('newStoryBtn').onclick = () => openStoryModal();
    bindStoryPrompts();
    document.querySelectorAll('[data-reply-story]').forEach((f) => {
      f.onsubmit = (e) => {
        e.preventDefault();
        const story = state.stories.find((x) => x.id === f.dataset.replyStory);
        const text = f.querySelector('input').value.trim();
        if (!story || !text) return;
        state.stories.unshift({
          id: `rp-${Date.now()}`,
          roomId: story.roomId,
          replyTo: story.id,
          authorId: me.id,
          authorName: me.id === 'guest' ? me.nickname : `${me.nickname} (${getRoomCode(state, me.roomId)})`,
          tag: '#ตอบกลับ',
          title: `ตอบ: ${story.title}`,
          body: text,
          photoUrl: '',
          reactions: { heart: 0, laugh: 0, fire: 0, teacher: 0 },
          createdAt: formatThaiDateTime(new Date().toISOString())
        });
        persist();
        render();
        showToast('ตอบกลับแล้วค่ะ');
      };
    });
  } else if (storiesSubTab === 'health_qa') {
    const askBtn = document.getElementById('askHealthQBtn');
    if (askBtn) {
      const askLifeTopic = (topic = LIFE_TOPICS[0]) => {
        if (!canJoinActivities()) return showToast('ลงทะเบียนและรอกรรมการยืนยันก่อน จึงจะร่วมคุยได้ค่ะ');
        openModal(`
          <h3>🌿 วัยเรา คุยกันได้</h3>
          <form id="newQaForm" class="form-grid" style="margin-top:12px;">
            <div class="form-group">
              <label>หมวดหมู่</label>
              <select class="input" id="qaCat">
                ${LIFE_TOPICS.map((t) => `<option value="${esc(t)}" ${t === topic ? 'selected' : ''}>${esc(t)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>อยากเล่าหรืออยากถามอะไรเพื่อน *</label><textarea class="input" id="qaText" required placeholder="เล่าเท่าที่สบายใจนะคะ เพื่อนวัยเดียวกันเข้าใจกัน"></textarea></div>
            <div class="btn-row" style="justify-content:flex-end;">
              <button type="button" class="btn btn-outline btn-sm" id="cancelQaBtn">ยกเลิก</button>
              <button type="submit" class="btn btn-primary btn-sm">🌿 โพสต์ให้เพื่อนคุยต่อ</button>
            </div>
          </form>
        `);
        document.getElementById('cancelQaBtn').onclick = closeModal;
        document.getElementById('newQaForm').onsubmit = (e) => {
          e.preventDefault();
          state.healthQA = state.healthQA || [];
          state.healthQA.unshift({
            id: `qa-${Date.now()}`,
            category: document.getElementById('qaCat').value,
            question: document.getElementById('qaText').value.trim(),
            authorId: me.id,
            authorName: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
            createdAt: 'เมื่อสักครู่',
            answers: []
          });
          persist();
          closeModal();
          render();
          showToast('โพสต์แล้วค่ะ รอเพื่อนมาคุยต่อนะคะ');
        };
      };
      askBtn.onclick = () => askLifeTopic();
      document.querySelectorAll('[data-life-topic]').forEach((b) => {
        b.onclick = () => askLifeTopic(b.dataset.lifeTopic);
      });
      document.querySelectorAll('[data-del-life]').forEach((b) => {
        b.onclick = () => {
          state.healthQA = state.healthQA.filter((x) => x.id !== b.dataset.delLife);
          persist();
          render();
          showToast('ลบเรียบร้อยแล้วค่ะ');
        };
      });
    }

    document.querySelectorAll('.health-reply-form').forEach((form) => {
      form.onsubmit = (e) => {
        e.preventDefault();
        const qa = (state.healthQA || []).find((x) => x.id === form.dataset.qaId);
        const inp = form.querySelector('input');
        const text = inp.value.trim();
        if (!qa || !text) return;
        qa.answers = qa.answers || [];
        qa.answers.push({
          id: `ans-${Date.now()}`,
          authorName: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
          authorId: me.id,
          expertBadge: me.expertBadge || '',
          text,
          createdAt: 'เมื่อสักครู่'
        });
        persist();
        render();
        showToast('ส่งคำตอบให้เพื่อนเรียบร้อยแล้ว! 🩺');
      };
    });
  }
}

// ============================================================================
// TAB 4: SCHEDULED VISUAL POLLS (Photos + "ดีอย่างไร" + Video Links + Timer)
// ============================================================================

const renderPollsSubTabs = () => `
      <div class="subtab-bar">
        <button class="subtab-btn ${pollsSubTab === 'polls' ? 'active' : ''}" data-polls-sub="polls">${icon('vote', 20)}<span>โหวตเรื่องงาน</span></button>
        <button class="subtab-btn ${pollsSubTab === 'songs' ? 'active' : ''}" data-polls-sub="songs">${icon('music', 20)}<span>เพลงรุ่นเรา</span></button>
      </div>`;

function renderPolls() {
  const me = getActiveProfile(state);
  if (pollsSubTab === 'songs') return renderSongs(me);
  return `
    <section class="view-section">
      ${renderPollsSubTabs()}
      <div class="section-head" style="margin-top:4px;">
        <div>
          <h2 class="section-title">${titleIcon('vote')}<span>โหวตเรื่องงาน</span></h2>
          <p class="section-sub">แตะตัวเลือกที่ชอบได้เลย เพื่อนที่ยืนยันแล้วตั้งหัวข้อเองได้</p>
        </div>
        <button class="btn btn-primary" id="newPollBtn">➕ ตั้งหัวข้อโหวต</button>
      </div>

      ${withoutSongPoll(state.polls)
        .map((poll) => {
          const sched = getPollScheduleState(poll);
          const totalVotes = poll.options.reduce((s, o) => s + o.votes.length, 0);
          const sorted = [...poll.options].sort((a, b) => b.votes.length - a.votes.length);
          const winner = sorted[0];

          return `
            <article class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <span class="badge-soft badge-navy">${esc(poll.category)}</span>
                  <span class="badge-soft ${sched.status === 'open' ? 'badge-green' : 'badge-coral'}">${esc(sched.label)}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span style="font-size:0.84rem;color:var(--ink-muted);">รวม ${totalVotes} เสียง</span>
                </div>
              </div>

              <h3 style="font-size:1.22rem;margin-bottom:6px;overflow-wrap:anywhere;">${esc(poll.question)}</h3>
              ${poll.authorName ? `<p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:6px;">🙋‍♀️ ตั้งโดย ${esc(poll.authorName)}</p>` : ''}
              ${poll.detail ? `<p style="white-space:pre-line;overflow-wrap:anywhere;margin-bottom:8px;">${esc(poll.detail)}</p>` : ''}
              ${canEditPost(editorApp(), poll) ? more(`poll-${poll.id}`, 'จัดการหัวข้อนี้', `<div class="btn-row tools"><button class="btn btn-outline btn-sm" data-edit-poll="${poll.id}">✏️ แก้ไข</button>
                         <button class="btn btn-outline btn-sm" data-edit-poll-time="${poll.id}">⏰ ตั้งเวลาเปิด/ปิด</button>
                         <button class="btn btn-outline btn-sm" data-toggle-poll="${poll.id}">${poll.manualClosed ? 'เปิดโหวต' : 'ปิดทันที'}</button>
                         <button class="btn btn-outline btn-sm" data-del-poll="${poll.id}">🗑️ ลบ</button></div>`) : ''}

              ${
                sched.status === 'closed' && winner
                  ? `<div class="card card-warm" style="padding:12px 14px;border-color:var(--green);margin-bottom:14px;">
                       <strong style="color:var(--green);">🏆 อันดับ 1: ${esc(winner.label)}</strong>
                       <span style="margin-left:8px;color:var(--navy);">(${winner.votes.length} จาก ${totalVotes} เสียง)</span>
                     </div>`
                  : ''
              }

              <div>
                ${poll.options
                  .map((opt) => {
                    const voted = opt.votes.includes(me.id);
                    const pct = totalVotes > 0 ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
                    return `
                      <div class="poll-option ${voted ? 'selected' : ''}" data-vote-poll="${poll.id}" data-vote-opt="${opt.id}" role="button" tabindex="0">
                        <div style="display:grid;grid-template-columns:minmax(0,1fr);gap:12px;">
                          ${hasPic(opt) ? `<div style="height:150px;border-radius:14px;overflow:hidden;">${picTag(opt, opt.label, 'display:block;width:100%;height:150px;object-fit:cover;', esc)}</div>` : ''}
                          <div>
                            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                              <div>
                                <strong style="color:var(--navy);font-size:1.04rem;"><span class="tick${voted ? ' on' : ''}" aria-label="${voted ? 'เลือกแล้ว' : 'ยังไม่เลือก'}">${voted ? '✓' : ''}</span>${esc(opt.label)}</strong>
                                ${opt.proposedBy ? `<span style="display:block;font-size:0.82rem;color:var(--ink-muted);">เสนอโดย ${esc(opt.proposedBy)}</span>` : ''}
                              </div>
                              <div style="text-align:right;white-space:nowrap;">
                                <strong style="font-family:var(--font-display);color:var(--coral);font-size:1.08rem;">${pct}%</strong>
                                <div style="font-size:0.78rem;color:var(--ink-muted);">${opt.votes.length} เสียง</div>
                              </div>
                            </div>
                            ${opt.detail ? `<p style="font-size:0.9rem;color:var(--ink);margin:6px 0 6px;">${esc(opt.detail)}</p>` : ''}
                            ${
                              opt.videoUrl
                                ? `<a href="${esc(opt.videoUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" data-stop-prop="1" style="min-height:34px;padding:4px 12px;margin-top:2px;">🎬 ดูรีวิว</a>`
                                : ''
                            }
                            <div class="poll-bar-bg"><div class="poll-bar-fill" style="width:${pct}%;"></div></div>
                          </div>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>

              ${
                sched.canVote && poll.allowSuggestions !== false
                  ? `<div style="margin-top:12px;">
                       <button type="button" class="btn btn-outline btn-sm" data-suggest-opt="${poll.id}">💡 เสนอตัวเลือกเพิ่ม</button>
                     </div>`
                  : ''
              }
            </article>
          `;
        })
        .join('') || '<div class="card" style="text-align:center;padding:28px;"><h3>ยังไม่มีหัวข้อโหวต</h3><p>ตั้งหัวข้อแรกให้เพื่อนช่วยกันเลือกได้เลยค่ะ</p></div>'}
    </section>
  `;
}

// ----------------------------------------------------------------------------
// เพลงรุ่นเรา: ฟังผ่าน Spotify เสนอเพลง และโหวตเพลงสำหรับงานเลี้ยงรุ่น
// ----------------------------------------------------------------------------
const songPoll = () => state.polls.find((p) => p.id === SONG_POLL_ID);

function goSongs() {
  pollsSubTab = 'songs';
  setTab('polls');
}

function renderSongs(me) {
  const live = songPoll();
  const poll = live || SONG_POLL;
  const sched = getPollScheduleState(poll);
  const canVote = Boolean(live) && sched.canVote;
  const songs = [...poll.options].sort((a, b) => b.votes.length - a.votes.length);
  const mine = songs.filter((o) => o.votes.includes(me.id)).length;
  return `
    <section class="view-section">
      ${renderPollsSubTabs()}
      <div class="section-head" style="margin-top:4px;">
        <div>
          <h2 class="section-title">${titleIcon('music')}<span>เพลงรุ่นเรา</span></h2>
          <p class="section-sub">${esc(poll.question)} เลือกได้คนละ ${SONGS_PER_PERSON} เพลง ไม่ต้องมีบัญชี Spotify ก็โหวตได้</p>
        </div>
      </div>

      <article class="card card-navy">
        <h3 style="font-size:1.12rem;margin:0 0 6px;">🎧 เปิดเพลงคลอระหว่างใช้แอพ</h3>
        <p style="margin:0 0 12px;font-size:0.92rem;">เพลย์ลิสต์ “${esc(HITS_PLAYLIST.title)}” ของ Spotify เปลี่ยนไปหน้าอื่นเพลงก็ยังเล่นต่อ ถ้าได้ยินแค่ช่วงสั้นๆ ให้กดเปิดใน Spotify</p>
        <div class="btn-row">
          <button type="button" class="btn btn-gold btn-sm" id="playHitsBtn">🎧 เปิดเครื่องเล่น</button>
          <a class="btn btn-outline btn-sm" href="https://open.spotify.com/${HITS_PLAYLIST.path}" target="_blank" rel="noopener">เปิดใน Spotify ↗</a>
        </div>
      </article>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0 12px;">
        <div>
          <span class="badge-soft ${canVote ? 'badge-green' : 'badge-coral'}">${live ? esc(sched.label) : '⏳ รอกรรมการเปิดโหวต'}</span>
          <strong style="display:block;margin-top:6px;color:var(--navy);">คุณเลือกแล้ว ${mine} จาก ${SONGS_PER_PERSON} เพลง</strong>
        </div>
        <div class="btn-row">
          ${canVote ? '<button type="button" class="btn btn-primary btn-sm" id="suggestSongBtn">➕ เสนอเพลง</button>' : ''}
          ${live && isPresident(me) ? `<button type="button" class="btn btn-outline btn-sm" data-edit-poll-time="${poll.id}">⏰ ตั้งเวลาเปิด/ปิด</button>` : ''}
        </div>
      </div>

      ${songs
        .map((o, i) => {
          const voted = o.votes.includes(me.id);
          return `
            <article class="card" style="padding:14px;margin-bottom:10px;${voted ? 'border-color:var(--coral);' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                <div style="min-width:0;overflow-wrap:anywhere;">
                  <strong style="color:var(--navy);font-size:1.08rem;">${o.votes.length ? `${i + 1}. ` : ''}${esc(o.label)}</strong>
                  <div style="font-size:0.92rem;">${esc(o.detail)}</div>
                  <div style="font-size:0.8rem;color:var(--ink-muted);">${o.proposedBy ? `เสนอโดย ${esc(o.proposedBy)}` : esc(o.genre || '')}</div>
                </div>
                <strong style="flex:0 0 auto;color:var(--coral);white-space:nowrap;">${o.votes.length} เสียง</strong>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
                ${canVote || voted ? `<button type="button" class="btn ${voted ? 'btn-primary' : 'btn-outline'} btn-sm" data-vote-song="${esc(o.id)}" aria-pressed="${voted}" ${canVote ? '' : 'disabled'}>${voted ? '❤️ เลือกแล้ว' : '🤍 โหวต'}</button>` : ''}
                ${trackIdOf(o) ? `<button type="button" class="btn btn-outline btn-sm" data-play-song="${esc(o.id)}">▶ ฟัง</button>` : ''}
                <a class="btn btn-outline btn-sm" href="${esc(songLink(o))}" target="_blank" rel="noopener">${trackIdOf(o) ? 'Spotify ↗' : 'ค้นหาใน Spotify ↗'}</a>
                ${live && isPresident(me) ? `<button type="button" class="btn btn-outline btn-sm" data-remove-song="${esc(o.id)}" aria-label="ลบเพลง ${esc(o.label)}">🗑️</button>` : ''}
              </div>
            </article>`;
        })
        .join('')}
    </section>
  `;
}

/** โหวตได้เมื่อรู้แล้วว่าเป็นใครและกรรมการยืนยันแล้ว ไม่อย่างนั้นเซิร์ฟเวอร์จะทิ้งคะแนนไปเงียบๆ */
function readyToVote(me) {
  if (me.id === 'guest') {
    openIdentityModal();
    return false;
  }
  if (!IS_DEMO && !isCommittee() && !access.mine.some((m) => m.approved)) {
    showToast('โหวตและเสนอเพลงได้เมื่อกรรมการยืนยันคุณแล้วค่ะ');
    return false;
  }
  return true;
}

const pickedSongs = (me) => songPoll().options.filter((o) => o.votes.includes(me.id)).length;

function bindSongEvents() {
  document.getElementById('playHitsBtn').onclick = () => openPlayer(HITS_PLAYLIST.path, HITS_PLAYLIST.title);
  document.querySelectorAll('[data-play-song]').forEach((btn) => {
    btn.onclick = () => {
      const o = (songPoll() || SONG_POLL).options.find((x) => x.id === btn.dataset.playSong);
      if (o) openPlayer(`track/${trackIdOf(o)}`, o.label);
    };
  });
  document.querySelectorAll('[data-vote-song]').forEach((btn) => {
    btn.onclick = () => {
      const me = getActiveProfile(state);
      const o = songPoll()?.options.find((x) => x.id === btn.dataset.voteSong);
      if (!o || !readyToVote(me)) return;
      const voted = o.votes.includes(me.id);
      if (!voted && pickedSongs(me) >= SONGS_PER_PERSON) return showToast(`เลือกครบ ${SONGS_PER_PERSON} เพลงแล้ว แตะ “เลือกแล้ว” ที่เพลงเดิมเพื่อเปลี่ยนใจค่ะ`);
      o.votes = voted ? o.votes.filter((id) => id !== me.id) : [...o.votes, me.id];
      persist();
      render();
      showToast(voted ? `เอา “${o.label}” ออกจากเพลงที่เลือกแล้ว` : `โหวต “${o.label}” แล้วค่ะ ❤️`);
    };
  });
  document.querySelectorAll('[data-remove-song]').forEach((btn) => {
    btn.onclick = () => {
      const poll = songPoll();
      const o = poll?.options.find((x) => x.id === btn.dataset.removeSong);
      if (!o) return;
      openModal(`
        <h3>🗑️ ลบเพลง “${esc(o.label)}”?</h3>
        <p>คะแนนโหวต ${o.votes.length} เสียงของเพลงนี้จะหายไปด้วย</p>
        <div class="btn-row" style="justify-content:flex-end;">
          <button type="button" class="btn btn-outline btn-sm" id="keepSongBtn">ไม่ลบ</button>
          <button type="button" class="btn btn-primary btn-sm" id="dropSongBtn">ลบเพลงนี้</button>
        </div>`);
      document.getElementById('keepSongBtn').onclick = closeModal;
      document.getElementById('dropSongBtn').onclick = () => {
        const now = songPoll();
        now.options = now.options.filter((x) => x.id !== o.id);
        persist();
        closeModal();
        render();
      };
    };
  });
  const suggest = document.getElementById('suggestSongBtn');
  if (suggest) suggest.onclick = openSuggestSongModal;
}

function openSuggestSongModal() {
  const me = getActiveProfile(state);
  if (!readyToVote(me)) return;
  openModal(`
    <h3>➕ เสนอเพลงให้เพื่อนโหวต</h3>
    <form id="songForm" class="form-grid" style="margin-top:10px;">
      <div class="form-group"><label for="sgName">ชื่อเพลง *</label><input class="input" id="sgName" required maxlength="80" /></div>
      <div class="form-group"><label for="sgArtist">ศิลปิน *</label><input class="input" id="sgArtist" required maxlength="80" /></div>
      <div class="form-group">
        <label for="sgLink">ลิงก์เพลงจาก Spotify (ไม่มีก็ได้)</label>
        <input class="input" id="sgLink" inputmode="url" placeholder="https://open.spotify.com/track/..." />
        <small id="sgHint">ใน Spotify แตะ ⋯ ที่เพลง › แชร์ › คัดลอกลิงก์ แล้วนำมาวางที่นี่</small>
        <div id="sgPreview" style="margin-top:8px;"></div>
      </div>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="sgCancel">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm">เสนอเพลงนี้</button>
      </div>
    </form>`);
  const el = (id) => document.getElementById(id);
  const hint = el('sgHint').textContent;
  el('sgCancel').onclick = closeModal;
  el('sgLink').oninput = () => {
    const text = el('sgLink').value.trim();
    const id = parseTrackId(text);
    el('sgHint').textContent = !text ? hint : id ? 'ดูด้านล่างว่าเป็นเพลงที่ต้องการนะคะ' : 'ลิงก์นี้ไม่ใช่ลิงก์เพลงของ Spotify ลบออกแล้วเสนอด้วยชื่อเพลงอย่างเดียวได้ค่ะ';
    showTrackPreview(el('sgPreview'), id);
  };
  el('songForm').onsubmit = (e) => {
    e.preventDefault();
    const poll = songPoll();
    const link = el('sgLink').value.trim();
    const track = parseTrackId(link);
    const label = el('sgName').value.trim();
    const detail = el('sgArtist').value.trim();
    if (!poll || !label || !detail) return;
    if (link && !track) return showToast('ลิงก์นี้ไม่ใช่ลิงก์เพลงของ Spotify ค่ะ');
    const key = (o) => `${o.label}|${o.detail}`.toLowerCase().replace(/\s+/g, '');
    if (poll.options.some((o) => (track && trackIdOf(o) === track) || key(o) === key({ label, detail }))) return showToast('มีเพลงนี้ในรายการแล้ว กดโหวตได้เลยค่ะ');
    const room = pickedSongs(me) < SONGS_PER_PERSON;
    poll.options.push({
      id: track ? `song-${track}` : `song-x${Date.now()}`,
      label, detail, genre: '', photoUrl: '', videoUrl: '',
      proposedBy: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
      votes: room ? [me.id] : []
    });
    persist();
    closeModal();
    render();
    showToast(room ? `เสนอและโหวต “${label}” แล้วค่ะ ❤️` : `เสนอ “${label}” แล้ว คุณเลือกครบ ${SONGS_PER_PERSON} เพลงจึงยังไม่นับคะแนนให้เพลงนี้`);
  };
}

function editorApp() {
  const me = getActiveProfile(state);
  return {
    me, esc, openModal, closeModal,
    committee: isPresident(me),
    canPost: me.id !== 'guest' && (IS_DEMO || access.mine.some((m) => m.approved)),
    myName: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
    banks: THAI_BANKS,
    compress: compressImageFile,
    toast: showToast,
    getState: () => state,
    save: () => {
      persist();
      render();
    },
    emailAnnouncement: openAnnouncementEmailModal
  };
}

/** ตั้งโหวตหรือลงประกาศได้เมื่อกรรมการยืนยันแล้ว */
function readyToPost() {
  const app = editorApp();
  if (app.committee || app.canPost) return app;
  if (app.me.id === 'guest') openIdentityModal();
  else showToast('ตั้งโหวตและลงประกาศได้เมื่อกรรมการยืนยันคุณแล้วค่ะ');
  return null;
}
function openNewAnnouncementModal() {
  const app = readyToPost();
  if (app) openAnnouncementEditor(app);
}

function bindPollsEvents() {
  const me = getActiveProfile(state);

  document.querySelectorAll('[data-polls-sub]').forEach((b) => {
    b.onclick = () => {
      pollsSubTab = b.dataset.pollsSub;
      render();
    };
  });
  if (pollsSubTab === 'songs') bindSongEvents();

  // Stop link click inside poll option from triggering vote
  document.querySelectorAll('[data-stop-prop]').forEach((a) => {
    a.onclick = (e) => e.stopPropagation();
  });

  document.querySelectorAll('[data-vote-poll]').forEach((el) => {
    el.onclick = () => {
      const poll = state.polls.find((p) => p.id === el.dataset.votePoll);
      if (!poll) return;
      const sched = getPollScheduleState(poll);
      if (!sched.canVote) {
        showToast(sched.status === 'upcoming' ? 'ยังไม่ถึงเวลาเปิดโหวตครับ' : 'โพลนี้ปิดรับโหวตแล้วครับ');
        return;
      }
      poll.options.forEach((o) => (o.votes = o.votes.filter((uid) => uid !== me.id)));
      const chosen = poll.options.find((o) => o.id === el.dataset.voteOpt);
      if (chosen) chosen.votes.push(me.id);
      persist();
      render();
      showToast(`โหวต “${chosen.label}” เรียบร้อยแล้ว! 🗳️`);
    };
  });

  document.querySelectorAll('[data-toggle-poll]').forEach((btn) => {
    btn.onclick = () => {
      const poll = state.polls.find((p) => p.id === btn.dataset.togglePoll);
      if (!poll) return;
      poll.manualClosed = !poll.manualClosed;
      persist();
      render();
      showToast(poll.manualClosed ? 'ปิดโหวตเรียบร้อยแล้ว' : 'เปิดโหวตอีกครั้งตามช่วงเวลาที่ตั้งไว้');
    };
  });

  loadPics();
  document.querySelectorAll('[data-edit-poll]').forEach((btn) => {
    btn.onclick = () => openPollEditor(editorApp(), btn.dataset.editPoll);
  });
  document.querySelectorAll('[data-del-poll]').forEach((btn) => {
    btn.onclick = () => askDeletePoll(editorApp(), btn.dataset.delPoll);
  });

  // Edit Poll Open/Close Schedule
  document.querySelectorAll('[data-edit-poll-time]').forEach((btn) => {
    btn.onclick = () => {
      const poll = state.polls.find((p) => p.id === btn.dataset.editPollTime);
      if (!poll) return;
      openModal(`
        <h3>⏰ ตั้งค่าช่วงวัน-เวลาเปิดและปิดโหวต</h3>
        <p style="font-size:0.9rem;color:var(--ink-muted);">${esc(poll.question)}</p>
        <form id="pollTimeForm" class="form-grid" style="margin-top:12px;">
          <div class="form-group"><label>วัน-เวลาเปิดโหวต</label><input class="input" type="datetime-local" id="ptOpen" value="${esc(poll.opensAt || '')}" required /></div>
          <div class="form-group"><label>วัน-เวลาปิดโหวตอัตโนมัติ</label><input class="input" type="datetime-local" id="ptClose" value="${esc(poll.closesAt || '')}" required /></div>
          <div class="btn-row" style="justify-content:flex-end;">
            <button type="button" class="btn btn-outline btn-sm" id="cancelPtBtn">ยกเลิก</button>
            <button type="submit" class="btn btn-primary btn-sm">💾 บันทึกเวลาโหวต</button>
          </div>
        </form>
      `);
      document.getElementById('cancelPtBtn').onclick = closeModal;
      document.getElementById('pollTimeForm').onsubmit = (e) => {
        e.preventDefault();
        poll.opensAt = document.getElementById('ptOpen').value;
        poll.closesAt = document.getElementById('ptClose').value;
        poll.manualClosed = false;
        persist();
        closeModal();
        render();
        showToast('อัปเดตช่วงวัน-เวลาเปิด/ปิดโหวตเรียบร้อยแล้ว!');
      };
    };
  });

  // Friend Suggests New Poll Option WITH Photo, Description ("ดีอย่างไร") & Video URL
  document.querySelectorAll('[data-suggest-opt]').forEach((btn) => {
    btn.onclick = () => {
      const poll = state.polls.find((p) => p.id === btn.dataset.suggestOpt);
      if (!poll) return;
      let tempOptImg = '';
      openModal(`
        <h3>💡 เสนอตัวเลือกเพิ่มพร้อมรูป/วิดีโอ</h3>
        <p style="font-size:0.88rem;color:var(--ink-muted);">หัวข้อ: ${esc(poll.question)}</p>
        <form id="suggestOptForm" class="form-grid" style="margin-top:10px;">
          <div class="form-group"><label>ชื่อร้าน / สถานที่ / ตัวเลือกที่เสนอ *</label><input class="input" id="soLabel" required placeholder="เช่น ร้านอาหารริมน่านการ์เด้น" /></div>
          <div class="form-group"><label>คำบรรยาย (ดีอย่างไร? บรรยากาศ/ราคา/ที่จอดรถ) *</label><textarea class="input" id="soDetail" required placeholder="เช่น อาหารอร่อย ห้องแอร์จุได้ 150 คน จอดรถสะดวกมาก..."></textarea></div>
          <div class="form-group">
            <label>📸 แนบรูปภาพสถานที่/ตัวอย่าง (ย่ออัตโนมัติ)</label>
            <input type="file" accept="image/*" id="soPhotoFile" class="input" style="padding:8px;" />
            <small id="soPhotoInfo" style="color:var(--green);"></small>
          </div>
          <div class="form-group"><label>🎬 ลิงก์วิดีโอรีวิว / YouTube / TikTok / Facebook (ไม่บังคับ)</label><input class="input" type="url" id="soVideo" placeholder="https://youtu.be/... หรือลิงก์รีวิว" /></div>
          <div class="btn-row" style="justify-content:flex-end;">
            <button type="button" class="btn btn-outline btn-sm" id="cancelSoBtn">ยกเลิก</button>
            <button type="submit" class="btn btn-primary btn-sm">➕ เพิ่มตัวเลือกเข้าโพล</button>
          </div>
        </form>
      `);
      document.getElementById('cancelSoBtn').onclick = closeModal;
      document.getElementById('soPhotoFile').onchange = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          tempOptImg = await shrinkPic(f);
          document.getElementById('soPhotoInfo').textContent = 'แนบรูปแล้ว ✓';
        } catch (err) {
          showToast(picError(err));
        }
      };
      document.getElementById('suggestOptForm').onsubmit = async (e) => {
        e.preventDefault();
        const send = e.target.querySelector('[type=submit]');
        const [label, detail, videoUrl] = ['soLabel', 'soDetail', 'soVideo'].map((id) => document.getElementById(id).value.trim());
        let photoId = '';
        send.disabled = true;
        try {
          if (tempOptImg) photoId = await savePic(tempOptImg);
        } catch (err) {
          send.disabled = false;
          return showToast(picError(err));
        }
        const live = state.polls.find((p) => p.id === poll.id);
        if (!live) return closeModal();
        live.options.push({
          id: `opt-${Date.now()}`,
          label,
          detail,
          photoUrl: '',
          photoId,
          videoUrl,
          proposedBy: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
          votes: [me.id]
        });
        persist();
        closeModal();
        render();
        showToast('เพิ่มตัวเลือกพร้อมรายละเอียดเข้าโพลเรียบร้อยแล้ว!');
      };
    };
  });

  // President Creates New Scheduled Poll with Option Details
  const newBtn = document.getElementById('newPollBtn');
  if (newBtn) {
    newBtn.onclick = () => {
      const app = readyToPost();
      if (app) openPollEditor(app);
    };
  }
}

// ============================================================================
// TAB 5: REGISTER & PAYMENT + RETIREMENT TRAVEL CLUB & FRIENDS MAP
// ============================================================================

function renderRegisterAndTravel() {
  return `
    <section class="view-section">
      <div class="subtab-bar" style="margin-top:4px;">
        <button class="subtab-btn ${registerSubTab === 'rsvp' ? 'active' : ''}" id="subRsvpBtn">${icon('ticket', 20)}<span>ลงทะเบียน</span></button>
        <button class="subtab-btn ${registerSubTab === 'travel' ? 'active' : ''}" id="subTravelBtn">${icon('plane', 20)}<span>เที่ยว-งานบุญ</span></button>
        <button class="subtab-btn ${registerSubTab === 'shops' ? 'active' : ''}" id="subShopsBtn">${icon('shop', 20)}<span>ร้านเพื่อน</span></button>
      </div>
      ${registerSubTab === 'rsvp' ? renderRsvpBody() : registerSubTab === 'shops' ? renderShopsBody() : renderTravelBody()}
    </section>
  `;
}

function goShops() {
  registerSubTab = 'shops';
  setTab('register');
}

const shopTrusted = () => IS_DEMO || isCommittee() || access.mine.some((m) => m.approved);

function renderShopsBody() {
  const me = getActiveProfile(state);
  return renderShops({
    state, me, esc,
    trusted: shopTrusted(),
    committee: isPresident(me),
    roomCode: (id) => getRoomCode(state, id)
  });
}

function bindShopsBody() {
  bindShops({
    esc, openModal, closeModal,
    toast: showToast,
    copy: copyText,
    getState: () => state,
    getMe: () => getActiveProfile(state),
    isCommittee: () => isPresident(getActiveProfile(state)),
    canPost: () => {
      // ร้านต้องลงในชื่อจริงของเพื่อน เครื่องกรรมการที่ยังไม่เลือกชื่อจึงต้องเลือกก่อน
      if (getActiveProfile(state).id !== 'guest') return true;
      openIdentityModal();
      return false;
    },
    roomCode: (id) => getRoomCode(state, id),
    provinces: buildProvinceSelectOptions,
    save: () => {
      persist();
      render();
    },
    sync: () => (IS_DEMO ? Promise.resolve(true) : pushNow())
  });
}

function renderRsvpBody() {
  const me = getActiveProfile(state);
  const event = getActiveEvent(state);
  const reg = getRegistrationFor(state, me.id, event.id) || {
    rsvpStatus: 'going',
    guestCount: 0,
    dietaryNote: 'อาหารปกติ',
    totalAmount: event.feeMember,
    paymentStatus: 'unpaid',
    slipDataUrl: ''
  };
  const computedTotal =
    reg.rsvpStatus === 'going' ? Number(event.feeMember) + Number(reg.guestCount || 0) * Number(event.feeGuest) : 0;
  const ppPayload = generatePromptPayPayload(event.promptpayId, computedTotal);

  const payBadge =
    reg.paymentStatus === 'verified'
      ? '<span class="badge-soft badge-green">✅ ชำระเงินและยืนยันสิทธิ์แล้ว</span>'
      : reg.paymentStatus === 'pending'
      ? '<span class="badge-soft" style="background:#FFF3CD;color:#856404;">⏳ แนบสลิปแล้ว (รอตรวจสอบ)</span>'
      : reg.paymentStatus === 'rejected'
      ? '<span class="badge-soft badge-coral">❌ กรุณาแนบสลิปใหม่</span>'
      : '<span class="badge-soft badge-coral">💳 รอโอนเงินล่วงหน้า</span>';

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
      <h2 class="section-title">${titleIcon('ticket')}<span>ลงทะเบียนไปงาน</span></h2>
      <select id="eventYearSelect" class="input" style="max-width:250px;">
        ${state.events
          .map((ev) => `<option value="${ev.id}" ${ev.id === event.id ? 'selected' : ''}>งานเลี้ยงรุ่นปี ${ev.buddhistYear} ${ev.isActive ? '(รอบปัจจุบัน)' : ''}</option>`)
          .join('')}
      </select>
    </div>

    <div class="card card-warm">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <span class="badge-gold">📅 ${esc(event.displayDate.split('•')[0].trim())}</span>
      </div>
      <h3 style="font-size:1.25rem;margin-bottom:8px;">${esc(event.title)}</h3>
      <div style="display:flex;gap:10px;margin-bottom:10px;">
        <div style="flex:1;padding:10px 14px;border-radius:14px;background:var(--cream);"><small>เพื่อน</small><br/><strong style="font-size:1.25rem;color:var(--navy);">${event.feeMember.toLocaleString('th-TH')} บาท</strong></div>
        <div style="flex:1;padding:10px 14px;border-radius:14px;background:var(--cream);"><small>ผู้ติดตาม</small><br/><strong style="font-size:1.25rem;color:var(--navy);">${event.feeGuest.toLocaleString('th-TH')} บาท</strong></div>
      </div>
      ${event.paymentDeadlineDisplay ? `<p style="margin-bottom:8px;color:var(--coral-hover);font-weight:600;">⏰ โอน${esc(event.paymentDeadlineDisplay)}</p>` : ''}
      ${more('rsvp-info', 'สถานที่ ธีมชุด วิธีจ่าย และปฏิทิน', `
      <p style="line-height:1.8;">📅 ${esc(event.displayDate)}<br/>📍 ${esc(event.venueName || '-')}<br/>👗 ${esc(event.themeName || '-')}<br/>💳 ${esc(event.paymentMethodNote || 'โอน PromptPay QR หรือเลขบัญชีกลางแล้วแนบสลิป')}</p>
      <div class="btn-row">
        <a href="${esc(buildGoogleCalendarUrl(event))}" target="_blank" rel="noopener" class="btn btn-navy btn-sm">📅 ปฏิทิน Android</a>
        <button type="button" class="btn btn-outline btn-sm" id="downloadIcsBtn">🍎 ปฏิทิน iPhone</button>
        ${event.venueMapUrl ? `<a href="${esc(event.venueMapUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">🗺️ แผนที่</a>` : ''}
      </div>`)}
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <h3>1. ยืนยันการร่วมงานของ “${esc(me.nickname)} (${getRoomCode(state, me.roomId)})”</h3>
        ${payBadge}
      </div>
      <form id="rsvpForm" class="form-grid two-col">
        <div class="form-group">
          <label>ชื่อเล่น * (แสดงบนป้ายชื่อหน้างาน &amp; บัตร E-Ticket)</label>
          <input class="input" id="rsvpNickname" required value="${esc(me.nickname || '')}" placeholder="เช่น น้อย, เปิ้ล, หมวย, นก" />
        </div>
        <div class="form-group">
          <label>ห้องเรียน</label>
          <input class="input" value="${getRoomCode(state, me.roomId)} — ${esc(me.currentName || me.maidenName)}" readonly style="background:var(--cream);" />
        </div>
        <div class="form-group">
          <label>สถานะการเข้าร่วม</label>
          <select class="input" id="rsvpStatus">
            <option value="going" ${reg.rsvpStatus === 'going' ? 'selected' : ''}>✅ สะดวกไปร่วมงานแน่นอน</option>
            <option value="maybe" ${reg.rsvpStatus === 'maybe' ? 'selected' : ''}>🤔 รอเช็กคิว (ยังไม่แน่ใจ)</option>
            <option value="not_going" ${reg.rsvpStatus === 'not_going' ? 'selected' : ''}>🙏 ปีนี้ติดภารกิจไม่สะดวกไป</option>
          </select>
        </div>
        <div class="form-group">
          <label>จำนวนผู้ติดตาม</label>
          <select class="input" id="rsvpGuests">
            ${[0, 1, 2, 3, 4].map((n) => `<option value="${n}" ${Number(reg.guestCount) === n ? 'selected' : ''}>${n === 0 ? 'ไปคนเดียว (0 ท่าน)' : `พาผู้ติดตาม ${n} ท่าน (+${(n * event.feeGuest).toLocaleString('th-TH')} บาท)`}</option>`).join('')}
          </select>
        </div>
        <div class="form-group" style="grid-column:1/-1;">
          <label>อาหารพิเศษ / หมายเหตุเพิ่มเติม</label>
          <input class="input" id="rsvpDiet" value="${esc(reg.dietaryNote || '')}" placeholder="เช่น อาหารปกติ, มังสวิรัติ, อิสลาม" />
        </div>
        <div style="grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding:14px;border-radius:14px;background:var(--cream);">
          <div>
            <div style="font-size:0.86rem;color:var(--ink-muted);">ยอดค่าลงทะเบียนล่วงหน้า</div>
            <div style="font-family:var(--font-display);font-size:1.55rem;font-weight:700;color:var(--coral);">${computedTotal.toLocaleString('th-TH')} บาท</div>
          </div>
          <button type="submit" class="btn btn-primary">💾 บันทึกการลงทะเบียน</button>
        </div>
      </form>
    </div>

    ${
      reg.rsvpStatus === 'going' && !event.promptpayId && !event.bankAccountNo && !event.customQrDataUrl
        ? `
      <div class="card card-warm" style="border:2px solid var(--coral);">
        <div class="qr-frame" style="width:100%;max-width:none;text-align:center;">
          <h3>⛔ ยังไม่เปิดรับโอน</h3>
          <p>กรรมการยังไม่ได้ประกาศบัญชีกลางของรุ่น กรุณาอย่าโอนเงินให้ใคร แม้มีคนส่งเลขบัญชีมาทางแชทหรือ LINE</p>
        </div>
      </div>
    `
        : reg.rsvpStatus === 'going'
        ? `
      <div class="card">
        <h3 style="margin-bottom:6px;">2. โอนเงินเข้าบัญชีกลาง (QR โอนเงิน + ธนาคาร + ชื่อ-สกุล + เลขบัญชี)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;align-items:start;margin-top:12px;">
          <div style="text-align:center;">
            <div class="qr-frame" style="width:100%;max-width:340px;">
              ${event.customQrDataUrl ? `<img src="${event.customQrDataUrl}" alt="QR บัญชีกลาง" style="width:210px;height:210px;object-fit:contain;" />` : renderQrSvg(ppPayload, 5, 3)}
              <div style="margin-top:10px;font-family:var(--font-display);font-weight:700;color:var(--coral);font-size:1.18rem;">ยอด ${computedTotal.toLocaleString('th-TH')} บาท</div>
              <div style="font-size:0.9rem;color:var(--navy);font-weight:700;margin-top:4px;">🏦 ${esc(event.bankName || 'ธนาคารกรุงไทย')}</div>
              <div style="font-size:0.88rem;color:var(--ink);">👤 ${esc(event.bankAccountHolder || event.promptpayAccountName)}</div>
              ${event.bankAccountNo ? `<div style="font-size:1.05rem;color:var(--coral);font-weight:700;margin-top:2px;">🔢 เลขบัญชี: ${esc(event.bankAccountNo)}</div>` : ''}
              <div style="font-size:0.84rem;color:var(--ink-muted);">📱 พร้อมเพย์: ${esc(event.promptpayId)}</div>
            </div>
            <div class="btn-row" style="justify-content:center;margin-top:12px;">
              <button type="button" class="btn btn-navy btn-sm" id="downloadQrBtn">💾 บันทึก QR พร้อมเพย์</button>
              ${event.bankAccountNo ? `<button type="button" class="btn btn-primary btn-sm" id="copyBankAcctBtn">📋 คัดลอกเลขบัญชี</button>` : ''}
              <button type="button" class="btn btn-outline btn-sm" id="copyPpBtn">📋 คัดลอกพร้อมเพย์</button>
            </div>
            ${PAY_WARNING}
          </div>
          <div>
            <h4 style="margin-bottom:8px;">3. แนบสลิปโอนเงิน (ย่อภาพอัตโนมัติ &lt;180KB)</h4>
            <p style="font-size:0.88rem;color:var(--ink-muted);">แนบไวบน 4G และเช็กกันส่งสลิปซ้ำให้อัตโนมัติ</p>
            <input type="file" accept="image/*" id="slipFileInput" class="input" style="padding:10px;margin-bottom:10px;" />
            ${reg.slipDataUrl ? `<img src="${reg.slipDataUrl}" alt="สลิปโอนเงิน" style="max-height:220px;border-radius:12px;border:1.5px solid var(--border);margin-bottom:8px;" />` : ''}
            ${reg.slipKb ? `<div class="badge-soft badge-green">แนบสลิปแล้ว (${reg.slipKb} KB) • ${esc(reg.updatedAt)}</div>` : ''}
          </div>
        </div>
      </div>

      <div class="card card-navy" style="text-align:center;">
        <img src="${getLogoSrc()}" alt="ตราโรงเรียนเฉลิมขวัญสตรี ฉ.ส. 35" style="width:60px;height:60px;border-radius:50%;margin:0 auto 8px;border:2px solid #FFF;background:#FFF;object-fit:contain;padding:2px;" />
        <span class="badge-gold">🎫 บัตรเข้างานส่วนตัว (My E-Ticket)</span>
        <h3 style="font-size:1.4rem;margin:6px 0;">“${esc(me.nickname)}” — ${getRoomCode(state, me.roomId)}</h3>
        <p style="color:#DCE7FF;margin-bottom:14px;">${esc(me.currentName || me.maidenName)} • ผู้เข้าร่วม ${1 + Number(reg.guestCount || 0)} ท่าน</p>
        <button type="button" class="btn btn-primary" id="downloadETicketBtn">📥 บันทึกรูปบัตร E-Ticket ส่งอวดใน LINE ห้อง!</button>
      </div>
    `
        : ''
    }
  `;
}

function renderTravelBody() {
  const me = getActiveProfile(state);
  const event = getActiveEvent(state);
  const dash = getClassDashboardStats(state);
  const filteredCare = state.carePosts.filter((c) => !isShop(c) && (careFilter === 'all' || c.category === careFilter));

  return `
    <!-- MERIT, VOLUNTEER & HELP RALLY HUB (เรียกระดมพลงานบุญ งานอาสา ประกาศขอความช่วยเหลือ) -->
    <div class="section-head" style="margin-top:4px;">
      <div>
        <h2 class="section-title">${titleIcon('hands')}<span>ศูนย์ระดมพลงานบุญ • งานอาสา &amp; ขอความช่วยเหลือ ฉ.ส. 35</span></h2>
        <p class="section-sub">เรียกระดมพลเพื่อนทั้ง 12 ห้อง แนบ QR ร่วมทำบุญ พร้อมปุ่มส่ง LINE และส่งอีเมลหากันได้ทันที</p>
      </div>
      <button class="btn btn-primary btn-sm" id="createRallyBtn">📣 เปิดระดมพลงานบุญ / อาสา / ขอความช่วยเหลือ</button>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px;margin-bottom:24px;">
      ${(state.rallies || [])
        .map((rl) => {
          const joined = (rl.volunteerIds || []).includes(me.id);
          const count = (rl.volunteerIds || []).length;
          const target = Math.max(1, Number(rl.targetVolunteers || 10));
          const pct = Math.min(100, Math.round((count / target) * 100));
          const volNames = (rl.volunteerIds || [])
            .map((pid) => {
              const p = state.profiles.find((x) => x.id === pid);
              return p ? `${p.nickname}(${getRoomCode(state, p.roomId).replace(/^ม\./, '')})` : '';
            })
            .filter(Boolean);
          const lineMsg = `${rl.typeLabel}\n📣 ${rl.title}\n📅 ${rl.dateLabel}\n📍 ${rl.location}\n\n${rl.description}\n\n👉 ลงชื่ออาสา/ดูรายละเอียดที่เว็บ ฉ.ส. 35: ${location.href.split('#')[0]}`;
          return `
            <article class="card card-warm" style="margin:0;border-top:5px solid ${rl.type === 'sos' ? '#D62828' : 'var(--green)'};display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                  <span class="badge-soft ${rl.type === 'sos' ? 'badge-coral' : 'badge-green'}">${esc(rl.typeLabel)}</span>
                  <span class="badge-soft badge-navy">อาสา ${count}/${target} คน</span>
                </div>
                <h3 style="font-size:1.14rem;margin-bottom:6px;">${esc(rl.title)}</h3>
                <div style="font-size:0.88rem;color:var(--ink-muted);margin-bottom:8px;">
                  📅 ${esc(rl.dateLabel)}<br/>
                  📍 ${esc(rl.location)}<br/>
                  👤 ผู้ประสานงาน: ${esc(rl.organizer)} ${rl.contactLine ? `(LINE: ${esc(rl.contactLine)})` : ''}
                </div>
                <p style="font-size:0.92rem;">${esc(rl.description)}</p>
                ${renderPaymentAttachmentBox(rl.paymentInfo, rl.title, rl.id)}
                <div class="progress-bar"><div class="progress-fill" style="width:${Math.max(10, pct)}%;"></div></div>
                <div style="font-size:0.8rem;color:var(--navy);margin-bottom:12px;">
                  <strong>เพื่อนที่ลงชื่อร่วมพลแล้ว:</strong> ${volNames.length ? esc(volNames.join(', ')) : 'รอเพื่อนร่วมบุญคนแรก!'}
                </div>
              </div>
              <div class="btn-row">
                <button type="button" class="btn ${joined ? 'btn-green' : 'btn-primary'} btn-sm" data-toggle-rally="${rl.id}">
                  ${joined ? '✅ ลงชื่อร่วมพลแล้ว' : '🙋‍♀️ ลงชื่ออาสา / ร่วมบุญ'}
                </button>
                <a href="https://line.me/R/msg/text/?${encodeURIComponent(lineMsg)}" target="_blank" rel="noopener" class="btn btn-line btn-sm">💬 ส่ง LINE ชวนเพื่อน</a>
                <button type="button" class="btn btn-outline btn-sm" data-email-rally="${rl.id}">📧 ส่งอีเมลระดมพล</button>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>

    <!-- Retirement Travel Club -->
    <div class="section-head">
      <div>
        <h2 class="section-title">${titleIcon('plane')}<span>ชมรมเที่ยววัยเก๋า &amp; ทริปหลังเกษียณ ฉ.ส. 35</span></h2>
        <p class="section-sub">ชวนเพื่อนทุกห้องไปเที่ยวด้วยกันแบบเดินชิลล์ สบายๆ ผูกพันกันได้ตลอดทั้งปี</p>
      </div>
      <button class="btn btn-primary btn-sm" id="proposeTripBtn">➕ เสนอทริปใหม่ชวนเพื่อน</button>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-bottom:24px;">
      ${state.trips
        .map((t) => {
          const joined = t.joinedProfileIds.includes(me.id);
          const names = t.joinedProfileIds
            .map((pid) => {
              const p = state.profiles.find((x) => x.id === pid);
              return p ? `${p.nickname}(${getRoomCode(state, p.roomId).replace(/^ม\./, '')})` : '';
            })
            .filter(Boolean);
          return `
            <article class="card card-warm" style="display:flex;flex-direction:column;justify-content:space-between;margin:0;">
              <div>
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                  <span class="badge-soft badge-green">${esc(t.pace)}</span>
                  <span class="badge-soft">${t.joinedProfileIds.length}/${t.maxSeats} ที่นั่ง</span>
                </div>
                <h3 style="font-size:1.15rem;margin-bottom:8px;">${esc(t.title)}</h3>
                <div style="font-size:0.9rem;color:var(--ink-muted);margin-bottom:8px;">
                  📅 <strong>วันเดินทาง:</strong> ${esc(t.dateLabel)}<br/>
                  💰 <strong>งบประมาณ:</strong> ${esc(t.budget)}<br/>
                  🧭 <strong>หัวหน้าทริป:</strong> ${esc(t.hostName)}
                </div>
                <p style="font-size:0.92rem;">${esc(t.description)}</p>
                ${renderPaymentAttachmentBox(t.paymentInfo, t.title, t.id)}
                <div style="font-size:0.82rem;color:var(--navy);background:rgba(18,51,112,0.06);padding:8px 10px;border-radius:10px;margin-bottom:12px;">
                  <strong>เพื่อนที่สนใจแล้ว:</strong> ${names.length ? esc(names.join(', ')) : 'ยังไม่มีผู้ลงชื่อ'}
                </div>
              </div>
              <div class="btn-row">
                <button type="button" class="btn ${joined ? 'btn-green' : 'btn-primary'} btn-sm" data-toggle-trip="${t.id}">
                  ${joined ? '✅ ลงชื่อสนใจแล้ว' : '🙋‍♀️ สนใจไปด้วย!'}
                </button>
                ${t.lineGroupUrl ? `<a href="${esc(t.lineGroupUrl)}" target="_blank" rel="noopener" class="btn btn-line btn-sm">💬 กลุ่ม LINE ทริป</a>` : ''}
                <button type="button" class="btn btn-outline btn-sm" data-trip-cal="${t.id}">📅 ลงปฏิทิน</button>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>

    <!-- Opt-In Regional & Province Map (Friends Across Thailand) -->
    ${renderRegionalDistributionCard(dash)}

    <!-- Care & Friends-Help-Friends -->
    <div class="section-head">
      <div>
        <h2 class="section-title">${titleIcon('flower')}<span>สายใยรุ่น 35: ข่าวมงคล • ห่วงใย</span></h2>
      </div>
      <button class="btn btn-navy btn-sm" id="addCarePostBtn">✍️ โพสต์แบ่งปัน</button>
    </div>
    <div class="room-pills" style="margin-bottom:12px;">
      <button class="room-pill ${careFilter === 'all' ? 'active' : ''}" data-care-filter="all">ทั้งหมด</button>
      <button class="room-pill" id="careToShopsBtn">🛍️ ฝากร้านเพื่อน →</button>
      <button class="room-pill ${careFilter === 'milestone' ? 'active' : ''}" data-care-filter="milestone">🎉 ข่าวมงคล/เกษียณ</button>
      <button class="room-pill ${careFilter === 'care' ? 'active' : ''}" data-care-filter="care">💐 ห่วงใย/เยี่ยมไข้</button>
    </div>
    ${filteredCare
      .map(
        (c) => `
      <article class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="badge-soft">${esc(c.categoryLabel)}</span>
          <span style="font-size:0.82rem;color:var(--ink-muted);">${esc(c.authorName)} • ${esc(c.createdAt)}</span>
        </div>
        <h3 style="font-size:1.12rem;margin-bottom:6px;">${esc(c.title)}</h3>
        <p>${esc(c.content)}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span style="font-size:0.86rem;color:var(--green);font-weight:600;">${esc(c.contactInfo)}</span>
          <button type="button" class="btn btn-outline btn-sm" data-heart-care="${c.id}">❤️ ส่งกำลังใจ (${c.hearts})</button>
        </div>
      </article>`
      )
      .join('')}

    <!-- Calendar & Email Reminder Schedule -->
    <div class="section-head">
      <div><h2 class="section-title">${titleIcon('calendar')}<span>ปฏิทิน &amp; แผนเตือนนัดเลี้ยงรุ่น 5 จังหวะ</span></h2></div>
      <button class="btn btn-primary btn-sm" id="openEmailComposerFromTravel">📧 เปิดหน้าส่งอีเมลเตือนนัด</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>จังหวะแจ้งเตือน</th><th>ช่องทางหลัก</th><th>สิ่งที่ส่งให้เพื่อน 12 ห้อง</th></tr></thead>
          <tbody>
            ${REMINDER_TIMELINE.map((r) => `<tr><td><strong>${esc(r.stage)}</strong></td><td><span class="badge-soft">${esc(r.channel)}</span></td><td>${esc(r.action)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="btn-row" style="margin-top:14px;">
        <a href="${esc(buildGoogleCalendarUrl(event))}" target="_blank" rel="noopener" class="btn btn-navy btn-sm">📅 เพิ่มลง Google Calendar</a>
        <button type="button" class="btn btn-outline btn-sm" id="travelDownloadIcsBtn">🍎 ดาวน์โหลดไฟล์ปฏิทิน (.ics)</button>
      </div>
    </div>
  `;
}

function bindRegisterAndTravelEvents() {
  bindFolds();
  document.getElementById('subRsvpBtn').onclick = () => {
    registerSubTab = 'rsvp';
    render();
  };
  document.getElementById('subTravelBtn').onclick = () => {
    registerSubTab = 'travel';
    render();
  };
  document.getElementById('subShopsBtn').onclick = () => {
    registerSubTab = 'shops';
    render();
  };

  if (registerSubTab === 'rsvp') {
    bindRsvpBodyEvents();
  } else if (registerSubTab === 'shops') {
    bindShopsBody();
  } else {
    bindTravelBodyEvents();
  }
}

function bindRsvpBodyEvents() {
  const me = getActiveProfile(state);
  const event = getActiveEvent(state);

  const yearSel = document.getElementById('eventYearSelect');
  if (yearSel) {
    yearSel.onchange = (e) => {
      state.activeEventId = e.target.value;
      persist();
      render();
    };
  }

  const icsBtn = document.getElementById('downloadIcsBtn');
  if (icsBtn) {
    icsBtn.onclick = () => {
      downloadIcsCalendarFile(event);
      showToast('ดาวน์โหลดไฟล์ปฏิทิน (.ics) พร้อมเตือนอัตโนมัติ 7 วัน / 1 วัน / 3 ชม. แล้ว!');
    };
  }

  const form = document.getElementById('rsvpForm');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const nickVal = document.getElementById('rsvpNickname')?.value.trim();
      if (nickVal) {
        me.nickname = nickVal;
        updateHeaderRoleBadge();
      }
      const rsvpStatus = document.getElementById('rsvpStatus').value;
      const guestCount = Number(document.getElementById('rsvpGuests').value);
      const dietaryNote = document.getElementById('rsvpDiet').value.trim();
      const totalAmount = rsvpStatus === 'going' ? Number(event.feeMember) + guestCount * Number(event.feeGuest) : 0;

      let reg = getRegistrationFor(state, me.id, event.id);
      if (!reg) {
        reg = { id: `reg-${Date.now()}`, eventId: event.id, profileId: me.id, paymentStatus: 'unpaid', slipDataUrl: '', slipKb: 0, slipHash: '' };
        state.registrations.push(reg);
      }
      Object.assign(reg, { rsvpStatus, guestCount, dietaryNote, totalAmount, updatedAt: 'เมื่อสักครู่' });
      persist();
      render();
      if (rsvpStatus === 'going') celebrateBlossoms();
      showToast('บันทึกการลงทะเบียนเรียบร้อยแล้ว! 🎉');
    };
  }

  const dlQrBtn = document.getElementById('downloadQrBtn');
  if (dlQrBtn) {
    dlQrBtn.onclick = () => {
      const reg = getRegistrationFor(state, me.id, event.id);
      downloadPromptPayQrImage({
        target: event.promptpayId,
        accountName: event.bankAccountHolder || event.promptpayAccountName,
        bankName: event.bankName,
        accountNo: event.bankAccountNo,
        amount: reg ? reg.totalAmount : event.feeMember,
        eventTitle: event.title
      });
      showToast('บันทึกรูป QR พร้อมเพย์และข้อมูลบัญชีแล้ว นำไปสแกนในแอปธนาคารได้เลย!');
    };
  }

  const copyBank = document.getElementById('copyBankAcctBtn');
  if (copyBank) copyBank.onclick = () => copyText(event.bankAccountNo, `คัดลอกเลขบัญชี ${event.bankAccountNo} (${event.bankName}) แล้ว!`);

  const copyPp = document.getElementById('copyPpBtn');
  if (copyPp) copyPp.onclick = () => copyText(event.promptpayId, `คัดลอกเลขพร้อมเพย์ ${event.promptpayId} แล้ว!`);

  const slipInput = document.getElementById('slipFileInput');
  if (slipInput) {
    slipInput.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        showToast('กำลังย่อขนาดสลิปให้เบาและเร็ว...');
        const compressed = await compressImageFile(file, 1080, 0.74);
        const hash = await hashStringSha256(compressed.dataUrl.slice(0, 6000));
        const dup = state.registrations.find(
          (r) => r.eventId === event.id && r.profileId !== me.id && r.slipHash === hash && r.paymentStatus !== 'rejected'
        );
        if (dup) {
          showToast('⚠️ ตรวจพบสลิปนี้ถูกแนบไปแล้ว กรุณาตรวจสอบอีกครั้ง');
          return;
        }
        let reg = getRegistrationFor(state, me.id, event.id);
        if (!reg) {
          reg = { id: `reg-${Date.now()}`, eventId: event.id, profileId: me.id, rsvpStatus: 'going', guestCount: 0, dietaryNote: '', totalAmount: event.feeMember };
          state.registrations.push(reg);
        }
        Object.assign(reg, { slipDataUrl: compressed.dataUrl, slipKb: compressed.approxKb, slipHash: hash, paymentStatus: 'pending', updatedAt: 'เมื่อสักครู่' });
        persist();
        render();
        celebrateBlossoms();
        showToast(`แนบสลิปสำเร็จ (${compressed.approxKb} KB) รอประธานรุ่น/ตัวแทนห้องยืนยันครับ`);
      } catch (err) {
        showToast(err.message || 'ไม่สามารถอ่านรูปสลิปได้');
      }
    };
  }

  const ticketBtn = document.getElementById('downloadETicketBtn');
  if (ticketBtn) {
    ticketBtn.onclick = () => {
      const reg = getRegistrationFor(state, me.id, event.id);
      downloadETicketPng({ member: me, roomCode: getRoomCode(state, me.roomId), event, rsvp: reg, payment: { status: reg?.paymentStatus || 'unpaid' } });
      showToast('ดาวน์โหลดรูปบัตร E-Ticket แล้ว นำไปแชร์ลงกลุ่ม LINE ห้องได้เลย!');
    };
  }
}

function bindTravelBodyEvents() {
  const me = getActiveProfile(state);
  const event = getActiveEvent(state);

  // Merit / Volunteer / SOS Rally Handlers
  document.querySelectorAll('[data-toggle-rally]').forEach((btn) => {
    btn.onclick = (ev) => {
      const rl = (state.rallies || []).find((x) => x.id === btn.dataset.toggleRally);
      if (!rl) return;
      rl.volunteerIds = rl.volunteerIds || [];
      if (rl.volunteerIds.includes(me.id)) {
        rl.volunteerIds = rl.volunteerIds.filter((id) => id !== me.id);
        showToast('ยกเลิกการลงชื่ออาสาแล้ว');
      } else {
        rl.volunteerIds.push(me.id);
        spawnHeartBurst(ev, '🙏');
        showToast('อนุโมทนาและขอบคุณที่ร่วมระดมพลกับเพื่อน ฉ.ส. 35 ครับ! 🙏');
      }
      persist();
      render();
    };
  });

  document.querySelectorAll('[data-email-rally]').forEach((btn) => {
    btn.onclick = () => {
      const rl = (state.rallies || []).find((x) => x.id === btn.dataset.emailRally);
      if (!rl) return;
      if (isPresident(me)) {
        openAnnouncementEmailModal({
          title: `${rl.typeLabel}: ${rl.title}`,
          body: `📅 ${rl.dateLabel}\n📍 ${rl.location}\nผู้ประสานงาน: ${rl.organizer}\n\n${rl.description}`,
          paymentInfo: rl.paymentInfo
        });
      } else {
        const subject = `[ระดมพล ฉ.ส. 35] ${rl.title}`;
        const body = `สวัสดีเพื่อนๆ ฉ.ส. 35\n\n${rl.typeLabel}: ${rl.title}\n📅 ${rl.dateLabel}\n📍 ${rl.location}\n\n${rl.description}\n\n👉 ลงชื่อร่วมบุญ/อาสาได้ที่เว็บ ฉ.ส. 35: ${location.href.split('#')[0]}`;
        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        showToast('เปิดหน้าอีเมลพร้อมข้อความระดมพลแล้ว (สำหรับส่งทั้งรุ่นทั้งหมดใช้สิทธิ์ประธานรุ่น)');
      }
    };
  });

  const createRallyBtn = document.getElementById('createRallyBtn');
  if (createRallyBtn) {
    createRallyBtn.onclick = () => {
      let tempRlQr = '';
      openModal(`
        <h3>🙏 เปิดระดมพลงานบุญ / งานอาสา / ขอความช่วยเหลือ ฉ.ส. 35</h3>
        <form id="newRallyForm" class="form-grid two-col" style="margin-top:12px;">
          <div class="form-group">
            <label>ประเภทการระดมพล</label>
            <select class="input" id="rlType">
              <option value="merit">🙏 งานบุญ / ผ้าป่าการศึกษา / โรงทาน</option>
              <option value="volunteer">🤝 งานอาสา / ช่วยเหลือสังคม</option>
              <option value="sos">🆘 ประกาศขอความช่วยเหลือด่วน (เพื่อนช่วยเพื่อน)</option>
            </select>
          </div>
          <div class="form-group"><label>เป้าหมายจำนวนเพื่อนอาสา (คน)</label><input class="input" type="number" id="rlTarget" value="20" min="1" /></div>
          <div class="form-group" style="grid-column:1/-1;"><label>หัวข้อระดมพล / เรื่องที่ขอความช่วยเหลือ *</label><input class="input" id="rlTitle" required placeholder="เช่น ขอรับบริจาคโลหิต / ชวนร่วมตั้งโรงทาน / งานบุญ..." /></div>
          <div class="form-group"><label>วัน-เวลานัดหมาย *</label><input class="input" id="rlDate" required placeholder="เช่น อาทิตย์ที่ 14 มี.ค. 2570 • 09:00 น." /></div>
          <div class="form-group"><label>สถานที่ / ช่องทางประสาน *</label><input class="input" id="rlLoc" required placeholder="สถานที่นัดพบ หรือ โรงพยาบาล" /></div>
          <div class="form-group" style="grid-column:1/-1;"><label>รายละเอียด &amp; สิ่งที่ต้องการให้เพื่อนช่วย *</label><textarea class="input" id="rlDesc" required></textarea></div>
          <div style="grid-column:1/-1;padding:12px;border-radius:12px;background:var(--cream);border:1px solid var(--border);">
            <strong style="color:var(--navy);display:block;margin-bottom:8px;">💳 แนบ QR &amp; เลขบัญชีร่วมทำบุญ/ช่วยเหลือ (ไม่บังคับ)</strong>
            <div class="form-grid two-col">
              <div class="form-group"><label>ธนาคาร</label><select class="input" id="rlBank"><option value="">-- ไม่ระบุ --</option>${THAI_BANKS.map((b) => `<option value="${b}">${b}</option>`).join('')}</select></div>
              <div class="form-group"><label>ชื่อ–นามสกุล บัญชี</label><input class="input" id="rlHolder" /></div>
              <div class="form-group"><label>เลขที่บัญชีธนาคาร</label><input class="input" id="rlAcct" /></div>
              <div class="form-group"><label>เลขพร้อมเพย์ (สร้าง QR อัตโนมัติ)</label><input class="input" id="rlPp" /></div>
              <div class="form-group" style="grid-column:1/-1;"><label>หรืออัปโหลดรูป QR ร่วมทำบุญ</label><input type="file" accept="image/*" id="rlQrFile" class="input" style="padding:8px;" /><small id="rlQrInfo" style="color:var(--green);"></small></div>
            </div>
          </div>
          <div class="btn-row" style="grid-column:1/-1;justify-content:flex-end;">
            <button type="button" class="btn btn-outline btn-sm" id="cancelRlFormBtn">ยกเลิก</button>
            <button type="submit" class="btn btn-primary btn-sm">🙏 ประกาศระดมพลทันที</button>
          </div>
        </form>
      `);
      document.getElementById('cancelRlFormBtn').onclick = closeModal;
    hidePaymentFields('rlAcct');
      document.getElementById('rlQrFile').onchange = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const res = await compressImageFile(f, 640, 0.78);
        tempRlQr = res.dataUrl;
        document.getElementById('rlQrInfo').textContent = `แนบ QR แล้ว (${res.approxKb} KB) ✓`;
      };
      document.getElementById('newRallyForm').onsubmit = (e) => {
        e.preventDefault();
        const type = document.getElementById('rlType').value;
        const typeLabels = {
          merit: '🙏 งานบุญ / ผ้าป่าการศึกษา',
          volunteer: '🤝 งานอาสา / ช่วยเหลือชุมชน',
          sos: '🆘 ประกาศขอความช่วยเหลือด่วน'
        };
        const acct = document.getElementById('rlAcct').value.trim();
        const pp = document.getElementById('rlPp').value.trim();
        const payInfo = acct || pp || tempRlQr
          ? {
              bankName: document.getElementById('rlBank').value,
              accountHolder: document.getElementById('rlHolder').value.trim(),
              accountNo: acct,
              promptpayId: pp,
              amount: 0,
              qrImageUrl: tempRlQr
            }
          : null;
        state.rallies = state.rallies || [];
        state.rallies.unshift({
          id: `rally-${Date.now()}`,
          type,
          typeLabel: typeLabels[type],
          title: document.getElementById('rlTitle').value.trim(),
          dateLabel: document.getElementById('rlDate').value.trim(),
          location: document.getElementById('rlLoc').value.trim(),
          targetVolunteers: Number(document.getElementById('rlTarget').value || 20),
          organizer: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
          contactLine: me.lineId || '',
          description: document.getElementById('rlDesc').value.trim(),
          paymentInfo: payInfo,
          volunteerIds: [me.id]
        });
        persist();
        closeModal();
        render();
        celebrateBlossoms();
        showToast('เปิดประกาศระดมพลเพื่อน ฉ.ส. 35 เรียบร้อยแล้ว! 🙏');
      };
    };
  }

  document.querySelectorAll('[data-toggle-trip]').forEach((btn) => {
    btn.onclick = () => {
      const trip = state.trips.find((t) => t.id === btn.dataset.toggleTrip);
      if (!trip) return;
      if (trip.joinedProfileIds.includes(me.id)) {
        trip.joinedProfileIds = trip.joinedProfileIds.filter((id) => id !== me.id);
        showToast('ยกเลิกการลงชื่อทริปแล้ว');
      } else {
        trip.joinedProfileIds.push(me.id);
        celebrateBlossoms();
        showToast('ลงชื่อสนใจทริปแล้ว! เจอกันทริปวัยเก๋านะเพื่อน ✈️');
      }
      persist();
      render();
    };
  });

  document.querySelectorAll('[data-trip-cal]').forEach((btn) => {
    btn.onclick = () => {
      const trip = state.trips.find((t) => t.id === btn.dataset.tripCal);
      if (!trip) return;
      downloadIcsCalendarFile({
        buddhistYear: 'Trip',
        title: trip.title,
        themeName: trip.pace,
        eventDateIso: trip.dateIso,
        venueName: trip.hostName,
        feeMember: 0,
        venueMapUrl: trip.lineGroupUrl
      });
      showToast('ดาวน์โหลดนัดทริปลงปฏิทิน (.ics) แล้ว!');
    };
  });

  document.querySelectorAll('[data-find-prov]').forEach((btn) => {
    btn.onclick = () => {
      selectedRoomFilter = 'all';
      yearbookSearch = btn.dataset.findProv;
      setTab('yearbook');
    };
  });

  document.getElementById('proposeTripBtn').onclick = () => {
    let tempTripQr = '';
    openModal(`
      <h3>✈️ เสนอทริปเที่ยววัยเก๋าชวนเพื่อน 12 ห้อง</h3>
      <form id="newTripForm" class="form-grid two-col" style="margin-top:12px;">
        <div class="form-group" style="grid-column:1/-1;"><label>ชื่อทริป *</label><input class="input" id="ntTitle" required placeholder="เช่น ทริปเขาค้อ-ภูทับเบิก 2 วัน 1 คืน" /></div>
        <div class="form-group"><label>ช่วงวันที่เดินทาง *</label><input class="input" id="ntDate" required placeholder="เช่น กุมภาพันธ์ 2570" /></div>
        <div class="form-group"><label>งบประมาณโดยประมาณ</label><input class="input" id="ntBudget" placeholder="เช่น 3,500 บาท/ท่าน" /></div>
        <div class="form-group"><label>สไตล์การเดินเที่ยว</label><input class="input" id="ntPace" value="เดินชิลล์วัยเก๋า 🌿 สบายๆ ไม่เร่งรีบ" /></div>
        <div class="form-group"><label>ลิงก์กลุ่ม LINE ทริป (ถ้ามี)</label><input class="input" id="ntLine" placeholder="https://line.me/R/ti/g/..." /></div>
        <div class="form-group" style="grid-column:1/-1;"><label>รายละเอียดชวนเพื่อน *</label><textarea class="input" id="ntDesc" required></textarea></div>
        <div style="grid-column:1/-1;padding:12px;border-radius:12px;background:var(--cream);border:1px solid var(--border);">
          <strong style="color:var(--navy);display:block;margin-bottom:8px;">💳 ข้อมูลโอนเงินมัดจำ/ค่าทริป &amp; QR Code (ไม่บังคับ)</strong>
          <div class="form-grid two-col">
            <div class="form-group"><label>ธนาคาร</label><select class="input" id="ntBank"><option value="">-- ไม่ระบุ --</option>${THAI_BANKS.map((b) => `<option value="${b}">${b}</option>`).join('')}</select></div>
            <div class="form-group"><label>ชื่อ–นามสกุล เจ้าของบัญชี</label><input class="input" id="ntHolder" placeholder="ชื่อ-นามสกุลผู้รับโอน" /></div>
            <div class="form-group"><label>เลขที่บัญชีธนาคาร</label><input class="input" id="ntAcct" placeholder="xxx-x-xxxxx-x" /></div>
            <div class="form-group"><label>เบอร์พร้อมเพย์ (สร้าง QR อัตโนมัติ)</label><input class="input" id="ntPp" placeholder="08x-xxx-xxxx" /></div>
            <div class="form-group"><label>ยอดโอน/มัดจำ (บาท)</label><input class="input" type="number" id="ntAmt" placeholder="เช่น 1500" /></div>
            <div class="form-group"><label>หรืออัปโหลดรูป QR บัญชี</label><input type="file" accept="image/*" id="ntQrFile" class="input" style="padding:8px;" /><small id="ntQrInfo" style="color:var(--green);"></small></div>
          </div>
        </div>
        <div class="btn-row" style="grid-column:1/-1;justify-content:flex-end;">
          <button type="button" class="btn btn-outline btn-sm" id="cancelNtBtn">ยกเลิก</button>
          <button type="submit" class="btn btn-primary btn-sm">✈️ ประกาศชวนเพื่อนเลย!</button>
        </div>
      </form>
    `);
    document.getElementById('cancelNtBtn').onclick = closeModal;
    hidePaymentFields('ntAcct');
    document.getElementById('ntQrFile').onchange = async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const res = await compressImageFile(f, 640, 0.78);
      tempTripQr = res.dataUrl;
      document.getElementById('ntQrInfo').textContent = `แนบ QR แล้ว (${res.approxKb} KB) ✓`;
    };
    document.getElementById('newTripForm').onsubmit = (e) => {
      e.preventDefault();
      const acct = document.getElementById('ntAcct').value.trim();
      const pp = document.getElementById('ntPp').value.trim();
      const payInfo = acct || pp || tempTripQr
        ? {
            bankName: document.getElementById('ntBank').value,
            accountHolder: document.getElementById('ntHolder').value.trim(),
            accountNo: acct,
            promptpayId: pp,
            amount: Number(document.getElementById('ntAmt').value || 0),
            qrImageUrl: tempTripQr
          }
        : null;
      state.trips.unshift({
        id: `trip-${Date.now()}`,
        title: document.getElementById('ntTitle').value.trim(),
        dateLabel: document.getElementById('ntDate').value.trim(),
        dateIso: '2027-02-14T08:00:00+07:00',
        budget: document.getElementById('ntBudget').value.trim() || 'แชร์ตามจริง',
        pace: document.getElementById('ntPace').value.trim(),
        hostName: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
        maxSeats: 24,
        lineGroupUrl: document.getElementById('ntLine').value.trim(),
        description: document.getElementById('ntDesc').value.trim(),
        paymentInfo: payInfo,
        joinedProfileIds: [me.id]
      });
      persist();
      closeModal();
      render();
      showToast('เพิ่มทริปพร้อมข้อมูลโอนเงินเรียบร้อยแล้ว!');
    };
  };
  document.querySelectorAll('[data-edit-ann]').forEach((btn) => {
    btn.onclick = () => openAnnouncementEditor(editorApp(), btn.dataset.editAnn);
  });
  document.querySelectorAll('[data-del-ann]').forEach((btn) => {
    btn.onclick = () => askDeleteAnnouncement(editorApp(), btn.dataset.delAnn);
  });
  loadPics();
  bindPaymentAttachmentButtons();
  document.querySelectorAll('[data-email-ann]').forEach((btn) => {
    btn.onclick = () => {
      const a = state.announcements.find((x) => x.id === btn.dataset.emailAnn);
      if (a) openAnnouncementEmailModal(a);
    };
  });

  const homePostAnn = document.getElementById('homePostAnnBtn');
  if (homePostAnn) homePostAnn.onclick = () => openNewAnnouncementModal();

  bindLiveVideoButtons(newsContext, () => { renderGlobalBroadcast(); render(); });
  bindWelcomeSpotlight(newsContext());
  bindPinGuideBanner();
  bindPlkWeatherStrip({ esc, openModal, closeModal, venueMapUrl: getActiveEvent(state)?.venueMapUrl || '' });
  bindHomePhotoSpotlight(photoApp, () => { storiesSubTab = 'photos'; setTab('stories'); }, () => (newsContext().trusted ? openShareCard(newsContext) : openIdentityModal()));
  const nosSongs = document.getElementById('nosSongsBtn');
  if (nosSongs) nosSongs.onclick = () => { pollsSubTab = 'songs'; setTab('polls'); };
  document.querySelectorAll('[data-nos-prompt]').forEach((b) => {
    b.onclick = () => (canJoinActivities() ? openStoryModal(b.dataset.nosPrompt) : openIdentityModal());
  });
  bindGameHubCard({
    me: getActiveProfile(state),
    profiles: state.profiles,
    roomCode: (rid) => getRoomCode(state, rid),
    esc,
    openModal,
    closeModal,
    toast: showToast,
    openBingo: openNicknameGame
  });
  // Google Meet Hub Handlers
  const createMeetBtn = document.getElementById('homeCreateMeetBtn');
  if (createMeetBtn) createMeetBtn.onclick = () => openMeetEditorModal(null);

  document.querySelectorAll('[data-edit-meet]').forEach((btn) => {
    btn.onclick = () => {
      const mt = (state.meetings || []).find((x) => x.id === btn.dataset.editMeet);
      if (mt) openMeetEditorModal(mt);
    };
  });

  document.querySelectorAll('[data-rsvp-meet]').forEach((btn) => {
    btn.onclick = (ev) => {
      const mt = (state.meetings || []).find((x) => x.id === btn.dataset.rsvpMeet);
      const me = getActiveProfile(state);
      if (!mt) return;
      mt.attendeeIds = mt.attendeeIds || [];
      if (mt.attendeeIds.includes(me.id)) {
        mt.attendeeIds = mt.attendeeIds.filter((id) => id !== me.id);
        showToast('ยกเลิกการลงชื่อเข้าประชุมแล้ว');
      } else {
        mt.attendeeIds.push(me.id);
        spawnHeartBurst(ev, '📹');
        showToast('ลงชื่อเข้าประชุม Google Meet เรียบร้อยแล้ว!');
      }
      persist();
      render();
    };
  });

  document.querySelectorAll('[data-cal-meet]').forEach((btn) => {
    btn.onclick = () => {
      const mt = (state.meetings || []).find((x) => x.id === btn.dataset.calMeet);
      if (!mt) return;
      downloadIcsCalendarFile({
        buddhistYear: 'Meet',
        title: `📹 Google Meet: ${mt.title}`,
        themeName: mt.scopeLabel,
        eventDateIso: mt.dateIso,
        venueName: mt.meetUrl,
        feeMember: 0,
        venueMapUrl: mt.meetUrl
      });
      showToast('ดาวน์โหลดนัดประชุม Google Meet ลงปฏิทิน (.ics) พร้อมเตือนอัตโนมัติแล้ว!');
    };
  });

  document.querySelectorAll('[data-join-ann]').forEach((btn) => {
    btn.onclick = (ev) => {
      const a = state.announcements.find((x) => x.id === btn.dataset.joinAnn);
      const me = getActiveProfile(state);
      if (!a) return;
      a.participants = a.participants || [];
      if (a.participants.includes(me.id)) {
        a.participants = a.participants.filter((id) => id !== me.id);
        showToast('ยกเลิกการลงชื่อร่วมกิจกรรมแล้ว');
      } else {
        a.participants.push(me.id);
        spawnHeartBurst(ev, '🙌');
        showToast('ลงชื่อร่วมกิจกรรมเรียบร้อยแล้ว! เจอกันนะเพื่อน 🏫');
      }
      persist();
      render();
    };
  });

  document.querySelectorAll('.ann-comment-form').forEach((form) => {
    form.onsubmit = (e) => {
      e.preventDefault();
      const a = state.announcements.find((x) => x.id === form.dataset.annId);
      const inp = form.querySelector('input');
      const text = inp.value.trim();
      if (!a || !text) return;
      const me = getActiveProfile(state);
      a.comments = a.comments || [];
      a.comments.push({
        id: `ac-${Date.now()}`,
        authorName: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
        text,
        createdAt: 'เมื่อสักครู่'
      });
      persist();
      render();
      showToast('เพิ่มความคิดเห็นใต้ประกาศแล้ว!');
    };
  });

  document.getElementById('careToShopsBtn').onclick = goShops;
  document.querySelectorAll('[data-care-filter]').forEach((b) => {
    b.onclick = () => {
      careFilter = b.dataset.careFilter;
      render();
    };
  });
  document.querySelectorAll('[data-heart-care]').forEach((b) => {
    b.onclick = () => {
      const post = state.carePosts.find((c) => c.id === b.dataset.heartCare);
      if (!post) return;
      post.hearts += 1;
      persist();
      render();
      showToast('ส่งกำลังใจให้เพื่อนเรียบร้อย ❤️');
    };
  });
  document.getElementById('addCarePostBtn').onclick = () => {
    const labels = { milestone: '🎉 ข่าวมงคล / ยินดีกับเพื่อน', care: '💐 ส่งกำลังใจ / ข่าวห่วงใย' };
    openModal(`
      <h3>💐 โพสต์แบ่งปันเรื่องราว ฉ.ส. 35</h3>
      <form id="careForm" class="form-grid" style="margin-top:12px;">
        <div class="form-group">
          <label>หมวดหมู่</label>
          <select class="input" id="cfCat">
            <option value="milestone">🎉 ข่าวมงคล / เกษียณ</option>
            <option value="care">💐 ข่าวห่วงใย / เยี่ยมไข้</option>
          </select>
        </div>
        <div class="form-group"><label>หัวข้อ *</label><input class="input" id="cfTitle" required /></div>
        <div class="form-group"><label>รายละเอียด *</label><textarea class="input" id="cfBody" required></textarea></div>
        <div class="form-group"><label>ช่องทางติดต่อ</label><input class="input" id="cfContact" placeholder="LINE / เบอร์โทร" /></div>
        <div class="btn-row" style="justify-content:flex-end;">
          <button type="button" class="btn btn-outline btn-sm" id="cancelCfBtn">ยกเลิก</button>
          <button type="submit" class="btn btn-primary btn-sm">โพสต์แบ่งปัน</button>
        </div>
      </form>
    `);
    document.getElementById('cancelCfBtn').onclick = closeModal;
    document.getElementById('careForm').onsubmit = (e) => {
      e.preventDefault();
      const cat = document.getElementById('cfCat').value;
      state.carePosts.unshift({
        id: `care-${Date.now()}`,
        category: cat,
        categoryLabel: labels[cat],
        title: document.getElementById('cfTitle').value.trim(),
        content: document.getElementById('cfBody').value.trim(),
        authorName: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
        contactInfo: document.getElementById('cfContact').value.trim(),
        createdAt: 'เมื่อสักครู่',
        hearts: 1
      });
      persist();
      closeModal();
      render();
      showToast('โพสต์เรื่องราวเรียบร้อยแล้ว!');
    };
  };

  document.getElementById('openEmailComposerFromTravel').onclick = () => openEmailReminderModal();
  document.getElementById('travelDownloadIcsBtn').onclick = () => {
    downloadIcsCalendarFile(event);
    showToast('ดาวน์โหลดไฟล์ปฏิทิน (.ics) แล้ว!');
  };
}

// ============================================================================
// TAB 6: PRESIDENT SUPER ADMIN & 12-ROOM CO-REPS CONSOLE
// ============================================================================

let adminDeviceCounts = {};
let adminDeviceCountsAt = 0;
function ensureAdminDeviceCounts() {
  if (IS_DEMO || !isCommittee() || Date.now() - adminDeviceCountsAt < 30000) return;
  adminDeviceCountsAt = Date.now();
  pinApi.status('').then((st) => {
    if (st?.deviceCounts) {
      adminDeviceCounts = st.deviceCounts;
      if (currentTab === 'admin') render();
    }
  }).catch(() => {});
}

function renderClaimsCard() {
  if (!isCommittee() && !isRoomRep()) return '';
  ensureAdminDeviceCounts();
  const rows = access.claims
    .map((c, i) => {
      const p = state.profiles.find((x) => x.id === c.profileId);
      if (!p) return '';
      const dCount = Number(adminDeviceCounts[p.id] || 0);
      return `
        <div style="padding:10px;border-radius:12px;background:var(--cream);margin-bottom:8px;">
          <span class="badge-soft badge-coral" style="float:right;">⏳ รอยืนยัน</span>
          <strong>${esc(p.nickname)}</strong> (${getRoomCode(state, p.roomId)}) ${esc(p.maidenName)}<br/>
          <small>📞 ${esc(p.phone || '-')} • ${p.isVerified ? '<strong>ขอใช้ชื่อนี้บนเครื่องใหม่ โทรถามเจ้าตัวก่อน</strong>' : 'สมัครใหม่'}${dCount ? ` • <strong style="color:#B45309;">📱 ผูกอยู่แล้ว ${dCount} เครื่อง</strong>` : ''} • ${formatThaiDateTime(c.at)}</small>
          <div class="btn-row" style="margin-top:8px;">
            <button class="btn btn-green btn-sm" data-claim-ok="1" data-claim-idx="${i}">✅ ใช่เพื่อนเราจริง</button>
            <button class="btn btn-outline btn-sm" data-claim-ok="0" data-claim-idx="${i}">❌ ไม่ใช่</button>
            ${isCommittee() && p.isVerified ? `<button class="btn btn-outline btn-sm" data-pin-reset="${esc(p.id)}">🔄 รีเซต PIN</button>` : ''}
          </div>
        </div>`;
    })
    .join('');
  const me = getActiveProfile(state);
  const confirmed = state.profiles
    .filter((p) => p.isVerified && p.role !== 'president' && canManageRoom(me, p.roomId))
    .sort((a, b) => a.roomId - b.roomId);
  return `
    <div class="card" style="margin:0;border-color:var(--coral);">
      <h3 style="margin-bottom:6px;">🪪 ยืนยันตัวตนเพื่อน (รอ ${waitingClaims().length} คน)</h3>
      <p style="font-size:0.88rem;">โทรคุยกับเจ้าตัว หรือถามในกลุ่ม LINE ห้องก่อนกดยืนยัน คนที่ยังไม่ยืนยันจะไม่เห็นแชท เบอร์โทร และลิงก์กลุ่ม</p>
      ${rows || '<p style="color:var(--green);margin:0;">ไม่มีคำขอค้าง ✓</p>'}
      <details id="confirmedList" style="margin-top:12px;">
        <summary style="cursor:pointer;font-weight:700;color:var(--green);">✅ ยืนยันแล้ว ${confirmed.length} คน (แตะดูรายชื่อ)</summary>
        ${confirmed.map((p) => `<div style="padding:6px 0;border-bottom:1px solid var(--border);">${getRoomCode(state, p.roomId)} <strong>${esc(p.nickname)}</strong> ${esc(p.maidenName)}</div>`).join('')}
      </details>
    </div>`;
}

function renderAdmin() {
  const me = getActiveProfile(state);
  const event = getActiveEvent(state);
  const presidentMode = isPresident(me);
  const repMode = isRep(me);
  const cloudCfg = loadCloudConfig();

  if (!presidentMode && !repMode) {
    return `
      <section class="view-section">
        <div class="card card-warm" style="text-align:center;padding:34px 20px;">
          <h2>🔒 พื้นที่สำหรับประธานรุ่นและตัวแทนห้อง 12 ห้อง</h2>
          <p style="color:var(--ink-muted);max-width:520px;margin:10px auto 18px;">
            ขณะนี้คุณกำลังดูในมุมมอง <strong>เพื่อนร่วมรุ่น (${esc(me.nickname)})</strong> — ${IS_DEMO ? 'กดปุ่มด้านล่างเพื่อสลับ' : 'กรรมการกดปุ่มด้านล่างเพื่อใส่รหัสกรรมการ ไม่ต้องสลับ'}กลับเป็นโหมดประธานรุ่นได้ทันทีครับ
          </p>
          <button class="btn btn-primary" id="adminSwitchRolePrompt">👑 ${IS_DEMO ? 'สลับกลับเป็นโหมดประธานรุ่น' : 'ใส่รหัสกรรมการหรือตัวแทนห้อง'}</button>
        </div>
      </section>
    `;
  }

  const myRoom = repRoomId(me);
  const unverifiedList = unverifiedProfiles();
  const pendingSlips = state.registrations.filter((r) => {
    if (r.eventId !== event.id || r.paymentStatus !== 'pending') return false;
    const p = state.profiles.find((x) => x.id === r.profileId);
    return p && (presidentMode || Number(p.roomId) === Number(me.roomId));
  });
  const pendingRoomRequests = presidentMode
    ? (state.roomAccessRequests || []).filter((r) => r.status === 'pending')
    : [];
  const effectiveRoomFilter = presidentMode ? adminRoomFilter : String(myRoom);

  return `
    <section class="view-section">
      <div class="card card-navy">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <span class="badge-gold">${presidentMode ? '👑 ประธานรุ่น (Super Admin)' : `🤝 ตัวแทนห้อง ${getRoomCode(state, myRoom)}`}</span>
            <h2 style="font-size:1.4rem;margin:4px 0;">ศูนย์บริหารงานเลี้ยงรุ่น ฉ.ส. 35</h2>
            <p style="color:#DCE7FF;font-size:0.9rem;margin:0;">
              ${
                presidentMode
                  ? 'ยืนยันเพื่อน ตรวจสลิป และดูแลประกาศของรุ่นได้ที่นี่'
                  : isRoomRep()
                    ? `ดูแลสมาชิกห้อง ${getRoomCode(state, myRoom)}: ยืนยันตัวตน เพิ่มและแก้ข้อมูลเพื่อน และตั้งลิงก์ LINE ห้อง`
                    : `ดูแลเพื่อนห้อง ${getRoomCode(state, me.roomId)} ร่วมกัน: อนุมัติสมาชิก, เพิ่มลิงก์ LINE, ลงทะเบียนแทนเพื่อน และตรวจสลิปห้องตน`
              }
            </p>
          </div>
          <div class="btn-row">
            <button class="btn btn-gold btn-sm" id="adminFindBtn">🔍 หาเพื่อนในระบบ</button>
            <button class="btn btn-outline btn-sm" id="adminExportCsvBtn" style="background:#FFF;">📊 Export Excel (CSV)</button>
            ${isRoomRep() ? '<button class="btn btn-primary btn-sm" id="repAddMemberBtn">➕ เพิ่มสมาชิกห้อง</button><button class="btn btn-outline btn-sm" id="repOpenRoomBtn" style="background:#FFF;">✏️ แก้ข้อมูลสมาชิกห้อง</button>' : '<button class="btn btn-primary btn-sm" id="adminProxyRegBtn">🤝 ลงทะเบียนแทนเพื่อน</button>'}
            ${presidentMode ? '<button class="btn btn-outline btn-sm" id="adminRemoveBtn" style="background:var(--surface);color:var(--coral-hover);">🗑️ ลบรายชื่อสมาชิก</button>' : ''}
          </div>
        </div>
      </div>

      <!-- Pending Queue -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:16px;margin-bottom:18px;">
        ${renderClaimsCard()}
        ${presidentMode ? renderMusicCard(esc) : ''}
        ${
          presidentMode
            ? `
          <div class="card" style="margin:0;border-color:var(--coral);">
            <h3 style="margin-bottom:10px;">🔑 คำขอเข้าห้องอื่น (${pendingRoomRequests.length})</h3>
            ${
              pendingRoomRequests.length
                ? pendingRoomRequests
                    .map((req) => {
                      const requester = state.profiles.find((x) => x.id === req.profileId);
                      return `
                        <div style="padding:10px;border-radius:12px;background:var(--cream);margin-bottom:8px;border:1px solid var(--border);">
                          <div style="font-size:0.9rem;margin-bottom:4px;">
                            <strong>${esc(requester?.nickname || 'เพื่อนร่วมรุ่น')}</strong> (${getRoomCode(state, requester?.roomId)}) → ขอเข้า <strong>${getRoomCode(state, req.targetRoomId)}</strong>
                          </div>
                          <div style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:8px;">เหตุผล: “${esc(req.reason)}” • ${esc(req.requestedAt)}</div>
                          <div class="btn-row" style="gap:6px;">
                            <button class="btn btn-green btn-sm" data-approve-rar="${req.id}" style="min-height:34px;padding:4px 10px;">✅ อนุญาตเข้าห้อง</button>
                            <button class="btn btn-outline btn-sm" data-reject-rar="${req.id}" style="min-height:34px;padding:4px 10px;">❌ ไม่อนุญาต</button>
                          </div>
                        </div>`;
                    })
                    .join('')
                : '<p style="color:var(--green);margin:0;">ไม่มีคำขอเข้าห้องอื่นค้างอยู่ ✓</p>'
            }
          </div>
        `
            : ''
        }
        <div class="card" style="margin:0;">
          <h3 style="margin-bottom:10px;">🛡️ เพื่อนใหม่รอยืนยัน (${unverifiedList.length})</h3>
          ${
            unverifiedList.length
              ? unverifiedList
                  .map(
                    (p) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;border-radius:12px;background:var(--cream);margin-bottom:8px;">
                    <div><strong>${esc(p.nickname)}</strong> (${getRoomCode(state, p.roomId)})<br/><small style="color:var(--ink-muted);">${esc(p.maidenName)}</small></div>
                    <button class="btn btn-green btn-sm" data-verify-member="${p.id}">✅ อนุมัติ</button>
                  </div>`
                  )
                  .join('')
              : '<p style="color:var(--green);margin:0;">ไม่มีรายการค้างอนุมัติ ✓</p>'
          }
        </div>
        <div class="card" style="margin:0;${isRoomRep() ? 'display:none;' : ''}">
          <h3 style="margin-bottom:10px;">💳 สลิปรอตรวจ (${pendingSlips.length})</h3>
          ${
            pendingSlips.length
              ? pendingSlips
                  .map((r) => {
                    const p = state.profiles.find((x) => x.id === r.profileId);
                    return `
                      <div style="padding:12px;border-radius:12px;background:var(--coral-soft);border:1px solid var(--border);margin-bottom:8px;">
                        <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;">
                          <strong>${esc(p?.nickname)} (${getRoomCode(state, p?.roomId)})</strong>
                          <strong style="color:var(--coral);">฿${Number(r.totalAmount).toLocaleString('th-TH')}</strong>
                        </div>
                        <div style="font-size:0.82rem;color:var(--ink-muted);margin-bottom:8px;">ผู้ติดตาม ${r.guestCount} คน • สลิป ${r.slipKb || 120} KB • ${esc(r.updatedAt)}</div>
                        ${r.slipDataUrl ? `<img src="${r.slipDataUrl}" alt="สลิปของ ${esc(p?.nickname)}" style="max-width:100%;max-height:320px;border-radius:10px;margin-bottom:8px;" />` : ''}
                        <div style="font-size:0.82rem;margin-bottom:8px;">เช็กยอดเข้าในแอปธนาคารก่อนกดยืนยัน เพราะรูปสลิปปลอมได้</div>
                        <div class="btn-row">
                          <button class="btn btn-green btn-sm" data-approve-slip="${r.id}">✅ ยืนยันรับเงิน</button>
                          <button class="btn btn-outline btn-sm" data-reject-slip="${r.id}">❌ แจ้งโอนใหม่</button>
                        </div>
                      </div>`;
                  })
                  .join('')
              : '<p style="color:var(--green);margin:0;">ตรวจสลิปครบทุกรายการแล้ว ✓</p>'
          }
        </div>
      </div>

      ${
        presidentMode
          ? `
        <div class="card card-warm">
          <h3 style="margin-bottom:12px;">👑 เครื่องมือประธานรุ่น</h3>
          <div class="btn-row tools" style="margin-bottom:14px;">
            <button class="btn btn-outline btn-sm" id="presLogoBtn">🖼️ โลโก้รุ่น</button>
            <button class="btn btn-outline btn-sm" id="presBroadcastBtn">📣 แถบประกาศด่วน</button>
            <button class="btn btn-outline btn-sm" id="presPrDelegateBtn">📢 ผู้ช่วยประชาสัมพันธ์</button>
            <button class="btn btn-outline btn-sm" id="presCreateMeetBtn">📹 นัด Google Meet</button>
            <button class="btn btn-outline btn-sm" id="presAnnouncementBtn">📌 เพิ่มประกาศ</button>
            <button class="btn btn-outline btn-sm" id="presEditPollsBtn">✏️ แก้หัวข้อโหวต</button>
            <button class="btn btn-outline btn-sm" id="presEditAnnsBtn">✏️ แก้ประกาศ</button>
            <button class="btn btn-outline btn-sm" id="presEventSettingsBtn">⚙️ แก้ไขงานปี ${event.buddhistYear}</button>
            <button class="btn btn-outline btn-sm" id="presCreateEventBtn">➕ สร้างงานครั้งใหม่</button>
            <button class="btn btn-outline btn-sm" id="presEmailBtn">📧 อีเมลเตือนนัด</button>
            <button class="btn btn-outline btn-sm" id="presCloudBtn">☁️ เชื่อม Cloud ${cloudCfg.supabaseUrl ? '🟢' : ''}</button>
          </div>
          <!-- Future-Ready Merch Module Notice (OFF by default per President's instruction) -->
          <div class="toggle-row" style="background:var(--surface);margin-bottom:10px;">
            <div>
              <strong style="color:var(--navy);">🛍️ โมดูลจำหน่ายเสื้อรุ่น / ของที่ระลึก (เตรียมไว้ในอนาคต)</strong>
              <div style="font-size:0.84rem;color:var(--ink-muted);">ฐานข้อมูลเตรียมพร้อมไว้แล้วใน <code>supabase/schema.sql</code> — ปัจจุบันปิดไว้ยังไม่เปิดขายตามคำสั่งประธานรุ่น</div>
            </div>
            <span class="badge-soft">ปิดอยู่ (พร้อมเปิดในอนาคต)</span>
          </div>

          <!-- Auto-Prune Chat Every 3 Months (90 Days) to Save Storage Space -->
          <div class="toggle-row" style="background:var(--surface);flex-wrap:wrap;">
            <div>
              <strong style="color:var(--navy);">🧹 ระบบล้างข้อมูลแชทอัตโนมัติ (ลดพื้นที่ Cloud ฟรี)</strong>
              <div style="font-size:0.84rem;color:var(--ink-muted);">
                ล้างเฉพาะแชทเก่า (ไม่ลบทำเนียบ 12 ห้อง, โพล หรือกระทู้สุขภาพ) • สถานะ: ${esc(state.lastPrunedAt || 'อัตโนมัติ')}
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <select id="chatRetentionSel" class="input" style="width:170px;min-height:38px;padding:4px 10px;">
                <option value="30" ${Number(state.chatRetentionDays) === 30 ? 'selected' : ''}>ทุก 1 เดือน (30 วัน)</option>
                <option value="60" ${Number(state.chatRetentionDays) === 60 ? 'selected' : ''}>ทุก 2 เดือน (60 วัน)</option>
                <option value="90" ${Number(state.chatRetentionDays || 90) === 90 ? 'selected' : ''}>ทุก 3 เดือน (90 วัน) ✓</option>
                <option value="180" ${Number(state.chatRetentionDays) === 180 ? 'selected' : ''}>ทุก 6 เดือน (180 วัน)</option>
              </select>
              <button type="button" class="btn btn-outline btn-sm" id="manualPruneChatBtn" style="min-height:38px;">🧹 รีเซตแชทตอนนี้</button>
            </div>
          </div>
        </div>
      `
          : ''
      }

      <!-- 12-Room Summary & Co-Reps Table -->
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <h3>🏫 สรุปแต่ละห้อง</h3>
          ${
            presidentMode
              ? `<select id="adminRoomFilterSel" class="input" style="max-width:200px;min-height:40px;">
                   <option value="all" ${effectiveRoomFilter === 'all' ? 'selected' : ''}>แสดงครบทุกห้อง</option>
                   ${state.rooms.map((r) => `<option value="${r.id}" ${effectiveRoomFilter === String(r.id) ? 'selected' : ''}>เฉพาะ ${r.code}</option>`).join('')}
                 </select>`
              : ''
          }
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>ห้อง</th><th>สมาชิก</th><th>ตัวแทนห้อง (ดูแลร่วมกัน)</th><th>กลุ่ม LINE</th><th>ลงทะเบียน</th><th>ยอดโอน (เฉพาะผู้ดูแล)</th><th>เครื่องมือ</th></tr></thead>
            <tbody>
              ${state.rooms
                .filter((r) => effectiveRoomFilter === 'all' || String(r.id) === effectiveRoomFilter)
                .map((r) => {
                  const sum = getRoomSummary(state, r.id);
                  const reps = getRoomReps(state, r.id);
                  return `
                    <tr>
                      <td><strong>${r.code}</strong></td>
                      <td><strong>${sum.totalProfiles} คน</strong></td>
                      <td>${reps.length ? reps.map((x) => esc(x.nickname)).join(', ') : '<span style="color:var(--coral);">รอแต่งตั้ง</span>'}${presidentMode ? ` <button type="button" class="btn btn-navy btn-sm" data-appoint-rep="${r.id}" style="min-height:30px;padding:2px 9px;font-size:.78rem;margin-left:4px;white-space:nowrap;">ตั้งตัวแทน</button>` : ''}</td>
                      <td>${r.lineGroupUrl ? '<span class="badge-soft badge-green">เชื่อมแล้ว ✓</span>' : '<span class="badge-soft">ยังไม่ใส่</span>'}</td>
                      <td><strong>${sum.going}</strong> (+${sum.guests})</td>
                      <td style="color:var(--green);font-weight:700;">฿${sum.paidAmount.toLocaleString('th-TH')}</td>
                      <td>
                        <div class="btn-row" style="gap:6px;">
                          <button class="btn btn-outline btn-sm" data-admin-copy-line="${r.id}" style="min-height:34px;padding:4px 10px;">📋 สรุป LINE</button>
                          <button class="btn btn-outline btn-sm" data-admin-edit-line="${r.id}" style="min-height:34px;padding:4px 10px;">💬 แก้ LINE</button>
                          ${presidentMode ? `<button class="btn btn-navy btn-sm" data-appoint-rep="${r.id}" style="min-height:34px;padding:4px 10px;">🤝 ตั้งตัวแทน</button>${isCommittee() && r.id <= 12 ? `<button class="btn btn-outline btn-sm" data-rep-code="${r.id}" style="min-height:34px;padding:4px 10px;">🔑 รหัสตัวแทน${access.repRooms.includes(r.id) ? ' ✓' : ''}</button>` : ''}` : ''}
                        </div>
                      </td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function bindAdminEvents() {
  bindMusicCard({ esc, toast: showToast });
  const me = getActiveProfile(state);
  const event = getActiveEvent(state);

  const switchPrompt = document.getElementById('adminSwitchRolePrompt');
  if (switchPrompt) {
    switchPrompt.onclick = () => {
      if (!IS_DEMO) return openGate('committee');
      state.activeProfileId = 'p-president';
      persist();
      updateHeaderRoleBadge();
      render();
      showToast('สลับเป็นโหมด ประธานรุ่น (Super Admin) แล้ว 👑');
    };
    return;
  }

  document.getElementById('adminExportCsvBtn').onclick = () => {
    exportReportCsv(state, isPresident(me) ? adminRoomFilter : String(repRoomId(me)));
    showToast('ส่งออกไฟล์ Excel (CSV ภาษาไทย) เรียบร้อยแล้ว!');
  };
  const findBtn = document.getElementById('adminFindBtn');
  if (findBtn) {
    findBtn.onclick = () => {
      const pendingIds = new Set((access.waiting || []).map((w) => w.profile_id || w.id).filter(Boolean));
      openAdminFindModal({
        esc,
        openModal,
        closeModal,
        profiles: state.profiles,
        roomCode: (id) => getRoomCode(state, id),
        pendingIds,
        onEdit: (p) => openProfileEditorModal(p, p.roomId, false),
        onVerify: (p) => {
          p.isVerified = true;
          persist();
          showToast(`ยืนยัน “${p.nickname}” เรียบร้อยแล้ว!`);
          render();
        },
        onViewRoom: (roomId) => {
          closeModal();
          selectedRoomFilter = roomId || 'all';
          setTab('yearbook');
        }
      });
    };
  }
  const onClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  onClick('adminProxyRegBtn', () => openProxyRegisterModal());
  onClick('repAddMemberBtn', () => openProfileEditorModal(null, access.room, true));
  onClick('repOpenRoomBtn', () => {
    selectedRoomFilter = access.room;
    yearbookSearch = '';
    setTab('yearbook');
  });
  document.querySelectorAll('[data-rep-code]').forEach((btn) => {
    btn.onclick = () => openRepCodeModal(Number(btn.dataset.repCode));
  });
  onClick('adminRemoveBtn', () => openRemoveListModal());

  document.querySelectorAll('[data-verify-member]').forEach((btn) => {
    btn.onclick = () => {
      const p = state.profiles.find((x) => x.id === btn.dataset.verifyMember);
      if (!p) return;
      p.isVerified = true;
      persist();
      render();
      showToast(`อนุมัติสิทธิ์เพื่อน “${p.nickname}” เรียบร้อย!`);
    };
  });

  document.querySelectorAll('[data-claim-ok]').forEach((btn) => {
    btn.onclick = async () => {
      const claim = access.claims[Number(btn.dataset.claimIdx)];
      if (!claim) return;
      btn.disabled = true;
      try {
        await decideClaim(claim.key, claim.profileId, btn.dataset.claimOk === '1');
        adminDeviceCountsAt = 0;
        showToast(btn.dataset.claimOk === '1' ? 'ยืนยันตัวตนเพื่อนแล้ว ✅' : 'ปฏิเสธคำขอแล้ว');
      } catch (err) {
        handleSyncError(err);
      }
    };
  });

  document.querySelectorAll('[data-pin-reset]').forEach((btn) => {
    btn.onclick = async () => {
      btn.disabled = true;
      try {
        await pinApi.adminReset(btn.dataset.pinReset);
        showToast('รีเซต PIN ของเพื่อนแล้ว ให้เพื่อนเข้าใหม่และตั้ง PIN ใหม่ได้เลยค่ะ');
      } catch (err) {
        handleSyncError(err);
        btn.disabled = false;
      }
    };
  });

  document.querySelectorAll('[data-approve-rar]').forEach((btn) => {
    btn.onclick = () => {
      const req = (state.roomAccessRequests || []).find((x) => x.id === btn.dataset.approveRar);
      if (!req) return;
      req.status = 'approved';
      persist();
      render();
      showToast(`อนุมัติสิทธิ์เข้าเยี่ยมห้อง ${getRoomCode(state, req.targetRoomId)} เรียบร้อย! ✅`);
    };
  });
  document.querySelectorAll('[data-reject-rar]').forEach((btn) => {
    btn.onclick = () => {
      const req = (state.roomAccessRequests || []).find((x) => x.id === btn.dataset.rejectRar);
      if (!req) return;
      req.status = 'rejected';
      persist();
      render();
      showToast('ปฏิเสธคำขอเข้าห้องอื่นเรียบร้อยแล้ว');
    };
  });

  document.querySelectorAll('[data-approve-slip]').forEach((btn) => {
    btn.onclick = () => {
      const r = state.registrations.find((x) => x.id === btn.dataset.approveSlip);
      if (!r) return;
      r.paymentStatus = 'verified';
      r.updatedAt = 'ยืนยันแล้วเมื่อสักครู่';
      persist();
      render();
      celebrateBlossoms();
      showToast('ยืนยันการรับเงินเรียบร้อยแล้ว! ✅');
    };
  });
  document.querySelectorAll('[data-reject-slip]').forEach((btn) => {
    btn.onclick = () => {
      const r = state.registrations.find((x) => x.id === btn.dataset.rejectSlip);
      if (!r) return;
      r.paymentStatus = 'rejected';
      r.updatedAt = 'แจ้งโอนใหม่';
      persist();
      render();
      showToast('เปลี่ยนสถานะเป็น “แจ้งโอนใหม่” แล้ว');
    };
  });

  const filterSel = document.getElementById('adminRoomFilterSel');
  if (filterSel) {
    filterSel.onchange = (e) => {
      adminRoomFilter = e.target.value;
      render();
    };
  }

  document.querySelectorAll('[data-admin-copy-line]').forEach((btn) => {
    btn.onclick = () => copyText(buildLineRoomSummaryText(state, Number(btn.dataset.adminCopyLine)), 'คัดลอกสรุปห้องส่งเข้า LINE แล้ว!');
  });
  document.querySelectorAll('[data-admin-edit-line]').forEach((btn) => {
    btn.onclick = () => {
      const r = state.rooms.find((x) => x.id === Number(btn.dataset.adminEditLine));
      if (r) openRoomLineEditorModal(r);
    };
  });
  document.querySelectorAll('[data-appoint-rep]').forEach((btn) => {
    btn.onclick = () => openAppointRoomRepsModal(Number(btn.dataset.appointRep));
  });

  if (isPresident(me)) {
    document.getElementById('presLogoBtn').onclick = () => openLogoUploaderModal();
    document.getElementById('presBroadcastBtn').onclick = () => openBroadcastEditorModal();
    document.getElementById('presPrDelegateBtn').onclick = () => openPrDelegateModal();
    document.getElementById('presCreateMeetBtn').onclick = () => openMeetEditorModal(null);
    document.getElementById('presAnnouncementBtn').onclick = () => openNewAnnouncementModal();
    document.getElementById('presEditPollsBtn').onclick = () => {
      pollsSubTab = 'polls';
      setTab('polls');
    };
    document.getElementById('presEditAnnsBtn').onclick = () => {
      showAllAnnouncements = true;
      setTab('home');
      setTimeout(() => {
        const head = document.getElementById('sec-pr');
        if (!head) return;
        head.style.scrollMarginTop = '130px';
        head.scrollIntoView();
      }, 80);
    };
    document.getElementById('presEventSettingsBtn').onclick = () => openEventSettingsModal(event, false);
    document.getElementById('presCreateEventBtn').onclick = () => openEventSettingsModal(null, true);
    document.getElementById('presEmailBtn').onclick = () => openEmailReminderModal();
    document.getElementById('presCloudBtn').onclick = () => openCloudConfigModal();

    const retSel = document.getElementById('chatRetentionSel');
    if (retSel) {
      retSel.onchange = (e) => {
        state.chatRetentionDays = Number(e.target.value);
        pruneOldChats(state, false);
        persist();
        render();
        showToast(`ตั้งค่ารีเซตแชทอัตโนมัติทุก ${state.chatRetentionDays} วันแล้ว!`);
      };
    }
    const pruneBtn = document.getElementById('manualPruneChatBtn');
    if (pruneBtn) {
      pruneBtn.onclick = () => {
        const removed = pruneOldChats(state, true);
        chatPurge().catch(() => showToast('ยังล้างห้องแชทสดไม่ได้ กรุณาลองใหม่ค่ะ'));
        persist();
        render();
        showToast(`รีเซตล้างแชทเรียบร้อยแล้ว (เคลียร์ ${removed} ข้อความ — ทำเนียบ 12 ห้องและโพลอยู่ครบ!) 🧹`);
      };
    }
  }
}

// ============================================================================
// First-Time Friendly Onboarding Modal (with "จำห้องตัวเองไม่ได้" button!)
// ============================================================================

/** ชื่อซ้ำกับที่มีอยู่: ชวนกลับเข้าบัญชีเดิมแทนการลงทะเบียนซ้ำ โดยข้อมูลที่กรอกไว้ยังอยู่ */
function showSamePerson(form, p, allow) {
  document.getElementById('obSame')?.remove();
  const canClaim = p.isVerified && p.role !== 'president';
  form.insertAdjacentHTML(
    'beforeend',
    `<div id="obSame" role="alert" style="grid-column:1/-1;padding:14px;border-radius:16px;background:#FFF3CD;color:#5F4500;">
      <strong>มีชื่อ “${esc(p.nickname)}” ${esc(p.maidenName)} (${getRoomCode(state, p.roomId)}) อยู่แล้ว ใช่คุณไหมคะ?</strong>
      ${canClaim ? '' : `<p style="margin:6px 0 0;">${p.role === 'president' ? 'ถ้าใช่ ให้เข้าด้วยรหัสกรรมการค่ะ' : 'ถ้าใช่ ไม่ต้องลงทะเบียนซ้ำ แจ้งกรรมการในกลุ่ม LINE ให้ยืนยันชื่อนี้ แล้วกลับมาแตะเลือกชื่อเดิมค่ะ'}</p>`}
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
        ${canClaim ? `<button type="button" class="btn btn-primary" data-claim="${p.id}" id="obSameYes">ใช่ กลับเข้าบัญชีเดิม</button>` : ''}
        <button type="button" class="btn btn-outline" id="obSameNo">ไม่ใช่ ลงทะเบียนต่อ</button>
      </div>
    </div>`
  );
  document.getElementById('obSame').scrollIntoView({ block: 'center' });
  const yes = document.getElementById('obSameYes');
  if (yes) yes.onclick = () => claimOldName(yes);
  document.getElementById('obSameNo').onclick = () => {
    allow();
    document.getElementById('obSame').remove();
    form.requestSubmit();
  };
}

const RESERVED_NICK_RE = /(ประธาน|กรรมการ|เหรัญญิก|แอดมิน)/;

function openOnboardingFailModal({ nickname, maidenName, roomId, forgotRoom, reason = 'server' }) {
  const roomLabel = Number(roomId) ? `ห้อง ${getRoomCode(state, roomId)}` : 'จำห้องไม่ได้';
  const reasonText =
    reason === 'network'
      ? 'เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จระหว่างบันทึกข้อมูล ทำให้รายชื่อ<strong>ยังไม่ถูกเก็บในระบบ</strong>ค่ะ'
      : 'ระบบเซิร์ฟเวอร์<strong>ยังไม่ได้บันทึกรายชื่อของคุณ</strong> อาจเกิดจาก:<br/>• เครื่องนี้เคยผูกกับชื่ออื่นในระบบอยู่แล้ว<br/>• ชื่อเล่นมีคำสงวน (เช่น ประธาน / กรรมการ / เหรัญญิก / แอดมิน)<br/>• สัญญาณเน็ตขาดช่วงระหว่างบันทึก';
  const lineText = `⚠️ ${nickname || 'เพื่อน'} (${maidenName || '-'}) ${roomLabel} ลงทะเบียนแอพ ฉ.ส. 35 แต่ระบบแจ้งว่ายังไม่บันทึกค่ะ รบกวนกรรมการช่วยตรวจรายชื่อให้ด้วยนะคะ\n${location.origin}${location.pathname}`;
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <h3 style="margin:0;color:#B91C1C;">⚠️ ยังไม่พบชื่อบันทึกในระบบ</h3>
      <button type="button" class="icon-circle-btn" id="obFailClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
    </div>
    <p style="font-size:.94rem;line-height:1.55;margin:6px 0 12px;">${reasonText}</p>
    <div style="display:flex;flex-direction:column;gap:10px;">
      <button type="button" class="btn btn-primary" id="obFailRetry">🔄 ลองลงทะเบียนใหม่</button>
      <button type="button" class="btn btn-outline" id="obFailPickOld">🔎 เลือกชื่อเดิม (ถ้าเคยสมัครแล้ว)</button>
      <a class="btn btn-line" href="https://line.me/R/share?text=${encodeURIComponent(lineText)}" target="_blank" rel="noopener">💬 แจ้งกรรมการใน LINE</a>
    </div>
  `);
  document.getElementById('obFailClose').onclick = closeModal;
  document.getElementById('obFailRetry').onclick = () => openOnboardingModal({ forgot: Boolean(forgotRoom) });
  document.getElementById('obFailPickOld').onclick = () => openIdentityModal();
}

function openOnboardingModal({ forgot = false } = {}) {
  const current = getActiveProfile(state);
  if (myStatus() === 'claiming') return openAccountModal();
  if (!IS_DEMO && !isCommittee() && current.id !== 'guest') return openProfileEditorModal(current, current.roomId, true);
  if (!IS_DEMO && !isCommittee() && !isRoomRep() && access.mine.length > 0) {
    const linked = state.profiles.find((p) => access.mine.some((m) => m.id === p.id));
    const linkInfo = access.mine[0];
    const statusLabel = linkInfo?.approved ? 'ยืนยันแล้ว' : 'รอกรรมการยืนยัน';
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <h3 style="margin:0;">📱 เครื่องนี้ผูกชื่อไว้แล้วค่ะ</h3>
        <button type="button" class="icon-circle-btn" id="obBoundClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
      </div>
      <div style="padding:12px 14px;border-radius:14px;background:#FFF3B0;border:2px solid #111;color:#111;line-height:1.5;margin-bottom:12px;">
        ${
          linked
            ? `ระบบผูกเครื่องนี้กับชื่อ <strong>${esc(linked.nickname)}</strong> (${esc(linked.maidenName)} • ${getRoomCode(state, linked.roomId)}) สถานะ: <strong>${statusLabel}</strong>`
            : 'เครื่องนี้เคยส่งคำขอหรือผูกกับชื่อในระบบไว้แล้ว จึงไม่ควรลงทะเบียนซ้ำเพราะเซิร์ฟเวอร์จะไม่บันทึกชื่อใหม่ค่ะ'
        }
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <button type="button" class="btn btn-primary" id="obBoundAccount">👤 เปิดบัญชีของฉัน</button>
        <button type="button" class="btn btn-outline" id="obBoundPick">🔎 ตรวจชื่อเดิมในระบบ</button>
        <a class="btn btn-line" href="https://line.me/R/share?text=${encodeURIComponent(`🙋 ช่วยตรวจชื่อในแอพ ฉ.ส. 35 ให้หน่อยค่ะ ระบบแจ้งว่าเครื่องนี้ผูกชื่อไว้แล้ว\n${location.origin}${location.pathname}`)}" target="_blank" rel="noopener">💬 แจ้งกรรมการใน LINE</a>
      </div>
    `);
    document.getElementById('obBoundClose').onclick = closeModal;
    document.getElementById('obBoundAccount').onclick = () => openAccountModal();
    document.getElementById('obBoundPick').onclick = () => openIdentityModal();
    return;
  }
  let forgotRoom = false;
  let obPhotoNow = '';
  let obPhotoThen = '';

  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h3>👋 ยินดีต้อนรับเพื่อน ฉ.ส. 35! ลงทะเบียนเข้าห้องเรียน</h3>
      <button class="icon-circle-btn" id="closeObModal">✕</button>
    </div>
    <p style="font-size:0.9rem;color:var(--ink-muted);">
      กรอกข้อมูล แล้ว <strong>เลือกการ์ตูนแทนตัว หรืออัปโหลดภาพตัวเอง</strong> เพื่อดึงเข้าห้อง <strong>ม.6.1–ม.6.12</strong> หรือ <strong>เพื่อนเก่า ม.ต้น</strong> ให้เพื่อนร่วมห้องได้เจอและคุยกันในแชทรวมของห้องครับ
    </p>
    <div style="margin:8px 0 10px;padding:10px 12px;border-radius:14px;background:#FFF3B0;border:2px solid #111;color:#111;font-size:.82rem;line-height:1.48;">
      <strong>📌 สิ่งที่ควรรู้ก่อนลงทะเบียน:</strong><br/>
      • <strong>ติดตั้งเป็นแอพ:</strong> แนะนำติดตั้งบน <strong>มือถือ, iPad, คอม หรือ MacBook</strong> จาก Safari/Chrome แล้วเปิดจากไอคอนที่เดิม (ชื่อจะไม่หลุดเหมือนเปิดผ่าน LINE)<br/>
      • <strong>เปลี่ยนเครื่องไม่ยุ่งยาก:</strong> หลังยืนยันแล้ว สามารถตั้ง <strong>🔐 PIN 4 หลัก (ไม่บังคับ)</strong> ใน <em>บัญชีของฉัน</em> เพื่อเข้าเครื่องใหม่ทันทีไม่ต้องรอแอดมิน<br/>
      • <strong>วิธีอัปเดตแอพ:</strong> เมื่อเห็นป้าย <strong>“มีเวอร์ชันใหม่แล้ว! แตะอัปเดตเลย”</strong> ด้านบนสุด แตะ 1 ครั้งได้ทันที (ข้อมูลและชื่อไม่หาย)<br/>
      • <strong>หากติดปัญหา:</strong> กด <em>บัญชีของฉัน → 🤖 ถามผู้ช่วย AI</em> หรือทักชื่อเล่น+ห้องในกลุ่ม LINE ให้กรรมการช่วยได้เลยค่ะ
    </div>
    <form id="onboardingForm" class="form-grid two-col" style="margin-top:10px;">
      <div class="form-group">
        <label>ชื่อเล่น * (จำง่ายสุด)</label>
        <input class="input" id="obNick" required placeholder="เช่น น้อย, เปิ้ล, หมวย" />
      </div>
      <div class="form-group">
        <label>ชื่อ-สกุลเดิมสมัยเรียน *</label>
        <input class="input" id="obMaiden" required placeholder="ชื่อ-นามสกุลตอนเรียน ฉ.ส." />
      </div>
      <div class="form-group" style="grid-column:1/-1;">
        <label>ห้องเรียนของคุณ (ม.6.1 – ม.6.12 หรือ เพื่อนเก่า ม.ต้น ถ้าเรียนถึง ม.3)</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <select class="input" id="obRoom" style="flex:1;min-width:180px;">
            ${state.rooms.map((r) => `<option value="${r.id}">${r.code} — ${esc(r.motto)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-outline btn-sm" id="obForgotRoomBtn" style="border-color:var(--coral);color:var(--coral);">🤔 จำห้องตัวเองไม่ได้</button>
        </div>
        <small id="obForgotHint" style="display:none;color:var(--coral);font-weight:600;margin-top:4px;">
          ✓ ไม่เป็นไรเลยเพื่อน! ระบบจะลงชื่อไว้ในกลุ่ม “รอเพื่อนช่วยดูห้อง” เดี๋ยวประธานรุ่นหรือเพื่อนๆ จะช่วยย้ายเข้าห้องเดิมให้ครับ
        </small>
      </div>
      <div class="form-group" style="grid-column:1/-1;">
        <label>🎭 เลือกการ์ตูนแทนตัวเอง (ไม่ต้องใส่รูปจริงก็ได้)</label>
        ${avatarPicker('')}
      </div>
      <div class="form-group">
        <label>📸 หรือใช้ภาพตัวเองปัจจุบัน (ไม่บังคับ)</label>
        <input type="file" accept="image/*" id="obPhotoNowFile" class="input" style="padding:8px;" />
        <small id="obPhotoNowInfo" style="color:var(--green);">ย่อขนาดอัตโนมัติ &lt;150KB ไม่เปลืองพื้นที่</small>
      </div>
      <div class="form-group">
        <label>🎞️ ภาพสมัยเรียน ฉ.ส. (ไม่บังคับ — เอาไว้พลิกดูสนุกๆ)</label>
        <input type="file" accept="image/*" id="obPhotoThenFile" class="input" style="padding:8px;" />
        <small id="obPhotoThenInfo" style="color:var(--ink-muted);">อัปโหลดทีหลังได้</small>
      </div>
      <div class="form-group">
        <label>เบอร์โทรศัพท์ *</label>
        <input class="input" type="tel" id="obPhone" required placeholder="08x-xxx-xxxx" />
      </div>
      <div class="form-group">
        <label>LINE ID (ไม่บังคับ)</label>
        <input class="input" id="obLine" placeholder="ไอดีไลน์สำหรับติดต่อเพื่อน" />
      </div>
      <div class="form-group">
        <label>อีเมล (รับปฏิทิน/เตือนนัดเลี้ยงรุ่น)</label>
        <input class="input" type="email" id="obEmail" placeholder="name@gmail.com" />
      </div>
      <div class="form-group">
        <label>จังหวัดที่อยู่ปัจจุบัน * (จัดกลุ่ม 6 ภูมิภาค สำหรับทริป/เลี้ยงรุ่นสัญจร)</label>
        <select class="input" id="obProvince" required>
          ${buildProvinceSelectOptions('พิษณุโลก')}
        </select>
      </div>
      <div class="form-group" style="grid-column:1/-1;">
        <label>อาชีพ / สายสุขภาพ (ถ้าเป็นหมอ-พยาบาล-เภสัช ระบุได้เลยนะ!)</label>
        <input class="input" id="obOcc" placeholder="เช่น ข้าราชการ, พยาบาล, แพทย์, ธุรกิจส่วนตัว" />
      </div>
      <div class="toggle-row" style="grid-column:1/-1;flex-direction:column;align-items:flex-start;gap:8px;">
        <label style="margin:0;cursor:pointer;"><input type="checkbox" id="obShowPhone" /> ให้เพื่อนในห้องเห็นเบอร์โทรของฉัน</label>
        <label style="margin:0;cursor:pointer;"><input type="checkbox" id="obShowLine" /> ให้เพื่อนในห้องเห็น LINE ID ของฉัน</label>
        <label style="margin:0;cursor:pointer;"><input type="checkbox" id="obConsent" required /> ฉันยินยอมให้กรรมการรุ่นเก็บข้อมูลนี้เพื่อยืนยันตัวและจัดงานเลี้ยงรุ่น (ขอลบได้ทุกเมื่อ) *</label>
      </div>
      <div id="obWarn" role="alert" style="display:none;grid-column:1/-1;padding:12px 14px;border-radius:14px;background:#FFE5E5;border:2px solid #D62828;color:#7F1D1D;font-weight:600;line-height:1.45;"></div>
      <div class="btn-row" style="grid-column:1/-1;justify-content:flex-end;margin-top:6px;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelObBtn">ไว้ทีหลัง</button>
        <button type="submit" id="obSubmitBtn" class="btn btn-primary">🎉 ลงทะเบียนเข้าห้อง ฉ.ส. 35</button>
      </div>
    </form>
  `);

  document.getElementById('closeObModal').onclick = closeModal;
  document.getElementById('cancelObBtn').onclick = closeModal;
  const clearObAvatar = bindAvatarPicker(document.getElementById('onboardingForm'), (url) => {
    obPhotoNow = url;
    document.getElementById('obPhotoNowFile').value = '';
    document.getElementById('obPhotoNowInfo').textContent = url ? `ใช้การ์ตูน “${avatarOf(url).name}” แทนรูปแล้ว ✓` : 'เลือกการ์ตูนหรือภาพตัวเองทีหลังได้';
  });
  document.getElementById('obPhotoNowFile').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await shrinkPhoto(f, 720, 50);
    obPhotoNow = res.dataUrl;
    clearObAvatar();
    document.getElementById('obPhotoNowInfo').textContent = `อัปโหลดและย่อภาพแล้ว (${res.approxKb} KB) ✓`;
  };
  document.getElementById('obPhotoThenFile').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await shrinkPhoto(f, 720, 50);
    obPhotoThen = res.dataUrl;
    document.getElementById('obPhotoThenInfo').textContent = `อัปโหลดภาพปี 2535 แล้ว (${res.approxKb} KB) ✓`;
  };

  const forgotBtn = document.getElementById('obForgotRoomBtn');
  const roomSel = document.getElementById('obRoom');
  const hint = document.getElementById('obForgotHint');

  if (isRoomRep()) {
    roomSel.value = String(access.room); // ตัวแทนลงทะเบียนได้เฉพาะห้องที่ดูแล
    roomSel.disabled = true;
    forgotBtn.style.display = 'none';
  }

  forgotBtn.onclick = () => {
    forgotRoom = !forgotRoom;
    roomSel.disabled = forgotRoom;
    hint.style.display = forgotRoom ? 'block' : 'none';
    forgotBtn.style.background = forgotRoom ? '#D62828' : '#FFFFFF';
    forgotBtn.style.color = forgotRoom ? '#FFFFFF' : '#D62828';
    forgotBtn.textContent = forgotRoom ? '✓ เลือก “จำห้องไม่ได้” แล้ว (แตะยกเลิก)' : '🤔 จำห้องตัวเองไม่ได้';
  };
  if (forgot && !isRoomRep()) forgotBtn.click();

  let notDuplicate = IS_DEMO || isCommittee() || isRoomRep();
  const showObWarn = (msg) => {
    const warnEl = document.getElementById('obWarn');
    if (!warnEl) return;
    warnEl.innerHTML = msg;
    warnEl.style.display = 'block';
    warnEl.scrollIntoView({ block: 'center' });
  };
  document.getElementById('onboardingForm').onsubmit = async (e) => {
    e.preventDefault();
    const warnEl = document.getElementById('obWarn');
    if (warnEl) warnEl.style.display = 'none';
    const nickVal = document.getElementById('obNick').value.trim();
    const maidenVal = document.getElementById('obMaiden').value.trim();
    if (!nickVal || !maidenVal) {
      showObWarn('⚠️ กรุณากรอกชื่อเล่นและชื่อ-สกุลเดิมให้ครบก่อนส่งค่ะ');
      return;
    }
    const canUseReserved = isCommittee() || isRoomRep();
    if (!canUseReserved && RESERVED_NICK_RE.test(nickVal)) {
      showObWarn('⚠️ ชื่อเล่นมีคำสงวน (<strong>ประธาน, กรรมการ, เหรัญญิก, แอดมิน</strong>) ระบบจะไม่อนุญาตให้บันทึก กรุณาเปลี่ยนเป็นชื่อเล่นปกติก่อนกดลงทะเบียนค่ะ');
      document.getElementById('obNick')?.focus();
      return;
    }
    if (!IS_DEMO && !canUseReserved && access.mine.length > 0) {
      showObWarn('⚠️ เครื่องนี้ผูกกับชื่อในระบบไว้แล้ว กรุณาปิดหน้านี้แล้วไปที่ <strong>บัญชีของฉัน</strong> หรือ <strong>เลือกชื่อเดิม</strong> แทนการสมัครซ้ำค่ะ');
      return;
    }
    const same = notDuplicate
      ? null
      : findSamePerson(state.profiles, {
          nickname: nickVal,
          maidenName: maidenVal,
          roomId: forgotRoom ? 0 : roomSel.value
        });
    if (same) return showSamePerson(e.target, same, () => (notDuplicate = true));
    const submitBtn = document.getElementById('obSubmitBtn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = '⏳ กำลังบันทึกขึ้นระบบ...';
    }
    unlockGreeting();
    const roomId = forgotRoom ? 0 : Number(roomSel.value);
    const occ = document.getElementById('obOcc').value.trim();
    const isMedical = /แพทย์|หมอ|พยาบาล|เภสัช/.test(occ);
    const newId = `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const trusted = IS_DEMO || isCommittee() || isRoomRep();
    const newProf = {
      id: newId,
      roomId,
      nickname: nickVal,
      maidenName: maidenVal,
      currentName: maidenVal,
      schoolAlias: '',
      phone: document.getElementById('obPhone').value.trim(),
      lineId: document.getElementById('obLine').value.trim(),
      email: document.getElementById('obEmail').value.trim(),
      province: document.getElementById('obProvince').value.trim() || 'พิษณุโลก',
      occupation: occ,
      bioQuote: 'เพิ่งลงทะเบียนเข้าบ้าน ฉ.ส. 35 ดีใจที่ได้กลับมาเจอกันนะเพื่อนๆ!',
      photoThenUrl: obPhotoThen,
      photoNowUrl: obPhotoNow,
      avatarTone: '#123370',
      role: 'alumni',
      isHealthExpert: trusted && isMedical,
      expertBadge: trusted && isMedical ? '🩺 เพื่อนสายสุขภาพ' : '',
      isVerified: trusted,
      pdpaConsentAt: new Date().toISOString(),
      showPhone: document.getElementById('obShowPhone').checked,
      showLine: document.getElementById('obShowLine').checked,
      heartsCount: 1,
      friendshipNotes: []
    };
    state.profiles.push(newProf);
    if (!IS_DEMO) state.activeProfileId = newId;
    persist();
    if (!IS_DEMO) {
      const pushed = await pushNow();
      if (!pushed) {
        holdMusic('greeting', false);
        state.profiles = state.profiles.filter((p) => p.id !== newId);
        if (state.activeProfileId === newId) state.activeProfileId = '';
        persist();
        render();
        return openOnboardingFailModal({ nickname: nickVal, maidenName: maidenVal, roomId, forgotRoom, reason: 'network' });
      }
      const savedOnServer = state.profiles.some((p) => p.id === newId);
      if (!savedOnServer) {
        holdMusic('greeting', false);
        if (state.activeProfileId === newId) state.activeProfileId = '';
        persist();
        render();
        return openOnboardingFailModal({ nickname: nickVal, maidenName: maidenVal, roomId, forgotRoom, reason: 'server' });
      }
      markJustRegistered(newProf);
      speakWelcome(newProf.nickname, Number(roomId) ? getRoomCode(state, roomId) : '', { force: true, profileId: newId });
      closeModal();
      if (isCommittee() || isRoomRep()) await bindOwnProfile(newId);
      else {
        render();
        celebrateBlossoms();
        return openNotifyModal({ greet: true });
      }
    } else {
      markJustRegistered(newProf);
      speakWelcome(newProf.nickname, Number(roomId) ? getRoomCode(state, roomId) : '', { force: true, profileId: newId });
      closeModal();
    }
    selectedRoomFilter = forgotRoom ? 'all' : roomId;
    setTab('yearbook');
    openGreetingModal();
    celebrateBlossoms();
    showToast(
      forgotRoom
        ? 'ลงทะเบียนเรียบร้อย! อยู่ในกลุ่ม “จำห้องไม่ได้” เดี๋ยวเพื่อนๆ ช่วยดูห้องให้ครับ'
        : `ยินดีต้อนรับเข้าสู่ห้อง ${getRoomCode(state, roomId)}! สถิติกลุ่มรวมอัปเดตแล้ว 🎉`
    );
  };
}

// ============================================================================
// Shared Modals (Logo Uploader, Broadcast Editor, Profile, Room LINE, Notes, etc.)
// ============================================================================

function openLogoUploaderModal() {
  openModal(`
    <h3>🖼️ เปลี่ยนโลโก้แอพและเพจ ฉ.ส. 35</h3>
    <p style="font-size:0.9rem;color:var(--ink-muted);">เลือกรูปโลโก้ประจำรุ่นจากมือถือหรือคอมพิวเตอร์ รูปจะถูกย่อขนาดอัตโนมัติและเปลี่ยนโลโก้บนหัวเว็บ แบนเนอร์ และบัตร E-Ticket ทันทีครับ</p>
    <div style="text-align:center;margin:14px 0;">
      <img id="logoPreviewImg" src="${getLogoSrc()}" alt="ตัวอย่างโลโก้" style="width:110px;height:110px;border-radius:20px;border:3px solid var(--navy);margin:0 auto;object-fit:cover;background:#FFF;" />
    </div>
    <div class="form-group">
      <label>เลือกรูปโลโก้รุ่น ฉ.ส. 35 (PNG / JPG)</label>
      <input type="file" accept="image/*" id="customLogoFile" class="input" style="padding:10px;" />
    </div>
    <div class="btn-row" style="justify-content:space-between;margin-top:16px;">
      <button type="button" class="btn btn-outline btn-sm" id="resetLogoBtn">ใช้ตราเริ่มต้น</button>
      <button type="button" class="btn btn-navy btn-sm" id="closeLogoModalBtn">เสร็จสิ้น</button>
    </div>
  `);
  document.getElementById('closeLogoModalBtn').onclick = closeModal;
  document.getElementById('resetLogoBtn').onclick = () => {
    state.customLogoDataUrl = '';
    persist();
    syncHeaderLogo();
    render();
    closeModal();
    showToast('กลับไปใช้ตราเริ่มต้นแล้ว');
  };
  document.getElementById('customLogoFile').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await compressImageFile(f, 512, 0.85);
    state.customLogoDataUrl = res.dataUrl;
    persist();
    syncHeaderLogo();
    document.getElementById('logoPreviewImg').src = res.dataUrl;
    render();
    showToast(`เปลี่ยนโลโก้แอพและเพจเรียบร้อยแล้ว! (${res.approxKb} KB) ✨`);
  };
}

function openBroadcastEditorModal() {
  const bc = state.globalBroadcast || { headline: '', detail: '', isActive: true };
  openModal(`
    <h3>📣 แก้ไขแถบประกาศประชาสัมพันธ์กลาง (เห็นครบทุกกลุ่ม/ทุกหน้า)</h3>
    <form id="bcEditForm" class="form-grid" style="margin-top:12px;">
      <div class="form-group"><label>พาดหัวแถบประกาศด่วน *</label><input class="input" id="bcHead" value="${esc(bc.headline)}" required /></div>
      <div class="form-group"><label>รายละเอียดเต็ม (เมื่อแตะอ่านหรือแชร์ลง 12 ห้อง) *</label><textarea class="input" id="bcDet" required>${esc(bc.detail)}</textarea></div>
      <label class="toggle-row"><input type="checkbox" id="bcActive" ${bc.isActive ? 'checked' : ''} /> แสดงแถบประกาศบนสุดทุกหน้า</label>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelBcEdit">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm">📣 อัปเดตประกาศทุกหน้า</button>
      </div>
    </form>
  `);
  document.getElementById('cancelBcEdit').onclick = closeModal;
  document.getElementById('bcEditForm').onsubmit = (e) => {
    e.preventDefault();
    state.globalBroadcast = {
      id: `bc-${Date.now()}`,
      headline: document.getElementById('bcHead').value.trim(),
      detail: document.getElementById('bcDet').value.trim(),
      isActive: document.getElementById('bcActive').checked,
      updatedAt: 'อัปเดตเมื่อสักครู่ • โดย ประธานรุ่น ฉ.ส. 35'
    };
    persist();
    closeModal();
    render();
    showToast('อัปเดตแถบประกาศเห็นครบทุกห้องแล้ว!');
  };
}

function openRoomLineEditorModal(room) {
  openModal(`
    <h3>💬 ตั้งค่ากลุ่ม LINE ประจำห้อง ${room.code}</h3>
    <form id="roomLineForm" class="form-grid" style="margin-top:12px;">
      <div class="form-group"><label>ชื่อกลุ่ม LINE ห้อง ${room.code}</label><input class="input" id="rlName" value="${esc(room.lineGroupName)}" /></div>
      <div class="form-group"><label for="rlUrl">ลิงก์เชิญเข้ากลุ่ม LINE</label><input class="input" id="rlUrl" inputmode="url" autocomplete="off" value="${esc(room.lineGroupUrl)}" placeholder="https://line.me/R/ti/g/..." />
        <div id="rlNote" role="alert" style="color:var(--coral-hover);font-weight:600;"></div>
        <p style="font-size:0.9rem;margin:6px 0 0;">วิธีหาลิงก์: เปิดกลุ่มห้องใน LINE เลือกเมนู แล้วเลือกเชิญเพื่อน จากนั้นคัดลอกลิงก์มาวางที่นี่ ถ้าไม่ต้องการแล้วให้ลบลิงก์ในช่องนี้แล้วกดบันทึก</p>
        <p style="font-size:0.9rem;margin:6px 0 0;">ถ้าลิงก์หลุดไปถึงคนนอก ให้สร้างลิงก์ใหม่ใน LINE ด้วย เปลี่ยนในแอพอย่างเดียว ลิงก์เก่ายังใช้ได้อยู่</p></div>
      <div class="form-group"><label>คำขวัญ / คำแนะนำห้อง</label><input class="input" id="rlMotto" value="${esc(room.motto)}" /></div>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelRlBtn">ยกเลิก</button>
        <button type="submit" class="btn btn-line btn-sm">💾 บันทึกลิงก์ LINE</button>
      </div>
    </form>
  `);
  document.getElementById('cancelRlBtn').onclick = closeModal;
  document.getElementById('roomLineForm').onsubmit = (e) => {
    e.preventDefault();
    const typed = document.getElementById('rlUrl').value.trim();
    const link = inviteLink(typed);
    if (typed && !link) return (document.getElementById('rlNote').textContent = LINK_HELP);
    room = state.rooms.find((r) => r.id === room.id) || room; // ข้อมูลอาจถูกโหลดใหม่ระหว่างเปิดหน้าต่างนี้
    room.lineGroupName = document.getElementById('rlName').value.trim();
    room.lineGroupUrl = link;
    room.motto = document.getElementById('rlMotto').value.trim() || room.motto;
    persist();
    closeModal();
    render();
    showToast(`อัปเดตกลุ่ม LINE ห้อง ${room.code} แล้ว!`);
  };
}

function openFriendshipNoteModal(profileId) {
  const target = state.profiles.find((p) => p.id === profileId);
  if (!target) return;
  const notes = target.friendshipNotes || [];
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h3>✍️ สมุดเฟรนด์ชิปของ “${esc(target.nickname)}”</h3>
      <button class="icon-circle-btn" id="closeFnModal">✕</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;max-height:260px;overflow-y:auto;margin-bottom:14px;">
      ${
        notes.length
          ? notes.map((n) => `<div class="yb-quote-box" style="font-style:normal;"><div style="font-size:0.82rem;color:var(--ink-muted);"><strong>${esc(n.authorName)}</strong> • ${esc(n.createdAt)}</div><div>${esc(n.text)}</div></div>`).join('')
          : '<p style="color:var(--ink-muted);">ยังไม่มีข้อความเฟรนด์ชิป — เขียนทักทายเพื่อนคนแรกเลย!</p>'
      }
    </div>
    <form id="fnForm" class="form-grid">
      <div class="form-group"><label>เขียนข้อความถึง ${esc(target.nickname)}</label><textarea class="input" id="fnText" required></textarea></div>
      <button type="submit" class="btn btn-primary">🌸 แปะข้อความเฟรนด์ชิป</button>
    </form>
  `);
  document.getElementById('closeFnModal').onclick = closeModal;
  document.getElementById('fnForm').onsubmit = (e) => {
    e.preventDefault();
    const me = getActiveProfile(state);
    target.friendshipNotes = target.friendshipNotes || [];
    target.friendshipNotes.push({
      id: `fn-${Date.now()}`,
      authorName: `${me.nickname} (${getRoomCode(state, me.roomId)})`,
      text: document.getElementById('fnText').value.trim(),
      createdAt: 'เมื่อสักครู่'
    });
    persist();
    closeModal();
    render();
    showToast(`แปะเฟรนด์ชิปให้ “${target.nickname}” แล้ว!`);
  };
}

function openProfileEditorModal(existing, defaultRoomId = 1, lockRoom = false) {
  if (isRoomRep() && !existing) {
    defaultRoomId = access.room;
    lockRoom = true;
  } else if (!IS_DEMO && !isCommittee() && !existing) {
    if (getActiveProfile(state).id === 'guest') return openOnboardingModal();
    showToast('ชวนเพื่อนเข้าแอพเพื่อลงทะเบียนเอง หรือให้กรรมการช่วยเพิ่มให้นะคะ');
    return;
  }
  const me = getActiveProfile(state);
  const isNew = !existing;
  let tempPhotoNow = existing?.photoNowUrl || '';
  let tempPhotoThen = existing?.photoThenUrl || '';

  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h3>${isNew ? `➕ เพิ่มสมาชิกเข้าห้อง ${getRoomCode(state, defaultRoomId)}` : `✏️ แก้ไขการ์ดของ “${esc(existing.nickname)}”`}</h3>
      <button class="icon-circle-btn" id="closeProfModal">✕</button>
    </div>
    <p style="font-size:0.86rem;color:var(--ink-muted);">เมื่อบันทึกแล้ว ตัวเลขสถิติสมาชิกของห้องจะอัปเดตในแดชบอร์ดสรุปรุ่นทันทีครับ</p>

    <form id="profileEditorForm" class="form-grid two-col" style="margin-top:10px;">
      <div class="form-group">
        <label>ห้องเรียน *</label>
        <select class="input" id="pfRoom" ${lockRoom && !isPresident(me) ? 'disabled' : ''}>
          ${existing && Number(existing.roomId) === 0 ? '<option value="0" selected>จำห้องไม่ได้</option>' : ''}
          ${state.rooms.map((r) => `<option value="${r.id}" ${Number(existing?.roomId ?? defaultRoomId) === r.id ? 'selected' : ''}>${r.code}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>ชื่อเล่น * (ตัวโตจำง่าย)</label><input class="input" id="pfNick" required value="${esc(existing?.nickname || '')}" placeholder="เช่น นก, ตุ๊กตา, เอ๋" /></div>
      <div class="form-group"><label>ชื่อ-สกุลเดิมสมัยเรียน *</label><input class="input" id="pfMaiden" required value="${esc(existing?.maidenName || '')}" /></div>
      <div class="form-group"><label>ชื่อ-สกุลปัจจุบัน (ถ้าเปลี่ยน)</label><input class="input" id="pfCurrent" value="${esc(existing?.currentName || '')}" /></div>
      <div class="form-group"><label>ฉายาสมัยเรียน</label><input class="input" id="pfAlias" value="${esc(existing?.schoolAlias || '')}" /></div>
      <div class="form-group">
        <label>จังหวัดที่อยู่ปัจจุบัน (แยก 6 ภูมิภาค)</label>
        <select class="input" id="pfProvince">
          ${buildProvinceSelectOptions(existing?.province || 'พิษณุโลก')}
        </select>
      </div>
      <div class="form-group"><label>เบอร์โทรศัพท์</label><input class="input" id="pfPhone" value="${esc(existing?.phone || '')}" /></div>
      <div class="form-group"><label>LINE ID</label><input class="input" id="pfLine" value="${esc(existing?.lineId || '')}" /></div>
      <div class="form-group"><label>อีเมล (รับเตือนนัดเลี้ยงรุ่น)</label><input class="input" type="email" id="pfEmail" value="${esc(existing?.email || '')}" /></div>
      <div class="form-group"><label>อาชีพ / ฝากร้านเพื่อน</label><input class="input" id="pfOcc" value="${esc(existing?.occupation || '')}" /></div>
      <div class="form-group" style="grid-column:1/-1;"><label>ข้อความเฟรนด์ชิปถึงเพื่อน ฉ.ส. 35</label><textarea class="input" id="pfQuote">${esc(existing?.bioQuote || '')}</textarea></div>
      <div class="form-group" style="grid-column:1/-1;"><label>🎭 การ์ตูนแทนตัว (ใช้แทนรูปปัจจุบัน)</label>${avatarPicker(tempPhotoNow)}</div>
      <div class="form-group"><label>📸 รูปปัจจุบัน (ย่ออัตโนมัติ)</label><input type="file" accept="image/*" id="pfPhotoNow" class="input" style="padding:8px;" /><small id="pfPhotoNowStatus" style="color:var(--green);">${avatarOf(tempPhotoNow) ? 'ใช้การ์ตูนแทนรูปอยู่ ✓' : tempPhotoNow ? 'มีรูปแล้ว ✓' : 'ไม่บังคับ'}</small></div>
      <div class="form-group"><label>🎞️ รูปสมัยเรียน ฉ.ส.</label><input type="file" accept="image/*" id="pfPhotoThen" class="input" style="padding:8px;" /><small id="pfPhotoThenStatus" style="color:var(--green);">${tempPhotoThen ? 'มีรูปแล้ว ✓' : 'ไม่บังคับ'}</small></div>
      <div class="toggle-row" style="grid-column:1/-1;">
        <label style="margin:0;cursor:pointer;"><input type="checkbox" id="pfShowPhone" ${existing?.showPhone !== false ? 'checked' : ''} /> แสดงเบอร์โทรให้เพื่อนรุ่น 35</label>
        <label style="margin:0;cursor:pointer;"><input type="checkbox" id="pfShowLine" ${existing?.showLine !== false ? 'checked' : ''} /> แสดง LINE ID</label>
      </div>
      <div class="btn-row" style="grid-column:1/-1;justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelProfBtn">ยกเลิก</button>
        <button type="submit" class="btn btn-primary">💾 ${isNew ? 'บันทึกสมาชิกเข้าห้อง' : 'บันทึก'}</button>
      </div>
    </form>
  `);

  document.getElementById('closeProfModal').onclick = closeModal;
  document.getElementById('cancelProfBtn').onclick = closeModal;
  const oldPhoto = realPhoto(existing?.photoNowUrl);
  const clearPfAvatar = bindAvatarPicker(document.getElementById('profileEditorForm'), (url) => {
    tempPhotoNow = url || oldPhoto;
    document.getElementById('pfPhotoNow').value = '';
    document.getElementById('pfPhotoNowStatus').textContent = url ? (oldPhoto ? 'เมื่อบันทึก การ์ตูนจะแทนรูปเดิม (แตะการ์ตูนซ้ำเพื่อใช้รูปเดิม)' : 'ใช้การ์ตูนแทนรูปแล้ว ✓') : oldPhoto ? 'ใช้รูปเดิม ✓' : 'ไม่บังคับ';
  });
  document.getElementById('pfPhotoNow').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await shrinkPhoto(f, 720, 50);
    tempPhotoNow = res.dataUrl;
    clearPfAvatar();
    document.getElementById('pfPhotoNowStatus').textContent = `ย่อรูปเรียบร้อย (${res.approxKb} KB) ✓`;
  };
  document.getElementById('pfPhotoThen').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await shrinkPhoto(f, 720, 50);
    tempPhotoThen = res.dataUrl;
    document.getElementById('pfPhotoThenStatus').textContent = `ย่อรูปเรียบร้อย (${res.approxKb} KB) ✓`;
  };

  if (!IS_DEMO && !isCommittee()) document.getElementById('pfRoom').disabled = true; // ย้ายห้องต้องให้กรรมการทำ
  document.getElementById('profileEditorForm').onsubmit = (e) => {
    e.preventDefault();
    const roomId = Number(document.getElementById('pfRoom').value);
    const payload = {
      roomId,
      nickname: document.getElementById('pfNick').value.trim(),
      maidenName: document.getElementById('pfMaiden').value.trim(),
      currentName: document.getElementById('pfCurrent').value.trim() || document.getElementById('pfMaiden').value.trim(),
      schoolAlias: document.getElementById('pfAlias').value.trim(),
      province: document.getElementById('pfProvince').value.trim(),
      phone: document.getElementById('pfPhone').value.trim(),
      lineId: document.getElementById('pfLine').value.trim(),
      email: document.getElementById('pfEmail').value.trim(),
      occupation: document.getElementById('pfOcc').value.trim(),
      bioQuote: document.getElementById('pfQuote').value.trim(),
      photoNowUrl: tempPhotoNow,
      photoThenUrl: tempPhotoThen,
      showPhone: document.getElementById('pfShowPhone').checked,
      showLine: document.getElementById('pfShowLine').checked
    };

    if (isNew) {
      const autoVerified = canManageRoom(me, roomId);
      const tones = ['#123370', '#D62828', '#1F7A5C', '#1E4A99', '#6B4E71'];
      const added = {
        id: `p-${Date.now()}`,
        ...payload,
        avatarTone: tones[state.profiles.length % tones.length],
        role: 'alumni',
        isVerified: autoVerified,
        heartsCount: 1,
        friendshipNotes: []
      };
      state.profiles.push(added);
      markJustRegistered(added);
      speakWelcome(added.nickname, Number(roomId) ? getRoomCode(state, roomId) : '', { force: true, profileId: added.id });
      selectedRoomFilter = roomId;
      celebrateBlossoms();
      showToast(`เพิ่ม “${payload.nickname}” เข้าห้อง ${getRoomCode(state, roomId)} และอัปเดตสถิติรวมแล้ว!`);
    } else {
      // ระหว่างกรอก แอพอาจรับข้อมูลใหม่เข้ามาแทนชุดเดิม จึงต้องแก้ที่ชุดล่าสุด
      Object.assign(state.profiles.find((p) => p.id === existing.id) || existing, payload);
      showToast(`อัปเดตข้อมูลของ “${payload.nickname}” เรียบร้อย!`);
    }
    persist();
    updateHeaderRoleBadge();
    closeModal();
    render();
  };
}

function openRepCodeModal(roomId) {
  const code = getRoomCode(state, roomId);
  const has = access.repRooms.includes(roomId);
  openModal(`
    <h3>🔑 รหัสตัวแทนห้อง ${code}</h3>
    <p>ผู้ถือรหัสนี้เห็นเบอร์และข้อมูลสมาชิกห้อง ${code} แก้ข้อมูล และยืนยันตัวตนเพื่อนห้องนี้ได้ แต่ไม่เห็นสลิป และแก้บัญชีรับเงินหรือห้องอื่นไม่ได้</p>
    <p><strong>${has ? 'ห้องนี้มีรหัสอยู่แล้ว ถ้าสร้างใหม่ รหัสเก่าจะใช้ไม่ได้ทันที' : 'ห้องนี้ยังไม่มีรหัส'}</strong></p>
    <div id="repCodeOut"></div>
    <div class="btn-row" style="justify-content:flex-end;margin-top:12px;">
      ${has ? '<button type="button" class="btn btn-outline btn-sm" id="repCodeOff">ยกเลิกรหัสห้องนี้</button>' : ''}
      <button type="button" class="btn btn-primary btn-sm" id="repCodeNew">${has ? 'สร้างรหัสใหม่' : 'สร้างรหัส'}</button>
      <button type="button" class="btn btn-outline btn-sm" id="repCodeClose">ปิด</button>
    </div>
  `);
  document.getElementById('repCodeClose').onclick = closeModal;
  const run = async (btn, on) => {
    btn.disabled = true;
    try {
      const fresh = await setRepCode(roomId, on);
      if (!on) {
        closeModal();
        return showToast(`ยกเลิกรหัสตัวแทนห้อง ${code} แล้ว`);
      }
      btn.remove();
      document.getElementById('repCodeOut').innerHTML = `
        <div style="text-align:center;padding:14px;border-radius:12px;background:var(--cream);">
          <div id="repCodeValue" style="font-size:1.4rem;font-weight:700;letter-spacing:0.04em;user-select:all;">${esc(fresh)}</div>
          <button type="button" class="btn btn-navy btn-sm" id="repCodeCopy" style="margin-top:8px;">📋 คัดลอกรหัส</button>
          <p style="margin:10px 0 0;">รหัสแสดงครั้งเดียว ส่งให้ตัวแทนเป็นการส่วนตัว อย่าโพสต์ในกลุ่มห้อง</p>
        </div>`;
      document.getElementById('repCodeCopy').onclick = () => copyText(fresh, 'คัดลอกรหัสตัวแทนแล้ว');
    } catch (err) {
      btn.disabled = false;
      if (/server 404/.test(err?.message)) showToast('ต้องรันไฟล์ room_reps.sql ใน Supabase ก่อนค่ะ');
      else handleSyncError(err);
    }
  };
  document.getElementById('repCodeNew').onclick = (e) => run(e.currentTarget, true);
  const off = document.getElementById('repCodeOff');
  if (off) off.onclick = (e) => run(e.currentTarget, false);
}

// ----------------------------------------------------------------------------
// ลบสมาชิก (เฉพาะกรรมการ)
// ----------------------------------------------------------------------------

/** ลบประธานและชื่อที่ผูกกับเครื่องนี้ไม่ได้ */
const canRemove = (p) => p.role !== 'president' && p.id !== state.activeProfileId && !access.mine.some((m) => m.id === p.id);

function openRemoveListModal(chosen = []) {
  const picked = new Set(chosen);
  const people = state.profiles.filter(canRemove).sort((a, b) => a.roomId - b.roomId);
  openModal(`
    <h3>🗑️ ลบรายชื่อสมาชิก</h3>
    <p>เลือกคนที่ต้องการลบ ยังไม่ลบจนกว่าจะยืนยันในหน้าถัดไป</p>
    <div style="max-height:46vh;overflow:auto;margin:10px 0;">
      ${people
        .map(
          (p) => `
        <label style="display:flex;gap:10px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--border);cursor:pointer;">
          <input type="checkbox" data-rm-id="${p.id}" ${picked.has(p.id) ? 'checked' : ''} style="width:22px;height:22px;flex:none;" />
          <span><strong>${esc(p.nickname)}</strong> ${getRoomCode(state, p.roomId)}<br/><small>${esc(p.maidenName)}</small></span>
        </label>`
        )
        .join('') || '<p>ไม่มีรายชื่อให้ลบ</p>'}
    </div>
    <div class="btn-row" style="justify-content:flex-end;">
      <button type="button" class="btn btn-outline btn-sm" id="rmCancel">ยกเลิก</button>
      <button type="button" class="btn btn-primary btn-sm" id="rmNext"></button>
    </div>
  `);
  const boxes = [...document.querySelectorAll('[data-rm-id]')];
  const next = document.getElementById('rmNext');
  const ids = () => boxes.filter((b) => b.checked).map((b) => b.dataset.rmId);
  const refresh = () => {
    next.textContent = `ถัดไป (${ids().length} คน)`;
    next.disabled = !ids().length;
  };
  boxes.forEach((b) => (b.onchange = refresh));
  document.getElementById('rmCancel').onclick = closeModal;
  next.onclick = () => openRemoveConfirmModal(ids(), true);
  refresh();
}

function openRemoveConfirmModal(ids, fromList = false) {
  const people = state.profiles.filter((p) => ids.includes(p.id) && canRemove(p));
  if (!people.length) return;
  const regs = state.registrations.filter((r) => ids.includes(r.profileId));
  const paid = people.filter((p) => regs.some((r) => r.profileId === p.id && ['pending', 'verified'].includes(r.paymentStatus)));
  openModal(`
    <h3>ยืนยันลบ ${people.length} คน</h3>
    <div id="rmNames" style="max-height:22vh;overflow:auto;padding:10px;border-radius:12px;background:var(--cream);">
      ${people.map((p) => `<div><strong>${esc(p.nickname)}</strong> (${getRoomCode(state, p.roomId)}) ${esc(p.maidenName)}</div>`).join('')}
    </div>
    ${paid.length ? `<p role="alert" style="color:var(--coral-hover);font-weight:700;margin-top:10px;">⚠️ ${paid.map((p) => esc(p.nickname)).join(', ')} แจ้งโอนเงินแล้ว ถ้าลบ สลิปและยอดเงินจะหายด้วย ควร Export Excel เก็บไว้ก่อน</p>` : ''}
    <p style="margin-top:10px;"><strong>ลบไปด้วย:</strong> ข้อมูลส่วนตัว การลงทะเบียนงาน ผลโหวต และชื่อในทริปหรือกิจกรรม</p>
    <label style="display:flex;gap:10px;align-items:center;cursor:pointer;">
      <input type="checkbox" id="rmPosts" style="width:22px;height:22px;flex:none;" />
      <span>ลบโพสต์ แชท และภาพในมุมอวดภาพของคนเหล่านี้ด้วย ถ้าไม่เลือก ข้อความเดิมจะยังอยู่พร้อมชื่อ</span>
    </label>
    <label for="rmWord" style="display:block;margin-top:14px;font-weight:700;">พิมพ์คำว่า ลบ เพื่อยืนยัน</label>
    <input class="input" id="rmWord" autocomplete="off" />
    <div class="btn-row" style="justify-content:flex-end;margin-top:12px;">
      <button type="button" class="btn btn-outline btn-sm" id="rmBack">${fromList ? 'ย้อนกลับ' : 'ยกเลิก'}</button>
      <button type="button" class="btn btn-sm" id="rmGo" disabled style="background:#B3261E;color:#FFF;">🗑️ ลบ ${people.length} คน</button>
    </div>
  `);
  const word = document.getElementById('rmWord');
  const go = document.getElementById('rmGo');
  go.style.opacity = '0.4';
  word.oninput = () => {
    go.disabled = word.value.trim() !== 'ลบ';
    go.style.opacity = go.disabled ? '0.4' : '1';
  };
  document.getElementById('rmBack').onclick = () => (fromList ? openRemoveListModal(ids) : closeModal());
  go.onclick = async () => {
    const withPosts = document.getElementById('rmPosts').checked;
    go.disabled = true;
    go.textContent = 'กำลังลบ...';
    const gone = people.map((p) => p.id);
    try {
      // ปฏิเสธคำขอที่ค้างของชื่อเหล่านี้ก่อน เครื่องนั้นจะไม่ผูกกับชื่อที่ลบ
      for (const c of access.claims.filter((x) => gone.includes(x.profileId))) await decideClaim(c.key, c.profileId, false);
      if (withPosts) for (const id of gone) await removePhotosOf(id);
      await forgetBirthdays(gone);
    } catch (err) {
      closeModal();
      return handleSyncError(err);
    }
    removeMembers(gone, withPosts);
    saveState(state);
    const sent = await pushNow();
    closeModal();
    render();
    if (sent) showToast(`ลบ ${gone.length} คนแล้ว`);
  };
}

function removeMembers(ids, withPosts) {
  const gone = new Set(ids);
  const without = (list) => (list || []).filter((id) => !gone.has(id));
  state.profiles = state.profiles.filter((p) => !gone.has(p.id));
  state.registrations = state.registrations.filter((r) => !gone.has(r.profileId));
  state.roomAccessRequests = (state.roomAccessRequests || []).filter((r) => !gone.has(r.profileId));
  state.polls.forEach((poll) => poll.options.forEach((o) => (o.votes = without(o.votes))));
  for (const [list, key] of [
    [state.trips, 'joinedProfileIds'],
    [state.rallies, 'volunteerIds'],
    [state.meetings, 'attendeeIds'],
    [state.announcements, 'participants']
  ])
    (list || []).forEach((x) => x[key] && (x[key] = without(x[key])));
  if (withPosts) {
    chatPurge(ids).catch(() => showToast('ยังลบข้อความในห้องแชทสดไม่ได้ กรุณาลองใหม่ค่ะ'));
    for (const key of ['roomMessages', 'globalChat', 'stories', 'healthQA', 'carePosts', 'polls', 'announcements'])
      state[key] = (state[key] || []).filter((x) => !gone.has(x.authorId));
  }
}

function openAppointRoomRepsModal(roomId) {
  const room = state.rooms.find((r) => r.id === roomId);
  const members = state.profiles.filter((p) => Number(p.roomId) === roomId && p.role !== 'president');
  openModal(`
    <h3>🤝 แต่งตั้งตัวแทนห้อง ${room.code} (ดูแลร่วมกันได้หลายคน)</h3>
    <form id="appointRepForm" style="margin-top:12px;">
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">
        ${
          members.length
            ? members.map((m) => `<label class="toggle-row" style="cursor:pointer;"><span><strong>${esc(m.nickname)}</strong> — ${esc(m.currentName || m.maidenName)}</span><input type="checkbox" name="repIds" value="${m.id}" ${m.role === 'room_rep' ? 'checked' : ''} /></label>`).join('')
            : '<p style="color:var(--ink-muted);">ยังไม่มีรายชื่อเพื่อนในห้องนี้</p>'
        }
      </div>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelRepModal">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm">💾 บันทึกสิทธิ์ตัวแทนห้อง</button>
      </div>
    </form>
  `);
  document.getElementById('cancelRepModal').onclick = closeModal;
  document.getElementById('appointRepForm').onsubmit = (e) => {
    e.preventDefault();
    const checked = Array.from(document.querySelectorAll('input[name="repIds"]:checked')).map((el) => el.value);
    members.forEach((m) => (m.role = checked.includes(m.id) ? 'room_rep' : 'alumni'));
    persist();
    closeModal();
    render();
    showToast(`อัปเดตตัวแทนห้อง ${room.code} เรียบร้อยแล้ว!`);
  };
}

function openProxyRegisterModal() {
  const me = getActiveProfile(state);
  const event = getActiveEvent(state);
  const eligible = state.profiles.filter((p) => isPresident(me) || Number(p.roomId) === Number(me.roomId));
  openModal(`
    <h3>🤝 ลงทะเบียนและบันทึกการโอนแทนเพื่อน</h3>
    <form id="proxyRegForm" class="form-grid" style="margin-top:12px;">
      <div class="form-group"><label>เลือกชื่อเพื่อน</label><select class="input" id="prMember">${eligible.map((p) => `<option value="${p.id}">${getRoomCode(state, p.roomId)} — ${esc(p.nickname)} (${esc(p.maidenName)})</option>`).join('')}</select></div>
      <div class="form-group"><label>สถานะเข้าร่วม</label><select class="input" id="prStatus"><option value="going">✅ ไปร่วมงาน</option><option value="maybe">🤔 รอเช็กคิว</option><option value="not_going">🙏 ไม่สะดวก</option></select></div>
      <div class="form-group"><label>จำนวนผู้ติดตาม</label><input class="input" type="number" min="0" max="5" id="prGuests" value="0" /></div>
      <div class="form-group"><label>สถานะชำระเงิน</label><select class="input" id="prPay"><option value="verified">✅ โอน/จ่ายเรียบร้อยแล้ว</option><option value="pending">⏳ รอตรวจสลิป</option><option value="unpaid">💳 ยังไม่ชำระ</option></select></div>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelPrBtn">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm">💾 บันทึกแทนเพื่อน</button>
      </div>
    </form>
  `);
  document.getElementById('cancelPrBtn').onclick = closeModal;
  document.getElementById('proxyRegForm').onsubmit = (e) => {
    e.preventDefault();
    const profileId = document.getElementById('prMember').value;
    const rsvpStatus = document.getElementById('prStatus').value;
    const guestCount = Number(document.getElementById('prGuests').value || 0);
    const paymentStatus = document.getElementById('prPay').value;
    const totalAmount = rsvpStatus === 'going' ? Number(event.feeMember) + guestCount * Number(event.feeGuest) : 0;
    let reg = getRegistrationFor(state, profileId, event.id);
    if (!reg) {
      reg = { id: `reg-${Date.now()}`, eventId: event.id, profileId, slipDataUrl: '', slipKb: 0, slipHash: '' };
      state.registrations.push(reg);
    }
    Object.assign(reg, { rsvpStatus, guestCount, totalAmount, paymentStatus, updatedAt: `บันทึกโดย ${me.nickname}` });
    persist();
    closeModal();
    render();
    showToast('บันทึกข้อมูลแทนเพื่อนเรียบร้อยแล้ว!');
  };
}

function openMeetEditorModal(existing) {
  const isNew = !existing;
  const mt = existing || {
    scope: 'reps',
    title: '',
    dateLabel: 'วันอาทิตย์ที่ 25 มกราคม 2570 • 20:00 น.',
    dateIso: '2027-01-25T20:00:00+07:00',
    meetUrl: '',
    agenda: '',
    minutesNote: ''
  };
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h3>📹 ${isNew ? 'สร้างนัดประชุม Google Meet ฉ.ส. 35' : 'แก้ไขนัดประชุม & บันทึกมติ Google Meet'}</h3>
      <button class="icon-circle-btn" id="closeMeetModal">✕</button>
    </div>
    <p style="font-size:0.86rem;color:var(--ink-muted);">
      ยังไม่มีลิงก์ห้องประชุม? กดปุ่มเปิด Google Meet เพื่อสร้างลิงก์จริงแล้วนำมาวางตรงนี้ได้เลยครับ:
      <a href="https://meet.google.com/new" target="_blank" rel="noopener" style="color:var(--coral);font-weight:700;">🚀 เปิด meet.google.com/new ↗</a>
    </p>
    <form id="meetEditForm" class="form-grid" style="margin-top:10px;">
      <div class="form-group">
        <label>กลุ่มผู้เข้าประชุม</label>
        <select class="input" id="mtScope">
          <option value="reps" ${mt.scope === 'reps' ? 'selected' : ''}>🤝 ประชุมประธานรุ่น &amp; ตัวแทน 12 ห้อง (เฉพาะกรรมการ)</option>
          <option value="all" ${mt.scope === 'all' ? 'selected' : ''}>🥂 ไลฟ์ทักทายทั้งรุ่น &amp; เพื่อนต่างแดน (เห็นทุกคน)</option>
        </select>
      </div>
      <div class="form-group"><label>หัวข้อการประชุม / กิจกรรมออนไลน์ *</label><input class="input" id="mtTitle" value="${esc(mt.title)}" required placeholder="เช่น ประชุมตัวแทน 12 ห้อง สรุปสถานที่เลี้ยงรุ่น" /></div>
      <div class="form-group"><label>วัน-เวลานัดประชุม *</label><input class="input" id="mtDateLbl" value="${esc(mt.dateLabel)}" required /></div>
      <div class="form-group"><label>ลิงก์ Google Meet (https://meet.google.com/xxx-xxxx-xxx) *</label><input class="input" type="url" id="mtUrl" value="${esc(mt.meetUrl)}" required placeholder="https://meet.google.com/abc-defg-hij" /></div>
      <div class="form-group"><label>วาระการประชุม / รายละเอียด *</label><textarea class="input" id="mtAgenda" required>${esc(mt.agenda)}</textarea></div>
      <div class="form-group"><label>📝 บันทึกมติที่ประชุม (มาเติมหลังประชุมเสร็จได้)</label><textarea class="input" id="mtMinutes" placeholder="สรุปมติจากการประชุมให้เพื่อนที่ไม่ได้เข้าอ่านย้อนหลัง...">${esc(mt.minutesNote || '')}</textarea></div>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelMeetBtn">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm">💾 บันทึกนัด Google Meet</button>
      </div>
    </form>
  `);
  document.getElementById('closeMeetModal').onclick = closeModal;
  document.getElementById('cancelMeetBtn').onclick = closeModal;
  document.getElementById('meetEditForm').onsubmit = (e) => {
    e.preventDefault();
    const scope = document.getElementById('mtScope').value;
    const payload = {
      scope,
      scopeLabel: scope === 'reps' ? '🤝 ประชุมประธานรุ่น & ตัวแทน 12 ห้อง' : '🥂 ไลฟ์ทักทายทั้งรุ่น & เพื่อนต่างแดน',
      title: document.getElementById('mtTitle').value.trim(),
      dateLabel: document.getElementById('mtDateLbl').value.trim(),
      dateIso: mt.dateIso || '2027-01-25T20:00:00+07:00',
      meetUrl: document.getElementById('mtUrl').value.trim(),
      agenda: document.getElementById('mtAgenda').value.trim(),
      minutesNote: document.getElementById('mtMinutes').value.trim(),
      hostName: 'ประธานรุ่น ฉ.ส. 35'
    };
    if (isNew) {
      state.meetings = state.meetings || [];
      state.meetings.unshift({ id: `meet-${Date.now()}`, ...payload, attendeeIds: [getActiveProfile(state).id] });
      showToast('สร้างนัดประชุม Google Meet ขึ้นหน้าแรกเรียบร้อยแล้ว! 📹');
    } else {
      Object.assign(existing, payload);
      showToast('อัปเดตลิงก์และมติการประชุม Google Meet แล้ว!');
    }
    persist();
    closeModal();
    render();
  };
}

function openPrDelegateModal() {
  const candidates = state.profiles.filter((p) => p.role !== 'president');
  openModal(`
    <h3>📢 มอบหมายเพื่อนช่วยประชาสัมพันธ์กิจกรรมโรงเรียน ฉ.ส.</h3>
    <p style="font-size:0.88rem;color:var(--ink-muted);">
      เลือกเพื่อนที่ต้องการมอบหมายให้สามารถเข้ามาโพสต์ข่าวประชาสัมพันธ์กิจกรรมของโรงเรียนเฉลิมขวัญสตรี (เช่น วันสถาปนาโรงเรียน งานมุทิตาจิต ผ้าป่าการศึกษา) เพื่อให้เพื่อนทุกห้องเข้ามาแสดงความเห็นและตกลงร่วมงานกันได้ครับ *(สิทธิ์ส่งอีเมลทั้งรุ่นยังสงวนไว้เฉพาะประธานรุ่นคนเดียว)*
    </p>
    <form id="prDelForm" style="margin-top:12px;">
      <div style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow-y:auto;margin-bottom:14px;">
        ${candidates
          .map(
            (m) => `
          <label class="toggle-row" style="cursor:pointer;">
            <span><strong>${esc(m.nickname)}</strong> (${getRoomCode(state, m.roomId)}) — ${esc(m.currentName || m.maidenName)}</span>
            <input type="checkbox" name="prIds" value="${m.id}" ${m.isPrDelegate ? 'checked' : ''} />
          </label>`
          )
          .join('')}
      </div>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelPrDelBtn">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm">💾 บันทึกผู้ได้รับมอบหมาย</button>
      </div>
    </form>
  `);
  document.getElementById('cancelPrDelBtn').onclick = closeModal;
  document.getElementById('prDelForm').onsubmit = (e) => {
    e.preventDefault();
    const checked = Array.from(document.querySelectorAll('input[name="prIds"]:checked')).map((el) => el.value);
    candidates.forEach((m) => (m.isPrDelegate = checked.includes(m.id)));
    persist();
    closeModal();
    render();
    showToast(`อัปเดตรายชื่อผู้ประสานงานประชาสัมพันธ์กิจกรรมโรงเรียน (${checked.length} คน) แล้ว!`);
  };
}

/**
 * President-ONLY Mass Announcement Email Blaster (Admin Exclusive!)
 */
function openAnnouncementEmailModal(announcement) {
  const me = getActiveProfile(state);
  if (!isPresident(me)) {
    showToast('🔒 เฉพาะประธานรุ่น (แอดมินผู้ดูแล) เท่านั้นที่สามารถส่งอีเมลประกาศหาเพื่อนทั้งหมดได้ครับ');
    return;
  }
  const event = getActiveEvent(state);
  const regIds = new Set(state.registrations.filter((r) => r.eventId === event.id && r.rsvpStatus === 'going').map((r) => r.profileId));
  const registeredEmails = state.profiles.filter((p) => regIds.has(p.id) && p.email).map((p) => p.email);
  const allMemberEmails = state.profiles.filter((p) => p.email).map((p) => p.email);
  let targetGroup = 'registered';

  const p = announcement.paymentInfo;
  const payBlock = p && (p.accountNo || p.promptpayId)
    ? `\n\n💳 ข้อมูลการโอนเงิน:\n🏦 ธนาคาร: ${p.bankName || '-'}\n👤 ชื่อ-นามสกุลบัญชี: ${p.accountHolder || '-'}\n🔢 เลขที่บัญชี: ${p.accountNo || '-'}${p.promptpayId ? `\n📱 พร้อมเพย์: ${p.promptpayId}` : ''}${p.amount ? `\n💰 ยอดโอน: ${Number(p.amount).toLocaleString('th-TH')} บาท` : ''}`
    : '';

  const subject = `[ประกาศ ฉ.ส. 35] ${announcement.title}`;
  const defaultBody = `สวัสดีเพื่อนๆ ฉ.ส. 35 (เฉลิมขวัญสตรี รุ่นปี 2535) ทั้ง 12 ห้อง\n\n${announcement.body}${payBlock}\n\n👉 เปิดเว็บแอป ฉ.ส. 35 (ดู QR สแกนโอน/ลงทะเบียน/หนังสือรุ่น): ${location.href.split('#')[0]}\n\nด้วยรักและคิดถึง\nประธานรุ่น ฉ.ส. 35`;

  const updateLinks = () => {
    const list = targetGroup === 'registered' ? registeredEmails : allMemberEmails;
    const bodyVal = document.getElementById('aeBody').value;
    document.getElementById('aeCountLbl').textContent = `${list.length} อีเมล (ส่งแบบ BCC เพื่อรักษาความเป็นส่วนตัว PDPA)`;
    document.getElementById('aeMailtoBtn').href = `mailto:?bcc=${encodeURIComponent(list.join(','))}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyVal)}`;
  };

  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h3>👑📧 ส่งอีเมลประกาศถึงเพื่อน (สิทธิ์แอดมินคนเดียว)</h3>
      <button class="icon-circle-btn" id="closeAeModal">✕</button>
    </div>
    <p style="font-size:0.86rem;color:var(--ink-muted);">ฟังก์ชันนี้จำกัดสิทธิ์เฉพาะ <strong>ประธานรุ่น (ผู้ดูแลสูงสุด)</strong> เพื่อป้องกันสแปมและคุมมาตรฐานข่าวสารกลางครับ</p>
    <div class="btn-row" style="margin:10px 0;">
      <button type="button" class="btn btn-navy btn-sm" id="aeGrpReg">🎟️ เฉพาะเพื่อนที่ลงทะเบียนงาน (${registeredEmails.length} คน)</button>
      <button type="button" class="btn btn-outline btn-sm" id="aeGrpAll">🏫 เพื่อนทุกคนที่มีอีเมลในระบบ (${allMemberEmails.length} คน)</button>
    </div>
    <div style="font-size:0.84rem;color:var(--green);font-weight:600;margin-bottom:8px;" id="aeCountLbl"></div>
    <div class="form-grid">
      <div class="form-group"><label>หัวข้ออีเมล:</label><input class="input" value="${esc(subject)}" readonly /></div>
      <div class="form-group"><label>เนื้อหาอีเมล (แก้ไขก่อนส่งได้):</label><textarea class="input" id="aeBody" style="min-height:190px;">${esc(defaultBody)}</textarea></div>
      <div class="btn-row" style="justify-content:space-between;">
        <button type="button" class="btn btn-outline btn-sm" id="aeCopyEmailsBtn">📋 คัดลอกอีเมลทั้งหมด</button>
        <a id="aeMailtoBtn" href="#" class="btn btn-primary btn-sm">📧 เปิดแอปอีเมลส่งถึงทุกคน (BCC)</a>
      </div>
    </div>
  `);

  document.getElementById('closeAeModal').onclick = closeModal;
  document.getElementById('aeGrpReg').onclick = () => {
    targetGroup = 'registered';
    document.getElementById('aeGrpReg').className = 'btn btn-navy btn-sm';
    document.getElementById('aeGrpAll').className = 'btn btn-outline btn-sm';
    updateLinks();
  };
  document.getElementById('aeGrpAll').onclick = () => {
    targetGroup = 'all';
    document.getElementById('aeGrpAll').className = 'btn btn-navy btn-sm';
    document.getElementById('aeGrpReg').className = 'btn btn-outline btn-sm';
    updateLinks();
  };
  document.getElementById('aeBody').oninput = updateLinks;
  document.getElementById('aeCopyEmailsBtn').onclick = () => {
    const list = targetGroup === 'registered' ? registeredEmails : allMemberEmails;
    copyText(list.join(', '), `คัดลอกรายชื่ออีเมล ${list.length} รายการแล้ว (แนะนำวางในช่อง BCC)`);
  };
  updateLinks();
}

function openEventSettingsModal(event, isNew = false) {
  const target = event || {
    buddhistYear: new Date().getFullYear() + 544,
    title: '',
    themeName: 'น้ำเงิน–ขาว–แดง อบอุ่นวัยเก๋า',
    eventDateIso: '2028-11-18T17:30:00+07:00',
    displayDate: 'วันเสาร์ที่ 18 พฤศจิกายน 2571 • 17:30 น.',
    venueName: '',
    venueMapUrl: '',
    feeMember: 1200,
    feeGuest: 800,
    paymentMethodNote: 'โอนผ่าน PromptPay QR หรือโอนเข้าบัญชีธนาคารกลาง แล้วแนบสลิปในหน้าลงทะเบียน',
    paymentDeadlineDisplay: 'ภายใน 10 พฤศจิกายน 2571',
    bankName: 'ธนาคารกรุงไทย (KTB)',
    bankAccountHolder: '',
    bankAccountNo: '',
    promptpayId: '',
    customQrDataUrl: ''
  };
  let tempCustomQr = target.customQrDataUrl || '';
  const canDropEvent = !isNew && !target.isActive && state.events.length > 1 && !state.registrations.some((r) => r.eventId === target.id);
  openModal(`
    <h3>${isNew ? '➕ สร้างงานเลี้ยงรุ่นครั้งใหม่ (ตั้งธีม/สถานที่/วิธีจ่าย/กำหนดวันโอน)' : `⚙️ ตั้งค่างานเลี้ยงรุ่นปี ${target.buddhistYear} & บัญชีรับเงิน`}</h3>
    <form id="evSetForm" class="form-grid two-col" style="margin-top:12px;">
      <div class="form-group"><label>ปี พ.ศ. *</label><input class="input" type="number" id="esYear" value="${target.buddhistYear}" required /></div>
      <div class="form-group"><label>วัน-เวลานัดหมาย (สำหรับนับถอยหลัง/ปฏิทิน)</label><input class="input" type="datetime-local" id="esIso" value="${esc((target.eventDateIso || '').slice(0, 16))}" /></div>
      <div class="form-group" style="grid-column:1/-1;"><label>ชื่องานเลี้ยงรุ่น *</label><input class="input" id="esTitle" value="${esc(target.title)}" required placeholder="เช่น คืนสู่เหย้า ฉ.ส. 35 สัญจรเชียงใหม่" /></div>
      <div class="form-group" style="grid-column:1/-1;"><label>👗 ธีมงาน / การแต่งกาย *</label><input class="input" id="esTheme" value="${esc(target.themeName || '')}" required placeholder="เช่น น้ำเงิน-ขาว-แดง หรือ ธีมย้อนยุค 90s" /></div>
      <div class="form-group" style="grid-column:1/-1;"><label>📅 ข้อความวันและเวลานัดหมาย *</label><input class="input" id="esDate" value="${esc(target.displayDate)}" required /></div>
      <div class="form-group"><label>📍 สถานที่จัดงาน *</label><input class="input" id="esVenue" value="${esc(target.venueName)}" required /></div>
      <div class="form-group"><label>🗺️ ลิงก์แผนที่ Google Maps</label><input class="input" type="url" id="esMap" value="${esc(target.venueMapUrl || '')}" placeholder="https://maps.google.com/..." /></div>
      <div class="form-group"><label>💰 ค่าลงทะเบียนเพื่อน (บาท) *</label><input class="input" type="number" id="esFeeM" value="${target.feeMember}" required /></div>
      <div class="form-group"><label>💰 ค่าผู้ติดตาม (บาท)</label><input class="input" type="number" id="esFeeG" value="${target.feeGuest}" required /></div>
      <div class="form-group" style="grid-column:1/-1;"><label>⏰ กำหนดวันปิดรับลงทะเบียนและโอนเงิน *</label><input class="input" id="esDeadline" value="${esc(target.paymentDeadlineDisplay || '')}" required placeholder="เช่น ภายในวันที่ 7 พฤศจิกายน 2570" /></div>
      <div class="form-group" style="grid-column:1/-1;"><label>💳 วิธีจ่ายเงิน / หมายเหตุการโอน</label><input class="input" id="esPayMethod" value="${esc(target.paymentMethodNote || '')}" placeholder="เช่น โอนเข้าบัญชีกลางหรือสแกน QR แล้วแนบสลิป" /></div>
      <div class="form-group"><label>🏦 ชื่อธนาคาร</label><select class="input" id="esBank">${THAI_BANKS.map((b) => `<option value="${b}" ${target.bankName === b ? 'selected' : ''}>${b}</option>`).join('')}</select></div>
      <div class="form-group"><label>🔢 เลขที่บัญชีธนาคาร</label><input class="input" id="esAcctNo" value="${esc(target.bankAccountNo || '')}" placeholder="xxx-x-xxxxx-x" /></div>
      <div class="form-group" style="grid-column:1/-1;"><label>👤 ชื่อ–นามสกุล เจ้าของบัญชีกลาง *</label><input class="input" id="esHolder" value="${esc(target.bankAccountHolder || target.promptpayAccountName || '')}" required /></div>
      <div class="form-group"><label>📱 เลข PromptPay กลาง (สร้าง QR อัตโนมัติ)</label><input class="input" id="esPp" value="${esc(target.promptpayId)}" required /></div>
      <div class="form-group"><label>หรืออัปโหลดรูป QR บัญชีโดยตรง</label><input type="file" accept="image/*" id="esQrFile" class="input" style="padding:8px;" /><small id="esQrInfo" style="color:var(--green);">${tempCustomQr ? 'มีรูป QR แล้ว ✓' : 'ไม่บังคับ (ใช้ PromptPay อัตโนมัติได้)'}</small></div>
      <div class="btn-row" style="grid-column:1/-1;justify-content:flex-end;">
        ${canDropEvent ? '<button type="button" class="btn btn-outline btn-sm" id="dropEsBtn">🗑️ ลบงานนี้</button>' : ''}
        <button type="button" class="btn btn-outline btn-sm" id="cancelEsBtn">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm">💾 ${isNew ? 'สร้างและเปิดใช้งานรอบนี้' : 'บันทึกการตั้งค่า'}</button>
      </div>
    </form>
  `);
  document.getElementById('cancelEsBtn').onclick = closeModal;
  const dropEsBtn = document.getElementById('dropEsBtn');
  if (dropEsBtn) {
    dropEsBtn.onclick = () =>
      confirmDelete(editorApp(), {
        title: 'ลบงานเลี้ยงรุ่นนี้?',
        note: `“${target.title}” ยังไม่มีใครลงทะเบียน ลบแล้วเรียกคืนในแอพไม่ได้`,
        button: 'ลบงานนี้',
        onYes: () => {
          state.events = state.events.filter((ev) => ev.id !== target.id);
          state.activeEventId = (state.events.find((ev) => ev.isActive) || state.events[0]).id;
          editorApp().save();
          showToast('ลบงานนี้แล้วค่ะ');
        }
      });
  }
  document.getElementById('esQrFile').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await compressImageFile(f, 640, 0.78);
    tempCustomQr = res.dataUrl;
    document.getElementById('esQrInfo').textContent = `แนบ QR แล้ว (${res.approxKb} KB) ✓`;
  };
  document.getElementById('evSetForm').onsubmit = (e) => {
    e.preventDefault();
    const isoVal = document.getElementById('esIso').value;
    const updated = {
      buddhistYear: Number(document.getElementById('esYear').value || 2570),
      title: document.getElementById('esTitle').value.trim(),
      themeName: document.getElementById('esTheme').value.trim(),
      eventDateIso: isoVal ? `${isoVal}:00+07:00` : target.eventDateIso,
      displayDate: document.getElementById('esDate').value.trim(),
      venueName: document.getElementById('esVenue').value.trim(),
      venueMapUrl: document.getElementById('esMap').value.trim(),
      feeMember: Number(document.getElementById('esFeeM').value || 1200),
      feeGuest: Number(document.getElementById('esFeeG').value || 800),
      paymentDeadlineDisplay: document.getElementById('esDeadline').value.trim(),
      paymentMethodNote: document.getElementById('esPayMethod').value.trim(),
      bankName: document.getElementById('esBank').value,
      bankAccountNo: document.getElementById('esAcctNo').value.trim(),
      bankAccountHolder: document.getElementById('esHolder').value.trim(),
      promptpayAccountName: document.getElementById('esHolder').value.trim(),
      promptpayId: document.getElementById('esPp').value.trim(),
      customQrDataUrl: tempCustomQr
    };
    if (isNew) {
      state.events.forEach((ev) => (ev.isActive = false));
      const newEv = { id: `evt-${Date.now()}`, ...updated, externalAlbumUrl: '', isActive: true };
      state.events.unshift(newEv);
      state.activeEventId = newEv.id;
      showToast(`สร้างงานเลี้ยงรุ่น “${newEv.title}” และเปิดใช้งานแล้ว! 🎉`);
    } else {
      Object.assign(event, updated);
      showToast('อัปเดตธีมงาน สถานที่ วิธีจ่าย และกำหนดวันโอนเรียบร้อยแล้ว!');
    }
    persist();
    closeModal();
    render();
  };
}

function openCalendarQuickModal(event) {
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h3>📅 เพิ่มนัดเลี้ยงรุ่นลงปฏิทินมือถือ</h3>
      <button class="icon-circle-btn" id="closeCalQModal">✕</button>
    </div>
    <p style="color:var(--ink-muted);font-size:0.92rem;">เด้งเตือนอัตโนมัติล่วงหน้า <strong>7 วัน, 1 วัน และก่อนเริ่มงาน 3 ชม.</strong>:</p>
    <div style="display:flex;flex-direction:column;gap:10px;margin:14px 0;">
      <a href="${esc(buildGoogleCalendarUrl(event))}" target="_blank" rel="noopener" class="btn btn-navy">📅 เพิ่มลง Google Calendar (Android / คอม)</a>
      <button type="button" class="btn btn-primary" id="modalDlIcsBtn">🍎 เพิ่มลงปฏิทิน iPhone / iPad (.ics)</button>
      <button type="button" class="btn btn-outline" id="modalOpenEmailBtn">📧 ส่งอีเมลเตือนนัดให้เพื่อนร่วมรุ่น</button>
    </div>
  `);
  document.getElementById('closeCalQModal').onclick = closeModal;
  document.getElementById('modalDlIcsBtn').onclick = () => {
    downloadIcsCalendarFile(event);
    showToast('ดาวน์โหลดไฟล์ปฏิทิน (.ics) พร้อมเตือนอัตโนมัติแล้ว!');
  };
  document.getElementById('modalOpenEmailBtn').onclick = () => openEmailReminderModal();
}

function openEmailReminderModal() {
  const event = getActiveEvent(state);
  const allEmails = state.profiles.map((p) => p.email).filter(Boolean);
  let selectedType = 'invite';
  const renderPreview = () => {
    const note = document.getElementById('emNote')?.value || '';
    const data = buildReminderEmail({ type: selectedType, event, recipients: allEmails, customNote: note });
    document.getElementById('emSubjectPreview').textContent = data.subject;
    document.getElementById('emBodyPreview').value = data.body;
    document.getElementById('emMailtoLink').href = data.mailtoUrl;
  };
  openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h3>📧 ส่งอีเมลเชิญ &amp; เตือนนัดเลี้ยงรุ่น ฉ.ส. 35</h3>
      <button class="icon-circle-btn" id="closeEmModal">✕</button>
    </div>
    <p style="font-size:0.88rem;color:var(--ink-muted);">พบอีเมลเพื่อนในระบบ <strong>${allEmails.length} อีเมล</strong></p>
    <div class="btn-row" style="margin:10px 0;">
      <button type="button" class="btn btn-navy btn-sm" id="tplInviteBtn">💌 แบบที่ 1: ชวนโหวต &amp; ลงทะเบียน</button>
      <button type="button" class="btn btn-outline btn-sm" id="tpl7DayBtn">⏰ แบบที่ 2: เตือนก่อนงาน 7 วัน</button>
    </div>
    <div class="form-grid">
      <div class="form-group"><label>ข้อความเสริมจากประธานรุ่น</label><input class="input" id="emNote" placeholder="เช่น รีบลงชื่อก่อนสิ้นเดือนนี้นะเพื่อนๆ" /></div>
      <div class="form-group"><label>หัวข้ออีเมล:</label><div id="emSubjectPreview" style="font-weight:700;color:var(--navy);padding:8px 12px;background:var(--cream);border-radius:10px;"></div></div>
      <div class="form-group"><label>เนื้อหาอีเมล:</label><textarea class="input" id="emBodyPreview" style="min-height:180px;"></textarea></div>
      <div class="btn-row" style="justify-content:space-between;">
        <button type="button" class="btn btn-outline btn-sm" id="copyEmailBodyBtn">📋 คัดลอกข้อความส่ง LINE/อีเมล</button>
        <a id="emMailtoLink" href="#" class="btn btn-primary btn-sm">📧 เปิดแอปอีเมลส่งทันที</a>
      </div>
    </div>
  `);
  document.getElementById('closeEmModal').onclick = closeModal;
  document.getElementById('tplInviteBtn').onclick = () => { selectedType = 'invite'; renderPreview(); };
  document.getElementById('tpl7DayBtn').onclick = () => { selectedType = '7day'; renderPreview(); };
  document.getElementById('emNote').oninput = renderPreview;
  document.getElementById('copyEmailBodyBtn').onclick = () => copyText(document.getElementById('emBodyPreview').value, 'คัดลอกข้อความเตือนนัดเรียบร้อย!');
  renderPreview();
}

function openCloudConfigModal() {
  const cfg = loadCloudConfig();
  openModal(`
    <h3>☁️ เชื่อมต่อ Cloud จริง (ฟรี ไม่กินพื้นที่เครื่อง)</h3>
    <p style="font-size:0.88rem;color:var(--ink-muted);">ใส่ค่าจาก Supabase Cloud และ LINE LIFF เพื่อใช้งานจริงพร้อมกันทั้ง 12 ห้อง (ดูคู่มือใน <code>DEPLOYMENT_AND_HANDOVER.md</code>)</p>
    <form id="cloudCfgForm" class="form-grid" style="margin-top:12px;">
      <div class="form-group"><label>Supabase Project URL</label><input class="input" id="ccUrl" value="${esc(cfg.supabaseUrl || '')}" placeholder="https://xxxxx.supabase.co" /></div>
      <div class="form-group"><label>Supabase Anon Key</label><input class="input" id="ccKey" value="${esc(cfg.supabaseAnonKey || '')}" /></div>
      <div class="form-group"><label>LINE LIFF ID</label><input class="input" id="ccLiff" value="${esc(cfg.lineLiffId || '')}" /></div>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline btn-sm" id="cancelCcBtn">ยกเลิก</button>
        <button type="submit" class="btn btn-primary btn-sm">💾 บันทึก</button>
      </div>
    </form>
  `);
  document.getElementById('cancelCcBtn').onclick = closeModal;
  document.getElementById('cloudCfgForm').onsubmit = (e) => {
    e.preventDefault();
    saveCloudConfig({
      supabaseUrl: document.getElementById('ccUrl').value.trim(),
      supabaseAnonKey: document.getElementById('ccKey').value.trim(),
      lineLiffId: document.getElementById('ccLiff').value.trim()
    });
    closeModal();
    render();
    showToast('บันทึกค่าเชื่อมต่อ Cloud เรียบร้อย! ☁️');
  };
}

// ============================================================================
// Main Render Dispatcher & Init
// ============================================================================

function render() {
  renderGlobalBroadcast();
  syncHeaderLogo();
  updateNotificationBadge();
  renderPendingBar();
  const main = document.getElementById('appMain');
  if (!main) return;
  if (countdownInterval) clearInterval(countdownInterval);

  if (currentTab === 'home') {
    main.innerHTML = renderHome();
    bindHomeEvents();
  } else if (currentTab === 'yearbook') {
    main.innerHTML = renderYearbook();
    bindYearbookEvents();
  } else if (currentTab === 'stories') {
    main.innerHTML = renderStoriesAndChat();
    bindStoriesEvents();
  } else if (currentTab === 'polls') {
    main.innerHTML = renderPolls();
    bindPollsEvents();
  } else if (currentTab === 'register') {
    main.innerHTML = renderRegisterAndTravel();
    bindRegisterAndTravelEvents();
  } else if (currentTab === 'admin') {
    main.innerHTML = renderAdmin();
    bindAdminEvents();
  }
  watchBadges(badgeContext);
  bindFolds();
  refreshChat();
}

function initApp() {
  initEmojiIcons();
  applyFontScale();
  applyTheme();
  syncHeaderLogo();
  updateHeaderRoleBadge();

  const hashMatch = location.hash.match(/^#room-(\d+)$/);
  if (hashMatch) {
    selectedRoomFilter = Number(hashMatch[1]);
    currentTab = 'yearbook';
  }

  document.getElementById('brandHomeBtn').onclick = () => setTab('home');
  const mqBar = document.getElementById('neoMarquee');
  if (mqBar) mqBar.onclick = () => document.getElementById('openBroadcastModalBtn')?.click() || setTab('stories');
  if (window.self === window.top) initMusic(showToast); // ในคลิปสาธิตมีเสียงบรรยายอยู่แล้ว
  document.getElementById('roleSwitchBtn').onclick = openRoleSwitcherModal;
  const gsBtn = document.getElementById('globalSearchBtn');
  if (gsBtn) gsBtn.onclick = openGlobalSearchModal;
  const nbBtn = document.getElementById('notifBellBtn');
  if (nbBtn) nbBtn.onclick = openNotificationsModal;
  const darkBtn = document.getElementById('darkBtn');
  if (darkBtn) darkBtn.onclick = toggleDark;

  const splash = document.getElementById('appSplash');
  if (splash) {
    if (window.self !== window.top) splash.remove();
    else setTimeout(() => splash.classList.add('hide'), 300);
  }

  const syncOfflineUi = () => {
    const offEl = document.getElementById('offlineBanner');
    const dot = document.getElementById('cloudSyncDot');
    if (offEl) offEl.style.display = navigator.onLine ? 'none' : 'block';
    if (dot) dot.style.color = navigator.onLine ? '#34D399' : '#F59E0B';
  };
  window.addEventListener('online', syncOfflineUi);
  window.addEventListener('offline', syncOfflineUi);
  syncOfflineUi();

  document.getElementById('fontDownBtn').onclick = () => {
    state.fontScale = Math.max(0, (state.fontScale ?? 1) - 1);
    persist();
    applyFontScale();
    showToast(['ตัวอักษร: ขนาดปกติ', 'ตัวอักษร: ขนาดใหญ่ (แนะนำ)', 'ตัวอักษร: ใหญ่มาก'][state.fontScale]);
  };
  document.getElementById('fontUpBtn').onclick = () => {
    state.fontScale = Math.min(2, (state.fontScale ?? 1) + 1);
    persist();
    applyFontScale();
    showToast(['ตัวอักษร: ขนาดปกติ', 'ตัวอักษร: ขนาดใหญ่ (แนะนำ)', 'ตัวอักษร: ใหญ่มาก'][state.fontScale]);
  };

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.onclick = () => setTab(btn.dataset.tab);
  });

  startFaces();
  initChat(newsContext);
  bindFriendProfileClicks(newsContext);
  onUnreadChange(() => updateNotificationBadge());
  initMotion();
  moveNavGlow(currentTab);
  render();
  refreshNoteBadge(newsContext);
  enterPage(document.getElementById('appMain'));

  if (IS_DEMO) {
    const inviteTid = new URLSearchParams(location.search).get('table') || '';
    if (/^[A-Za-z0-9]{4,8}$/.test(inviteTid)) {
      openMultiCardLobby({ me: getActiveProfile(state), profiles: state.profiles, roomCode: (rid) => getRoomCode(state, rid), esc, openModal, closeModal, toast: showToast, openBingo: openNicknameGame, committee: isCommittee() }, inviteTid.toUpperCase());
    }
    return;
  }
  connectSync({ getState: () => state, onRemote: adoptRemote, onSyncError: handleSyncError });
  if (access.code) pullStateFromCloud().then((ok) => {
    if (ok) {
      forgetUnusedFaces(state);
      refreshNoteBadge(newsContext);
      const inviteTid = new URLSearchParams(location.search).get('table') || '';
      if (/^[A-Za-z0-9]{4,8}$/.test(inviteTid)) {
        const cleanUrl = new URL(location.href);
        cleanUrl.searchParams.delete('table');
        history.replaceState({}, '', cleanUrl.toString());
        openMultiCardLobby({ me: getActiveProfile(state), profiles: state.profiles, roomCode: (rid) => getRoomCode(state, rid), esc, openModal, closeModal, toast: showToast, openBingo: openNicknameGame, committee: isCommittee() }, inviteTid.toUpperCase());
      }
    }
  }).catch(() => {});
  else openGate();
  // กลับมาที่แอพแล้วดึงข้อมูลล่าสุด ยกเว้นตอนกำลังกรอกอะไรค้างอยู่
  document.addEventListener('visibilitychange', () => {
    const busy = document.getElementById('modalRoot').innerHTML || !['home', 'admin'].includes(currentTab);
    if (!document.hidden && access.code && !busy) pullStateFromCloud();
  });
}

document.addEventListener('DOMContentLoaded', initApp);
