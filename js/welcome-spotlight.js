/**
 * ฉ.ส. 35 — "ป้ายต้อนรับเพื่อนใหม่ค้างจอ + เสียงทักทายอัตโนมัติ"
 * พอมีเพื่อนลงทะเบียนใหม่:
 *  - แสดงชื่อเล่น + ห้องเด่นค้างบนหน้าแรก จนกว่าจะมีคนใหม่กว่าหรือเจ้าของเครื่องกดซ่อน
 *  - กล่าวทักทายด้วยเสียงภาษาไทยอัตโนมัติ: "สวัสดี [ชื่อเล่น] ห้อง [ม.6.x] สบายดีหรือเปล่า"
 *    (บนมือถือ/Safari ที่กันเสียงอัตโนมัติก่อนแตะจอ จะพูดทันทีเมื่อแตะหน้าจอครั้งแรกหรือกดปุ่มฟัง)
 */
import { icon } from './icons.js';
import { avatarOf, avatarStageSvg, realPhoto } from './avatars.js';
import { renderRoomStudentAvatarSvg } from './room-avatars.js';
import { postedAt } from './news.js';

const SEEN_SPEAK_KEY = 'chs35_welcome_spoken_id';
const DISMISS_KEY = 'chs35_welcome_dismiss_id';
const JUST_JOINED_KEY = 'chs35_welcome_just_joined';

const safeGet = (store, key) => {
  try { return store.getItem(key) || ''; } catch { return ''; }
};
const safeSet = (store, key, val) => {
  try { store.setItem(key, val); } catch { /* ignore */ }
};

let pendingSpeech = null;
let gestureArmed = false;

function buildPhrase(nick, roomLabel) {
  const cleanName = String(nick || '').trim() || 'เพื่อนใหม่';
  const cleanRoom = roomLabel && !/ยังไม่รู้|หาห้อง/.test(roomLabel) ? ` ห้อง ${roomLabel}` : '';
  return `สวัสดี ${cleanName}${cleanRoom} สบายดีหรือเปล่า`;
}

function pickThaiVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return (
    voices.find((v) => /th[-_]TH/i.test(v.lang) && /premwadee|narisa|niwat|achara|kanya/i.test(v.name)) ||
    voices.find((v) => /^th/i.test(v.lang)) ||
    null
  );
}

/** เล่นเสียงพูด "สวัสดี [ชื่อ] ห้อง [ห้อง] สบายดีหรือเปล่า" */
export function speakWelcome(nick, roomLabel, { force = false, profileId = '' } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const text = buildPhrase(nick, roomLabel);
  if (!force && profileId && safeGet(localStorage, SEEN_SPEAK_KEY) === profileId) return false;

  const fire = () => {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'th-TH';
      u.rate = 0.98;
      u.pitch = 1.05;
      const v = pickThaiVoice();
      if (v) u.voice = v;
      u.onstart = () => {
        if (profileId) safeSet(localStorage, SEEN_SPEAK_KEY, profileId);
        pendingSpeech = null;
      };
      u.onerror = () => {
        // กรณีมือถือบล็อกเสียงก่อนแตะจอ ให้รอแตะครั้งแรก
        if (!force && profileId) {
          pendingSpeech = { nick, roomLabel, profileId };
          armFirstGesture();
        }
      };
      window.speechSynthesis.speak(u);
      if (profileId) safeSet(localStorage, SEEN_SPEAK_KEY, profileId);
      return true;
    } catch {
      return false;
    }
  };

  // บางเบราว์เซอร์โหลดรายการเสียงช้า รอ voiceschanged 1 ครั้ง
  if (!window.speechSynthesis.getVoices().length) {
    const once = () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', once);
      fire();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', once);
    setTimeout(fire, 450);
    return true;
  }
  return fire();
}

function armFirstGesture() {
  if (gestureArmed || typeof window === 'undefined') return;
  gestureArmed = true;
  const onTap = () => {
    gestureArmed = false;
    window.removeEventListener('pointerdown', onTap, true);
    if (pendingSpeech) {
      const p = pendingSpeech;
      pendingSpeech = null;
      speakWelcome(p.nick, p.roomLabel, { force: true, profileId: p.profileId });
    }
  };
  window.addEventListener('pointerdown', onTap, { capture: true, once: true });
}

/** เรียกทันทีเมื่อมีคนลงทะเบียนใหม่บนเครื่องนี้ */
export function markJustRegistered(profile) {
  if (!profile?.id) return;
  safeSet(sessionStorage, JUST_JOINED_KEY, profile.id);
  safeSet(localStorage, DISMISS_KEY, '');
}

/** หาเพื่อนใหม่ล่าสุดสำหรับแสดงค้างบนหน้าจอ */
export function newestMemberOf(ctx) {
  const profiles = ctx?.getState?.().profiles || [];
  if (!profiles.length) return null;

  const justId = safeGet(sessionStorage, JUST_JOINED_KEY);
  if (justId) {
    const mine = profiles.find((p) => p.id === justId);
    if (mine) return mine;
  }

  const verified = profiles
    .filter((p) => p.isVerified && p.role !== 'president')
    .map((p) => ({ p, at: postedAt(p) }));

  const dated = verified.filter((x) => x.at > 0).sort((a, b) => b.at - a.at);
  if (dated.length) return dated[0].p;

  // โหมดตัวอย่างไม่มี timestamp ในรหัส แสดงเพื่อนตัวอย่าง 1 คนเพื่อให้ทดลองป้ายและเสียงได้
  if (ctx?.demo && verified.length) return verified[0].p;
  return null;
}

const CSS = `
.ws-banner{position:relative;display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 16px;border-radius:24px;background:linear-gradient(125deg,#FF70A6 0%,#FFE66D 52%,#70D6FF 100%);border:3px solid #111;box-shadow:6px 6px 0 #111;color:#111;min-width:0;max-width:100%;box-sizing:border-box}
.ws-tag{position:absolute;top:-12px;left:16px;background:#111;color:#C6F135;border:2px solid #111;border-radius:999px;padding:2px 12px;font-family:'Space Grotesk','Mitr',sans-serif;font-size:.74rem;font-weight:800;letter-spacing:.04em;transform:rotate(-2deg);box-shadow:2px 2px 0 #111}
.ws-close{position:absolute;top:8px;right:8px;width:30px;height:30px;border-radius:50%;border:2px solid #111;background:#FFF;color:#111;font-weight:800;cursor:pointer;display:grid;place-items:center;box-shadow:2px 2px 0 #111}
.ws-ava{flex:0 0 auto;width:64px;height:64px;border-radius:50%;border:3px solid #111;background:#FFF;overflow:hidden;box-shadow:3px 3px 0 #111;display:grid;place-items:center}
.ws-ava img,.ws-ava svg{width:100%;height:100%;object-fit:cover;object-position:center 18%;display:block}
.ws-info{flex:1 1 190px;min-width:0;padding-right:26px}
.ws-name{margin:0;font-family:'Sriracha','Mitr',cursive !important;font-size:clamp(1.3rem,5vw,1.65rem);line-height:1.18;color:#111 !important;text-shadow:2px 2px 0 #FFF;word-break:break-word}
.ws-room{display:inline-flex;align-items:center;gap:5px;margin-top:4px;padding:2px 10px;border-radius:999px;background:#111;color:#FFF;font-family:'Space Grotesk','Mitr',sans-serif;font-size:.82rem;font-weight:700}
.ws-say{margin:4px 0 0;font-size:.92rem;font-weight:700;color:#111;line-height:1.35}
.ws-actions{display:flex;flex-wrap:wrap;gap:8px;width:100%}
.ws-actions .btn{flex:1 1 130px;min-height:40px;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:.86rem}
`;

function ensureCss() {
  if (!document.getElementById('welcomeSpotCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="welcomeSpotCss">${CSS}</style>`);
  }
}

export function renderWelcomeSpotlight(ctx) {
  ensureCss();
  const p = newestMemberOf(ctx);
  if (!p) return '';
  if (safeGet(localStorage, DISMISS_KEY) === p.id) return '';

  const { esc } = ctx;
  const nick = String(p.nickname || p.currentName || 'เพื่อนใหม่').trim();
  const roomLabel = Number(p.roomId) ? ctx.roomCode(p.roomId) : 'ยังหาห้องอยู่';
  const photo = realPhoto(p.photoNowUrl) || p.photoThenUrl || '';
  const cart = avatarOf(p.photoNowUrl);
  const ava = photo
    ? `<img src="${esc(photo)}" alt="${esc(nick)}" />`
    : cart
      ? avatarStageSvg(cart)
      : renderRoomStudentAvatarSvg(Number(p.roomId) || 1, 58);
  const phrase = buildPhrase(nick, roomLabel);

  return `
    <section id="welcomeSpotBanner" class="ws-banner" data-ws-id="${esc(p.id)}" data-ws-name="${esc(nick)}" data-ws-room="${esc(roomLabel)}" aria-label="ยินดีต้อนรับเพื่อนใหม่">
      <span class="ws-tag">NEW FRIEND ★</span>
      <button type="button" class="ws-close" id="wsDismissBtn" aria-label="ซ่อนป้ายต้อนรับ">✕</button>
      <div class="ws-ava">${ava}</div>
      <div class="ws-info">
        <h2 class="ws-name">ยินดีต้อนรับ “${esc(nick)}”</h2>
        <span class="ws-room">${esc(roomLabel)}${p.isVerified ? ' • ยืนยันแล้ว' : ' • เพิ่งลงทะเบียน'}</span>
        <p class="ws-say">“${esc(phrase)}?”</p>
      </div>
      <div class="ws-actions">
        <button type="button" class="btn btn-gold btn-sm" id="wsSpeakBtn">${icon('sound', 16)}<span>ฟังเสียงทักทาย</span></button>
        ${ctx.trusted && p.isVerified ? `<button type="button" class="btn btn-primary btn-sm" data-open-profile="${esc(p.id)}">${icon('chat', 16)}<span>ทักทายเพื่อนเลย</span></button>` : ''}
      </div>
    </section>`;
}

export function bindWelcomeSpotlight(ctx) {
  const el = document.getElementById('welcomeSpotBanner');
  if (!el) return;
  const id = el.dataset.wsId;
  const nick = el.dataset.wsName;
  const room = el.dataset.wsRoom;

  const speakBtn = document.getElementById('wsSpeakBtn');
  if (speakBtn) {
    speakBtn.onclick = () => {
      speakWelcome(nick, room, { force: true, profileId: id });
      ctx.toast?.(`🔊 ${buildPhrase(nick, room)}?`);
    };
  }
  const disBtn = document.getElementById('wsDismissBtn');
  if (disBtn) {
    disBtn.onclick = () => {
      safeSet(localStorage, DISMISS_KEY, id);
      el.remove();
    };
  }

  // ถ้าเป็นเพื่อนใหม่ที่เครื่องนี้ยังไม่เคยทักทายด้วยเสียง ให้พยายามกล่าวอัตโนมัติ (หรือรอแตะหน้าจอครั้งแรกบน iPhone)
  if (!ctx.demo && id && safeGet(localStorage, SEEN_SPEAK_KEY) !== id) {
    pendingSpeech = { nick, roomLabel: room, profileId: id };
    armFirstGesture();
    // ลองพูดอัตโนมัติบนเบราว์เซอร์ที่อนุญาต (Chrome เดสก์ท็อป/บางเครื่อง Android)
    setTimeout(() => {
      if (pendingSpeech?.profileId === id) {
        speakWelcome(nick, room, { force: false, profileId: id });
      }
    }, 650);
  }
}
