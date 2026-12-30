/**
 * ฉ.ส. 35 — หน้า "เพลงรุ่นเรา"
 * เก็บเป็นโพลหนึ่งหัวข้อ (SONG_POLL_ID) เพราะฐานข้อมูลอนุญาตให้เพื่อนโหวตและเสนอตัวเลือกในโพลได้อยู่แล้ว
 * รหัสตัวเลือก = song-<รหัสเพลง Spotify> จึงเสนอเพลงซ้ำไม่ได้ และไม่ต้องเชื่อลิงก์ที่เพื่อนส่งมา
 */
export const SONG_POLL_ID = 'poll-songs';
export const SONGS_PER_PERSON = 5;
// เพลย์ลิสต์ทางการของ Spotify ชื่อ "เพลงฮิตยุค 90"
export const HITS_PLAYLIST = { path: 'playlist/37i9dQZF1DX99IunJeNBDi', title: 'เพลงฮิตยุค 90' };

const song = (trackId, label, detail, genre) => ({ id: `song-${trackId}`, label, detail, genre, photoUrl: '', videoUrl: '', proposedBy: '', votes: [] });
const THAI = 'ไทยยุคเรา';
const INTER = 'สากลยุค 90';
const NOW = 'ร่วมสมัย';

export const SONG_POLL = {
  id: SONG_POLL_ID,
  category: '🎵 เพลงรุ่นเรา',
  question: 'อยากได้ยินเพลงไหนในงานเลี้ยงรุ่น ฉ.ส. 35?',
  opensAt: '2026-12-30T08:00',
  closesAt: '2027-02-28T23:59',
  manualClosed: false,
  allowSuggestions: true,
  options: [
    song('7gp8rGsHCEayINuomHTMlx', 'คู่กัด', 'เบิร์ด ธงไชย', THAI),
    song('5GU2bRkg1XqzO8LivLRyqa', 'บูมเมอแรง', 'เบิร์ด ธงไชย', THAI),
    song('0r9Wuot1Osup8VBRRNaPOm', 'พลิกล็อค', 'คริสติน่า อากีล่าร์', THAI),
    song('0yAeNm5SfZWr646Z0U7H2L', 'ฝากเลี้ยง', 'เจ เจตริน', THAI),
    song('0xLsnZzuBdzTrds6oNhb1S', 'หมากเกมนี้', 'อินคา', THAI),
    song('6GRnVGZ04G6fCxJ2ZTUF0E', 'ยินดีไม่มีปัญหา', 'อัสนี–วสันต์', THAI),
    song('3Yhgj8PXoy4mMYVZxYaJO1', 'ไม่เป็นไรเลย', 'นูโว', THAI),
    song('2oLfc0hoVgEFTTpfrfMq3s', 'รักปอนปอน', 'ไมโคร', THAI),
    song('7ekeF2oBGwPyjRCPsUmnGJ', 'ก่อน', 'โมเดิร์นด็อก', THAI),
    song('3Qlnq50cvx8ZNH5NTAlJxU', 'โอ๊ะ...โอ๊ย', 'ทาทา ยัง', THAI),
    song('4eHbdreAnSOrDDsFfc4Fpm', 'I Will Always Love You', 'Whitney Houston', INTER),
    song('6N8ShpVeac1xfs04TYZvOr', 'More Than Words', 'Extreme', INTER),
    song('6tlECHUcd3fksW8TdpbT3b', '(Everything I Do) I Do It For You', 'Bryan Adams', INTER),
    song('4FCb4CUbFCMNRkI6lYc1zI', 'Hero', 'Mariah Carey', INTER),
    song('1zCiqxhampG4dcC7HEqPu5', 'I Want It That Way', 'Backstreet Boys', INTER),
    song('6X8CinBconDo3XbaNZRXxB', 'เล่าสู่กันฟัง', 'เบิร์ด ธงไชย', NOW),
    song('55pnXmUdbJk0poQNgI2lcc', 'ก้อนหินก้อนนั้น', 'โรส ศิรินทิพย์', NOW),
    song('7BTBDgKrbhv0A1vMnIELZS', 'แสงสุดท้าย', 'Bodyslam', NOW),
    song('26lzabIoVuQd6Bs2fMKaWu', 'ซ่อนกลิ่น', 'ปาล์มมี่', NOW),
    song('5kMziGZ4Ply3mnroy5Mohs', 'Perfect', 'Ed Sheeran', NOW)
  ]
};

export const hasSongPoll = (polls) => (polls || []).some((p) => p.id === SONG_POLL_ID);
export const withoutSongPoll = (polls) => (polls || []).filter((p) => p.id !== SONG_POLL_ID);

/** รหัสเพลงจากลิงก์แชร์ของ Spotify (รับทั้งข้อความที่มีลิงก์ปนอยู่) คืน '' ถ้าไม่ใช่ลิงก์เพลง */
export function parseTrackId(text) {
  const m = String(text || '').match(/(?:https:\/\/open\.spotify\.com\/(?:intl-[\w-]+\/)?track\/|spotify:track:)([A-Za-z0-9]{22})(?![A-Za-z0-9])/);
  return m ? m[1] : '';
}
export const trackIdOf = (opt) => String(opt.id).match(/^song-([A-Za-z0-9]{22})$/)?.[1] || '';

export const songLink = (opt) =>
  trackIdOf(opt)
    ? `https://open.spotify.com/track/${trackIdOf(opt)}`
    : `https://open.spotify.com/search/${encodeURIComponent(`${opt.label} ${opt.detail || ''}`.trim())}`;

const frame = (path, height) => {
  const f = document.createElement('iframe');
  f.src = `https://open.spotify.com/embed/${path}`;
  f.title = 'เครื่องเล่นเพลง Spotify';
  f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  f.style.cssText = `display:block;width:100%;height:${height}px;border:0;border-radius:12px;`;
  return f;
};

export function showTrackPreview(box, trackId) {
  box.replaceChildren(...(trackId ? [frame(`track/${trackId}`, 80)] : []));
}

/** แถบเครื่องเล่นอยู่นอก #appMain เพลงจึงไม่หยุดเมื่อเปลี่ยนหน้าหรือเมื่อมีข้อมูลใหม่เข้ามา */
export function openPlayer(path, title) {
  closePlayer();
  const nav = document.querySelector('.bottom-nav');
  const navTop = nav && nav.offsetHeight ? window.innerHeight - nav.getBoundingClientRect().top : 0;
  const dock = document.createElement('section');
  dock.id = 'songDock';
  dock.setAttribute('aria-label', 'เครื่องเล่นเพลง');
  // ใส่สไตล์ในตัว เผื่อเครื่องยังค้างไฟล์ CSS เก่า และอยู่ใต้หน้าต่างป๊อปอัป (z-index 100 ขึ้นไป)
  dock.style.cssText = `position:fixed;left:10px;right:10px;bottom:${navTop + 8}px;z-index:65;max-width:560px;margin:0 auto;padding:8px 10px 10px;border-radius:16px;background:#123370;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);`;
  const head = document.createElement('div');
  head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:0.86rem;font-weight:600;';
  const name = document.createElement('span');
  name.textContent = `🎵 ${title} — แตะ ▶ ด้านล่างเพื่อเล่น`;
  const close = document.createElement('button');
  close.type = 'button';
  close.id = 'songDockClose';
  close.textContent = '✕ ปิด';
  close.style.cssText = 'flex:0 0 auto;min-height:40px;padding:4px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.6);background:transparent;color:#fff;font:inherit;cursor:pointer;';
  close.onclick = closePlayer;
  head.append(name, close);
  dock.append(head, frame(path, 80));
  document.body.append(dock);
  document.body.style.paddingBottom = `${navTop + dock.offsetHeight + 28}px`;
}

export function closePlayer() {
  document.getElementById('songDock')?.remove();
  document.body.style.paddingBottom = '';
}
