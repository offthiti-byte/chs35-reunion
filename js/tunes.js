/**
 * ฉ.ส. 35 — ทำนองเพลงประกอบ เรียบเรียงและสร้างเสียงในเครื่องเอง ไม่ต้องดาวน์โหลดไฟล์
 * ปีใหม่ = ทำนองพื้นบ้านสกอตแลนด์ Auld Lang Syne (สามัคคีชุมนุม) ซึ่งเป็นสมบัติสาธารณะ เพลงอื่นแต่งขึ้นใหม่
 * โน้ต: ชื่อโน้ต:จำนวนจังหวะ, - คือหยุด  คอร์ด: ห้องละ 4 จังหวะ ใช้ / แบ่งครึ่งห้อง
 */
export const TUNES = [
  {
    id: 'newyear', name: 'สามัคคีชุมนุม ฉบับปีใหม่', icon: '🎆', bpm: 138, bells: true, pickup: 'C4:1',
    melody: `F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1
             C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3 D5:1
             C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 D5:1 C5:1.5 A4:.5 A4:1 C5:1 D5:3 F5:1
             C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3 C4:1`,
    chords: 'F C F Bb F C Bb/C F F C F Bb F C Bb/C F'
  },
  {
    id: 'happy', name: 'วิ่งเล่นหลังเลิกเรียน', icon: '🎈', bpm: 126,
    melody: `E5:.5 G5:.5 E5:.5 C5:.5 D5:1 G4:1 E5:.5 G5:.5 E5:.5 D5:.5 C5:2 A4:.5 C5:.5 A4:.5 F4:.5 G4:1 C5:1 D5:.5 E5:.5 D5:.5 B4:.5 G4:1 -:1
             E5:.5 G5:.5 E5:.5 C5:.5 D5:1 G4:1 E5:.5 G5:.5 E5:.5 D5:.5 C5:2 A4:.5 B4:.5 C5:.5 D5:.5 E5:1 C5:1 D5:1 B4:1 C5:1 -:1`,
    chords: 'C/G C/Am F/C G C/G C/Am F/C G/C'
  },
  {
    id: 'disco', name: 'ดิสโก้หน้าห้อง', icon: '🪩', bpm: 118, beat: true,
    melody: `A4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 -:.5 A4:.5 C5:.5 D5:.5 E5:2 F5:.5 E5:.5 D5:1 C5:.5 D5:.5 A4:1 G4:.5 A4:.5 B4:.5 D5:.5 E5:2
             A4:.5 C5:.5 E5:1 G5:.5 E5:.5 D5:1 -:.5 C5:.5 D5:.5 E5:.5 A4:2 F4:.5 A4:.5 C5:1 D5:.5 C5:.5 A4:1 G4:.5 B4:.5 D5:.5 B4:.5 A4:2`,
    chords: 'Am C F G Am C F G/Am'
  },
  {
    id: 'breeze', name: 'ลมเย็นใต้ต้นจามจุรี', icon: '🍃', bpm: 92,
    melody: `G4:1 B4:.5 D5:1.5 B4:1 C5:1 B4:.5 A4:2.5 G4:1 A4:.5 B4:1.5 E5:1 D5:4
             E5:1 D5:.5 B4:1.5 G4:1 A4:1 B4:.5 C5:1.5 E4:1 D4:1 G4:.5 A4:1.5 B4:1 G4:4`,
    chords: 'G Am Em D Em C G/D G'
  }
];

const RATE = 22050;
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (n) => 12 * (Number(n.at(-1)) + 1) + STEP[n[0]] + (n[1] === 'b' ? -1 : 0);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const chordNotes = (c) => {
  const root = midi(`${c.replace('m', '')}3`);
  return [root, root + (c.endsWith('m') ? 3 : 4), root + 7];
};

/** วันที่ 1 ธ.ค. ถึง 15 ม.ค. (เวลาไทย) ใช้เพลงปีใหม่ นอกนั้นใช้เพลงสดใสประจำวัน */
export function seasonTune(now = Date.now()) {
  const d = new Date(now + 7 * 3600000);
  const md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  return md >= 1201 || md <= 115 ? 'newyear' : 'happy';
}

/** สร้างเสียงทั้งเพลงเป็นก้อนเดียวที่วนต่อกันสนิท (เล่นสองรอบ รอบสองเพิ่มเสียงประสาน) */
export async function renderTune(id) {
  const tune = TUNES.find((t) => t.id === id) || TUNES[1];
  const beat = 60 / tune.bpm;
  const notes = tune.melody.trim().split(/\s+/).map((x) => x.split(':'));
  const bars = tune.chords.split(' ').map((b) => (b.includes('/') ? b.split('/') : [b, b]));
  const beats = bars.length * 4;
  const loop = beats * 2 * beat;
  const full = new Float32Array(Math.ceil((loop + 1.5) * RATE));
  // เสียงที่ซ้ำกันคำนวณครั้งเดียว มือถือรุ่นเก่าจะได้ไม่หน่วง
  const made = new Map();
  const put = (t, key, make) => {
    if (!made.has(key)) made.set(key, make());
    const wave = made.get(key);
    const from = Math.round(t * RATE);
    const n = Math.min(wave.length, full.length - from);
    for (let i = 0; i < n; i++) full[from + i] += wave[i];
  };
  const shape = (len, vol, value) => {
    const wave = new Float32Array(Math.round(len * RATE));
    const fall = Math.log(vol / 0.0008) / len / RATE;
    for (let i = 0; i < wave.length; i++) wave[i] = vol * Math.min(1, i / 170) * Math.exp(-fall * i) * value(i);
    return wave;
  };
  const tone = (t, m, len, vol, type = 'sine') =>
    put(t, `${m}|${len}|${vol}|${type}`, () => {
      const w = (2 * Math.PI * hz(m)) / RATE;
      return shape(len, vol, type === 'sine' ? (i) => Math.sin(w * i) : (i) => 0.81 * (Math.sin(w * i) - Math.sin(3 * w * i) / 9 + Math.sin(5 * w * i) / 25));
    });
  /** เสียงเขย่า (สูง) และเสียงตบมือ (ทุ้มกว่า) */
  const hiss = (t, len, vol, bright) =>
    put(t, `hiss|${len}|${vol}|${bright}`, () => {
      let last = 0;
      return shape(len, vol, () => {
        const x = Math.random() * 2 - 1;
        const y = bright ? x - last : (x + last * 2) / 3;
        last = bright ? x : y;
        return y * (bright ? 0.5 : 1);
      });
    });
  for (let pass = 0; pass < 2; pass++) {
    let at = pass * beats * beat;
    for (const [n, d] of notes) {
      const len = Number(d) * beat;
      if (n !== '-') {
        const m = midi(n) + 12;
        // ระนาดเหล็ก: เสียงหลักกับเสียงใสด้านบน
        tone(at, m, Math.max(0.5, len * 1.3), 0.34);
        tone(at, m + 24, 0.18, 0.06);
        tone(at, m - 12, Math.max(0.35, len), 0.12, 'triangle');
        if (pass && Number(d) >= 1) tone(at + beat / 2, m + 12, 0.4, 0.07);
      }
      at += len;
    }
    for (const [b, bar] of bars.entries()) {
      await new Promise((r) => setTimeout(r)); // แบ่งงานเป็นห้อง ๆ จอจะได้ไม่ค้าง
      for (let q = 0; q < 4; q++) {
        const t = (pass * beats + b * 4 + q) * beat;
        const [root, third, fifth] = chordNotes(bar[q < 2 ? 0 : 1]);
        if (tune.beat || q % 2 === 0) tone(t, (q === 2 && bar[0] === bar[1] ? fifth - 12 : root) - 12 + (root < 50 ? 12 : 0), beat * 0.9, 0.3, 'triangle');
        [root + 12, third + 12, fifth].forEach((m, k) => tone(t + beat / 2 + k * 0.012, m, 0.28, 0.085, 'triangle'));
        hiss(t + beat / 2, 0.05, 0.05, true);
        if (q % 2) hiss(t, 0.11, 0.16, false);
        if (tune.beat) tone(t, 33, 0.16, 0.45);
        if (tune.bells) [0, 0.5].forEach((h) => [100, 105].forEach((m) => tone(t + h * beat, m, 0.09, h ? 0.018 : 0.03)));
      }
    }
  }
  const size = Math.round(loop * RATE);
  const samples = full.slice(0, size);
  for (let i = size; i < full.length; i++) samples[i - size] += full[i]; // หางเสียงท้ายเพลงซ้อนต้นรอบถัดไป
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < size; i++) samples[i] *= 0.9 / peak;
  const buffer = new AudioBuffer({ length: size, numberOfChannels: 1, sampleRate: RATE });
  buffer.copyToChannel(samples, 0);
  return buffer;
}
