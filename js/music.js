/**
 * ฉ.ส. 35 — เพลงประกอบแอพ: เริ่มเบา ๆ เมื่อแตะจอครั้งแรก (มือถือห้ามมีเสียงก่อนแตะ) ปิดเปิดได้ที่ปุ่ม 🎵 บนหัวแอพ
 * กรรมการเลือกเพลงได้จากหน้า "จัดการ" (js/music-admin.js, supabase/music.sql) ถ้ายังไม่ได้เลือกใช้เพลงตามเทศกาล
 * หยุดเองเมื่อเปิด Spotify, คลิปสาธิต, เสียงทักทายของประธานรุ่น หรือพับแอพ แล้วเล่นต่อเมื่อสิ่งนั้นจบ
 */
import { IS_DEMO, access, loadCloudConfig } from './store.js';
import { TUNES, renderTune, seasonTune } from './tunes.js';

const KEY = 'chs35_music';
const VOLUME = 0.2;
const OTHER_SOUND = 'iframe[src*="open.spotify.com"], #inlineDemoIframe[src], #gateRoot > *';

let ctx = null;
let gain = null;
let source = null;
let playing = ''; // เพลงที่อยู่ใน source
let pick = localStorage.getItem('chs35_music_pick') || 'auto';
let asked = 0;
let touched = false;
let toast = () => {};
const holds = new Set();

const wanted = () => localStorage.getItem(KEY) !== 'off';

/** รหัสเพลงที่ต้องเล่นจริง คืน '' เมื่อกรรมการปิดเพลงทั้งแอพ */
const songOf = (p) => (p === 'off' ? '' : p.startsWith('file:') || TUNES.some((t) => t.id === p) ? p : seasonTune());

const quiet = () => !songOf(pick) || document.hidden || holds.size > 0 || Boolean(document.querySelector(OTHER_SOUND));

function paint() {
  const b = document.getElementById('musicBtn');
  if (!b) return;
  b.style.visibility = songOf(pick) ? '' : 'hidden';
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
  const song = songOf(pick);
  if (playing !== song) {
    let buffer;
    try {
      buffer = await loadSong(song);
    } catch {
      if (song === seasonTune()) return;
      buffer = await loadSong(seasonTune()); // โหลดไฟล์ไม่ได้ ใช้เพลงในเครื่องแทน
    }
    if (songOf(pick) !== song) return sync();
    if (playing !== song) {
      source?.stop();
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.start();
      playing = song;
    }
    if (!wanted() || quiet()) return sync();
  }
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 1.5);
}

export async function musicCall(name, body = {}) {
  const cfg = loadCloudConfig();
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/chs35_music_${name}`, {
    method: 'POST',
    headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_code: access.code, p_device: access.device, ...body })
  });
  const out = res.ok ? await res.json() : null;
  if (!out?.ok) throw new Error(out?.error || `server ${res.status}`);
  return out;
}

/** แปลงไฟล์เพลงเป็นเสียงช่องเดียวคุณภาพพอฟังเบา ๆ เพื่อไม่ให้กินหน่วยความจำมือถือ และปรับให้ดังพอ ๆ กันทุกเพลง */
export async function decodeSong(bytes) {
  let raw;
  try {
    raw = await new OfflineAudioContext(1, 1, 22050).decodeAudioData(bytes.slice(0));
  } catch {
    const spare = new (window.AudioContext || window.webkitAudioContext)(); // Safari รุ่นเก่า
    raw = await spare.decodeAudioData(bytes.slice(0)).finally(() => spare.close());
  }
  const out = new AudioBuffer({ length: raw.length, numberOfChannels: 1, sampleRate: raw.sampleRate });
  const mix = out.getChannelData(0);
  for (let c = 0; c < raw.numberOfChannels; c++) {
    const from = raw.getChannelData(c);
    for (let i = 0; i < mix.length; i++) mix[i] += from[i] / raw.numberOfChannels;
  }
  let sum = 0;
  let peak = 0.001;
  for (const v of mix) {
    sum += v * v;
    peak = Math.max(peak, Math.abs(v));
  }
  const level = Math.min(0.12 / Math.max(0.001, Math.sqrt(sum / mix.length)), 0.95 / peak);
  for (let i = 0; i < mix.length; i++) mix[i] *= level;
  return out;
}

const demoFiles = new Map();
export const keepDemoFile = (id, bytes) => demoFiles.set(id, bytes);

/** โหลดไฟล์จากเซิร์ฟเวอร์ครั้งเดียว แล้วเก็บในเครื่อง (sw.js เว้นแคชชื่อนี้ไว้ตอนอัปเดตแอพ) */
async function fileBytes(id) {
  if (demoFiles.has(id)) return demoFiles.get(id);
  const store = await globalThis.caches?.open('chs35-music').catch(() => null);
  const key = `./music/${id}`;
  const kept = await store?.match(key);
  if (kept) return kept.arrayBuffer();
  const out = await musicCall('file', { p_id: Number(id) });
  const bytes = Uint8Array.from(atob(out.data), (c) => c.charCodeAt(0));
  if (store) {
    for (const old of await store.keys()) await store.delete(old);
    await store.put(key, new Response(bytes)).catch(() => {});
  }
  return bytes.buffer;
}

let last = { song: '', job: null };
export function loadSong(song) {
  if (last.song !== song) {
    const job = song.startsWith('file:') ? fileBytes(song.slice(5)).then(decodeSong) : renderTune(song);
    last = { song, job };
    job.catch(() => {
      if (last.job === job) last = { song: '', job: null };
    });
  }
  return last.job;
}

export const currentPick = () => pick;
export function setPick(next) {
  pick = next;
  localStorage.setItem('chs35_music_pick', pick);
  paint();
  sync();
}

/** ถามเซิร์ฟเวอร์ว่ากรรมการเลือกเพลงไหน ไม่ถี่กว่าทุก 10 นาที */
async function askPick() {
  if (IS_DEMO || !access.code || document.hidden || Date.now() - asked < 600000) return;
  asked = Date.now();
  try {
    const { pick: next } = await musicCall('now');
    if (next !== pick) setPick(next);
  } catch {}
}

let sample = null;
/** ฟังตัวอย่างในหน้าจัดการ เพลงประกอบหลบให้จนกว่าจะหยุดฟัง */
export async function previewSong(load, onEnd) {
  stopPreview();
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const c = new Ctx();
  const mine = (sample = { c, onEnd });
  c.resume().catch(() => {});
  holdMusic('preview', true);
  try {
    const buffer = await load();
    if (sample !== mine) return;
    const s = c.createBufferSource();
    const g = c.createGain();
    g.gain.value = VOLUME * 1.6;
    s.buffer = buffer;
    s.connect(g).connect(c.destination);
    s.onended = () => sample === mine && stopPreview();
    s.start();
  } catch (err) {
    if (sample === mine) stopPreview();
    throw err;
  }
}
export function stopPreview() {
  if (!sample) return;
  const { c, onEnd } = sample;
  sample = null;
  c.close().catch(() => {});
  holdMusic('preview', false);
  onEnd?.();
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
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPreview();
    askPick();
    sync();
  });
  askPick();
  // เครื่องเล่น Spotify และคลิปสาธิตถูกใส่หรือถอดจากหน้าโดยไฟล์อื่น จึงเฝ้าดูแทนการแก้ทุกจุด
  let was = quiet();
  new MutationObserver(() => {
    if (sample && !document.getElementById('musicCard')) stopPreview();
    if (!asked) askPick();
    const now = quiet();
    if (now !== was) sync();
    was = now;
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
}
