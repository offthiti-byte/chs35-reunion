/**
 * ฉ.ส. 35 — 🎡 วงล้อสุ่มมหาสนุก (เอาไว้หมุนสุ่มในแชทรวมหรือตอนไลฟ์ Google Meet!)
 * เลือกโหมดได้: สุ่มห้องเปิดเวที (13 ห้อง) / กิจกรรมสนุกๆ / พิมพ์รายการเองก็ได้
 */

const PRESETS = {
  fun: [
    'ร้องเพลงยุค 90 1 ท่อน 🎤',
    'เล่าเรื่องขำๆ ตอน ม.6 😂',
    'โชว์รูปเก่าสมัยเรียน 1 ใบ 📸',
    'เลี้ยงกาแฟเพื่อน 1 แก้ว ☕',
    'ทักแชทรวมด้วยคำหวานๆ 💕',
    'รอดตัว! ได้รับเสียงปรบมือ 👏'
  ],
  rooms: [
    'ม.6.1', 'ม.6.2', 'ม.6.3', 'ม.6.4', 'ม.6.5', 'ม.6.6',
    'ม.6.7', 'ม.6.8', 'ม.6.9', 'ม.6.10', 'ม.6.11', 'ม.6.12', 'ม.ต้น'
  ]
};
const COLORS = ['#C6F135', '#FF70A6', '#70D6FF', '#FFD670', '#D8B4FE', '#86EFAC', '#FFB38A', '#93C5FD'];

function wheelSvg(items) {
  const n = items.length;
  const r = 100;
  const step = (2 * Math.PI) / n;
  const slices = items.map((label, i) => {
    const a1 = i * step - Math.PI / 2;
    const a2 = a1 + step;
    const x1 = 110 + r * Math.cos(a1);
    const y1 = 110 + r * Math.sin(a1);
    const x2 = 110 + r * Math.cos(a2);
    const y2 = 110 + r * Math.sin(a2);
    const large = step > Math.PI ? 1 : 0;
    const mid = a1 + step / 2;
    const tx = 110 + 64 * Math.cos(mid);
    const ty = 110 + 64 * Math.sin(mid);
    const rot = (mid * 180) / Math.PI;
    const short = String(label).length > 11 ? `${String(label).slice(0, 10)}…` : label;
    return `
      <path d="M110,110 L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${large},1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${COLORS[i % COLORS.length]}" stroke="#111" stroke-width="2"/>
      <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${n > 8 ? 8.5 : 9.5}" font-weight="800" fill="#111" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${short.replace(/</g, '')}</text>`;
  }).join('');
  return `<svg viewBox="0 0 220 220" style="width:100%;max-width:250px;height:auto;display:block;margin:0 auto;">${slices}<circle cx="110" cy="110" r="14" fill="#111" stroke="#FFF" stroke-width="3"/></svg>`;
}

export function openSpinWheelModal(ctx) {
  let preset = 'fun';
  let items = [...PRESETS.fun];
  let angle = 0;
  let result = '';
  let spinning = false;

  const draw = () => {
    const shareText = `🎡 วงล้อสุ่มมหาสนุก ฉ.ส. 35${result ? `\nผลที่ออก: “${result}” 🎉` : ''}\nมาหมุนสนุกๆ ด้วยกันตอนไลฟ์หรือในแอพนะ!\n${location.origin}${location.pathname}?openExternalBrowser=1`;
    const mailUrl = `mailto:?subject=${encodeURIComponent('ชวนหมุนวงล้อสุ่ม ฉ.ส. 35!')}&body=${encodeURIComponent(shareText)}`;
    ctx.openModal(`
      <div id="swRoot">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <h3 style="margin:0;">🎡 วงล้อสุ่มมหาสนุก</h3>
          <button type="button" class="icon-circle-btn" id="swClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <button type="button" class="btn btn-sm ${preset === 'fun' ? 'btn-primary' : 'btn-outline'}" data-sw-pre="fun">🎉 กิจกรรมสนุกๆ</button>
          <button type="button" class="btn btn-sm ${preset === 'rooms' ? 'btn-primary' : 'btn-outline'}" data-sw-pre="rooms">🏫 สุ่ม 13 ห้อง</button>
        </div>
        <div style="position:relative;padding:8px 0 4px;">
          <div style="position:absolute;top:0;left:50%;transform:translateX(-50%);width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-top:20px solid #FF2E63;z-index:2;filter:drop-shadow(0 2px 0 #111);"></div>
          <div id="swDisc" style="transform:rotate(${angle}deg);transition:transform 2.4s cubic-bezier(.17,.89,.24,1);">${wheelSvg(items)}</div>
        </div>
        <div id="swRes" style="margin:8px 0;padding:10px 12px;border-radius:14px;background:#FFF3B0;border:2px solid #111;color:#111;font-weight:800;font-size:.96rem;text-align:center;">
          ${result ? `🎉 ผลที่ออก: ${ctx.esc(result)}` : 'แตะปุ่ม “หมุนวงล้อ!” เพื่อสุ่มได้เลยค่ะ'}
        </div>
        <button type="button" class="btn btn-primary" id="swSpinBtn" style="width:100%;font-size:1.02rem;" ${spinning ? 'disabled' : ''}>🎡 หมุนวงล้อ!</button>
        <details style="margin-top:10px;padding:8px 10px;border-radius:12px;background:var(--cream);font-size:.82rem;">
          <summary style="cursor:pointer;font-weight:700;">✏️ แก้ไขรายการบนวงล้อเอง</summary>
          <textarea id="swItemsInp" class="input" rows="4" style="margin-top:6px;">${ctx.esc(items.join('\n'))}</textarea>
          <button type="button" class="btn btn-outline btn-sm" id="swApply" style="margin-top:6px;">อัปเดตวงล้อ</button>
        </details>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
          <a class="btn btn-line btn-sm" href="https://line.me/R/share?text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener" style="flex:1 1 120px;">💬 แชร์ใน LINE</a>
          <a class="btn btn-outline btn-sm" href="${mailUrl}" style="flex:1 1 120px;">📧 ส่งทางอีเมล</a>
        </div>
      </div>
    `);
    document.getElementById('swClose').onclick = ctx.closeModal;
    document.querySelectorAll('[data-sw-pre]').forEach((b) => {
      b.onclick = () => {
        preset = b.dataset.swPre;
        items = [...PRESETS[preset]];
        angle = 0;
        result = '';
        draw();
      };
    });
    document.getElementById('swApply').onclick = () => {
      const list = document.getElementById('swItemsInp').value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 16);
      if (list.length < 2) return ctx.toast('ใส่รายการอย่างน้อย 2 บรรทัดนะคะ');
      items = list;
      angle = 0;
      result = '';
      draw();
    };
    document.getElementById('swSpinBtn').onclick = () => {
      if (spinning) return;
      spinning = true;
      const idx = Math.floor(Math.random() * items.length);
      const step = 360 / items.length;
      const targetCenter = idx * step + step / 2;
      const turns = 5 * 360;
      angle = angle - (angle % 360) + turns + (360 - targetCenter);
      const disc = document.getElementById('swDisc');
      if (disc) disc.style.transform = `rotate(${angle}deg)`;
      document.getElementById('swSpinBtn').disabled = true;
      setTimeout(() => {
        spinning = false;
        result = items[idx];
        const resEl = document.getElementById('swRes');
        if (resEl) resEl.innerHTML = `🎉 ผลที่ออก: ${ctx.esc(result)}`;
        const btn = document.getElementById('swSpinBtn');
        if (btn) btn.disabled = false;
      }, 2450);
    };
  };

  draw();
}
