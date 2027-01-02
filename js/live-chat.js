/**
 * ฉ.ส. 35 — ห้องแชทสดแบบ LINE: ห้องรวม ห้องของแต่ละห้อง คนออนไลน์ และตัวเลขยังไม่อ่าน (คู่กับ supabase/live_chat.sql)
 * ห้องแชทเป็นหน้าต่างเต็มจอแยกจาก #appMain หน้าแอพถูกวาดใหม่เมื่อไร ข้อความที่พิมพ์ค้างไว้จึงไม่หาย
 * ถามเซิร์ฟเวอร์ถี่เฉพาะตอนเปิดห้องอยู่และมีคนคุย เงียบแล้วถามห่างขึ้น ปิดจอแล้วหยุดถาม
 * ข้อความอยู่ในหน่วยความจำเท่านั้น ไม่เก็บลงเครื่องและไม่อยู่ใน state
 * บอกเฉพาะว่าใครออนไลน์ตอนนี้ ห้ามแสดงว่าใครเข้าล่าสุดเมื่อไรหรือใครอ่านแล้ว
 */
import { IS_DEMO, access, callServer, callPlain } from './store.js';
import { renderLiveVideoBanner, bindLiveVideoButtons } from './live-video.js';
import { icon } from './icons.js';
import { avatarUrl } from './avatars.js';
import { postedAt } from './news.js';
import { holdMusic } from './music.js';
import { demoCall } from './chat-demo.js';
import { pushRooms, pushStatus, setPush, notifyOthers } from './chat-push.js';

const STICKERS = [
  ['hi', 'student', 'สวัสดีจ้า'], ['miss', 'dog', 'คิดถึงจัง'], ['hug', 'bear', 'กอดๆ นะ'], ['haha', 'curly', 'ขำไม่ไหว'],
  ['go', 'brave', 'ไปด้วย!'], ['yum', 'pig', 'หิวแล้ว'], ['dance', 'dance', 'แดนซ์กัน'], ['ok', 'shades', 'ได้เลยเพื่อน'],
  ['love', 'cat', 'รักเพื่อนนะ'], ['thx', 'merit', 'ขอบคุณจ้า'], ['cheer', 'rabbit', 'สู้ๆ นะ'], ['night', 'owl', 'ฝันดีนะ']
].map(([id, pic, say]) => ({ id, pic, say }));
// ข้อความที่ส่งสถานะได้ทันที แตะแล้วแก้ต่อเองได้
const MOODS = ['ลืมแว่น อ่านไม่ออก', 'เข่าดัง แต่ใจยังแดนซ์', 'อยู่ในชุดนอน อย่าวิดีโอคอล', 'หิวส้มตำ ใครไปบ้าง', 'แอบส่องอยู่เงียบๆ', 'สวยไม่สร่าง ว่างคุยได้'];
const FLY = { heart: '❤️', laugh: '😂', like: '👍', rose: '🌹', party: '🎉', wow: '😮' };
const TITLES = { c1: '🎤 ไมค์ทองคำ', c2: '💬 ขาเมาท์', v1: '👑 ขาประจำตัวแม่', v2: '⭐ ขาประจำ' };
const EMOJI = ['😀', '😂', '🥰', '😍', '😭', '😅', '👍', '👏', '🙏', '❤️', '🎉', '🌸', '😋', '🤗', '💪', '😴'];
const stickerOf = (text) => STICKERS.find((s) => text === `::${s.id}`);
// ข้อความแบบที่มิจฉาชีพใช้บ่อย: เลขบัญชี ลิงก์ ขอโอน ขอรหัส
const RISKY = /(\d[\s-]?){10,}|https?:|www\.|โอน(เงิน|ให้|มา)|พร้อมเพย์|OTP|เลขบัญชี/i;

const CSS = `
.lc-dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#16A34A;box-shadow:0 0 0 3px rgba(22,163,74,.2)}
.lc-num{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#D62828;color:#fff;font-size:.8rem;font-weight:700;line-height:1}
.bottom-nav button,.desktop-nav button{position:relative}.lc-nav{position:absolute;top:2px;left:calc(50% + 6px);z-index:3;box-shadow:0 0 0 2px #fff}.desktop-nav .lc-nav{left:auto;right:-4px;top:-6px}
.lc-face{position:relative;flex:0 0 auto;display:inline-block;width:var(--s,44px);height:var(--s,44px)}
.lc-face>img,.lc-face>b{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:32%;object-fit:contain;background:#EAF0FB;color:#fff;font-size:calc(var(--s,44px)*.34)}
.lc-face>b{background:#24438A}.lc-face>i{position:absolute;right:-3px;bottom:-3px;width:13px;height:13px;border-radius:50%;background:#16A34A;border:2.5px solid var(--surface)}
.lc-strip{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;padding:4px 2px}.lc-strip::-webkit-scrollbar{display:none}
.lc-strip button{flex:0 0 auto;width:62px;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px}
.lc-strip small{max-width:62px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.8rem;line-height:1.5}
.lc-card{background:var(--surface);border:1px solid var(--border);border-radius:26px;box-shadow:var(--shadow-md);padding:16px;color:var(--ink)}.lc-page>.lc-card,.lc-page>.btn{margin-bottom:16px}
.lc-card h2{margin:0;font-size:1.28rem;color:var(--navy)}
.lc-peek{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:0;font:inherit;color:var(--ink);background:var(--cream);border-radius:18px;padding:10px 12px;margin:10px 0 12px;cursor:pointer}
.lc-cut{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lc-go{display:flex;gap:10px;flex-wrap:wrap}.lc-go .btn{flex:1 1 130px;min-width:0;min-height:52px;font-size:1.05rem}
.lc-row{display:flex;gap:12px;align-items:center;width:100%;min-height:76px;text-align:left;border:0;border-bottom:1px solid var(--border);background:none;padding:10px 2px;font:inherit;color:var(--ink);cursor:pointer}
.lc-row:last-child{border-bottom:0}.lc-ico{flex:0 0 auto;width:52px;height:52px;border-radius:18px;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#24438A,#0B1A3E);color:#F6E7C1;font-weight:700}
#liveChat{position:fixed;left:0;right:0;top:0;height:100dvh;z-index:90;display:flex;flex-direction:column;background:var(--cream-warm,#DFE8F7);color:var(--ink);font-size:1.05rem;animation:lcUp .28s cubic-bezier(.2,.8,.2,1)}
#liveChat *{box-sizing:border-box}
.lc-in{width:100%;max-width:760px;margin:0 auto}
.lc-head{flex:0 0 auto;background:linear-gradient(115deg,#0B1A3E,#15306B);color:#fff;padding:max(8px,env(safe-area-inset-top)) 8px 8px}
.lc-bar{display:flex;align-items:center;gap:6px}.lc-bar h2{margin:0;color:#fff;font-size:1.2rem;line-height:1.35}
.lc-btn{flex:0 0 auto;width:48px;height:48px;border:0;border-radius:50%;background:none;color:inherit;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;font-size:1.5rem}
.lc-tabs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:6px 4px 2px}.lc-tabs button{flex:0 0 auto;display:flex;gap:7px;align-items:center;min-height:44px;padding:4px 16px;border-radius:22px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);color:#fff;font:inherit;font-size:1rem;cursor:pointer}
.lc-tabs [aria-pressed=true]{background:#fff;color:#14285A;font-weight:700}
.lc-now{flex:0 0 auto;background:var(--surface);border-bottom:1px solid var(--border);padding:7px 10px 4px}
#lcMsgs{flex:1 1 0;overflow-y:auto;overscroll-behavior:contain;padding:12px 10px 58px}
.lc-day{text-align:center;margin:12px 0}.lc-day span{background:rgba(20,40,90,.55);color:#fff;border-radius:14px;padding:3px 14px;font-size:.84rem}
.lc-m{display:flex;gap:8px;margin:0 0 5px;align-items:flex-start}.lc-m.first{margin-top:12px}.lc-m.me{justify-content:flex-end}
.lc-gap{flex:0 0 42px}.lc-body{min-width:0;max-width:78%}.lc-body>small{display:block;color:var(--ink-muted);font-size:.86rem;margin:0 0 3px 4px;overflow-wrap:anywhere}
.lc-line{display:flex;align-items:flex-end;gap:6px}.me .lc-line{flex-direction:row-reverse}.lc-line time{flex:0 0 auto;font-size:.76rem;color:var(--ink-muted)}
.lc-b{position:relative;min-width:44px;background:var(--surface);color:var(--ink);border:0;border-radius:20px;border-top-left-radius:6px;padding:9px 14px;font:inherit;line-height:1.5;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;cursor:pointer;box-shadow:0 1px 2px rgba(20,40,90,.12)}
.me .lc-b{background:#1D3F8C;color:#fff;border-radius:20px;border-top-right-radius:6px}
.lc-b.stk{background:none!important;box-shadow:none;padding:0;text-align:center;color:#1B2440!important}.lc-stk img{display:block;width:116px;height:138px;object-fit:contain;margin:0 auto -8px}.lc-stk span{position:relative;display:inline-block;background:#fff;color:#C8193C;border:2px solid #C8193C;border-radius:16px;padding:1px 12px;font-weight:700}
.lc-q{display:block;border-left:3px solid #D9B871;padding-left:8px;margin-bottom:5px;font-size:.88rem;opacity:.85}
.lc-h{display:inline-flex;align-items:center;gap:4px;margin:3px 4px 0;padding:1px 9px;border-radius:12px;background:var(--surface);font-size:.84rem;font-weight:700;color:var(--ink)}
.lc-warn{display:block;margin:4px 4px 0;padding:5px 10px;border-radius:10px;background:#FFF1D6;font-size:.84rem;color:#7A3300;line-height:1.4}
.lc-tools{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 4px}.me .lc-tools{justify-content:flex-end}.lc-tools button{min-height:44px;padding:4px 14px;border-radius:22px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font:inherit;font-size:.96rem;font-weight:600;cursor:pointer}
.lc-tile h2{display:flex;align-items:center;gap:9px;margin:0 0 10px}.lc-tile p{margin:0}.lc-tile .lc-peek{color:#fff;font:inherit;border-radius:18px}.lc-tile .lc-peek strong,.lc-tile .lc-peek small{color:#fff}.lc-tile .lc-num{background:#D62828;color:#fff}.lc-glass{background:rgba(255,255,255,.16)!important;color:#fff!important;border:1px solid rgba(255,255,255,.45)!important}
#lcPop.low{top:auto;bottom:calc(104px + env(safe-area-inset-bottom));animation-name:lcUp}#lcPop.low::after{content:'';position:absolute;left:calc(41.6% - 8px);bottom:-9px;width:16px;height:16px;transform:rotate(45deg);background:var(--surface);border:solid #D9B871;border-width:0 1px 1px 0}@media(min-width:900px){#lcPop.low{bottom:24px}#lcPop.low::after{display:none}}
#liveChat [hidden]{display:none!important}
.lc-new{animation:lcPop .3s cubic-bezier(.34,1.5,.64,1)}
.lc-typing{min-height:30px;padding:2px 14px 4px;font-size:.92rem;color:var(--ink-muted)}.lc-typing i{display:inline-block;width:6px;height:6px;margin-left:3px;border-radius:50%;background:currentColor;animation:lcDot 1s infinite}.lc-typing i:nth-of-type(2){animation-delay:.18s}.lc-typing i:nth-of-type(3){animation-delay:.36s}
#lcDown{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(100% + 92px);border:0;border-radius:22px;min-height:44px;padding:4px 18px;background:#C8193C;color:#fff;font:inherit;font-weight:700;box-shadow:0 8px 20px -6px rgba(11,26,62,.6);cursor:pointer;white-space:nowrap}
.lc-foot{position:relative;flex:0 0 auto;background:var(--surface);border-top:1px solid var(--border);padding:8px 8px max(8px,env(safe-area-inset-bottom))}
.lc-write{display:flex;align-items:flex-end;gap:4px}.lc-foot .lc-btn{color:var(--ink)}
#lcText{flex:1 1 0;min-width:0;min-height:48px;max-height:132px;resize:none;border:1.5px solid var(--border);border-radius:24px;background:var(--cream);color:var(--ink);padding:10px 16px;font:inherit;line-height:1.5}
.lc-foot #lcSend{background:#C8193C;color:#fff}
.lc-tray{display:none;max-height:42dvh;overflow-y:auto;padding:8px 2px}.lc-tray.open{display:block}
.lc-emo{display:flex;flex-wrap:wrap}.lc-emo button{width:46px;height:46px;border:0;background:none;font-size:1.6rem;cursor:pointer;padding:0}
.lc-set{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.lc-set button{border:0;border-radius:16px;background:var(--cream);padding:6px 2px;font:inherit;font-size:.84rem;line-height:1.45;font-weight:600;color:var(--ink);cursor:pointer}.lc-set img{display:block;width:58px;height:70px;object-fit:contain;margin:0 auto}
.lc-re{display:flex;align-items:center;gap:8px;background:var(--cream);border-left:4px solid #D9B871;border-radius:10px;padding:4px 4px 4px 12px;margin-bottom:6px;font-size:.95rem}
#lcPop{position:fixed;z-index:119;top:max(10px,env(safe-area-inset-top));left:10px;right:10px;max-width:460px;margin:0 auto;display:flex;gap:12px;align-items:center;text-align:left;background:var(--surface);color:var(--ink);border:1px solid #D9B871;border-radius:20px;padding:10px 14px;font:inherit;box-shadow:0 20px 44px -12px rgba(11,26,62,.55);cursor:pointer;animation:lcDrop .35s cubic-bezier(.2,.8,.2,1)}
#lcFly{position:absolute;right:8px;bottom:calc(100% + 34px);display:flex;gap:0;padding:2px 6px;border-radius:26px;background:color-mix(in srgb,var(--surface) 62%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid var(--border);box-shadow:0 10px 26px -10px rgba(11,26,62,.45)}
#lcFly button{width:44px;height:46px;border:0;background:none;font-size:1.45rem;padding:0;cursor:pointer;transition:transform .15s}#lcFly button:active{transform:scale(1.35)}
.lc-fly{position:fixed;z-index:95;left:0;top:0;pointer-events:none;line-height:1;will-change:transform}
.lc-title{display:inline-block;margin-left:5px;padding:0 9px;border-radius:11px;background:linear-gradient(120deg,#F6E7C1,#E2C27C);color:#5A3F08;font-size:.78rem;font-weight:700;line-height:1.7;white-space:nowrap}
.lc-strip button.says{width:106px}.lc-strip em{position:relative;max-width:106px;font-style:normal;font-size:.8rem;line-height:1.4;background:var(--cream);border:1px solid var(--border);border-radius:12px;padding:3px 9px;margin-bottom:3px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.lc-strip{align-items:flex-end}.lc-plus{width:52px;height:52px;border-radius:32%;border:2px dashed #B8923F;display:flex;align-items:center;justify-content:center;color:var(--ink)}
.lc-chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.lc-chips button{min-height:46px;padding:6px 14px;border-radius:23px;border:1px solid var(--border);background:var(--cream);color:var(--ink);font:inherit;cursor:pointer}
@keyframes lcUp{from{transform:translateY(24px);opacity:0}}@keyframes lcDrop{from{transform:translateY(-120%)}}@keyframes lcPop{from{transform:scale(.8);opacity:0}}@keyframes lcDot{50%{transform:translateY(-4px);opacity:.5}}
@media(prefers-reduced-motion:reduce){#liveChat,#lcPop,.lc-new,.lc-typing i{animation:none}}`;

let getCtx = null; // คืนข้อมูลล่าสุดทุกครั้ง เพราะ state ถูกแทนที่เมื่อซิงก์
let pass = null; // คำตอบของ chs35_chat_join
let passAt = 0;
let failedAt = 0;
let info = { on: [], onv: null, rooms: {} };
let room = null; // ห้องที่เปิดอยู่
let msgs = new Map();
let rev = null;
let more = false;
let typing = [];
let flySeen = null; // อิโมจิลอยอันล่าสุดที่เห็นแล้ว
let pending = []; // ส่งแล้วแต่ยังไม่กลับมาจากเซิร์ฟเวอร์
let replyTo = null;
let chosen = null; // ข้อความที่แตะเปิดปุ่ม
let shown = 0; // id ล่าสุดที่วาดแล้ว ใช้เล่นแอนิเมชันเฉพาะข้อความใหม่
let activeAt = 0;
let typedAt = 0;
let timer = null;
let busy = false;
let rerun = false;
const drafts = {};
let read = (() => {
  try {
    return (!IS_DEMO && JSON.parse(localStorage.getItem('chs35_chat_read') || 'null')) || {};
  } catch {
    return {};
  }
})();

const el = (id) => document.getElementById(id);
const roomName = (r, ctx = getCtx()) => (Number(r) === 0 ? 'ห้องรวม ฉ.ส. 35' : `ห้อง ${ctx.roomCode(r)}`);
const personOf = (id, ctx) => ctx.state.profiles.find((p) => p.id === id);
const clean = (s) => String(s || '');
const sayOf = (m) => {
  const s = stickerOf(m.text);
  return s ? `ส่งสติกเกอร์ “${s.say}”` : m.voice || m.secs ? `ข้อความเสียง ${m.text}` : clean(m.text);
};
const timeText = (at) => new Date(Number(at)).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false });
const dayText = (at) => {
  const d = new Date(Number(at));
  const gap = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  return gap === 0 ? 'วันนี้' : gap === 1 ? 'เมื่อวาน' : d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};
const soft = (at) => (dayText(at) === 'วันนี้' ? timeText(at) : dayText(at));

function faceOf(id, name, { esc, ...ctx }, size = 44, dot = false) {
  const p = personOf(id, ctx);
  const pic = p?.photoNowUrl || p?.photoThenUrl || '';
  const isCart = /\/public\/avatars\//.test(pic);
  const fit = isCart ? 'object-fit:contain;object-position:center;' : 'object-fit:cover;object-position:center 18%;';
  const inner = pic ? `<img src="${esc(pic)}" alt="" style="${fit}" />` : `<b aria-hidden="true">${esc([...clean(p?.nickname || name || '?')].slice(0, 2).join(''))}</b>`;
  return `<span class="lc-face" style="--s:${size}px">${inner}${dot ? '<i></i>' : ''}</span>`;
}

// ---------------------------------------------------------------------------
// ติดต่อเซิร์ฟเวอร์
// ---------------------------------------------------------------------------
async function join(hide = null) {
  pass = IS_DEMO ? demoCall('chs35_chat_join', { p_hide: hide }, getCtx()) : await callServer('chs35_chat_join', { p_hide: hide });
  passAt = Date.now();
  // เครื่องนี้เคยเปิดแจ้งเตือนไว้แต่ระบบไม่มีชื่อแล้ว เช่น เบราว์เซอร์เปลี่ยนที่อยู่ ลงทะเบียนให้ใหม่เงียบๆ
  const rooms = pushRooms();
  if (!IS_DEMO && rooms && pass.pushKey && !pass.push) setPush(api, pass.pushKey, rooms).catch(() => {});
}
async function api(name, body, again = true) {
  if (!pass || Date.now() - passAt > 10 * 60000) await join();
  if (IS_DEMO) return demoCall(name, body, getCtx());
  try {
    return await callPlain(name, { p_token: pass.token, ...body });
  } catch (err) {
    if (err.message !== 'join' || !again) throw err;
    pass = null; // บัตรผ่านหมดอายุ ขอใหม่แล้วลองอีกครั้ง
    return api(name, body, false);
  }
}

const ready = () => getCtx?.()?.trusted && (IS_DEMO || access.code);
/** ห้องของฉัน: ห้องรวมกับห้องตัวเอง (กรรมการเข้าได้ทุกห้อง แต่ไม่นับและไม่เด้งแจ้งของห้องอื่น) */
function homeRooms() {
  const ctx = getCtx();
  const own = Number(access.role === 'rep' ? access.room : ctx.me.roomId) || 0;
  return [0, own].filter((r, i, all) => pass?.rooms.includes(r) && all.indexOf(r) === i);
}
const unreadOf = (r) => (r === room && !document.hidden ? 0 : Number(info.rooms[r]?.n) || 0);
const unreadAll = () => (pass ? homeRooms().reduce((n, r) => n + unreadOf(r), 0) : 0);
const countText = (n) => (n > 99 ? '99+' : n);

function pace() {
  if (room === null) return 25000;
  const quiet = Date.now() - activeAt;
  return quiet < 90000 ? 2500 : quiet < 300000 ? 5000 : 10000;
}
function schedule(ms = pace()) {
  clearTimeout(timer);
  timer = document.hidden || !ready() ? null : setTimeout(tick, ms);
}

let seenOnline = null;
function onlineInRoom(r, ctx = getCtx()) {
  if (!ctx) return 0;
  const list = people(ctx);
  return r ? list.filter((p) => Number(p.roomId) === Number(r)).length : list.length;
}
function onlinePill(r, ctx = getCtx()) {
  const n = onlineInRoom(r, ctx);
  return n ? `<span class="lc-on-pill" aria-label="ออนไลน์ ${n} คน"><i class="lc-dot lc-pulse"></i>${n}</span>` : '';
}
function alertNewOnline() {
  const ctx = getCtx();
  if (!ctx || !pass) return;
  const nowIds = new Set(info.on.map((x) => x.id));
  if (seenOnline === null) {
    seenOnline = new Set(nowIds);
    return;
  }
  const fresh = [...nowIds].filter((id) => id !== pass.me && !seenOnline.has(id));
  nowIds.forEach((id) => seenOnline.add(id));
  if (!fresh.length || document.hidden || document.getElementById('modalRoot')?.innerHTML) return;
  const p = personOf(fresh[0], ctx);
  if (!p) return;
  const rCode = Number(p.roomId) ? ctx.roomCode(p.roomId) : '';
  drop(`<span class="lc-ico" style="background:#16A34A;color:#fff;border:2px solid #111;"><i class="lc-dot lc-pulse" style="background:#C6F135;"></i></span><span style="min-width:0;flex:1;"><strong>${ctx.esc(p.nickname)}${rCode ? ` (${ctx.esc(rCode)})` : ''} ออนไลน์แล้ว!</strong><span class="lc-cut">แตะเพื่อเข้าคุยสดกันเลย</span></span>`, Number(p.roomId) || 0, 5000);
}

async function tick() {
  if (busy) return void (rerun = true);
  if (!ready() || document.hidden) return;
  if (Date.now() - failedAt < 60000 && !pass) return schedule(60000);
  busy = true;
  const at = room;
  const before = info.rooms;
  try {
    const out = await api('chs35_chat_live', {
      p_room: at, p_after: at === null ? null : rev, p_typing: at !== null && !pass?.hidden && Date.now() - typedAt < 4000, p_read: read, p_on: info.onv, p_fly: flySeen
    });
    info = { on: out.on || info.on, onv: out.onv, rooms: out.rooms || {} };
    if (at !== null && at === room) {
      if (out.msgs?.length || rev === null) take(out.msgs || [], rev === null);
      if (rev === null) more = !!out.more;
      rev = Number(out.rev);
      typing = out.typing || [];
      for (const [kind, n] of out.fly || []) fly(kind, Number(n));
      flySeen = Number(out.flyv) || 0;
      paintRoom();
    }
    pop(before);
    alertNewOnline();
    openFromLink();
    guideOnce();
  } catch (err) {
    if (!pass) failedAt = Date.now(); // ยังไม่ได้รัน SQL หรือยังไม่ยืนยัน ลองใหม่ในหนึ่งนาที
    if (at !== null) paintState(err.denied ? 'ห้องนี้เปิดให้เพื่อนที่กรรมการยืนยันแล้วค่ะ' : 'สัญญาณไม่ดี กำลังต่อใหม่ให้ค่ะ');
  }
  busy = false;
  paint();
  if (rerun) {
    rerun = false;
    return tick();
  }
  schedule();
}

function take(list, fresh) {
  for (const m of list) {
    if (m.gone) msgs.delete(Number(m.id));
    else msgs.set(Number(m.id), { ...m, text: clean(m.text), at: Number(m.at) || 0 });
    if (m.key) pending = pending.filter((p) => p.key !== m.key);
  }
  if (!fresh && list.length) activeAt = Date.now();
}

function markRead() {
  const last = Math.max(0, ...msgs.keys());
  if (room === null || document.hidden || !(last > (Number(read[room]) || 0))) return;
  read = { ...read, [room]: last };
  try {
    if (!IS_DEMO) localStorage.setItem('chs35_chat_read', JSON.stringify(read));
  } catch {}
}

/** มีข้อความใหม่ในห้องที่ไม่ได้เปิดอยู่: แถบเด้งด้านบน แตะแล้วเข้าห้องนั้น */
let popAt = 0;
function pop(before) {
  if (Date.now() - popAt < 6000 || document.querySelector('#storyView, #gateRoot > *')) return;
  const ctx = getCtx();
  const r = homeRooms().find((x) => x !== room && before[x] && info.rooms[x]?.last && info.rooms[x].last.by !== pass.me && Number(info.rooms[x].last.id) > (Number(before[x].last?.id) || 0));
  if (r === undefined) return;
  const m = info.rooms[r].last;
  popAt = Date.now();
  drop(`${faceOf(m.by, m.name, ctx, 46)}<span style="min-width:0;flex:1;"><small>${ctx.esc(roomName(r))}</small><strong class="lc-cut">${ctx.esc(m.name)}</strong><span class="lc-cut">${ctx.esc(sayOf(m))}</span></span>`, r, 5000);
}

// ---------------------------------------------------------------------------
// ช่องบนหน้าแอพ: <div data-lc="home|list|room" data-lc-room="5">
// ---------------------------------------------------------------------------
const people = (ctx) => {
  const own = Number(ctx.me.roomId);
  return info.on
    .map((x) => personOf(x.id, ctx))
    .filter(Boolean)
    .sort((a, b) => (b.id === ctx.me.id) - (a.id === ctx.me.id) || (Number(b.roomId) === own) - (Number(a.roomId) === own) || Number(a.roomId) - Number(b.roomId));
};
const moodOf = (id) => clean(info.on.find((x) => x.id === id)?.mood);
const titleOf = (id) => (TITLES[pass?.titles?.[id]] ? ` <span class="lc-title">${TITLES[pass.titles[id]]}</span>` : '');
const strip = (list, ctx, size = 52) =>
  `<div class="lc-strip" data-icons="off">${list
    .slice(0, 30)
    .map((p) => `<button type="button" ${p.id === ctx.me.id ? 'data-lc-mood' : `data-open-profile="${ctx.esc(p.id)}"`} class="${size > 45 && moodOf(p.id) ? 'says' : ''}" aria-label="${ctx.esc(p.nickname)} ออนไลน์อยู่ แตะเพื่อดูโปรไฟล์หรือฝากข้อความ ${ctx.esc(moodOf(p.id))}">${size > 45 && moodOf(p.id) ? `<em>${ctx.esc(moodOf(p.id))}</em>` : ''}${faceOf(p.id, '', ctx, size, true)}<small>${p.id === ctx.me.id ? 'คุณ' : ctx.esc(p.nickname)}</small></button>`)
    .join('')}</div>`;
const badge = (r) => (unreadOf(r) ? `<span class="lc-num" aria-label="ยังไม่อ่าน ${unreadOf(r)}">${countText(unreadOf(r))}</span>` : '');
const onlineLine = (n) => `<span class="lc-dot"></span> <strong>${n} คน</strong> ออนไลน์อยู่ตอนนี้`;

const HTML = {
  online(ctx) {
    if (!pass) return '';
    const list = people(ctx);
    return `<section class="lc-card" aria-label="เพื่อนออนไลน์"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;"><button type="button" data-lc-who style="border:0;background:none;font:inherit;color:var(--ink);padding:8px 0;cursor:pointer;">${onlineLine(list.length)}</button>${canMood() ? `<button type="button" class="btn btn-outline btn-sm" data-lc-mood style="min-height:44px;">${pass.mood ? 'แก้สถานะ' : 'ตั้งสถานะ'}</button>` : ''}</div>${strip(list, ctx)}</section>`;
  },
  home(ctx) {
    const top = `<h2>${icon('chat', 26)} ห้องคุย ฉ.ส. 35${visited() ? '' : ' <span class="lc-title">ใหม่</span>'}</h2>`;
    // ยังไม่ลงทะเบียนหรือรอกรรมการ: บอกให้รู้ชัดเจนว่ามีห้องคุยทั้งสดและฝากข้อความ
    if (!ctx.trusted) {
      return `<section class="chat-tile lc-tile lc-unified" id="sec-chat" aria-label="ห้องคุย ฉ.ส. 35">
        <div class="lc-u-head">${top}<span class="lc-u-status off">คุยสด &amp; ฝากข้อความ</span></div>
        <p class="say">เมาท์สดทั้งรุ่นหรือฝากข้อความทิ้งไว้ก็ได้เหมือนกลุ่ม LINE — ลงทะเบียนและรอกรรมการยืนยัน แล้วเข้าคุยได้เลยค่ะ</p>
        <div class="lc-u-tips">
          <span><i class="lc-mini-dot"></i> จุดเขียว = คุยสดได้</span>
          <span>แตะรูปเพื่อน = แปะโพสต์อิท</span>
          <span>โน้ตลับ = คุย 2 คน</span>
        </div>
      </section>`;
    }
    if (!pass) return '';
    const list = people(ctx);
    const othersOnline = list.filter((p) => p.id !== ctx.me.id).length;
    const statusPill = othersOnline > 0
      ? `<span class="lc-u-status on"><span class="lc-dot"></span> ออนไลน์ ${list.length} คน • คุยสดได้เลย!</span>`
      : `<span class="lc-u-status off">ตอนนี้เพื่อนยังไม่ออนไลน์ • ฝากข้อความทิ้งไว้ได้ (เก็บ 15 วัน)</span>`;
    const last = info.rooms[0]?.last;
    return `<section class="chat-tile lc-tile lc-unified" id="sec-chat" aria-label="ห้องคุย ฉ.ส. 35">
      <div class="lc-u-head">
        ${top}
        ${canMood() ? `<button type="button" class="btn btn-outline btn-sm" data-lc-mood style="min-height:38px;padding:4px 12px;">${pass.mood ? 'แก้สถานะ' : 'ตั้งสถานะ'}</button>` : ''}
      </div>
      <div class="lc-u-sub">${statusPill}</div>
      ${list.length ? `<div class="lc-u-strip">${strip(list, ctx)}</div>` : ''}
      <button type="button" class="lc-peek say" data-lc-open="0" data-icons="off">${
        last
          ? `${faceOf(last.by, last.name, ctx, 42)}<span style="flex:1;min-width:0;"><strong class="lc-cut">${ctx.esc(last.name)}</strong><span class="lc-cut">${ctx.esc(sayOf(last))}</span></span><small style="align-self:flex-start;">${soft(last.at)}</small>`
          : '<span>ยังไม่มีข้อความใหม่ — แตะปุ่มด้านล่างเพื่อทักเพื่อนเป็นคนแรกได้เลยค่ะ</span>'
      }</button>
      <div class="lc-go">${homeRooms().map((r) => `<button type="button" class="btn ${r ? 'btn-outline' : 'btn-primary'}" data-lc-open="${r}">${r ? `เข้าห้อง ${ctx.esc(roomName(r).replace(/^ห้อง\s*/, ''))}` : 'เข้าห้องรวม'} ${onlinePill(r, ctx)} ${badge(r)}</button>`).join('')}</div>
      <div class="lc-u-tips" aria-label="วิธีใช้สั้นๆ">
        <span><i class="lc-mini-dot"></i> จุดเขียว = คุยสดได้</span>
        <span>แตะรูปเพื่อน = แปะโพสต์อิท</span>
        <span>โน้ตลับ = คุย 2 คน</span>
      </div>
    </section>`;
  },
  list(ctx) {
    if (!ctx.trusted) return '<div class="card"><p style="margin:0;">🔒 ห้องแชทเปิดให้เพื่อนที่กรรมการยืนยันแล้วค่ะ</p></div>';
    if (!pass) return `<div class="card"><p style="margin:0;">${failedAt ? 'ยังเข้าห้องแชทไม่ได้ กำลังลองใหม่ให้ค่ะ' : 'กำลังเปิดห้องแชท...'}</p></div>`;
    const list = people(ctx);
    const row = (r) => {
      const last = info.rooms[r]?.last;
      const here = r ? list.filter((p) => Number(p.roomId) === r).length : list.length;
      return `<button type="button" class="lc-row${here ? ' has-online' : ''}" data-lc-open="${r}" data-icons="off"><span class="lc-ico${here ? ' is-live' : ''}">${r ? ctx.esc(r === 13 ? 'ม.3' : `6/${r}`) : icon('people', 27)}</span>
        <span style="flex:1;min-width:0;"><strong class="lc-cut" style="font-size:1.12rem;">${ctx.esc(roomName(r))}</strong><span class="lc-cut">${last ? `${ctx.esc(clean(last.name).split(' (')[0])}: ${ctx.esc(sayOf(last))}` : 'ยังไม่มีข้อความ เริ่มคุยได้เลย'}</span><small>${here ? `<span class="lc-on-pill"><i class="lc-dot lc-pulse"></i> ออนไลน์ ${here} คน</span>` : '<span style="opacity:.7;">ยังไม่มีคนออนไลน์ • ฝากข้อความไว้ได้</span>'}</small></span>
        <span style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">${last ? `<small>${soft(last.at)}</small>` : ''}${badge(r)}</span></button>`;
    };
    const mine = homeRooms();
    const others = pass.rooms.filter((r) => !mine.includes(r));
    return `<div class="lc-page">${HTML.online(ctx)}
      <section class="lc-card" style="padding:6px 16px;">${mine.map(row).join('')}</section>
      ${pass.pushKey ? `<button type="button" class="btn ${pushRooms() ? 'btn-outline' : 'btn-gold'}" data-lc-push style="width:100%;">🔔 ${pushRooms() ? 'แจ้งเตือนเปิดอยู่ แตะเพื่อเปลี่ยน' : 'เปิดแจ้งเตือนเมื่อมีข้อความใหม่'}</button>` : ''}
      <a class="btn btn-line" style="width:100%;margin:10px 0 14px;" target="_blank" rel="noopener" href="https://line.me/R/share?text=${encodeURIComponent(`มาคุยกันสดๆ ในแอพ ฉ.ส. 35 นะ เห็นด้วยว่าใครออนไลน์อยู่ แตะลิงก์แล้วเข้าห้องรวมได้เลย\n${location.origin}${location.pathname}#chat-0`)}">ชวนเพื่อนใน LINE มาคุยที่นี่</a>
      ${others.length ? `<details class="lc-card" style="padding:6px 16px;" ${othersOpen ? 'open' : ''} data-lc-others><summary style="cursor:pointer;padding:12px 0;font-weight:700;">ห้องอื่นที่ฉันเข้าได้ (${others.length})</summary>${others.map(row).join('')}</details>` : ''}</div>`;
  },
  room(ctx, slot) {
    const r = Number(slot.dataset.lcRoom);
    if (!pass?.rooms.includes(r)) return '';
    const here = people(ctx).filter((p) => Number(p.roomId) === r);
    const last = info.rooms[r]?.last;
    return `<section class="lc-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><h2>แชทสดของห้อง</h2><span>${here.length ? onlineLine(here.length) : ''}</span></div>
      ${here.length ? strip(here, ctx) : ''}
      <button type="button" class="lc-peek" data-lc-open="${r}" data-icons="off">${last ? `${faceOf(last.by, last.name, ctx, 42)}<span style="flex:1;min-width:0;"><strong class="lc-cut">${ctx.esc(last.name)}</strong><span class="lc-cut">${ctx.esc(sayOf(last))}</span></span>` : '<span>ยังไม่มีข้อความใหม่ มาทักเพื่อนในห้องกันค่ะ</span>'}</button>
      <div class="lc-go"><button type="button" class="btn btn-primary" data-lc-open="${r}">เข้าคุยในห้อง ${badge(r)}</button></div></section>`;
  }
};
let othersOpen = false;

// เครื่องนี้เคยเข้าห้องแชทแล้วหรือยัง ถ้ายัง มีป้าย "ใหม่" ที่เมนูและแถบบอกทางหนึ่งครั้ง
const SEEN_KEY = 'chs35_chat_visited';
const visited = () => !!localStorage.getItem(SEEN_KEY);
function guideOnce() {
  if (visited() || room !== null || linked >= 0 || sessionStorage.getItem(SEEN_KEY) || document.querySelector('#modalRoot > *, #storyView, #gateRoot > *')) return;
  sessionStorage.setItem(SEEN_KEY, '1');
  const n = info.on.length;
  drop(`<span class="lc-ico">${icon('chat', 27)}</span><span style="min-width:0;flex:1;"><strong>คุยสดกับเพื่อนได้แล้วค่ะ</strong><span class="lc-cut">${n > 1 ? `ออนไลน์อยู่ ${n} คน ` : ''}แตะเพื่อเข้าคุย</span></span>`, 0, 9000);
  el('lcPop').classList.add('low'); // อยู่เหนือปุ่มแชทสดที่เมนูล่าง ชี้ให้เห็นทางเข้าครั้งต่อไป
}
function drop(html, r, ms) {
  el('lcPop')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<button type="button" id="lcPop" data-icons="off">${html}</button>`);
  const box = el('lcPop');
  box.onclick = () => (box.remove(), openChat(r));
  setTimeout(() => box.remove(), ms);
}

const canMood = () => pass && !clean(pass.me).startsWith('staff-');
const renderSlot = (kind, r = '') => `<div data-lc="${kind}" data-lc-room="${r}">${getCtx ? HTML[kind](getCtx(), { dataset: { lcRoom: r } }) : ''}</div>`;

/** ช่องเหล่านี้วาดตัวเองใหม่เมื่อมีข้อมูลใหม่ ไม่ต้องวาดทั้งหน้า ว่างเปล่าสำหรับคนที่กรรมการยังไม่ยืนยัน */
export const renderOnlineBar = () => '';
export const renderChatTile = () => renderSlot('home');
export const renderChatList = () => renderSlot('list');
export const renderRoomTile = (r) => renderSlot('room', r);

function paint() {
  if (!getCtx) return;
  const ctx = getCtx();
  document.querySelectorAll('[data-lc]').forEach((slot) => {
    const html = HTML[slot.dataset.lc](ctx, slot);
    if (slot.lcHtml !== html) {
      const x = slot.querySelector('.lc-strip')?.scrollLeft;
      slot.innerHTML = slot.lcHtml = html;
      if (x) slot.querySelector('.lc-strip')?.scrollTo(x, 0);
    }
    wireLinks(slot);
  });
  const n = unreadAll();
  document.querySelectorAll('[data-tab="stories"]').forEach((b) => {
    b.querySelector('.lc-nav')?.remove();
    if (n || (pass && !visited())) b.insertAdjacentHTML('beforeend', `<span class="lc-num lc-nav" ${n ? `aria-label="ข้อความใหม่ ${n}"` : ''}>${n ? countText(n) : 'ใหม่'}</span>`);
  });
  if (!IS_DEMO && pass) (n ? navigator.setAppBadge?.(n) : navigator.clearAppBadge?.())?.catch?.(() => {});
}

function wireLinks(root) {
  root.querySelectorAll('[data-lc-open]').forEach((b) => (b.onclick = () => openChat(Number(b.dataset.lcOpen))));
  root.querySelectorAll('[data-lc-who]').forEach((b) => (b.onclick = openOnline));
  root.querySelectorAll('[data-lc-mood]').forEach((b) => (b.onclick = openMood));
  root.querySelectorAll('[data-lc-push]').forEach((b) => (b.onclick = openNotify));
  root.querySelectorAll('[data-lc-others]').forEach((d) => (d.ontoggle = () => (othersOpen = d.open)));
}

/** ข้อความสถานะสั้นๆ ที่เพื่อนเห็นเหนือรูปตอนเราออนไลน์ */
function openMood() {
  const ctx = getCtx();
  if (!canMood()) return openOnline();
  ctx.openModal(`<h3>ตอนนี้เป็นไงบ้าง</h3><p style="margin:0;">เพื่อนจะเห็นเหนือรูปของคุณตอนออนไลน์</p>
    <div class="lc-chips" data-icons="off">${MOODS.map((m) => `<button type="button" data-lc-say>${m}</button>`).join('')}</div>
    <input type="text" class="input" id="lcMood" maxlength="40" value="${ctx.esc(pass.mood)}" aria-label="ข้อความสถานะ" placeholder="หรือพิมพ์เอง ไม่เกิน 40 ตัวอักษร" />
    <button type="button" class="btn btn-primary" id="lcMoodOk" style="width:100%;margin-top:12px;min-height:54px;">ตั้งสถานะ</button>
    ${pass.mood ? '<button type="button" class="btn btn-outline" id="lcMoodNo" style="width:100%;margin-top:10px;">เอาสถานะออก</button>' : ''}
    <button type="button" class="btn btn-outline" id="lcMoodClose" style="width:100%;margin-top:10px;">ปิด</button>`);
  document.querySelectorAll('[data-lc-say]').forEach((b) => (b.onclick = () => (el('lcMood').value = b.textContent)));
  el('lcMoodClose').onclick = ctx.closeModal;
  const save = async (text) => {
    try {
      await api('chs35_chat_act', { p_act: 'mood', p_who: text });
      pass.mood = text;
      ctx.closeModal();
      ctx.toast(text ? 'ตั้งสถานะแล้วค่ะ' : 'เอาสถานะออกแล้วค่ะ');
      tick();
    } catch {
      ctx.toast('ยังบันทึกไม่ได้ กรุณาลองใหม่ค่ะ');
    }
  };
  el('lcMoodOk').onclick = () => save(el('lcMood').value.trim());
  if (el('lcMoodNo')) el('lcMoodNo').onclick = () => save('');
}

// ---------------------------------------------------------------------------
// อิโมจิลอย: เห็นพร้อมกันทั้งห้อง ไม่เก็บเป็นข้อความ
// ---------------------------------------------------------------------------
let flying = 0;
let toSend = {};
let sendFly = null;
function fly(kind, n = 1) {
  const box = el('lcMsgs')?.getBoundingClientRect();
  if (!box || !FLY[kind] || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < n && flying < 60; i++) {
    const e = document.createElement('span');
    e.className = 'lc-fly';
    e.dataset.icons = 'off';
    e.setAttribute('aria-hidden', 'true');
    e.textContent = FLY[kind];
    e.style.fontSize = `${28 + Math.random() * 20}px`;
    el('liveChat').append(e);
    flying += 1;
    const x = Math.min(box.right, innerWidth / 2 + 380) - 60 - Math.random() * 150;
    const y = box.bottom - 40;
    const up = box.height * (0.6 + Math.random() * 0.35);
    const sway = 24 + Math.random() * 30;
    const run = e.animate(
      [
        { transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 },
        { transform: `translate(${x - sway}px,${y - up * 0.3}px) scale(1.15)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${x + sway}px,${y - up * 0.65}px) scale(1)`, opacity: 1, offset: 0.65 },
        { transform: `translate(${x - sway / 2}px,${y - up}px) scale(.9)`, opacity: 0 }
      ],
      { duration: 2200 + Math.random() * 900, delay: i * 110, easing: 'ease-out', fill: 'both' }
    );
    run.onfinish = run.oncancel = () => (e.remove(), (flying -= 1));
  }
}
/** แตะรัวๆ ได้ รวมส่งวินาทีละครั้ง */
function tapFly(kind) {
  fly(kind, 1);
  activeAt = Date.now();
  toSend[kind] = (toSend[kind] || 0) + 1;
  sendFly ||= setTimeout(() => {
    const all = toSend;
    toSend = {};
    sendFly = null;
    if (room !== null && pass) for (const k of Object.keys(all)) api('chs35_chat_act', { p_act: 'fly', p_id: room, p_who: k, p_n: all[k] }).catch(() => {});
  }, 900);
}

// ---------------------------------------------------------------------------
// ใครออนไลน์ และการตั้งแจ้งเตือน
// ---------------------------------------------------------------------------
function openOnline() {
  const ctx = getCtx();
  const list = people(ctx);
  ctx.openModal(`<h3 style="margin-bottom:4px;">ใครออนไลน์อยู่ตอนนี้</h3><p style="margin:0 0 10px;">${onlineLine(list.length)}</p>
    <div data-icons="off">${list
      .map((p) => `<div class="lc-row" style="cursor:default;">${faceOf(p.id, '', ctx, 52, true)}<span style="flex:1;min-width:0;"><strong>${ctx.esc(p.nickname)}</strong>${titleOf(p.id)}<br/><small>${ctx.esc(Number(p.roomId) ? ctx.roomCode(p.roomId) : 'ยังหาห้องอยู่')}</small>${moodOf(p.id) ? `<span style="display:block;overflow-wrap:anywhere;">“${ctx.esc(moodOf(p.id))}”</span>` : ''}</span>${p.id === ctx.me.id ? '<small>คุณ</small>' : `<button type="button" class="btn btn-outline btn-sm" data-lc-hi="${ctx.esc(p.id)}" style="min-height:46px;">ทักเลย</button>`}</div>`)
      .join('') || '<p>ตอนนี้ยังไม่มีเพื่อนออนไลน์ค่ะ</p>'}</div>
    <button type="button" class="btn btn-outline" id="lcHide" style="width:100%;margin-top:14px;">${pass.hidden ? 'กลับมาโชว์ว่าฉันออนไลน์' : 'ไม่โชว์ว่าฉันออนไลน์'}</button>
    <button type="button" class="btn btn-navy" id="lcWhoClose" style="width:100%;margin-top:10px;">ปิด</button>`);
  el('lcWhoClose').onclick = ctx.closeModal;
  document.querySelectorAll('[data-lc-hi]').forEach((b) => {
    b.onclick = () => {
      const p = personOf(b.dataset.lcHi, ctx);
      ctx.closeModal();
      drafts[0] = `${p.nickname} ${drafts[0] || ''}`;
      openChat(0);
      el('lcText').value = drafts[0];
      el('lcText').focus();
    };
  });
  el('lcHide').onclick = async (e) => {
    e.target.disabled = true;
    const hide = !pass.hidden;
    try {
      await join(hide);
      info.onv = null;
      ctx.closeModal();
      ctx.toast(hide ? 'เพื่อนจะไม่เห็นว่าคุณออนไลน์ แต่ยังคุยได้ตามปกติค่ะ' : 'เพื่อนเห็นแล้วว่าคุณออนไลน์ค่ะ');
      tick();
    } catch {
      e.target.disabled = false;
      ctx.toast('ยังบันทึกไม่ได้ กรุณาลองใหม่ค่ะ');
    }
  };
}

const HOW = {
  ios: `<p>iPhone ต้องวางแอพไว้บนหน้าจอโฮมก่อน (ต้องเป็น iOS 16.4 ขึ้นไป)</p><ol style="padding-left:1.3em;line-height:1.9;"><li>เปิดลิงก์นี้ใน <strong>Safari</strong></li><li>แตะปุ่ม <strong>แชร์</strong> (สี่เหลี่ยมมีลูกศรชี้ขึ้น)</li><li>เลือก <strong>เพิ่มไปยังหน้าจอโฮม</strong></li><li>เปิดแอพจากไอคอนใหม่ แล้วกลับมาแตะปุ่มแจ้งเตือนนี้อีกครั้ง</li></ol>`,
  line: '<p>หน้านี้เปิดอยู่ใน LINE ซึ่งแจ้งเตือนไม่ได้ แตะเมนู ⋮ มุมจอ แล้วเลือก <strong>เปิดในเบราว์เซอร์อื่น</strong> จากนั้นแตะปุ่มแจ้งเตือนอีกครั้งค่ะ</p>',
  denied: '<p>เครื่องนี้เคยกดไม่อนุญาตไว้ค่ะ เปิดใหม่ได้ที่ <strong>ตั้งค่าของมือถือ → การแจ้งเตือน</strong> เลือก Chrome หรือ ฉ.ส. 35 แล้วอนุญาต จากนั้นกลับมาที่นี่อีกครั้ง</p>',
  none: '<p>เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือน ลองเปิดแอพด้วย Chrome ค่ะ ระหว่างนี้ยังเห็นตัวเลขข้อความใหม่ในแอพตามปกติ</p>'
};
function openNotify() {
  const ctx = getCtx();
  const status = pushStatus();
  const now = pushRooms() || homeRooms();
  ctx.openModal(`<h3>🔔 แจ้งเตือนข้อความใหม่</h3>
    ${
      HOW[status] ||
      `<p>แม้ปิดแอพอยู่ มือถือก็จะบอกเมื่อเพื่อนทักมา เลือกห้องที่อยากให้แจ้ง</p>
      ${homeRooms().map((r) => `<label style="display:flex;align-items:center;gap:12px;min-height:56px;font-size:1.1rem;cursor:pointer;"><input type="checkbox" data-lc-room-on="${r}" ${now.includes(r) ? 'checked' : ''} style="width:26px;height:26px;flex:0 0 auto;" /> ${ctx.esc(roomName(r))}</label>`).join('')}
      <p style="font-size:.95rem;">ห้องหนึ่งแจ้งครั้งเดียวจนกว่าจะเปิดอ่าน ไม่ดังรัว และบอกแค่ว่าใครทัก ไม่โชว์ข้อความบนหน้าจอล็อก</p>
      <button type="button" class="btn btn-primary" id="lcPushOn" style="width:100%;min-height:54px;">${status === 'on' ? 'บันทึก' : 'เปิดแจ้งเตือน'}</button>
      ${status === 'on' ? '<button type="button" class="btn btn-outline" id="lcPushOff" style="width:100%;margin-top:10px;">ปิดแจ้งเตือน</button>' : ''}`
    }
    <button type="button" class="btn btn-outline" id="lcPushClose" style="width:100%;margin-top:10px;">ปิดหน้าต่างนี้</button>`);
  el('lcPushClose').onclick = ctx.closeModal;
  const save = (rooms, done) => async (e) => {
    const list = rooms();
    e.target.disabled = true;
    try {
      await setPush(api, pass.pushKey, list);
      ctx.closeModal();
      ctx.toast(list.length ? done : 'ปิดแจ้งเตือนแล้วค่ะ');
      paint();
    } catch (err) {
      e.target.disabled = false;
      if (err.message === 'denied') openNotify();
      else ctx.toast('ยังเปิดแจ้งเตือนไม่ได้ กรุณาลองใหม่ค่ะ');
    }
  };
  if (el('lcPushOn')) el('lcPushOn').onclick = save(() => [...document.querySelectorAll('[data-lc-room-on]:checked')].map((x) => Number(x.dataset.lcRoomOn)), 'เปิดแจ้งเตือนแล้วค่ะ');
  if (el('lcPushOff')) el('lcPushOff').onclick = save(() => []);
}

// ---------------------------------------------------------------------------
// ห้องแชทเต็มจอ
// ---------------------------------------------------------------------------
export function openChat(r = 0) {
  const ctx = getCtx();
  if (!ctx.trusted) return ctx.toast('ห้องแชทเปิดให้เพื่อนที่กรรมการยืนยันแล้วค่ะ');
  if (el('liveChat')) return switchRoom(r);
  localStorage.setItem(SEEN_KEY, '1');
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div id="liveChat" role="dialog" aria-modal="true" aria-label="ห้องแชท" data-icons="off">
      <header class="lc-head"><div class="lc-in"><div class="lc-bar">
        <button type="button" class="lc-btn" id="lcBack" aria-label="ปิดห้องแชท" style="width:auto !important;min-width:74px;padding:0 12px !important;border-radius:999px !important;background:#FFE4EE !important;color:#111 !important;border:2px solid #111 !important;font-family:'Mitr',sans-serif !important;font-size:.86rem !important;font-weight:700 !important;box-shadow:2px 2px 0 #111 !important;white-space:nowrap;">✕ ปิด</button>
        <div style="flex:1;min-width:0;"><h2 class="lc-cut" id="lcTitle"></h2><small id="lcSub"></small></div>
        <button type="button" class="lc-btn" id="lcBell" aria-label="ตั้งแจ้งเตือน">${icon('bell', 25)}</button>
        <button type="button" class="lc-btn" id="lcWho" aria-label="ใครออนไลน์">${icon('people', 26)}</button></div>
        <div class="lc-tabs" id="lcTabs"></div></div></header>
      <div class="lc-now"><div class="lc-in" id="lcNow"></div></div>
      <div id="lcMsgs"><div class="lc-in" id="lcList" aria-live="polite"></div></div>
      <div class="lc-in lc-typing" id="lcTyping" aria-hidden="true"></div>
      <footer class="lc-foot"><button type="button" id="lcDown" hidden>ข้อความใหม่ ↓</button><div id="lcFly" role="group" aria-label="ส่งอิโมจิลอย">${Object.keys(FLY).slice(0, 5).map((k) => `<button type="button" data-lc-fly="${k}" aria-label="ส่ง ${FLY[k]} ลอยขึ้นจอ">${FLY[k]}</button>`).join('')}</div><div class="lc-in">
        <div id="lcRe"></div>
        <div class="lc-write" id="lcWrite"><button type="button" class="lc-btn" id="lcSmile" aria-label="สติกเกอร์และอิโมจิ" aria-expanded="false">😊</button>
          <textarea id="lcText" rows="1" maxlength="1000" enterkeyhint="send" aria-label="พิมพ์ข้อความ" placeholder="พิมพ์คุยกับเพื่อน"></textarea>
          <button type="button" class="lc-btn" id="lcMic" aria-label="อัดเสียงส่งเพื่อน">${icon('mic', 26)}</button>
          <button type="button" class="lc-btn" id="lcSend" aria-label="ส่งข้อความ" hidden><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg></button></div>
        <div class="lc-write" id="lcRec" hidden><strong style="flex:1;color:#B51D1D;" id="lcRecTime"></strong><button type="button" class="btn btn-outline btn-sm" id="lcRecNo" style="min-height:48px;">ยกเลิก</button><button type="button" class="btn btn-primary btn-sm" id="lcRecOk" style="min-height:48px;">ส่งเสียง</button></div>
        <div class="lc-tray" id="lcTray"><div class="lc-set">${STICKERS.map((s) => `<button type="button" data-stk="${s.id}"><img src="${avatarUrl(s.pic)}" alt="" />${s.say}</button>`).join('')}</div><div class="lc-emo">${EMOJI.map((e) => `<button type="button" data-emo>${e}</button>`).join('')}</div></div>
      </div></footer></div>`
  );
  document.body.style.overflow = 'hidden';
  history.pushState({ chs35Chat: true }, ''); // ปุ่มย้อนกลับของมือถือออกจากห้องแชท ไม่ออกจากแอพ
  window.addEventListener('popstate', onPop);
  window.visualViewport?.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('scroll', fit);
  document.addEventListener('keydown', onKey);
  wireRoom();
  switchRoom(r);
}

/** แป้นพิมพ์ขึ้นแล้วช่องพิมพ์ต้องลอยอยู่เหนือแป้น (iPhone ไม่ย่อหน้าให้เอง) */
function fit() {
  const v = window.visualViewport;
  const box = el('liveChat');
  if (!box || !v) return;
  const low = atBottom();
  box.style.height = `${v.height}px`;
  box.style.top = `${v.offsetTop}px`;
  if (low) toBottom();
}
const onKey = (e) => {
  if (e.key === 'Escape' && !el('modalRoot').innerHTML) closeChat();
};
const onPop = () => {
  // มีหน้าต่างซ้อนอยู่: ปิดหน้าต่างนั้นก่อน ยังอยู่ในห้องแชทต่อ
  if (el('modalRoot').innerHTML) {
    getCtx().closeModal();
    history.pushState({ chs35Chat: true }, '');
  } else closeChat(false);
};

export function closeChat(goBack = true) {
  if (!el('liveChat')) return;
  stopRec?.(false);
  stopSound();
  if (room !== null) drafts[room] = el('lcText').value;
  room = null;
  el('liveChat').remove();
  document.body.style.overflow = '';
  window.removeEventListener('popstate', onPop);
  window.visualViewport?.removeEventListener('resize', fit);
  window.visualViewport?.removeEventListener('scroll', fit);
  document.removeEventListener('keydown', onKey);
  if (goBack && history.state?.chs35Chat) history.back();
  for (const r of Object.keys(info.rooms)) if (info.rooms[r].last && Number(read[r]) >= Number(info.rooms[r].last.id)) info.rooms[r].n = 0;
  paint();
  schedule(1500);
}

function switchRoom(r) {
  stopRec?.(false);
  if (room !== null) drafts[room] = el('lcText').value;
  room = Number(r);
  msgs = new Map();
  rev = null;
  more = false;
  typing = [];
  flySeen = null;
  pending = [];
  replyTo = chosen = null;
  shown = 0;
  typedAt = 0;
  activeAt = Date.now();
  el('lcText').value = drafts[room] || '';
  el('lcTray').classList.remove('open');
  el('lcList').innerHTML = '';
  delete el('lcList').dataset.done;
  onText(false);
  paintState('กำลังเปิดห้อง...');
  paintHead();
  paintReply();
  clearTimeout(timer);
  tick();
}

const atBottom = () => {
  const box = el('lcMsgs');
  return !box || box.scrollHeight - box.scrollTop - box.clientHeight < 90;
};
const toBottom = () => {
  const box = el('lcMsgs');
  if (!box) return;
  box.scrollTop = box.scrollHeight;
  const down = el('lcDown');
  if (down) down.hidden = true;
};

function paintState(text) {
  const list = el('lcList');
  if (list && !list.dataset.done) list.innerHTML = `<p style="text-align:center;margin:40px 0;">${text}</p>`;
}

function paintHead() {
  const ctx = getCtx();
  const list = people(ctx);
  const here = room ? list.filter((p) => Number(p.roomId) === room) : list;
  const set = (id, html) => {
    const box = el(id);
    if (box.lcHtml === html) return false;
    box.innerHTML = box.lcHtml = html;
    return true;
  };
  set('lcTitle', ctx.esc(roomName(room)));
  set('lcSub', here.length ? `<span class="lc-dot" style="width:9px;height:9px;"></span> ออนไลน์ ${here.length} คน` : 'ยังไม่มีเพื่อนห้องนี้ออนไลน์');
  const tabs = pass ? [...new Set([...homeRooms(), room])] : [room];
  el('lcTabs').hidden = tabs.length < 2;
  if (set('lcTabs', tabs.map((r) => `<button type="button" data-lc-tab="${r}" aria-pressed="${r === room}">${r ? ctx.esc(roomName(r)) : 'ห้องรวม'} ${onlinePill(r, ctx)} ${r === room ? '' : badge(r)}</button>`).join('')))
    document.querySelectorAll('[data-lc-tab]').forEach((b) => (b.onclick = () => Number(b.dataset.lcTab) !== room && switchRoom(b.dataset.lcTab)));
  const x = el('lcNow').querySelector('.lc-strip')?.scrollLeft;
  el('lcNow').parentElement.hidden = !here.length && !renderLiveVideoBanner(ctx, { insideChat: true });
  const nowHtml = `${renderLiveVideoBanner(ctx, { insideChat: true })}${here.length ? strip(here, ctx, 40) : ''}`;
  if (set('lcNow', nowHtml)) {
    if (x && el('lcNow').querySelector('.lc-strip')) el('lcNow').querySelector('.lc-strip').scrollLeft = x;
    wireLinks(el('lcNow'));
    bindLiveVideoButtons(getCtx, () => paintHead());
  }
  el('lcBell').hidden = !pass?.pushKey;
}

/** ข้อความเดิมก่อนมีห้องแชทสด อ่านได้ต่อท้ายด้านบน ไม่ได้ถูกลบ */
function oldMessages(ctx) {
  const list = room ? ctx.state.roomMessages.filter((m) => Number(m.roomId) === room) : ctx.state.globalChat;
  return list.map((m) => ({ id: `old-${m.id}`, old: String(m.id), by: m.authorId, name: clean(m.authorName), text: clean(m.content), at: postedAt(m) || Number(m.createdAtMs) || 0, sound: m.audioDataUrl, secs: m.audioDataUrl ? 1 : undefined, length: clean(m.audioDuration) }));
}

function paintRoom() {
  if (room === null || !el('liveChat')) return;
  const ctx = getCtx();
  const { esc } = ctx;
  paintHead();
  const live = [...msgs.values()].sort((a, b) => a.id - b.id);
  const first = live[0]?.at || Infinity;
  const all = [...live, ...oldMessages(ctx).filter((m) => !more || m.at > first)].sort((a, b) => a.at - b.at || (Number(a.id) || 0) - (Number(b.id) || 0));
  for (const p of pending.filter((x) => x.room === room)) all.push(p);
  let prev = null;
  const html = all.map((m) => {
    const me = m.by === pass.me;
    const day = !prev || dayText(prev.at) !== dayText(m.at) ? `<div class="lc-day"><span>${esc(dayText(m.at))}</span></div>` : '';
    const head = !!day || prev.by !== m.by || m.at - prev.at > 5 * 60000;
    prev = m;
    const s = stickerOf(m.text);
    const q = m.re && msgs.get(Number(m.re));
    const inner = s
      ? `<span class="lc-stk"><img src="${avatarUrl(s.pic)}" alt="" /><span>${s.say}</span></span>`
      : `${m.re ? `<span class="lc-q lc-cut">${q ? `${esc(q.name.split(' (')[0])}: ${esc(sayOf(q))}` : 'ตอบข้อความก่อนหน้า'}</span>` : ''}${m.secs ? `<strong>${playing?.id === m.id ? '❚❚ กำลังเล่น' : '▶ ฟังเสียง'}</strong> ${esc(m.length || `0:${String(m.secs).padStart(2, '0')}`)}${m.text ? `\n${esc(m.text)}` : ''}` : esc(m.text)}`;
    const tools =
      chosen === String(m.id)
        ? `<div class="lc-tools">${m.failed ? `<button type="button" data-lc-act="again">ส่งอีกครั้ง</button><button type="button" data-lc-act="drop">ทิ้ง</button>` : m.key && !msgs.has(m.id) ? '' : `${m.secs ? `<button type="button" data-lc-act="play">${playing?.id === m.id ? 'หยุด' : 'ฟังเสียง'}</button>` : ''}${m.old ? '' : `<button type="button" data-lc-act="like">${m.liked ? 'เอาหัวใจออก' : '❤️ ส่งหัวใจ'}</button><button type="button" data-lc-act="reply">ตอบกลับ</button>`}${m.old ? (ctx.committee ? '<button type="button" data-lc-act="delete">ลบ</button>' : '') : me || pass.admin ? '<button type="button" data-lc-act="delete">ลบ</button>' : ''}`}</div>`
        : '';
    return `${day}<div class="lc-m${me ? ' me' : ''}${head ? ' first' : ''}${Number(m.id) > shown && shown ? ' lc-new' : ''}" data-lc-m="${esc(m.id)}">
      ${me ? '' : head ? `<span data-open-profile="${esc(m.by)}" title="ดูโปรไฟล์/ฝากข้อความถึงเพื่อน" style="cursor:pointer;">${faceOf(m.by, m.name, ctx, 42, info.on.some((x) => x.id === m.by))}</span>` : '<span class="lc-gap"></span>'}
      <div class="lc-body">${!me && head ? `<small data-open-profile="${esc(m.by)}" style="cursor:pointer;text-decoration:underline dotted;">${esc(m.name)}${titleOf(m.by)}</small>` : ''}
        <div class="lc-line"><button type="button" class="lc-b${s ? ' stk' : ''}" ${m.wait ? 'style="opacity:.65"' : ''}>${inner}</button><time>${m.failed ? '<strong style="color:#B51D1D;">ส่งไม่ไป</strong>' : m.wait ? 'กำลังส่ง' : timeText(m.at)}</time></div>
        ${m.n ? `<span class="lc-h">❤️ ${Number(m.n)}</span>` : ''}${!me && !s && RISKY.test(m.text) ? '<span class="lc-warn">⚠️ อย่าโอนเงินหรือกดลิงก์จากข้อความในแชท โทรถามเพื่อนก่อนนะคะ</span>' : ''}${tools}</div></div>`;
  }).join('');
  const full = `${more ? '<div style="text-align:center;"><button type="button" class="btn btn-outline btn-sm" id="lcOlder">ดูข้อความเก่ากว่านี้</button></div>' : ''}${html || `<p style="text-align:center;margin:40px 0;">ยังไม่มีข้อความในห้องนี้<br/>ส่งสติกเกอร์ทักเพื่อนเป็นคนแรกกันค่ะ</p>`}`;
  const list = el('lcList');
  if (list.lcHtml !== full || !list.dataset.done) {
    const low = atBottom();
    const start = !list.dataset.done;
    const last = live.at(-1);
    const fresh = last && last.id > shown;
    list.innerHTML = list.lcHtml = full;
    list.dataset.done = '1';
    shown = Math.max(shown, last?.id || 0);
    if (start || low || (fresh && last.by === pass.me) || pending.some((p) => p.just)) toBottom();
    else if (fresh) el('lcDown').hidden = false;
    pending.forEach((p) => delete p.just);
    if (start) list.querySelectorAll('img').forEach((i) => i.addEventListener('load', () => atBottom() && toBottom(), { once: true }));
    if (el('lcOlder')) el('lcOlder').onclick = older;
    list.querySelectorAll('[data-lc-m]').forEach((d) => {
      const m = all.find((x) => String(x.id) === d.dataset.lcM);
      d.querySelector('.lc-b').onclick = () => {
        const same = chosen === String(m.id);
        chosen = same ? null : String(m.id);
        if (m.secs && !same) playSound(m);
        paintRoom();
        document.querySelector('#lcList .lc-tools')?.scrollIntoView({ block: 'nearest' });
      };
      d.querySelectorAll('[data-lc-act]').forEach((b) => (b.onclick = () => act(b.dataset.lcAct, m)));
    });
  }
  const who = typing.map((n) => clean(n).split(' (')[0]);
  const line = who.length ? `${esc(who.slice(0, 2).join(' และ '))}${who.length > 2 ? ` กับอีก ${who.length - 2} คน` : ''} กำลังพิมพ์ <i></i><i></i><i></i>` : '';
  if (el('lcTyping').lcHtml !== line) el('lcTyping').innerHTML = el('lcTyping').lcHtml = line;
  markRead();
}

async function older() {
  const at = room;
  const from = Math.min(...msgs.keys());
  el('lcOlder').disabled = true;
  try {
    const out = await api('chs35_chat_live', { p_room: at, p_before: from, p_read: read, p_on: info.onv });
    if (at !== room) return;
    const box = el('lcMsgs');
    const gap = box.scrollHeight - box.scrollTop;
    take(out.msgs || [], true);
    more = !!out.more;
    paintRoom();
    box.scrollTop = box.scrollHeight - gap;
  } catch {
    getCtx().toast('ยังโหลดข้อความเก่าไม่ได้ ลองใหม่ค่ะ');
    if (el('lcOlder')) el('lcOlder').disabled = false;
  }
}

// ---------------------------------------------------------------------------
// ส่ง ตอบ หัวใจ ลบ
// ---------------------------------------------------------------------------
const newKey = () => `m${Date.now()}-${Math.random().toString(36).slice(2, 10)}xxxx`.slice(0, 30);

function send({ text = '', audio = null, secs = null }) {
  if (!pass || room === null || (!text && !audio)) return;
  const key = newKey();
  const p = { id: `new-${key}`, key, room, by: pass.me, name: pass.name, text, audio, secs, at: Date.now(), re: replyTo?.id, wait: true, just: true };
  pending.push(p);
  replyTo = chosen = null;
  activeAt = Date.now();
  typedAt = 0;
  paintReply();
  paintRoom();
  deliver(p);
}
async function deliver(p) {
  const ctx = getCtx();
  try {
    const out = await api('chs35_chat_send', { p_room: p.room, p_key: p.key, p_text: p.text, p_re: p.re || null, p_audio: p.audio, p_secs: p.secs });
    pass.mine = Number(pass.mine || 0) + 1;
    if (!IS_DEMO && pass.pushKey) notifyOthers(pass.token, out.id);
    tick();
  } catch (err) {
    p.wait = false;
    p.failed = true;
    ctx.toast(err.message === 'slow' ? 'ส่งเร็วมากเลยค่ะ พักสักครู่แล้วแตะข้อความเพื่อส่งอีกครั้ง' : 'ข้อความยังไม่ไป แตะที่ข้อความเพื่อส่งอีกครั้งค่ะ');
    paintRoom();
  }
}

async function act(what, m) {
  const ctx = getCtx();
  if (what === 'play') return playSound(m);
  chosen = null;
  if (what === 'reply') {
    replyTo = m;
    paintReply();
    paintRoom();
    return el('lcText').focus();
  }
  if (what === 'again') {
    Object.assign(m, { failed: false, wait: true });
    paintRoom();
    return deliver(m);
  }
  if (what === 'drop') {
    pending = pending.filter((p) => p !== m);
    return paintRoom();
  }
  if (m.old) {
    ctx.dropOld(room ? 'roomMessages' : 'globalChat', m.old);
    return paintRoom();
  }
  if (what === 'like') msgs.set(m.id, { ...m, liked: !m.liked, n: Math.max(0, (Number(m.n) || 0) + (m.liked ? -1 : 1)) });
  if (what === 'delete') msgs.delete(m.id);
  paintRoom();
  try {
    await api('chs35_chat_act', { p_act: what, p_id: m.id });
  } catch {
    msgs.set(m.id, m);
    paintRoom();
    ctx.toast('ยังทำไม่ได้ กรุณาลองใหม่ค่ะ');
  }
  tick();
}

function paintReply() {
  const ctx = getCtx();
  el('lcRe').innerHTML = replyTo
    ? `<div class="lc-re"><span class="lc-cut" style="flex:1;">ตอบ <strong>${ctx.esc(replyTo.name.split(' (')[0])}</strong>: ${ctx.esc(sayOf(replyTo))}</span><button type="button" class="lc-btn" id="lcReNo" aria-label="ไม่ตอบแล้ว" style="font-size:1.1rem;">✕</button></div>`
    : '';
  if (replyTo) el('lcReNo').onclick = () => ((replyTo = null), paintReply());
}

function onText(typed = true) {
  const t = el('lcText');
  const has = !!t.value.trim();
  el('lcSend').hidden = !has;
  el('lcMic').hidden = has;
  t.style.height = 'auto';
  t.style.height = `${Math.min(132, Math.max(48, t.scrollHeight + 3))}px`;
  if (typed && has) {
    if (Date.now() - typedAt > 3500 && Date.now() - activeAt > 8000) schedule(300); // ห้องเงียบอยู่: บอกทันทีว่ากำลังพิมพ์
    activeAt = typedAt = Date.now();
  }
}

function wireRoom() {
  const text = el('lcText');
  const submit = () => {
    const value = text.value.trim();
    if (!value) return;
    if (!pass) return getCtx().toast('กำลังเปิดห้องอยู่ รอสักครู่นะคะ');
    text.value = '';
    onText(false);
    send({ text: value });
    text.focus();
  };
  const tray = (open) => {
    el('lcTray').classList.toggle('open', open);
    el('lcSmile').setAttribute('aria-expanded', String(open));
    if (open) text.blur();
  };
  el('lcBack').onclick = () => closeChat();
  el('lcWho').onclick = () => pass && openOnline();
  el('lcBell').onclick = openNotify;
  el('lcDown').onclick = toBottom;
  el('lcMsgs').onscroll = () => atBottom() && (el('lcDown').hidden = true);
  el('lcSend').onpointerdown = (e) => e.preventDefault(); // แป้นพิมพ์ไม่หุบหลังส่ง
  el('lcSend').onclick = submit;
  text.oninput = () => onText();
  text.onfocus = () => (tray(false), setTimeout(toBottom, 250));
  text.onkeydown = (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    submit();
  };
  el('lcSmile').onclick = () => {
    const low = atBottom();
    tray(!el('lcTray').classList.contains('open'));
    if (low) toBottom();
  };
  document.querySelectorAll('[data-stk]').forEach((b) => (b.onclick = () => (tray(false), send({ text: `::${b.dataset.stk}` }))));
  document.querySelectorAll('[data-emo]').forEach((b) => (b.onclick = () => ((text.value += b.textContent), onText())));
  el('lcMic').onclick = record;
  document.querySelectorAll('[data-lc-fly]').forEach((b) => (b.onclick = () => tapFly(b.dataset.lcFly)));
}

// ---------------------------------------------------------------------------
// ข้อความเสียง ไม่เกิน 30 วินาที
// ---------------------------------------------------------------------------
let stopRec = null;
async function record() {
  const { toast } = getCtx();
  if (stopRec || !pass) return;
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return toast('เบราว์เซอร์นี้อัดเสียงไม่ได้ แนะนำ Chrome หรือ Safari ค่ะ');
  const at = room;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    return toast('กรุณาอนุญาตให้ใช้ไมโครโฟนก่อนค่ะ');
  }
  const free = () => stream.getTracks().forEach((t) => t.stop());
  if (at !== room || !el('liveChat')) return free();
  const type = ['audio/webm;codecs=opus', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 24000 });
  const parts = [];
  let secs = 0;
  let keep = false;
  holdMusic('chat', true);
  const show = (on) => {
    if (!el('liveChat')) return;
    el('lcWrite').hidden = on;
    el('lcRec').hidden = !on;
    el('lcRecTime').textContent = `● กำลังอัด 0:${String(secs).padStart(2, '0')} / 0:30`;
  };
  const clock = setInterval(() => {
    secs += 1;
    show(true);
    if (secs >= 30) stopRec(true);
  }, 1000);
  rec.ondataavailable = (e) => e.data?.size && parts.push(e.data);
  rec.onstop = () => {
    free();
    holdMusic('chat', false);
    if (!keep || !parts.length || at !== room) return;
    const reader = new FileReader();
    reader.onload = () => send({ audio: String(reader.result).replace(/^(data:audio\/\w+);[^,]*;base64,/, '$1;base64,'), secs: Math.max(1, secs) });
    reader.readAsDataURL(new Blob(parts, { type: (type || rec.mimeType || 'audio/webm').split(';')[0] }));
  };
  stopRec = (ok) => {
    keep = ok;
    stopRec = null;
    clearInterval(clock);
    show(false);
    if (rec.state !== 'inactive') rec.stop();
  };
  rec.start();
  show(true);
  el('lcRecOk').onclick = () => stopRec?.(true);
  el('lcRecNo').onclick = () => stopRec?.(false);
}

let playing = null; // { id, audio }
const sounds = new Map();
function stopSound() {
  playing?.audio.pause();
  playing = null;
  holdMusic('chat', false);
}
async function playSound(m) {
  const was = playing?.id;
  stopSound();
  if (was === m.id) return paintRoom();
  try {
    if (!sounds.has(m.id)) sounds.set(m.id, m.sound || m.audio || (await api('chs35_chat_audio', { p_id: m.id })).audio);
    const audio = new Audio(sounds.get(m.id));
    if (room === null) return;
    playing = { id: m.id, audio };
    holdMusic('chat', true);
    audio.onended = () => (stopSound(), paintRoom());
    await audio.play();
  } catch {
    stopSound();
    getCtx().toast('แตะที่ข้อความเสียงอีกครั้งเพื่อฟังค่ะ'); // iPhone อาจไม่ให้เล่นหลังรอโหลด ครั้งที่สองโหลดไว้แล้ว
  }
  paintRoom();
}

// ---------------------------------------------------------------------------
// เริ่มทำงาน
// ---------------------------------------------------------------------------
let linked = Number(location.hash.match(/^#chat-(\d{1,2})$/)?.[1] ?? -1);
/** เปิดจากการแตะแจ้งเตือน */
function openFromLink() {
  if (linked < 0) return;
  const r = linked;
  linked = -1;
  if (location.hash.startsWith('#chat-')) history.replaceState(history.state, '', location.pathname + location.search);
  if (pass.rooms.includes(r)) openChat(r);
}

/** ทุกครั้งที่แอพวาดหน้าใหม่ */
export function refreshChat() {
  if (!getCtx) return;
  paint();
  if (!timer && !busy) schedule(200);
}
/** ผู้ใช้หรือสิทธิ์ของเครื่องเปลี่ยน ขอบัตรผ่านใหม่ */
let who = '';
export function chatUserChanged() {
  const now = JSON.stringify([access.code, access.role, access.mine]);
  if (now === who) return;
  who = now;
  pass = null;
  failedAt = 0;
  clearTimeout(timer);
  timer = null;
  refreshChat();
}
export const sentCount = () => Number(pass?.mine) || 0;
/** ข้อความล่าสุดของห้องรวม สำหรับแถบข่าววิ่ง */
export const lastShared = () => {
  const m = info.rooms[0]?.last;
  return m ? [{ id: `lc-${Number(m.at)}`, authorName: clean(m.name), content: sayOf(m) }] : null;
};
/** กรรมการลบสมาชิกพร้อมข้อความ หรือล้างแชททั้งหมด */
export const chatPurge = (ids) => (IS_DEMO ? Promise.resolve() : Promise.all(ids ? ids.map((id) => api('chs35_chat_act', { p_act: 'purge', p_who: id })) : [api('chs35_chat_act', { p_act: 'clear' })]));

export function initChat(makeCtx) {
  getCtx = makeCtx;
  document.head.insertAdjacentHTML('beforeend', `<style id="liveChatCss">${CSS}</style>`);
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    timer = null;
    if (!document.hidden) return void (ready() && tick());
    if (!IS_DEMO && pass) callPlain('chs35_chat_live', { p_token: pass.token, p_bye: true }, 1).catch(() => {});
  });
  window.addEventListener('online', () => ready() && tick());
  navigator.serviceWorker?.addEventListener('message', (e) => {
    if (Number.isInteger(e.data?.openChat)) (linked = e.data.openChat), pass ? openFromLink() : tick();
  });
  who = JSON.stringify([access.code, access.role, access.mine]);
  if (ready()) tick();
}
