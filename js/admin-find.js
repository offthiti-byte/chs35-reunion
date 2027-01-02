/**
 * ฉ.ส. 35 — ปุ่ม "🔍 หาเพื่อนในระบบ" สำหรับประธาน/กรรมการ/ตัวแทนห้อง
 * พิมพ์ชื่อเล่น ชื่อ-สกุล ห้อง จังหวัด หรือเบอร์โทร เพื่อเช็กทันทีว่าเพื่อนอยู่ในระบบหรือยัง
 * พร้อมตรวจจับรายชื่อที่อาจสมัครซ้ำกัน และแสดงปุ่มลัดแก้ไข/ยืนยัน/ดูในหนังสือรุ่น
 */
import { icon } from './icons.js';

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/^(นางสาว|นาง|น\.?\s?ส\.?|ดร\.?|คุณ)\s*/i, '')
    .replace(/\s+/g, '');

function duplicateSet(profiles) {
  const seen = new Map();
  const dups = new Set();
  for (const p of profiles) {
    const k1 = norm(p.nickname) && Number(p.roomId) ? `r:${p.roomId}|n:${norm(p.nickname)}` : '';
    const k2 = norm(p.maidenName).length >= 4 ? `m:${norm(p.maidenName)}` : '';
    for (const k of [k1, k2]) {
      if (!k) continue;
      if (seen.has(k)) {
        dups.add(seen.get(k));
        dups.add(p.id);
      } else {
        seen.set(k, p.id);
      }
    }
  }
  return dups;
}

export function openAdminFindModal(ctx) {
  const { esc, profiles, roomCode, pendingIds = new Set(), onEdit, onVerify, onViewRoom } = ctx;
  const dups = duplicateSet(profiles);

  ctx.openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <h3 style="margin:0;font-size:1.12rem;">🔍 หาเพื่อนในระบบ (แอดมิน)</h3>
      <button type="button" class="icon-circle-btn" id="afClose" aria-label="ปิด" style="width:auto;padding:0 12px;border-radius:999px;font-size:.86rem;">✕ ปิด</button>
    </div>
    <p style="margin:0 0 10px;font-size:.86rem;color:var(--ink-muted);">
      ทั้งหมด <strong>${profiles.length}</strong> คน • ยืนยันแล้ว <strong>${profiles.filter((p) => p.isVerified).length}</strong> คน
      ${dups.size ? ` • <span style="color:#B3261E;font-weight:700;">⚠️ ชื่อคล้าย/ซ้ำ ${dups.size} รายการ</span>` : ''}
    </p>
    <input id="afInput" class="input" type="search" autocomplete="off" placeholder="พิมพ์ชื่อเล่น, ชื่อ-สกุล, ห้อง, จังหวัด หรือเบอร์..." style="width:100%;margin-bottom:10px;" />
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
      <button type="button" class="btn btn-outline btn-sm" data-af-filter="all">ทั้งหมด (${profiles.length})</button>
      <button type="button" class="btn btn-outline btn-sm" data-af-filter="wait">รอยืนยัน (${profiles.filter((p) => !p.isVerified || pendingIds.has(p.id)).length})</button>
      ${dups.size ? `<button type="button" class="btn btn-primary btn-sm" data-af-filter="dup">⚠️ อาจสมัครซ้ำ (${dups.size})</button>` : ''}
    </div>
    <div id="afResults" style="display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto;"></div>
    <div style="margin-top:10px;padding:9px 11px;border-radius:12px;background:#FFF3B0;border:2px solid #111;font-size:.8rem;color:#111;line-height:1.45;">
      <strong>💡 ทำไมบางคนเข้ามาแล้วหายประจำ?</strong><br/>
      ส่วนใหญ่เกิดจากการเปิดผ่าน <strong>LINE</strong> ทุกครั้ง (ระบบ LINE ชอบล้างข้อมูลเก่า) ให้บอกเพื่อนแตะ <strong>⋮ → เปิดใน Safari/Chrome → ติดตั้งลงหน้าจอโฮม</strong> และถ้าเปลี่ยนเครื่อง ให้กด <strong>เลือกชื่อเดิม</strong> ห้ามกดลงทะเบียนซ้ำค่ะ
    </div>
  `);

  document.getElementById('afClose').onclick = ctx.closeModal;
  const input = document.getElementById('afInput');
  const box = document.getElementById('afResults');
  let mode = 'all';

  const paint = () => {
    const q = norm(input.value);
    const list = profiles
      .filter((p) => {
        if (mode === 'wait' && p.isVerified && !pendingIds.has(p.id)) return false;
        if (mode === 'dup' && !dups.has(p.id)) return false;
        if (!q) return true;
        const hay = norm(`${p.nickname} ${p.maidenName} ${p.currentName} ${roomCode(p.roomId)} ${p.province} ${p.phone}`);
        return hay.includes(q);
      })
      .sort((a, b) => Number(a.isVerified) - Number(b.isVerified) || Number(a.roomId) - Number(b.roomId));

    if (!list.length) {
      box.innerHTML = `<div style="padding:18px;text-align:center;border:2px dashed #111;border-radius:14px;background:#F8F6F0;">
        <strong>ไม่พบชื่อ “${esc(input.value.trim())}” ในระบบค่ะ</strong><br/>
        <small>แปลว่าเพื่อนคนนี้อาจยังไม่เคยลงทะเบียน หรือพิมพ์สะกดต่างกัน</small>
      </div>`;
      return;
    }

    box.innerHTML = list
      .slice(0, 40)
      .map((p) => {
        const isDup = dups.has(p.id);
        const claimWait = pendingIds.has(p.id);
        const status = claimWait
          ? '<span class="badge-soft badge-coral">⏳ รอยืนยันเครื่องใหม่</span>'
          : p.isVerified
            ? '<span class="badge-soft badge-green">✅ ยืนยันแล้ว</span>'
            : '<span class="badge-soft badge-coral">⏳ รอยืนยันสมาชิก</span>';
        return `<div style="padding:10px 12px;border-radius:14px;border:2px solid #111;background:${isDup ? '#FFE4EE' : '#FFF'};box-shadow:2px 2px 0 #111;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
            <div style="min-width:0;flex:1;">
              <strong style="font-size:1rem;">${esc(p.nickname || 'ไม่มีชื่อเล่น')}</strong>
              <span style="font-size:.84rem;color:#333;"> (${esc(roomCode(p.roomId))})</span>
              ${isDup ? ' <span style="background:#FF2E63;color:#FFF;padding:1px 7px;border-radius:999px;font-size:.72rem;font-weight:700;">⚠️ อาจซ้ำ</span>' : ''}
              <div style="font-size:.84rem;color:#333;margin-top:2px;">${esc(p.currentName || p.maidenName || '-')}${p.province ? ` • ${esc(p.province)}` : ''}</div>
              <div style="margin-top:4px;">${status}</div>
            </div>
            <div class="btn-row" style="gap:5px;flex:0 0 auto;">
              ${!p.isVerified && onVerify ? `<button type="button" class="btn btn-green btn-sm" data-af-verify="${esc(p.id)}" style="min-height:36px;">ยืนยัน</button>` : ''}
              ${onEdit ? `<button type="button" class="btn btn-outline btn-sm" data-af-edit="${esc(p.id)}" style="min-height:36px;">${icon('pencil', 14)} แก้ไข</button>` : ''}
              ${onViewRoom ? `<button type="button" class="btn btn-outline btn-sm" data-af-room="${Number(p.roomId)}" style="min-height:36px;">ดูห้อง</button>` : ''}
            </div>
          </div>
        </div>`;
      })
      .join('') + (list.length > 40 ? `<p style="text-align:center;font-size:.82rem;margin:4px 0;">แสดง 40 รายการแรก จาก ${list.length} คน — พิมพ์ชื่อเพิ่มเพื่อกรองให้แคบลงค่ะ</p>` : '');

    box.querySelectorAll('[data-af-edit]').forEach((b) => {
      b.onclick = () => {
        const p = profiles.find((x) => x.id === b.dataset.afEdit);
        if (p) onEdit(p);
      };
    });
    box.querySelectorAll('[data-af-verify]').forEach((b) => {
      b.onclick = () => {
        const p = profiles.find((x) => x.id === b.dataset.afVerify);
        if (p) {
          onVerify(p);
          paint();
        }
      };
    });
    box.querySelectorAll('[data-af-room]').forEach((b) => {
      b.onclick = () => onViewRoom(Number(b.dataset.afRoom));
    });
  };

  input.oninput = paint;
  document.querySelectorAll('[data-af-filter]').forEach((b) => {
    b.onclick = () => {
      mode = b.dataset.afFilter;
      paint();
    };
  });
  paint();
  setTimeout(() => input.focus(), 60);
}
