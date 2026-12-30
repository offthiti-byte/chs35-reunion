/**
 * ฉ.ส. 35 — เพลงประกอบแอพ: เริ่มเบา ๆ เมื่อแตะจอครั้งแรก (มือถือห้ามมีเสียงก่อนแตะ) ปิดเปิดได้ที่ปุ่ม 🎵 บนหัวแอพ
 * หยุดเองเมื่อเปิด Spotify, คลิปสาธิต, เสียงทักทายของประธานรุ่น หรือพับแอพ แล้วเล่นต่อเมื่อสิ่งนั้นจบ
 */
import { renderTune, seasonTune } from './tunes.js';

const KEY = 'chs35_music';
const VOLUME = 0.2;
const OTHER_SOUND = 'iframe[src*="open.spotify.com"], #inlineDemoIframe[src], #gateRoot > *';

let ctx = null;
let gain = null;
let source = null;
let loading = null;
let touched = false;
let toast = () => {};
const holds = new Set();

const wanted = () => localStorage.getItem(KEY) !== 'off';

const quiet = () => document.hidden || holds.size > 0 || Boolean(document.querySelector(OTHER_SOUND));

function paint() {
  const b = document.getElementById('musicBtn');
  if (!b) return;
  b.textContent = wanted() ? '🎵' : '🔇';
  b.style.background = wanted() ? '#FFC93C' : 'rgba(255,255,255,.14)';
  b.setAttribute('aria-pressed', String(wanted()));
  b.setAttribute('aria-label', wanted() ? 'เพลงประกอบเปิดอยู่ แตะเพื่อปิด' : 'เพลงประกอบปิดอยู่ แตะเพื่อเปิด');
  b.title = b.getAttribute('aria-label');
}

/** ปรับให้ตรงกับที่ควรเป็นตอนนี้ เรียกซ้ำได้เสมอ */
async function sync() {
  const play = touched && wanted() && !quiet();
  if (!play) {
    if (ctx?.state === 'running') {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.value = 0;
      ctx.suspend();
    }
    return;
  }
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx();
    gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
  }
  // ต้องเรียก resume ภายในจังหวะที่แตะ ไม่อย่างนั้น iPhone จะไม่ยอมให้มีเสียง
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  if (!source) {
    loading ||= renderTune(seasonTune());
    let buffer;
    try {
      buffer = await loading;
    } catch {
      loading = null;
      return;
    }
    if (!source) {
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.start();
    }
    if (!wanted() || quiet()) return sync();
  }
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 1.5);
}

/** ให้เพลงหลบเสียงอื่น เช่น เสียงทักทายของประธานรุ่น */
export function holdMusic(who, on) {
  if (on) holds.add(who);
  else holds.delete(who);
  sync();
}

export function initMusic(showToast) {
  toast = showToast;
  const tools = document.querySelector('.header-tools');
  if (!tools || document.getElementById('musicBtn')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'musicBtn';
  b.style.cssText = 'flex:0 0 auto;width:44px;height:44px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.14);color:#fff;font-size:1.25rem;line-height:1;cursor:pointer;';
  b.onclick = () => {
    localStorage.setItem(KEY, wanted() ? 'off' : 'on');
    touched = true;
    paint();
    toast(wanted() ? '🎵 เปิดเพลงประกอบแล้ว' : '🔇 ปิดเพลงประกอบแล้ว แตะปุ่มเดิมเพื่อเปิดอีกครั้ง');
    sync();
  };
  tools.before(b);
  paint();
  // แตะครั้งแรกที่ไหนก็ได้ ยกเว้นปุ่มเพลงซึ่งจัดการเอง
  const first = (e) => {
    if (e.target.closest?.('#musicBtn')) return;
    touched = true;
    sync();
    if (ctx?.state === 'running' || !wanted()) document.removeEventListener('click', first, true);
  };
  document.addEventListener('click', first, true);
  document.addEventListener('visibilitychange', sync);
  // เครื่องเล่น Spotify และคลิปสาธิตถูกใส่หรือถอดจากหน้าโดยไฟล์อื่น จึงเฝ้าดูแทนการแก้ทุกจุด
  let was = quiet();
  new MutationObserver(() => {
    const now = quiet();
    if (now !== was) sync();
    was = now;
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
}
