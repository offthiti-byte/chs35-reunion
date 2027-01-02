/**
 * ฉ.ส. 35 — 🎱 สุ่มเลขมงคล & จำลองความน่าจะเป็นงวดถัดไป (เพื่อความบันเทิง 100%)
 *
 * หลักคณิตศาสตร์ที่ซื่อสัตย์:
 * - การออกรางวัลจริงเป็นเหตุการณ์อิสระ (independent uniform random) สถิติในอดีตไม่สามารถทำนายอนาคตได้จริง
 * - โหมด "ถ่วงน้ำหนักสถิติ (Laplace Smoothing)" คำนวณความถี่จริงของแต่ละหลัก (0–9)
 *   จากงวดที่คุณบันทึกเอง (หรือชุดข้อมูลจำลองตัวอย่างที่ระบุชัดเจน) เพื่อให้เพื่อนดูกราฟและเล่นสนุกๆ กัน
 */

const HIST_KEY = 'chs35_lotto_hist_v1';
const DEMO_SAMPLE = [
  '12', '47', '83', '09', '56', '28', '74', '91', '35', '60', '18', '42',
  '79', '05', '33', '68', '94', '21', '52', '87', '14', '63', '29', '70'
];

const loadHist = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(HIST_KEY) || 'null');
    if (Array.isArray(raw)) return raw.filter((x) => /^\d{2,6}$/.test(x));
  } catch {}
  return [];
};
const saveHist = (list) => {
  try { localStorage.setItem(HIST_KEY, JSON.stringify(list.slice(-120))); } catch {}
};

function nextDrawDateThai() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  let target;
  if (d < 1 || (d === 1 && now.getHours() < 16)) target = new Date(y, m, 1);
  else if (d < 16 || (d === 16 && now.getHours() < 16)) target = new Date(y, m, 16);
  else target = new Date(y, m + 1, 1);
  return target.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** สร้างการแจกแจงความน่าจะเป็นของเลข 0–9 จากงวดที่ผ่านมา + Laplace Smoothing (alpha) */
function digitWeights(history, mode, alpha = 1) {
  const counts = Array(10).fill(0);
  if (history.length > 0) {
    for (const num of history) {
      for (const ch of String(num).slice(-2)) counts[Number(ch)] += 1;
    }
  }
  const weights = counts.map((c) => {
    if (mode === 'uniform' || history.length === 0) return 1;
    if (mode === 'hot') return c + alpha;
    // cold: ให้น้ำหนักเลขที่ออกน้อยกว่าเล็กน้อย
    const maxC = Math.max(...counts);
    return (maxC - c) + alpha;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  const probs = weights.map((w) => w / total);
  return { counts, weights, probs };
}

function weightedPickDigit(probs) {
  let r = Math.random();
  for (let i = 0; i < 10; i++) {
    r -= probs[i];
    if (r <= 0) return i;
  }
  return 9;
}

function generateNumber(digits, probs) {
  let out = '';
  for (let i = 0; i < digits; i++) out += String(weightedPickDigit(probs));
  return out;
}

const CSS = `
.lt-hero{background:linear-gradient(145deg,#111827 0%,#1E3A8A 100%);color:#FFF;border:2.5px solid #111;border-radius:18px;padding:14px 12px;text-align:center;box-shadow:4px 4px 0 #FF2E63}
.lt-balls{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:6px 0 4px}
.lt-ball{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#FEF08A,#F59E0B);color:#111;border:2px solid #111;font-family:'Space Grotesk','Mitr',sans-serif;font-weight:800;font-size:1.15rem;box-shadow:2px 2px 0 rgba(0,0,0,.45)}
.lt-ball.sm{width:32px;height:32px;font-size:1rem;background:radial-gradient(circle at 30% 30%,#C6F135,#65A30D)}
.lt-ball.sky{width:32px;height:32px;font-size:1rem;background:radial-gradient(circle at 30% 30%,#BAE6FD,#0284C7);color:#0F172A}
.lt-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.lt-sub{background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.28);border-radius:14px;padding:8px 6px}
.lt-bars{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;align-items:end;height:78px;padding:8px 6px 4px;background:#FFFDF5;border:2px solid #111;border-radius:14px;margin-top:8px}
.lt-bar-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:2px}
.lt-bar{width:100%;min-height:4px;border-radius:4px 4px 0 0;border:1px solid #111;background:#70D6FF}
.lt-bar.hot{background:#FF70A6}
.lt-bar.cold{background:#C6F135}
.lt-lbl{font-family:'Space Grotesk',sans-serif;font-size:.7rem;font-weight:800;color:#111;line-height:1}
.lt-cnt{font-size:.6rem;font-weight:700;color:#555;line-height:1}
`;
function ensureCss() {
  if (!document.getElementById('lottoFunCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="lottoFunCss">${CSS}</style>`);
  }
}

export function openLottoFunModal(ctx) {
  ensureCss();
  let mode = 'hot'; // 'hot' | 'cold' | 'uniform'
  let hist = loadHist();
  let usingSample = false;
  if (!hist.length) {
    hist = [...DEMO_SAMPLE];
    usingSample = true;
  }
  const drawDate = nextDrawDateThai();

  let dist = digitWeights(hist, mode);
  let pick2 = generateNumber(2, dist.probs);
  let pick3 = generateNumber(3, dist.probs);
  let pick6 = generateNumber(6, dist.probs);

  const roll = () => {
    dist = digitWeights(hist, mode);
    pick2 = generateNumber(2, dist.probs);
    pick3 = generateNumber(3, dist.probs);
    pick6 = generateNumber(6, dist.probs);
    paint();
  };

  const paint = () => {
    const maxW = Math.max(...dist.counts, 1);
    const maxC = Math.max(...dist.counts);
    const minC = Math.min(...dist.counts);
    const hotDigits = dist.counts.map((c, d) => ({ d, c })).sort((a, b) => b.c - a.c).slice(0, 3).map((x) => x.d);
    const coldDigits = dist.counts.map((c, d) => ({ d, c })).sort((a, b) => a.c - b.c).slice(0, 3).map((x) => x.d);
    const modeLabel = mode === 'hot' ? 'ถ่วงน้ำหนักเลขออกบ่อย (Laplace)' : mode === 'cold' ? 'ถ่วงน้ำหนักเลขออกน้อย (สวนกระแส)' : 'สุ่มอิสระเท่ากันทุกหลัก (Uniform)';
    const shareText = `🎱 เลขมงคลจำลองงวด ${drawDate} (เพื่อความบันเทิง ฉ.ส. 35)\nโหมด: ${modeLabel}\n2 ตัวท้าย: ${pick2}\n3 ตัวท้าย: ${pick3}\n6 ตัว: ${pick6}\n*เป็นเกมสุ่มเพื่อความสนุก ไม่รับประกันผลค่ะ\n${location.origin}${location.pathname}?openExternalBrowser=1`;

    ctx.openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <h3 style="margin:0;">🎱 เลขมงคล &amp; สถิติงวดหน้า</h3>
        <button type="button" class="icon-circle-btn" id="ltClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
      </div>
      <div style="font-size:.82rem;font-weight:700;color:var(--ink-muted);margin-bottom:6px;text-align:center;">งวดถัดไปโดยประมาณ: <strong style="color:var(--navy);">${ctx.esc(drawDate)}</strong></div>

      <div class="lt-hero">
        <div style="font-size:.76rem;opacity:.88;font-weight:700;">รางวัลจำลอง 6 ตัว</div>
        <div class="lt-balls" id="ltBall6">${[...pick6].map((d) => `<span class="lt-ball">${d}</span>`).join('')}</div>
        <div class="lt-row">
          <div class="lt-sub">
            <div style="font-size:.74rem;opacity:.9;font-weight:700;">2 ตัวท้าย</div>
            <div class="lt-balls" id="ltBall2">${[...pick2].map((d) => `<span class="lt-ball sm">${d}</span>`).join('')}</div>
          </div>
          <div class="lt-sub">
            <div style="font-size:.74rem;opacity:.9;font-weight:700;">3 ตัวท้าย</div>
            <div class="lt-balls" id="ltBall3">${[...pick3].map((d) => `<span class="lt-ball sky">${d}</span>`).join('')}</div>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px;">
        <button type="button" class="btn btn-sm ${mode === 'hot' ? 'btn-primary' : 'btn-outline'}" data-lt-mode="hot" style="font-size:.78rem;padding:6px 4px;">🔥 ออกบ่อย</button>
        <button type="button" class="btn btn-sm ${mode === 'cold' ? 'btn-primary' : 'btn-outline'}" data-lt-mode="cold" style="font-size:.78rem;padding:6px 4px;">❄️ ออกน้อย</button>
        <button type="button" class="btn btn-sm ${mode === 'uniform' ? 'btn-primary' : 'btn-outline'}" data-lt-mode="uniform" style="font-size:.78rem;padding:6px 4px;">🎲 สุ่มเท่ากัน</button>
      </div>

      <div style="margin-top:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:.78rem;font-weight:700;">
          <span>📊 ความถี่เลข 0–9 (${hist.length} งวด${usingSample ? ' • ข้อมูลจำลองตัวอย่าง' : ''})</span>
        </div>
        <div class="lt-bars" aria-label="กราฟความถี่ตัวเลข 0 ถึง 9">
          ${dist.counts.map((c, d) => {
            const pct = Math.max(8, Math.round((c / maxW) * 100));
            const cls = mode !== 'uniform' && c === maxC && maxC > minC ? ' hot' : mode !== 'uniform' && c === minC && maxC > minC ? ' cold' : '';
            return `<div class="lt-bar-col"><span class="lt-cnt">${c}</span><div class="lt-bar${cls}" style="height:${pct}%;"></div><span class="lt-lbl">${d}</span></div>`;
          }).join('')}
        </div>
        <div style="margin-top:6px;font-size:.78rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;color:var(--ink-muted);">
          <span>🔥 เด่น: <strong>${hotDigits.join(', ')}</strong></span>
          <span>❄️ น้อย: <strong>${coldDigits.join(', ')}</strong></span>
        </div>
      </div>

      <details style="margin-top:10px;padding:8px 10px;border-radius:12px;background:var(--cream);border:1.5px solid var(--border);font-size:.82rem;">
        <summary style="cursor:pointer;font-weight:700;">➕ ป้อนสถิติงวดที่ผ่านมาเอง (${usingSample ? 'ตอนนี้ใช้ชุดจำลอง 24 งวด' : `บันทึกไว้ ${hist.length} งวด`})</summary>
        <p style="margin:6px 0;">วางเลขท้าย 2 ตัว คั่นด้วยเว้นวรรคหรือลูกน้ำ เช่น <code>12 47 83 09</code></p>
        <textarea id="ltHistInput" class="input" rows="2" placeholder="เช่น 12 47 83 09 56"></textarea>
        <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="ltHistSave">บันทึกและคำนวณใหม่</button>
          <button type="button" class="btn btn-outline btn-sm" id="ltHistReset">ใช้ชุดจำลอง 24 งวด</button>
        </div>
      </details>

      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
        <button type="button" class="btn btn-primary" id="ltRoll" style="flex:1 1 140px;">🔄 สุ่มชุดใหม่งวดนี้</button>
        <a class="btn btn-line" href="https://line.me/R/share?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener" style="flex:1 1 140px;">💬 แชร์เข้า LINE</a>
      </div>
      <p style="margin:9px 0 0;font-size:.73rem;color:var(--ink-muted);text-align:center;line-height:1.4;">
        *ทางคณิตศาสตร์ การออกรางวัลจริงเป็นการสุ่มอิสระทุกรอบ (โอกาสเท่ากัน 1/100, 1/1,000, 1/1,000,000)<br/>
        สถิติที่ผ่านมาไม่สามารถทำนายผลจริงได้ • เกมนี้สร้างเพื่อความบันเทิง ไม่สนับสนุนการพนันค่ะ
      </p>
    `);

    document.getElementById('ltClose').onclick = ctx.closeModal;
    document.getElementById('ltRoll').onclick = roll;
    document.querySelectorAll('[data-lt-mode]').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.ltMode;
        roll();
      };
    });
    const saveBtn = document.getElementById('ltHistSave');
    if (saveBtn) {
      saveBtn.onclick = () => {
        const parsed = (document.getElementById('ltHistInput').value || '').match(/\d{2,6}/g) || [];
        if (!parsed.length) return ctx.toast('กรุณาใส่เลข 2 หลักอย่างน้อย 1 ชุดค่ะ');
        hist = parsed.slice(-120);
        usingSample = false;
        if (mode === 'uniform') mode = 'hot';
        saveHist(hist);
        ctx.toast(`บันทึก ${hist.length} งวดและคำนวณความน่าจะเป็นใหม่แล้วค่ะ`);
        roll();
      };
    }
    const resetBtn = document.getElementById('ltHistReset');
    if (resetBtn) {
      resetBtn.onclick = () => {
        hist = [...DEMO_SAMPLE];
        usingSample = true;
        saveHist([]);
        ctx.toast('กลับไปใช้ข้อมูลจำลองตัวอย่าง 24 งวดแล้วค่ะ');
        roll();
      };
    }
  };

  paint();
}
