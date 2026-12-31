/**
 * ฉ.ส. 35 — การ์ด "เพลงประกอบแอพ" ในหน้าจัดการ: เลือกเพลงสำเร็จรูป อัปโหลดไฟล์ หรือปิดเพลงทั้งแอพ
 * เซิร์ฟเวอร์รับคำสั่งจากรหัสกรรมการเท่านั้น (supabase/music.sql)
 */
import { IS_DEMO } from './store.js';
import { TUNES, seasonTune } from './tunes.js';
import { currentPick, decodeSong, keepDemoFile, loadSong, musicCall, previewSong, setPick, stopPreview } from './music.js';

const MAX_MB = 3;
const MAX_MINUTES = 6;
const MAX_FILES = 5;
const ERRORS = {
  committee: 'ใช้ได้เฉพาะเครื่องที่ใส่รหัสกรรมการค่ะ',
  code: 'รหัสใช้ไม่ได้แล้ว กรุณาใส่รหัสกรรมการใหม่ค่ะ',
  blocked: 'ใส่รหัสผิดหลายครั้ง กรุณารอ 15 นาทีค่ะ',
  too_big: `ไฟล์ใหญ่เกิน ${MAX_MB} MB ค่ะ`,
  audio: 'เปิดไฟล์นี้เป็นเพลงไม่ได้ ใช้ไฟล์ MP3 หรือ M4A ค่ะ',
  long: `เพลงยาวเกิน ${MAX_MINUTES} นาทีค่ะ`,
  full: `เก็บได้ ${MAX_FILES} เพลง ลบเพลงเก่าก่อนนะคะ`,
  gone: 'เพลงนี้ถูกลบไปแล้วค่ะ'
};
const say = (err) => ERRORS[err?.message] || 'เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งค่ะ';

// เก็บนอกหน้า เพราะหน้าจัดการถูกวาดใหม่ทุกครั้งที่มีข้อมูลเข้า
let files = null;
let chosen = null;
let upload = null; // { bytes, title, note }
let busy = false;
let hearing = '';

const ROW = 'display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 10px;border-radius:12px;margin-bottom:6px;';
const listen = (key) => `<button type="button" class="btn btn-outline btn-sm" data-music-play="${key}" style="flex:0 0 auto;min-height:44px;">${hearing === key ? '⏹ หยุด' : '▶ ฟัง'}</button>`;

function body(esc) {
  const now = currentPick();
  const mark = chosen ?? now;
  const row = (key, label, note = '', extra = '') => `
    <div style="${ROW}border:2px solid ${mark === key ? '#D62828' : 'var(--border)'};background:${mark === key ? 'var(--coral-soft)' : 'var(--cream)'};color:var(--ink);">
      <label style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;min-height:44px;margin:0;cursor:pointer;">
        <input type="radio" name="musicPick" value="${key}" ${mark === key ? 'checked' : ''} style="width:22px;height:22px;flex:0 0 auto;" />
        <span style="min-width:0;overflow-wrap:anywhere;"><strong>${label}</strong>${now === key ? ' <span style="color:#1F7A5C;font-weight:700;">ใช้อยู่ ✓</span>' : ''}${note ? `<br/><small>${note}</small>` : ''}</span>
      </label>${extra}
    </div>`;
  const season = TUNES.find((t) => t.id === seasonTune());
  return `
    <h3 style="margin-bottom:6px;">🎵 เพลงประกอบแอพ</h3>
    <p style="font-size:0.9rem;">เลือกเพลงที่เพื่อนทุกคนได้ยินเบา ๆ เมื่อเปิดแอพ เพื่อนแต่ละคนปิดเองได้ที่ปุ่ม 🎵 ด้านบน</p>
    ${row('auto', '⭐ อัตโนมัติตามเทศกาล', `ตอนนี้คือ ${season.name} ปีใหม่ใช้ถึง 15 ม.ค.`, listen('auto'))}
    ${TUNES.map((t) => row(t.id, `${t.icon} ${t.name}`, '', listen(t.id))).join('')}
    ${(files || [])
      .map((f) => row(`file:${f.id}`, `🎧 ${esc(f.title)}`, `${(f.bytes / 1048576).toFixed(1)} MB`, `${listen(`file:${f.id}`)}<button type="button" class="btn btn-outline btn-sm" data-music-delete="${f.id}" aria-label="ลบเพลง ${esc(f.title)}" style="flex:0 0 auto;min-height:44px;">🗑️</button>`))
      .join('')}
    ${row('off', '🔇 ปิดเพลงทั้งแอพ', 'ไม่มีใครได้ยินเพลง และปุ่ม 🎵 จะหายไป')}
    <button type="button" class="btn btn-primary" id="musicSave" style="width:100%;margin:4px 0 14px;" ${busy || mark === now ? 'disabled' : ''}>${busy ? 'กำลังบันทึก...' : 'ใช้เพลงนี้กับทุกคน'}</button>
    <div style="border-top:1px solid var(--border);padding-top:12px;">
      <label for="musicFile"><strong>⬆️ เพิ่มเพลงจากเครื่อง</strong></label>
      <p style="font-size:0.9rem;margin:2px 0 8px;">MP3 หรือ M4A ไม่เกิน ${MAX_MB} MB และ ${MAX_MINUTES} นาที เก็บได้ ${MAX_FILES} เพลง<br/>⚠️ ใช้เฉพาะเพลงที่คุณมีสิทธิ์ใช้ เช่น เพลงที่ร้องหรือแต่งเอง หรือเพลงที่เจ้าของอนุญาต</p>
      <input type="file" id="musicFile" class="input" accept="audio/mpeg,audio/mp4,audio/x-m4a,.mp3,.m4a" style="padding:8px;" />
      <div id="musicNote" role="status" style="min-height:1.5em;margin:6px 0;font-weight:600;">${esc(upload?.note || '')}</div>
      ${
        upload?.bytes
          ? `<label for="musicTitle">ชื่อเพลงที่จะแสดง</label><input class="input" id="musicTitle" maxlength="60" value="${esc(upload.title)}" />
             <div style="display:flex;gap:8px;margin-top:8px;">${listen('new')}<button type="button" class="btn btn-primary" id="musicUpload" style="flex:1;" ${busy ? 'disabled' : ''}>${busy ? 'กำลังอัปโหลด...' : 'เพิ่มเข้ารายการ'}</button></div>`
          : ''
      }
    </div>`;
}

export const renderMusicCard = (esc) => `<div class="card" id="musicCard" style="margin:0;">${body(esc)}</div>`;

export function bindMusicCard({ esc, toast }) {
  const card = document.getElementById('musicCard');
  if (!card) return;
  const draw = () => {
    const el = document.getElementById('musicCard');
    if (!el) return;
    el.innerHTML = body(esc);
    bindMusicCard({ esc, toast });
  };
  const send = async (fn) => {
    busy = true;
    draw();
    try {
      await fn();
    } catch (err) {
      toast(say(err));
    }
    busy = false;
    draw();
  };
  const take = (out) => {
    files = out.files || files || [];
    setPick(out.pick);
  };

  if (!files) {
    files = [];
    if (!IS_DEMO) musicCall('now').then(take).then(draw).catch(() => (files = null));
  }

  card.querySelectorAll('[name="musicPick"]').forEach((r) => {
    r.onchange = () => {
      chosen = r.value;
      draw();
    };
  });
  card.querySelectorAll('[data-music-play]').forEach((b) => {
    b.onclick = () => {
      const key = b.dataset.musicPlay;
      if (hearing === key) return stopPreview();
      const load = () => (key === 'new' ? decodeSong(upload.bytes) : loadSong(key === 'auto' ? seasonTune() : key));
      previewSong(load, () => {
        hearing = '';
        draw();
      }).catch((err) => toast(say(err)));
      hearing = key;
      draw();
    };
  });
  card.querySelectorAll('[data-music-delete]').forEach((b) => {
    b.onclick = () => {
      if (b.dataset.sure !== '1') {
        b.dataset.sure = '1';
        b.textContent = 'แตะอีกครั้งเพื่อลบ';
        return;
      }
      const id = b.dataset.musicDelete;
      stopPreview();
      if (chosen === `file:${id}`) chosen = null;
      send(async () => {
        take(IS_DEMO ? { files: files.filter((f) => String(f.id) !== id), pick: currentPick() === `file:${id}` ? 'auto' : currentPick() } : await musicCall('set', { p_act: 'delete', p_value: id }));
        toast('ลบเพลงแล้ว');
      });
    };
  });
  document.getElementById('musicSave').onclick = () => {
    const value = chosen;
    stopPreview();
    send(async () => {
      take(IS_DEMO ? { pick: value } : await musicCall('set', { p_act: 'pick', p_value: value }));
      chosen = null;
      toast(value === 'off' ? '🔇 ปิดเพลงทั้งแอพแล้ว' : '🎵 เปลี่ยนเพลงแล้ว เพื่อนจะได้ยินเมื่อเปิดแอพครั้งถัดไป');
    });
  };
  document.getElementById('musicFile').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    stopPreview();
    upload = { note: 'กำลังตรวจไฟล์...' };
    draw();
    try {
      if (f.size > MAX_MB * 1048576) throw new Error('too_big');
      const bytes = await f.arrayBuffer();
      const song = await decodeSong(bytes).catch(() => {
        throw new Error('audio');
      });
      if (song.duration > MAX_MINUTES * 60) throw new Error('long');
      const min = Math.floor(song.duration / 60);
      upload = { bytes, title: f.name.replace(/\.\w+$/, '').slice(0, 60), note: `ใช้ได้ ✓ ${(f.size / 1048576).toFixed(1)} MB ยาว ${min}:${String(Math.floor(song.duration % 60)).padStart(2, '0')} นาที` };
    } catch (err) {
      upload = { note: say(err) };
    }
    draw();
  };
  const title = document.getElementById('musicTitle');
  if (title) title.oninput = () => (upload.title = title.value);
  const go = document.getElementById('musicUpload');
  if (go)
    go.onclick = () => {
      stopPreview();
      send(async () => {
        const { bytes } = upload;
        const name = upload.title.trim() || 'เพลงของรุ่น';
        if (files.length >= MAX_FILES) throw new Error('full');
        let id = Date.now();
        if (IS_DEMO) {
          keepDemoFile(String(id), bytes);
          files = [...files, { id, title: name, bytes: bytes.byteLength }];
        } else {
          let text = '';
          const u = new Uint8Array(bytes);
          for (let i = 0; i < u.length; i += 32768) text += String.fromCharCode(...u.subarray(i, i + 32768));
          const out = await musicCall('set', { p_act: 'add', p_title: name, p_data: btoa(text) });
          take(out);
          id = out.id;
        }
        upload = { note: 'เพิ่มแล้ว ✓ กด “ใช้เพลงนี้กับทุกคน” เพื่อเริ่มใช้' };
        chosen = `file:${id}`;
      });
    };
}
