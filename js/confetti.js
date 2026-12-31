/** พลุกระดาษเต็มจอ ใช้ตอนกดยืนยันไปร่วมงานและตอนฉลอง ขยับด้วย transform/opacity เท่านั้น แล้วลบตัวเองออก */
const COLORS = ['#F43F5E', '#FACC15', '#38BDF8', '#34D399', '#A78BFA', '#FB923C', '#FFFFFF'];

export function confetti(pieces = 90) {
  if (!document.body.animate || document.hidden || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  document.getElementById('confetti')?.remove();
  const sky = document.createElement('div');
  sky.id = 'confetti';
  sky.setAttribute('aria-hidden', 'true');
  sky.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:190;';
  document.body.appendChild(sky);
  const w = sky.clientWidth;
  const h = sky.clientHeight;
  for (let i = 0; i < pieces; i++) {
    const left = i % 2 === 0; // ยิงจากมุมล่างซ้ายและขวาสลับกัน
    const el = document.createElement('i');
    const long = 8 + Math.random() * 8;
    el.style.cssText = `position:absolute;left:${left ? -12 : w}px;top:${h * 0.82}px;width:${long}px;height:${i % 3 ? long * 0.5 : long}px;border-radius:${i % 3 ? 2 : 50}${i % 3 ? 'px' : '%'};background:${COLORS[i % COLORS.length]};opacity:0;`;
    sky.appendChild(el);
    const x = (left ? 1 : -1) * w * (0.12 + Math.random() * 0.85);
    const up = -h * (0.35 + Math.random() * 0.45);
    const spin = (Math.random() - 0.5) * 1400;
    const sway = (Math.random() - 0.5) * 90;
    el.animate(
      [
        { transform: 'translate(0,0) rotate(0)', opacity: 1, easing: 'cubic-bezier(.12,.75,.35,1)' },
        { transform: `translate(${x * 0.85}px,${up}px) rotate(${spin * 0.5}deg) rotateX(220deg)`, opacity: 1, offset: 0.32, easing: 'cubic-bezier(.45,.05,.75,.6)' },
        { transform: `translate(${x + sway}px,${h * 0.28}px) rotate(${spin}deg) rotateX(900deg)`, opacity: 0.9 }
      ],
      { duration: 2600 + Math.random() * 1400, delay: Math.random() * 260, fill: 'backwards' }
    );
  }
  setTimeout(() => sky.remove(), 4400);
}
