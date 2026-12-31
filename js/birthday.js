/**
 * ฉ.ส. 35 — อวยพรวันเกิดเพื่อน (supabase/birthdays.sql)
 * เก็บแค่วันกับเดือน เจ้าตัวใส่เอง เซิร์ฟเวอร์บอกเฉพาะว่าวันนี้วันเกิดใคร และบอกเฉพาะเพื่อนที่ยืนยันแล้ว
 * ห้ามเก็บวันเกิดลงเครื่อง ข้อมูลหลักของรุ่น หรือแสดงวันเกิดล่วงหน้า เพราะมิจฉาชีพใช้ตอบคำถามธนาคารได้
 * สไตล์อยู่ในไฟล์นี้ทั้งหมด เครื่องที่ยังค้าง styles.css เก่าจะได้แสดงถูกต้อง
 */
import { IS_DEMO, callServer } from './store.js';
import { AVATARS, avatarOf, avatarStageSvg, realPhoto } from './avatars.js';
import { scatter } from './reactions.js';
import { holdMusic } from './music.js';

const HIDE_KEY = 'chs35_bday_invite_hidden';
const SEEN_KEY = 'chs35_bday_seen';
const FRESH = 10 * 60000;
const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const READY = [
  '🎂 สุขสันต์วันเกิดนะเพื่อน ขอให้สุขภาพแข็งแรง มีความสุขทุกวัน',
  '🌸 คิดถึงนะ ขอให้ปีนี้มีแต่เรื่องดีๆ',
  '🎉 แก่ขึ้นอีกปีแต่ยังสวยเหมือนเดิม สุขสันต์วันเกิดจ้า!'
];
const ERRORS = {
  date: 'วันที่นี้ไม่มีในปฏิทิน กรุณาเลือกใหม่ค่ะ',
  day: 'ส่งคำอวยพรได้เฉพาะวันเกิดของเพื่อนค่ะ',
  link: 'คำอวยพรใส่ลิงก์ไม่ได้ค่ะ เพื่อกันมิจฉาชีพ',
  wait: 'รอกรรมการยืนยันชื่อของคุณก่อนนะคะ',
  who: 'เครื่องนี้ยังไม่ได้เลือกชื่อของตัวเองค่ะ'
};
const dateText = (b) => `${b.day} ${MONTHS[b.month - 1]}`;

let dataFor = ''; // ข้อมูลนี้เป็นของชื่อไหน เครื่องกรรมการเปลี่ยนชื่อได้โดยไม่เปิดแอพใหม่
let data = null; // { today, mine, canSet, wishes } อยู่ในหน่วยความจำเท่านั้น
let loadedAt = 0;
let loadedDay = '';
const dayKey = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); // วันตามเวลาไทย

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  if (IS_DEMO) return;
  try {
    localStorage.setItem(key, value);
  } catch {}
};
let hidden = !IS_DEMO && read(HIDE_KEY) === '1';
let seen = (() => {
  try {
    const ids = JSON.parse((!IS_DEMO && read(SEEN_KEY)) || '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
})();

/** โหมดสาธิต: ไม่ติดต่อเซิร์ฟเวอร์เลย */
function demoCall({ p_act: act, ...b }, meId) {
  data ||= {
    ok: true, today: ['p-102'], canSet: true, mine: null,
    wishes: [{ id: 2, to: 'p-102', from: 'p-201', own: false, text: '🎂 สุขสันต์วันเกิดจ้า ขอให้แข็งแรงๆ ไปเที่ยวด้วยกันอีกนานๆ' }]
  };
  if (act === 'set') data = { ...data, mine: { day: b.p_day, month: b.p_month } };
  if (act === 'clear') data = { ...data, mine: null };
  if (act === 'wish') data = { ...data, wishes: [{ id: Date.now(), to: b.p_to, from: meId, own: true, text: b.p_text }, ...data.wishes] };
  if (act === 'unwish') data = { ...data, wishes: data.wishes.filter((w) => w.id !== b.p_wish) };
  return data;
}

async function call(body = {}, meId = '') {
  if (IS_DEMO) return demoCall(body, meId);
  const out = await callServer('chs35_birthday', body);
  data = out;
  loadedAt = Date.now();
  loadedDay = dayKey();
  return out;
}

/** กรรมการลบสมาชิก: ลบวันเกิดและคำอวยพรของคนนั้นด้วย */
export const forgetBirthdays = (ids) => (IS_DEMO ? null : call({ p_act: 'forget', p_ids: ids }));

// ---------------------------------------------------------------------------
// เพลงวันเกิด: สังเคราะห์ในเครื่อง ไม่ต้องโหลดไฟล์ เล่นเมื่อแตะเท่านั้น
// ---------------------------------------------------------------------------
const TUNE = [
  [392, .75], [392, .25], [440, 1], [392, 1], [523.25, 1], [493.88, 2],
  [392, .75], [392, .25], [440, 1], [392, 1], [587.33, 1], [523.25, 2],
  [392, .75], [392, .25], [783.99, 1], [659.25, 1], [523.25, 1], [493.88, 1], [440, 2],
  [698.46, .75], [698.46, .25], [659.25, 1], [523.25, 1], [587.33, 1], [523.25, 2]
];
let song = null;

function stopSong() {
  if (!song) return;
  clearTimeout(song.timer);
  song.audio.close().catch(() => {});
  song = null;
  holdMusic('birthday', false);
  showSinging();
}

function playSong() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  const audio = new Audio();
  audio.resume?.();
  holdMusic('birthday', true); // เพลงประกอบแอพหลบให้ก่อน
  let at = audio.currentTime + 0.1;
  for (const [hz, beats] of TUNE) {
    const len = beats * 0.5;
    for (const [mult, loud] of [[1, 0.2], [2, 0.05]]) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'triangle';
      osc.frequency.value = hz * mult;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(loud, at + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + len * 0.96);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + len);
    }
    at += len;
  }
  song = { audio, timer: setTimeout(stopSong, (at - audio.currentTime) * 1000 + 300) };
  showSinging();
}

document.addEventListener('visibilitychange', () => document.hidden && stopSong());

function showSinging() {
  document.getElementById('bdayStage')?.classList.toggle('sing', Boolean(song));
  const b = document.getElementById('bdaySong');
  if (b) b.textContent = song ? '⏹ หยุดเพลง' : '🎵 ให้การ์ตูนร้องเพลง';
}

// ---------------------------------------------------------------------------
// เวทีวันเกิด
// ---------------------------------------------------------------------------
const CSS = `
#bdayStage .bd-pal{transform-origin:50% 100%;animation:bdSway 2.6s ease-in-out infinite}
#bdayStage .bd-pal:nth-child(even){animation-delay:-1.3s}
#bdayStage .bd-pal svg{display:block;height:min(118px,29vw);width:auto;overflow:visible}
#bdayStage .hs-arm,#bdayStage .hs-talk{transform-box:fill-box}
#bdayStage .hs-arm{transform-origin:0% 100%;animation:bdWave 1.1s ease-in-out infinite}
#bdayStage .hs-talk{transform-origin:50% 0;opacity:0}
#bdayStage.sing .hs-talk{opacity:1;animation:bdTalk .4s ease-in-out infinite}#bdayStage.sing .hs-smile{opacity:0}
#bdayStage.sing .bd-pal{animation-duration:1s}
@keyframes bdSway{0%,100%{transform:rotate(-4deg)}50%{transform:translateY(-6px) rotate(4deg)}}
@keyframes bdWave{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(-40deg)}}
@keyframes bdTalk{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
@media (prefers-reduced-motion:reduce){#bdayStage *{animation:none!important}}`;
const CAKE = `<svg viewBox="0 0 120 130" aria-hidden="true" style="display:block;height:min(112px,28vw);width:auto;"><defs><linearGradient id="ck1" x2="0" y2="1"><stop stop-color="#FFF"/><stop offset="1" stop-color="#FFDCE6"/></linearGradient><linearGradient id="ck2" x2="0" y2="1"><stop stop-color="#FF9DB8"/><stop offset="1" stop-color="#F0487A"/></linearGradient><linearGradient id="ck3" x2="0" y2="1"><stop stop-color="#FFF0C2"/><stop offset="1" stop-color="#FFCB6B"/></linearGradient><radialGradient id="ck4" cy=".7"><stop stop-color="#FFF6C9"/><stop offset=".6" stop-color="#FFC93C"/><stop offset="1" stop-color="#FF8A3C"/></radialGradient></defs><ellipse cx="60" cy="122" rx="56" ry="6" fill="#1E1B4B" opacity=".2"/><ellipse cx="60" cy="118" rx="56" ry="7" fill="#FFF"/>${[38, 60, 82].map((x, n) => `<rect x="${x - 3.5}" y="${n === 1 ? 20 : 26}" width="7" height="24" rx="3" fill="${['#5CC8FF', '#B9A2FF', '#7BE0B0'][n]}"/><path d="M${x} ${n === 1 ? 2 : 8}Q${x + 8} ${n === 1 ? 13 : 19} ${x} ${n === 1 ? 18 : 24}Q${x - 8} ${n === 1 ? 13 : 19} ${x} ${n === 1 ? 2 : 8}Z" fill="url(#ck4)"/>`).join('')}<path d="M26 50Q26 42 60 42T94 50V78H26Z" fill="url(#ck1)"/><path d="M26 50Q26 42 60 42T94 50V58Q90 68 84 60Q78 52 72 62Q66 72 60 62Q54 54 48 62Q42 70 36 61Q30 56 26 60Z" fill="url(#ck2)"/><path d="M12 82Q12 73 60 73T108 82V116Q108 121 60 121T12 116Z" fill="url(#ck3)"/><path d="M12 82Q12 73 60 73T108 82V91Q103 101 96 92Q89 84 82 94Q75 104 68 93Q60 84 52 94Q45 103 38 93Q31 85 24 94Q17 100 12 92Z" fill="url(#ck2)"/>${[[34, 80], [60, 78], [86, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#E11D48"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.5" fill="#FFF" opacity=".8"/>`).join('')}</svg>`;
const SOLID = 'min-height:50px;padding:8px 16px;border-radius:999px;border:0;background:#FFC93C;color:#132038;font:inherit;font-weight:700;font-size:1.05rem;cursor:pointer;';
const LINE = 'min-height:48px;padding:8px 16px;border-radius:999px;border:2px solid #FFFFFF;background:rgba(15,23,42,0.35);color:#FFFFFF;font:inherit;font-weight:600;cursor:pointer;';

const active = (ctx) => (ctx.trusted ? data : null);
const person = (ctx, id) => ctx.getState().profiles.find((p) => p.id === id);
const celebrants = (ctx) => (active(ctx)?.today || []).map((id) => person(ctx, id)).filter((p) => p?.isVerified);
const roomOf = (ctx, p) => (Number(p.roomId) ? ctx.roomCode(p.roomId) : 'ยังหาห้องอยู่');
const nameOf = (ctx, id) => {
  if (id === 'staff') return 'กรรมการรุ่น';
  const p = person(ctx, id);
  return p ? `${p.nickname} (${roomOf(ctx, p)})` : 'เพื่อน';
};
const wishesTo = (id) => (data?.wishes || []).filter((w) => w.to === id);
const canDrop = (ctx, w) => w.own || w.to === ctx.me.id || ctx.committee;
const unseen = (ctx) => (ctx.me.id === 'guest' ? [] : wishesTo(ctx.me.id).filter((w) => !seen.includes(w.id)));

function pals(people) {
  const cast = people.slice(0, 2).map((p) => avatarOf(p.photoNowUrl));
  const spare = AVATARS.filter((a) => ['cat', 'bear', 'dance', 'rabbit'].includes(a.id) && !cast.includes(a));
  while (cast.length < 2) cast.push(null);
  return cast.map((a) => `<div class="bd-pal">${avatarStageSvg(a || spare.shift())}</div>`);
}

function stage(ctx) {
  const people = celebrants(ctx);
  if (!people.length) return '';
  const { esc } = ctx;
  const [left, right] = pals(people);
  return `<style>${CSS}</style>
    <section id="bdayStage" class="${song ? 'sing' : ''}" aria-label="วันเกิดเพื่อนวันนี้" style="background:linear-gradient(135deg,#BE185D 0%,#7C3AED 60%,#1D4ED8 100%);color:#FFFFFF;border-radius:22px;margin:0 0 16px;padding:14px;box-shadow:0 10px 28px rgba(18,51,112,0.25);overflow:hidden;">
      <h2 style="margin:0 0 10px;font-size:1.3rem;line-height:1.3;color:#FFFFFF;">🎂 วันนี้วันเกิดเพื่อน!</h2>
      ${people
        .map((p) => {
          const me = p.id === ctx.me.id;
          const n = wishesTo(p.id).length;
          const sent = wishesTo(p.id).some((w) => w.own);
          const photo = realPhoto(p.photoNowUrl) || p.photoThenUrl;
          return `<div style="background:#FFFFFF;color:#132038;border-radius:18px;padding:12px;margin:0 0 10px;">
            <div style="display:flex;align-items:center;gap:12px;">
              ${photo ? `<img src="${esc(photo)}" alt="รูปของ ${esc(p.nickname)}" style="flex:0 0 auto;width:72px;height:96px;object-fit:contain;border-radius:12px;background:#F3F5FA;" />` : ''}
              <div style="min-width:0;overflow-wrap:anywhere;"><strong style="font-size:1.2rem;color:#B51D1D;">${me ? 'สุขสันต์วันเกิดค่ะ ' : ''}${esc(p.nickname)}</strong> (${esc(roomOf(ctx, p))})
                <div style="font-size:1.05rem;">${me ? 'ขอให้มีความสุข สุขภาพแข็งแรงตลอดปีนะคะ' : 'มาร่วมอวยพรให้เพื่อนกัน'}</div></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
              ${me || sent ? '' : `<button type="button" data-bday-wish="${esc(p.id)}" style="${SOLID}flex:1 1 auto;">🎁 อวยพรเพื่อน</button>`}
              ${n ? `<button type="button" data-bday-read="${esc(p.id)}" style="${SOLID}flex:1 1 auto;background:#EEF2FB;">💌 อ่านคำอวยพร ${n}</button>` : ''}
            </div>
            ${sent ? '<p style="margin:8px 0 0;color:#14533E;font-weight:600;">✅ คุณอวยพรแล้ว</p>' : ''}
          </div>`;
        })
        .join('')}
      <div style="display:flex;justify-content:space-around;align-items:flex-end;margin:22px 0 12px;">${left}${CAKE}${right}</div>
      <button type="button" id="bdaySong" style="${LINE}width:100%;">${song ? '⏹ หยุดเพลง' : '🎵 ให้การ์ตูนร้องเพลง'}</button>
    </section>`;
}

/** เปิดแอพหลังวันเกิดผ่านไปแล้ว คำอวยพรยังรออยู่ 14 วัน */
function inbox(ctx) {
  const n = active(ctx) && !celebrants(ctx).some((p) => p.id === ctx.me.id) ? unseen(ctx).length : 0;
  return n
    ? `<section aria-label="คำอวยพรวันเกิดของคุณ" style="background:#FFFFFF;color:#132038;border:3px solid #BE185D;border-radius:20px;padding:14px 16px;margin:0 0 14px;">
        <h2 style="margin:0 0 10px;font-size:1.2rem;color:#9D174D;">🎂 เพื่อน ${n} คนอวยพรวันเกิดคุณ</h2>
        <button type="button" class="btn btn-primary" data-bday-read="${ctx.esc(ctx.me.id)}">💌 อ่านคำอวยพร</button></section>`
    : '';
}

const stageHtml = (ctx) => inbox(ctx) + stage(ctx);
const inviteHtml = (ctx) =>
  active(ctx)?.canSet && !data.mine && !hidden
    ? `<section aria-label="ชวนใส่วันเกิด" class="card" style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 14px;padding:12px 14px;">
        <span style="flex:1 1 200px;"><strong>🎂 อยากให้เพื่อนอวยพรวันเกิดไหมคะ</strong><br/>ใส่แค่วันกับเดือน ไม่ต้องบอกปี</span>
        <button type="button" class="btn btn-primary btn-sm" id="bdayOpen">ใส่วันเกิด</button>
        <button type="button" class="btn btn-outline btn-sm" id="bdayHide">ไม่เป็นไร</button></section>`
    : '';

export const renderBirthdayStage = (ctx) => `<div id="bdaySlot">${stageHtml(ctx)}</div>`;
export const renderBirthdayInvite = (ctx) => `<div id="bdayInvite">${inviteHtml(ctx)}</div>`;

/** วาดเฉพาะช่องวันเกิด ไม่วาดทั้งหน้าใหม่ */
function redraw(makeCtx) {
  const slot = document.getElementById('bdaySlot');
  if (!slot) return;
  slot.innerHTML = stageHtml(makeCtx());
  document.getElementById('bdayInvite').innerHTML = inviteHtml(makeCtx());
  wire(makeCtx);
}

function wire(makeCtx) {
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
  };
  document.querySelectorAll('[data-bday-wish]').forEach((b) => (b.onclick = () => openWish(makeCtx, b.dataset.bdayWish)));
  document.querySelectorAll('[data-bday-read]').forEach((b) => (b.onclick = () => openWishes(makeCtx, b.dataset.bdayRead)));
  on('bdaySong', () => {
    if (song) return stopSong();
    playSong();
    scatter('🎉', window.innerWidth / 2, window.innerHeight / 2);
  });
  on('bdayOpen', () => openMyBirthday(makeCtx));
  on('bdayHide', () => {
    hidden = true;
    write(HIDE_KEY, '1');
    redraw(makeCtx);
    makeCtx().toast('ใส่ทีหลังได้ โดยแตะชื่อของคุณที่มุมบน');
  });
}

export function bindBirthday(makeCtx) {
  wire(makeCtx);
  if (!makeCtx().trusted) return;
  const meId = makeCtx().me.id;
  if (IS_DEMO ? data : dataFor === meId && Date.now() - loadedAt < FRESH && loadedDay === dayKey()) return;
  loadedAt = Date.now();
  loadedDay = dayKey();
  dataFor = meId;
  call({}, meId).then(() => redraw(makeCtx), () => {}); // เซิร์ฟเวอร์ยังไม่พร้อม: ไม่แสดงอะไรเลย
}

/** ส่งคำสั่งจากหน้าต่าง กันกดซ้ำ และบอกเหตุผลเมื่อไม่สำเร็จ */
async function send(makeCtx, body, buttons) {
  buttons.forEach((b) => (b.disabled = true));
  try {
    await call(body, makeCtx().me.id);
    redraw(makeCtx);
    return true;
  } catch (err) {
    buttons.forEach((b) => (b.disabled = false));
    makeCtx().toast(ERRORS[err.message] || 'ยังส่งไม่ได้ กรุณาลองใหม่อีกครั้งค่ะ');
    return false;
  }
}

function openWish(makeCtx, id) {
  const ctx = makeCtx();
  const p = person(ctx, id);
  if (!p) return;
  const { esc } = ctx;
  ctx.openModal(`
    <h3 style="margin-bottom:4px;">🎁 อวยพร “${esc(p.nickname)}”</h3>
    <p style="margin:0 0 8px;font-weight:600;">แตะข้อความเพื่อส่งได้เลย</p>
    <div style="display:flex;flex-direction:column;gap:10px;">
      ${READY.map((t, i) => `<button type="button" class="btn btn-outline" data-bday-quick="${i}" style="text-align:left;justify-content:flex-start;white-space:normal;min-height:52px;">${esc(t)}</button>`).join('')}
    </div>
    <form id="bdayForm" style="margin-top:14px;">
      <label for="bdayText" style="font-weight:600;">หรือพิมพ์เอง</label>
      <textarea class="input" id="bdayText" rows="2" maxlength="200" required style="margin:6px 0 10px;"></textarea>
      <button type="submit" class="btn btn-primary" style="width:100%;">ส่งคำอวยพร</button>
    </form>
    <p style="margin:10px 0 0;font-size:0.9rem;">เพื่อนที่กรรมการยืนยันแล้วอ่านคำอวยพรได้ ระบบลบให้เองใน 14 วัน</p>
    <button type="button" class="btn btn-outline btn-sm" id="bdayClose" style="margin-top:12px;">ปิด</button>`);
  const buttons = [...document.querySelectorAll('#modalRoot button')].filter((b) => b.id !== 'bdayClose');
  const go = async (text) => {
    if (!text || !(await send(makeCtx, { p_act: 'wish', p_to: id, p_text: text }, buttons))) return;
    ctx.closeModal();
    ctx.toast(`ส่งคำอวยพรถึง “${p.nickname}” แล้วค่ะ 🎂`);
    scatter('🎂', window.innerWidth / 2, window.innerHeight / 2);
  };
  document.getElementById('bdayClose').onclick = ctx.closeModal;
  document.querySelectorAll('[data-bday-quick]').forEach((b) => (b.onclick = () => go(READY[Number(b.dataset.bdayQuick)])));
  document.getElementById('bdayForm').onsubmit = (e) => {
    e.preventDefault();
    go(document.getElementById('bdayText').value.trim());
  };
}

function openWishes(makeCtx, id) {
  const ctx = makeCtx();
  const p = person(ctx, id);
  if (!p) return;
  const { esc } = ctx;
  const list = wishesTo(id);
  if (id === ctx.me.id) {
    seen = list.map((w) => w.id);
    write(SEEN_KEY, JSON.stringify(seen));
  }
  ctx.openModal(`
    <h3 style="margin-bottom:8px;">💌 คำอวยพรถึง “${esc(p.nickname)}”</h3>
    <div style="max-height:60dvh;overflow-y:auto;">
      ${list
        .map(
          (w) => `<div style="padding:10px 0;border-top:1px solid #D9E2F2;overflow-wrap:anywhere;"><strong>${esc(nameOf(ctx, w.from))}</strong><br/><span style="font-size:1.1rem;">${esc(w.text)}</span>
          ${canDrop(ctx, w) ? `<br/><button type="button" class="btn btn-outline btn-sm" data-bday-drop="${w.id}" style="margin-top:6px;color:#B3261E;">🗑️ ลบ</button>` : ''}</div>`
        )
        .join('') || '<p>ยังไม่มีคำอวยพร</p>'}
    </div>
    <button type="button" class="btn btn-outline" id="bdayClose" style="width:100%;margin-top:12px;">ปิด</button>`);
  document.getElementById('bdayClose').onclick = () => {
    ctx.closeModal();
    redraw(makeCtx);
  };
  document.querySelectorAll('[data-bday-drop]').forEach((b) => {
    b.onclick = async () => {
      // กันแตะพลาด: ต้องแตะยืนยันอีกครั้ง
      if (!b.dataset.sure) {
        b.dataset.sure = '1';
        b.textContent = '🗑️ แตะอีกครั้งเพื่อลบ';
        return;
      }
      if (await send(makeCtx, { p_act: 'unwish', p_wish: Number(b.dataset.bdayDrop) }, [b])) openWishes(makeCtx, id);
    };
  });
}

/** หน้าต่างใส่ แก้ หรือลบวันเกิดของตัวเอง */
export async function openMyBirthday(makeCtx) {
  const ctx = makeCtx();
  if (!data || (!IS_DEMO && dataFor !== ctx.me.id)) {
    try {
      await call({}, ctx.me.id);
      dataFor = ctx.me.id;
    } catch (err) {
      return ctx.toast(ERRORS[err.message] || 'ยังเปิดไม่ได้ กรุณาลองใหม่อีกครั้งค่ะ');
    }
  }
  if (!data.canSet) return ctx.toast(ERRORS.who);
  const mine = data.mine;
  const options = (n, picked, text) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}" ${picked === i + 1 ? 'selected' : ''}>${text(i)}</option>`).join('');
  ctx.openModal(`
    <h3 style="margin-bottom:4px;">🎂 วันเกิดของฉัน</h3>
    <p style="margin:0 0 12px;">ถึงวันเกิด การ์ตูนจะร้องเพลงให้ และเพื่อนส่งคำอวยพรได้</p>
    <form id="bdayMine">
      <div style="display:flex;gap:10px;">
        <label style="flex:1;font-weight:600;">วันที่<select class="input" id="bdayD" required style="margin-top:6px;"><option value="">เลือก</option>${options(31, mine?.day, (i) => i + 1)}</select></label>
        <label style="flex:2;font-weight:600;">เดือน<select class="input" id="bdayM" required style="margin-top:6px;"><option value="">เลือก</option>${options(12, mine?.month, (i) => MONTHS[i])}</select></label>
      </div>
      <div style="padding:12px;border-radius:12px;background:#E4F5EE;color:#14533E;margin:14px 0;">🔒 <strong>ไม่ต้องบอกปีเกิด</strong> เพื่อนที่กรรมการยืนยันแล้วจะเห็นเฉพาะเมื่อถึงวันเกิดเท่านั้น ไม่มีรายชื่อวันเกิดล่วงหน้าให้ใครดู และคุณลบได้ทุกเมื่อ</div>
      <button type="submit" class="btn btn-primary" style="width:100%;">บันทึกวันเกิด</button>
    </form>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;">
      ${mine ? '<button type="button" class="btn btn-outline" id="bdayClear" style="color:#B3261E;">🗑️ ลบวันเกิดของฉัน</button>' : ''}
      <button type="button" class="btn btn-outline" id="bdayClose">ปิด</button>
    </div>`);
  const d = document.getElementById('bdayD');
  const m = document.getElementById('bdayM');
  const fit = () => {
    const max = DAYS_IN[Number(m.value) - 1] || 31;
    [...d.options].forEach((o) => (o.hidden = o.disabled = Number(o.value) > max));
    if (Number(d.value) > max) d.value = '';
  };
  m.onchange = fit;
  fit();
  document.getElementById('bdayClose').onclick = ctx.closeModal;
  const buttons = [...document.querySelectorAll('#bdayMine button, #bdayClear')];
  document.getElementById('bdayMine').onsubmit = async (e) => {
    e.preventDefault();
    if (!(await send(makeCtx, { p_act: 'set', p_day: Number(d.value), p_month: Number(m.value) }, buttons))) return;
    ctx.closeModal();
    ctx.toast(`บันทึกวันเกิด ${dateText(data.mine)} แล้วค่ะ 🎂`);
  };
  const clear = document.getElementById('bdayClear');
  if (clear)
    clear.onclick = async () => {
      if (!(await send(makeCtx, { p_act: 'clear' }, buttons))) return;
      ctx.closeModal();
      ctx.toast('ลบวันเกิดออกจากระบบแล้วค่ะ');
    };
}
