/**
 * ฉ.ส. 35 — 🔐 รหัส PIN 4 หลักส่วนตัว (แบบไม่บังคับ • ฟรี 100%)
 * - ตั้ง / เปลี่ยน / ลบได้เองใน "บัญชีของฉัน" (เก็บเป็น Salted SHA-256 Hash บน Supabase — ไม่มีใครเห็นเลขจริง)
 * - เปลี่ยนเครื่อง / เปิดใน LINE / คอม / ไอแพด → แตะชื่อเดิมแล้วใส่ PIN 4 หลัก เข้าได้ทันทีไม่ต้องรอแอดมิน!
 * - ถ้าลืม PIN → กด "ลืม PIN? ขอกรรมการยืนยันแทน" (ไม่เปิดให้กรอกอีเมลใหม่เพื่อความปลอดภัย กันสวมรอย)
 * - ใส่ผิดครบ 5 ครั้ง → ล็อกชั่วคราว 15 นาที
 */
import { IS_DEMO, access, loadCloudConfig } from './store.js';

const ERRORS = {
  code: 'รหัสผ่านรุ่นใช้ไม่ได้แล้ว กรุณาขอรหัสใหม่จากกลุ่ม LINE ห้องค่ะ',
  blocked: 'ใส่รหัสผิดหลายครั้ง กรุณารอ 15 นาทีค่ะ',
  wait: 'กรุณาให้กรรมการยืนยันบัญชีก่อนจึงจะตั้ง PIN ได้ค่ะ',
  bad_pin: 'กรุณากรอกตัวเลขให้ครบ 4 หลักค่ะ (0–9)',
  not_found: 'ไม่พบรายชื่อที่ยืนยันแล้วในระบบค่ะ',
  denied: 'ไม่สามารถใช้ PIN กับบัญชีประธานรุ่นได้ กรุณาใส่รหัสกรรมการค่ะ',
  no_pin: 'ชื่อนี้ยังไม่ได้ตั้ง PIN 4 หลัก กรุณาขอกรรมการยืนยันค่ะ',
  locked: 'ใส่ PIN ผิดครบ 5 ครั้ง ระบบล็อกชั่วคราว 15 นาที (หรือขอกรรมการยืนยันแทนได้ค่ะ)'
};
const errMsg = (e) => {
  if (e?.message === 'wrong') {
    const left = Number(e?.left);
    return Number.isFinite(left) && left > 0 ? `รหัส PIN ไม่ถูกต้อง เหลือโอกาสอีก ${left} ครั้งค่ะ` : 'รหัส PIN ไม่ถูกต้อง ลองใหม่อีกครั้งค่ะ';
  }
  return ERRORS[e?.message] || 'เชื่อมต่อระบบไม่สำเร็จ ลองใหม่อีกครั้งค่ะ';
};

async function rpc(fn, body = {}) {
  const cfg = loadCloudConfig();
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_code: access.code, p_device: access.device, ...body })
  });
  if (!res.ok) throw new Error(`server ${res.status}`);
  const out = await res.json();
  if (!out?.ok) {
    const err = new Error(out?.error || 'server');
    if (out?.left !== undefined) err.left = out.left;
    throw err;
  }
  return out;
}

let demoPin = '';
export const pinApi = IS_DEMO
  ? {
      status: async () => ({ ok: true, hasPin: Boolean(demoPin), locked: false, deviceCounts: {} }),
      set: async (pin) => {
        if (pin && !/^\d{4}$/.test(pin)) throw new Error('bad_pin');
        demoPin = pin;
        return { ok: true, hasPin: Boolean(demoPin) };
      },
      verify: async (_pid, pin) => {
        if (!demoPin) throw new Error('no_pin');
        if (pin !== demoPin) {
          const err = new Error('wrong');
          err.left = 4;
          throw err;
        }
        return { ok: true, approved: true };
      },
      adminReset: async () => { demoPin = ''; return { ok: true }; }
    }
  : {
      status: (targetId = '') => rpc('chs35_pin_status', { p_target_id: targetId }),
      set: (pin) => rpc('chs35_pin_set', { p_pin: pin }),
      verify: (profileId, pin) => rpc('chs35_pin_verify', { p_profile_id: profileId, p_pin: pin }),
      adminReset: (profileId) => rpc('chs35_pin_admin_reset', { p_profile_id: profileId })
    };

/** หน้าตั้ง / เปลี่ยน / ลบ PIN 4 หลักใน "บัญชีของฉัน" */
export async function openPinSettingsModal(ctx) {
  let hasPin = false;
  try {
    const st = await pinApi.status('');
    hasPin = Boolean(st.hasPin);
  } catch (e) {
    return ctx.toast(errMsg(e));
  }

  ctx.openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <h3 style="margin:0;">🔐 รหัส PIN 4 หลักส่วนตัว</h3>
      <button type="button" class="icon-circle-btn" id="pinClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
    </div>
    <div style="padding:11px 13px;border-radius:14px;background:${hasPin ? '#DCFCE7' : '#FFF3B0'};border:2px solid #111;color:#111;font-size:.86rem;line-height:1.5;margin-bottom:12px;">
      สถานะ: <strong>${hasPin ? '✅ ตั้ง PIN ไว้แล้ว' : 'ยังไม่ตั้ง PIN (ไม่บังคับ)'}</strong><br/>
      <strong>• ตั้ง PIN เพื่ออะไร?</strong> เวลาเปลี่ยนเครื่อง หรือเปิดจาก LINE / คอม / ไอแพด แค่เลือกชื่อเดิมแล้วใส่ PIN ก็<strong>เข้าได้เลยทันที ไม่ต้องรอแอดมินยืนยันซ้ำ!</strong><br/>
      <strong>• ไม่บังคับค่ะ:</strong> ถ้าไม่อยากตั้ง PIN ให้เปิดจาก <strong>ไอคอนหน้าจอโฮม</strong> ที่เดิมเพียงที่เดียว (ชื่อจะไม่หลุด) และถ้าเปิดเครื่องอื่นก็เลือก<strong>ชื่อเดิม</strong> แล้วทักในกลุ่ม LINE ให้กรรมการยืนยัน 1 ครั้งแทนได้ค่ะ (ห้ามสมัครซ้ำ!)
    </div>
    <form id="pinSetForm" style="display:flex;flex-direction:column;gap:10px;">
      <label style="font-weight:700;font-size:.9rem;">${hasPin ? 'ตั้ง PIN ใหม่ (ตัวเลข 4 หลัก)' : 'กรอก PIN ที่จำง่าย (ตัวเลข 4 หลัก)'}
        <input class="input" id="pinInp1" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="new-password" required placeholder="••••" style="text-align:center;font-size:1.5rem;letter-spacing:.45em;margin-top:4px;" />
      </label>
      <label style="font-weight:700;font-size:.9rem;">ยืนยัน PIN อีกครั้ง
        <input class="input" id="pinInp2" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="new-password" required placeholder="••••" style="text-align:center;font-size:1.5rem;letter-spacing:.45em;margin-top:4px;" />
      </label>
      <div id="pinErr" role="alert" style="color:#B91C1C;font-weight:700;font-size:.86rem;min-height:1.2em;"></div>
      <button type="submit" class="btn btn-primary" id="pinSaveBtn">💾 ${hasPin ? 'บันทึก PIN ใหม่' : 'เปิดใช้ PIN 4 หลัก'}</button>
    </form>
    ${hasPin ? '<button type="button" class="btn btn-outline" id="pinRemoveBtn" style="width:100%;margin-top:8px;color:#B91C1C;">🗑️ ยกเลิก / ลบ PIN ออกจากบัญชี</button>' : ''}
    <p style="margin:10px 0 0;font-size:.76rem;color:var(--ink-muted);line-height:1.45;">
      🛡️ <strong>ความปลอดภัย:</strong> ระบบเก็บเป็นรหัสเข้ารหัส (Hash) ไม่มีใครเห็นเลขจริง แม้แต่แอดมิน • หากลืม PIN สามารถเปลี่ยนใหม่จากเครื่องนี้ได้ทันที หรือบนเครื่องใหม่กด <strong>“ลืม PIN”</strong> เพื่อขอกรรมการยืนยันแทนค่ะ (ระบบยังไม่เปิดให้กรอกอีเมลใหม่เพื่อรับรหัส เพื่อกันคนอื่นสวมรอยบัญชีเพื่อน)
    </p>
  `);
  document.getElementById('pinClose').onclick = ctx.closeModal;
  const errEl = document.getElementById('pinErr');
  document.getElementById('pinSetForm').onsubmit = async (e) => {
    e.preventDefault();
    const p1 = document.getElementById('pinInp1').value.trim();
    const p2 = document.getElementById('pinInp2').value.trim();
    if (!/^\d{4}$/.test(p1)) return (errEl.textContent = 'กรุณากรอกตัวเลขให้ครบ 4 หลักค่ะ');
    if (p1 !== p2) return (errEl.textContent = 'เลข PIN ทั้งสองช่องไม่ตรงกันค่ะ');
    const btn = document.getElementById('pinSaveBtn');
    btn.disabled = true;
    errEl.textContent = '';
    try {
      await pinApi.set(p1);
      ctx.toast('ตั้งรหัส PIN 4 หลักเรียบร้อยแล้วค่ะ 🔐');
      ctx.closeModal();
    } catch (ex) {
      errEl.textContent = errMsg(ex);
      btn.disabled = false;
    }
  };
  const rmBtn = document.getElementById('pinRemoveBtn');
  if (rmBtn) rmBtn.onclick = async () => {
    rmBtn.disabled = true;
    try {
      await pinApi.set('');
      ctx.toast('ลบ PIN ออกจากบัญชีแล้วค่ะ');
      ctx.closeModal();
    } catch (ex) {
      errEl.textContent = errMsg(ex);
      rmBtn.disabled = false;
    }
  };
}

/** หน้าใส่ PIN 4 หลักเพื่อเข้าชื่อเดิมบนเครื่องใหม่ทันที (หรือกดลืม PIN ให้กรรมการยืนยันแทน) */
export function openPinUnlockModal(ctx, profile, { onSuccess, onFallbackClaim }) {
  ctx.openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <h3 style="margin:0;">🔑 ยืนยันตัวด้วย PIN 4 หลัก</h3>
      <button type="button" class="icon-circle-btn" id="puClose" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.88rem;">✕ ปิด</button>
    </div>
    <p style="margin:0 0 10px;font-size:.92rem;line-height:1.45;">
      ชื่อ: <strong>${ctx.esc(profile.nickname)}</strong> (${ctx.esc(profile.maidenName)})<br/>
      ใส่ PIN 4 หลักที่ตั้งไว้ เพื่อเข้าแอพบนเครื่องนี้<strong>ทันทีโดยไม่ต้องรอแอดมิน!</strong>
    </p>
    <form id="puForm" style="display:flex;flex-direction:column;gap:10px;">
      <input class="input" id="puInp" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="one-time-code" required placeholder="••••" style="text-align:center;font-size:1.7rem;letter-spacing:.5em;" />
      <div id="puErr" role="alert" style="color:#B91C1C;font-weight:700;font-size:.88rem;min-height:1.2em;text-align:center;"></div>
      <button type="submit" class="btn btn-primary" id="puSubmit">✅ ยืนยันเข้าบัญชีทันที</button>
    </form>
    <div style="margin-top:12px;padding-top:10px;border-top:2px dashed rgba(17,17,17,.16);text-align:center;">
      <button type="button" class="btn btn-outline" id="puForgotBtn" style="width:100%;">😅 ลืม PIN → ขอกรรมการยืนยันแทน (ฟรี)</button>
      <small style="display:block;margin-top:6px;color:var(--ink-muted);line-height:1.4;">
        *เพื่อกันคนแอบอ้างบัญชีเพื่อน ระบบจะไม่ส่งรหัสไปที่อีเมลใหม่ที่กรอกเองค่ะ หากลืม PIN กดปุ่มข้างบนแล้วทักบอกกรรมการใน LINE เพื่อปลดล็อก/รีเซตได้เลย
      </small>
    </div>
  `);
  document.getElementById('puClose').onclick = ctx.closeModal;
  const errEl = document.getElementById('puErr');
  document.getElementById('puForm').onsubmit = async (e) => {
    e.preventDefault();
    const pin = document.getElementById('puInp').value.trim();
    if (!/^\d{4}$/.test(pin)) return (errEl.textContent = 'กรุณากรอกตัวเลขให้ครบ 4 หลักค่ะ');
    const btn = document.getElementById('puSubmit');
    btn.disabled = true;
    errEl.textContent = '';
    try {
      await pinApi.verify(profile.id, pin);
      ctx.toast(`ยินดีต้อนรับกลับมานะคะ ${profile.nickname}! 🎉`);
      await onSuccess?.();
    } catch (ex) {
      errEl.textContent = errMsg(ex);
      btn.disabled = false;
      document.getElementById('puInp')?.select();
    }
  };
  document.getElementById('puForgotBtn').onclick = () => onFallbackClaim?.();
}
