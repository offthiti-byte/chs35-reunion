/**
 * ลูกเล่นการเคลื่อนไหวของแอพ ใช้เฉพาะ transform กับ opacity เพื่อไม่ให้เครื่องช้า
 * ทุกอย่างเป็นของตกแต่ง: ถ้าเครื่องไม่รองรับ หรือตั้งค่าลดการเคลื่อนไหว หน้าเว็บแสดงครบตามปกติ
 */
const calm = () => !window.IntersectionObserver || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const RISE = '.card,.tile,.stat-tile,.section-head,.yb-card,.room-cute-card,.story-polaroid,.swipe-wrapper,.quick-tiles,.invite,.fold';
let watcher = null;
let entering = 0;

function countUp(el) {
  const end = Number(el.dataset.countup);
  if (!end) return;
  const from = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - from) / 800);
    el.textContent = Math.round(end * (1 - (1 - t) ** 3)).toLocaleString('th-TH');
    if (t < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** เรียกตอนเปลี่ยนหน้าเท่านั้น การซิงก์ข้อมูลเบื้องหลังจะไม่ทำให้หน้ากระพริบ */
export function enterPage(main) {
  watcher?.disconnect();
  if (!main || calm()) return;
  main.classList.remove('page-in');
  void main.offsetWidth;
  main.classList.add('page-in');
  clearTimeout(entering);
  entering = setTimeout(() => main.classList.remove('page-in'), 1300);

  watcher = new IntersectionObserver(
    (entries) => {
      for (const { target: el, isIntersecting, boundingClientRect: box } of entries) {
        if (isIntersecting) {
          watcher.unobserve(el);
          if (el.dataset.countup) countUp(el);
          if (!el.classList.contains('wait-in')) continue;
          el.classList.replace('wait-in', 'rise-in');
          setTimeout(() => el.classList.remove('rise-in'), 1300);
        } else if (el.dataset.countup) continue;
        else if (box.top > 0 && !el.closest('.swipe-track')) el.classList.add('wait-in');
        else el.classList.remove('wait-in'); // เลื่อนผ่านเร็วจนข้ามไป ให้แสดงไว้เลย
      }
    },
    { rootMargin: '0px 0px -5% 0px' }
  );
  main.querySelectorAll(`${RISE},[data-countup]`).forEach((el) => watcher.observe(el));
}

/** แถบเมนูล่าง: แสงใต้ไอคอนเลื่อนไปหาเมนูที่เลือก */
export function moveNavGlow(tab) {
  const nav = document.querySelector('.bottom-nav');
  const tabs = [...(nav?.querySelectorAll('[data-tab]') || [])];
  nav?.style.setProperty('--at', String(Math.max(0, tabs.findIndex((b) => b.dataset.tab === tab))));
}

/** ตัวเลขนับถอยหลัง ขยับเฉพาะตอนเลขเปลี่ยน */
export function setDigits(el, text) {
  if (!el || el.textContent === text) return;
  const first = el.textContent === '--';
  el.textContent = text;
  if (!first && !calm()) el.animate?.([{ transform: 'translateY(-45%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
}

function ripple(e) {
  const btn = e.target.closest?.('.btn');
  if (!btn || btn.disabled || calm()) return;
  const box = btn.getBoundingClientRect();
  const size = Math.max(box.width, box.height) * 2;
  const dot = document.createElement('span');
  // ขนาดและตำแหน่งอยู่ในตัวเอง ไม่พึ่ง css
  dot.style.cssText = `position:absolute;pointer-events:none;border-radius:50%;background:currentColor;opacity:0;width:${size}px;height:${size}px;left:${e.clientX - box.left - size / 2}px;top:${e.clientY - box.top - size / 2}px;`;
  if (getComputedStyle(btn).overflow !== 'hidden') return;
  btn.appendChild(dot);
  const run = dot.animate([{ transform: 'scale(0)', opacity: 0.22 }, { transform: 'scale(1)', opacity: 0 }], { duration: 520, easing: 'ease-out' });
  run.onfinish = run.oncancel = () => dot.remove();
}

/** บัตรรุ่นเอียงตามนิ้วหรือเมาส์ */
function tilt(e) {
  const card = e.target.closest?.('.member-card');
  document.querySelectorAll('.member-card.held').forEach((c) => c !== card && c.classList.remove('held'));
  if (!card || calm()) return;
  const box = card.getBoundingClientRect();
  card.classList.add('held');
  card.style.setProperty('--ry', `${(((e.clientX - box.left) / box.width - 0.5) * 9).toFixed(1)}deg`);
  card.style.setProperty('--rx', `${((0.5 - (e.clientY - box.top) / box.height) * 9).toFixed(1)}deg`);
}

export function initMotion() {
  document.addEventListener('pointerdown', ripple, { passive: true });
  document.addEventListener('pointermove', tilt, { passive: true });
  const drop = () => document.querySelectorAll('.member-card.held').forEach((c) => c.classList.remove('held'));
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => document.addEventListener(n, drop, { passive: true }));
}
