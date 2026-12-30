/**
 * ฉ.ส. 35 — ตั้ง แก้ไข และลบโหวตกับประกาศ
 * เพื่อนที่ยืนยันแล้วทำได้เฉพาะของตัวเอง กรรมการทำได้ทั้งหมด (เซิร์ฟเวอร์ตรวจซ้ำใน supabase/member_posts.sql)
 * บันทึกเฉพาะช่องที่แก้จริง ลงข้อมูลล่าสุดตอนกดบันทึก คะแนนและความเห็นที่เข้ามาระหว่างแก้จึงไม่หาย
 */
import { hasPic, loadPics, picError, picTag, savePic, shrinkPic } from './pics.js';

export const FRIEND_TAG = '💬 ประกาศจากเพื่อน';
const MAX_POSTS = 10;
const MAX_OPTIONS = 50;
const RESERVED = /ประธาน|กรรมการ|เหรัญญิก|แอดมิน|โอนเงิน/;
const el = (id) => document.getElementById(id);
const val = (id) => el(id).value.trim();
const votesOf = (poll) => poll.options.reduce((n, o) => n + o.votes.length, 0);
const changes = (was, now) => Object.fromEntries(Object.keys(now).filter((k) => JSON.stringify(was[k] ?? '') !== JSON.stringify(now[k] ?? '')).map((k) => [k, now[k]]));
const localTime = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16);

/** app = { committee, me, canPost } */
export const canEditPost = (app, x) =>
  app.committee || Boolean(app.canPost && x.authorId && x.authorId === app.me.id && !x.isPinned && !x.paymentInfo);

/** draft = { fields, options: { [id]: {ช่องที่แก้} }, removed: [id], added: [option] } */
export function pollWarnings(poll, draft) {
  const out = [];
  const total = votesOf(poll);
  if (total && 'question' in draft.fields) out.push(`มีเพื่อนโหวตแล้ว ${total} เสียงตามคำถามเดิม`);
  for (const o of poll.options) {
    if (!o.votes.length) continue;
    const edit = draft.options[o.id] || {};
    if (draft.removed.includes(o.id)) out.push(`ลบ “${o.label}” คะแนน ${o.votes.length} เสียงจะหายไปด้วย`);
    else if ('label' in edit || 'detail' in edit) out.push(`“${o.label}” มี ${o.votes.length} เสียงแล้ว คะแนนจะอยู่กับข้อความใหม่`);
  }
  return out;
}

export function applyPollDraft(poll, draft) {
  Object.assign(poll, draft.fields);
  poll.options = poll.options
    .filter((o) => !draft.removed.includes(o.id))
    .map((o) => ({ ...o, ...draft.options[o.id] }))
    .concat(draft.added);
}

export function confirmDelete({ openModal, closeModal, esc }, { title, note, button, onYes }) {
  openModal(`
    <h3>🗑️ ${esc(title)}</h3>
    <p style="margin:10px 0 16px;overflow-wrap:anywhere;">${esc(note)}</p>
    <div class="btn-row" style="justify-content:flex-end;">
      <button type="button" class="btn btn-outline" id="keepItBtn">ไม่ลบ</button>
      <button type="button" class="btn btn-primary" id="dropItBtn">${esc(button)}</button>
    </div>`);
  el('keepItBtn').onclick = closeModal;
  el('dropItBtn').onclick = () => {
    closeModal();
    onYes();
  };
}

export function askDeletePoll(app, id) {
  const poll = app.getState().polls.find((p) => p.id === id);
  if (!poll) return;
  const total = votesOf(poll);
  confirmDelete(app, {
    title: 'ลบหัวข้อโหวตนี้?',
    note: `“${poll.question}” ${total ? `มีเพื่อนโหวตแล้ว ${total} เสียง คะแนนทั้งหมดจะหายไป` : 'ยังไม่มีใครโหวต'} ลบแล้วเรียกคืนในแอพไม่ได้`,
    button: 'ลบหัวข้อนี้',
    onYes: () => {
      const state = app.getState();
      state.polls = state.polls.filter((p) => p.id !== id);
      app.save();
      app.toast('ลบหัวข้อโหวตแล้วค่ะ');
    }
  });
}

export function askDeleteAnnouncement(app, id) {
  const a = app.getState().announcements.find((x) => x.id === id);
  if (!a) return;
  const extra = [
    a.comments?.length ? `ความคิดเห็น ${a.comments.length} รายการ` : '',
    a.participants?.length ? `รายชื่อผู้ลงชื่อ ${a.participants.length} คน` : ''
  ].filter(Boolean).join(' และ');
  confirmDelete(app, {
    title: 'ลบประกาศนี้?',
    note: `“${a.title}”${extra ? ` ${extra}จะหายไปด้วย` : ''} ลบแล้วเรียกคืนในแอพไม่ได้`,
    button: 'ลบประกาศนี้',
    onYes: () => {
      const state = app.getState();
      state.announcements = state.announcements.filter((x) => x.id !== id);
      app.save();
      app.toast('ลบประกาศแล้วค่ะ');
    }
  });
}

// ช่องแนบภาพ: เก็บภาพใหม่ไว้ใน pending จนกดบันทึกจึงส่งขึ้นระบบ
const photoField = (label) => `
  <div class="form-group" data-photo>
    <label>${label}<input class="input" type="file" accept="image/*" style="padding:8px;" /></label>
    <div data-photo-box style="display:flex;gap:10px;align-items:center;margin-top:6px;"></div>
  </div>`;

function photoControl(app, root, start, onChange) {
  const now = { photoId: start.photoId || '', photoUrl: start.photoUrl || '' };
  let pending = '';
  let busy = false;
  const file = root.querySelector('input[type=file]');
  const box = root.querySelector('[data-photo-box]');
  const show = () => {
    const pic = pending ? { photoUrl: pending } : now;
    box.innerHTML = hasPic(pic)
      ? `${picTag(pic, 'ภาพที่แนบ', 'width:110px;height:86px;object-fit:cover;border-radius:10px;', app.esc)}<button type="button" class="btn btn-outline btn-sm">เอาภาพออก</button>`
      : '';
    const drop = box.querySelector('button');
    if (drop) {
      drop.onclick = () => {
        pending = '';
        now.photoId = now.photoUrl = file.value = '';
        show();
        onChange();
      };
    }
    loadPics();
  };
  file.onchange = async () => {
    if (!file.files?.[0]) return;
    busy = true;
    try {
      pending = await shrinkPic(file.files[0]);
      show();
    } catch (err) {
      app.toast(picError(err));
    }
    busy = false;
    onChange();
  };
  show();
  return {
    busy: () => busy,
    save: async () => {
      if (pending) Object.assign(now, { photoId: await savePic(pending), photoUrl: '' });
      pending = '';
      return { ...now };
    }
  };
}

const tooMany = (app, list) =>
  !app.committee && list.filter((x) => x.authorId === app.me.id).length >= MAX_POSTS && `ตั้งได้คนละไม่เกิน ${MAX_POSTS} เรื่อง ลบเรื่องเก่าของคุณก่อนนะคะ`;

const blankPoll = (app) => ({
  category: '', question: '', detail: '', opensAt: localTime(Date.now()), closesAt: localTime(Date.now() + 14 * 86400000), allowSuggestions: true, options: [], isNew: true
});

/** id ว่าง = ตั้งหัวข้อใหม่ */
export function openPollEditor(app, id = '') {
  const { esc, openModal, closeModal } = app;
  const state = app.getState();
  if (!id && tooMany(app, state.polls)) return app.toast(tooMany(app, state.polls));
  const start = id ? state.polls.find((p) => p.id === id) : blankPoll(app);
  if (!start) return;
  const was = JSON.parse(JSON.stringify(start));
  const photos = new Map();
  const removed = [];
  let accepted = '';
  let serial = 0;
  let saving = false;

  const card = (o, isNew) => `
    <fieldset data-opt="${esc(o.id)}" ${isNew ? 'data-new="1"' : ''} style="border:1.5px solid var(--border);border-radius:14px;padding:12px;margin:0;min-width:0;display:grid;gap:10px;">
      <legend style="padding:0 6px;font-weight:700;color:var(--navy);"><span data-no></span>${o.votes.length ? ` • มี ${o.votes.length} เสียง` : ''}</legend>
      <div class="form-group"><label>ชื่อตัวเลือก *<input class="input" data-f="label" required maxlength="200" value="${esc(o.label)}" /></label></div>
      <div class="form-group"><label>คำบรรยาย (ดีอย่างไร)<textarea class="input" data-f="detail" rows="2">${esc(o.detail || '')}</textarea></label></div>
      ${photoField('ภาพประกอบ')}
      <div class="form-group"><label>ลิงก์วิดีโอหรือรีวิว (ขึ้นต้นด้วย https://)<input class="input" type="url" pattern="https://.*" data-f="videoUrl" value="${esc(o.videoUrl || '')}" /></label></div>
      ${app.committee ? `<div class="form-group"><label>เสนอโดย<input class="input" data-f="proposedBy" value="${esc(o.proposedBy || '')}" /></label></div>` : ''}
      <button type="button" class="btn btn-outline btn-sm" data-drop-opt style="justify-self:start;">🗑️ ลบตัวเลือกนี้</button>
    </fieldset>`;
  const newOption = () => ({ id: `opt-${Date.now()}-${++serial}`, label: '', proposedBy: app.committee ? 'ประธานรุ่น' : app.myName, votes: [] });

  openModal(`
    <h3>${id ? '✏️ แก้ไขหัวข้อโหวต' : '🗳️ ตั้งหัวข้อโหวตใหม่'}</h3>
    <form id="pollEditForm" class="form-grid" style="margin-top:12px;">
      <div class="form-group"><label>คำถาม *<textarea class="input" id="peQ" required rows="2" maxlength="400" placeholder="เช่น ไปเที่ยวด้วยกันที่ไหนดี">${esc(was.question)}</textarea></label></div>
      <div class="form-group"><label>เนื้อหาเพิ่มเติม<textarea class="input" id="peDetail" rows="3">${esc(was.detail || '')}</textarea></label></div>
      <div class="form-group"><label>หมวดหมู่<input class="input" id="peCat" maxlength="80" value="${esc(was.category)}" placeholder="เช่น สถานที่ อาหาร กิจกรรม" /></label></div>
      <div class="form-group"><label>เปิดโหวต *<input class="input" type="datetime-local" id="peOpen" required value="${esc(was.opensAt || '')}" /></label></div>
      <div class="form-group"><label>ปิดโหวต *<input class="input" type="datetime-local" id="peClose" required value="${esc(was.closesAt || '')}" /></label></div>
      <div id="peOpts" style="display:grid;gap:14px;"></div>
      <button type="button" class="btn btn-outline" id="peAdd">➕ เพิ่มตัวเลือก</button>
      <label class="toggle-row"><input type="checkbox" id="peSuggest" ${was.allowSuggestions !== false ? 'checked' : ''} /> ให้เพื่อนเสนอตัวเลือกเพิ่มได้</label>
      <div id="peWarn" role="alert" hidden style="background:#FFF3CD;color:#5C4400;border:1.5px solid #D9A400;border-radius:12px;padding:12px;"></div>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline" id="peCancel">ยกเลิก</button>
        <button type="submit" class="btn btn-primary" id="peSave"></button>
      </div>
    </form>`);

  const form = el('pollEditForm');
  const list = el('peOpts');
  const warn = el('peWarn');
  const saveBtn = el('peSave');
  const saveText = id ? '💾 บันทึก' : '🗳️ เริ่มโหวต';
  saveBtn.textContent = saveText;

  const resetWarning = () => {
    accepted = '';
    warn.hidden = true;
    saveBtn.textContent = saveText;
  };
  const say = (html) => {
    warn.innerHTML = html;
    warn.hidden = false;
    warn.scrollIntoView({ block: 'center' });
  };
  const renumber = () => [...list.children].forEach((c, i) => (c.querySelector('[data-no]').textContent = `ตัวเลือกที่ ${i + 1}`));
  const add = (o, isNew) => {
    list.insertAdjacentHTML('beforeend', card(o, isNew));
    const box = list.lastElementChild;
    photos.set(o.id, photoControl(app, box.querySelector('[data-photo]'), o, resetWarning));
    box.querySelector('[data-drop-opt]').onclick = () => {
      if (!isNew) removed.push(o.id);
      photos.delete(o.id);
      box.remove();
      renumber();
      resetWarning();
    };
    renumber();
    return box;
  };
  was.options.forEach((o) => add(o, false));
  if (!id) [1, 2].forEach(() => add(newOption(), true));
  form.oninput = resetWarning;
  el('peCancel').onclick = closeModal;
  el('peAdd').onclick = () => {
    if (list.children.length >= MAX_OPTIONS) return app.toast(`ใส่ได้ไม่เกิน ${MAX_OPTIONS} ตัวเลือกค่ะ`);
    const box = add(newOption(), true);
    box.scrollIntoView({ block: 'center' });
    box.querySelector('input').focus();
    resetWarning();
  };

  const readDraft = (pics) => {
    const fields = {
      question: val('peQ'), detail: val('peDetail'), category: val('peCat') || (app.committee ? 'เรื่องของรุ่น' : 'โหวตจากเพื่อน'),
      opensAt: el('peOpen').value, closesAt: el('peClose').value, allowSuggestions: el('peSuggest').checked
    };
    const draft = { fields: id ? changes({ ...was, allowSuggestions: was.allowSuggestions !== false }, fields) : fields, options: {}, removed, added: [] };
    for (const box of list.children) {
      const now = { ...pics[box.dataset.opt] };
      box.querySelectorAll('[data-f]').forEach((f) => (now[f.dataset.f] = f.value.trim()));
      if (box.dataset.new) draft.added.push({ proposedBy: app.myName, ...now, id: box.dataset.opt, votes: [] });
      else draft.options[box.dataset.opt] = changes(was.options.find((o) => o.id === box.dataset.opt), now);
    }
    return draft;
  };

  form.onsubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if ([...photos.values()].some((p) => p.busy())) return app.toast('กำลังย่อภาพอยู่ รอสักครู่นะคะ');
    if (!val('peQ') || [...list.querySelectorAll('[data-f="label"]')].some((f) => !f.value.trim())) return say('กรุณาใส่คำถามและชื่อตัวเลือกให้ครบค่ะ');
    if (list.children.length < 2) return say('ต้องมีอย่างน้อย 2 ตัวเลือกค่ะ');
    if (el('peClose').value <= el('peOpen').value) return say('เวลาปิดโหวตต้องอยู่หลังเวลาเปิดโหวตค่ะ');
    if (!app.committee && RESERVED.test(val('peCat')) && val('peCat') !== was.category) return say('หมวดหมู่นี้ใช้ได้เฉพาะกรรมการ กรุณาใช้คำอื่นค่ะ');
    const current = () => app.getState().polls.find((p) => p.id === id);
    if (id && current()) {
      const notes = pollWarnings(current(), readDraft({}));
      if (notes.length && accepted !== notes.join('\n')) {
        say(`<strong>⚠️ มีเพื่อนโหวตไปแล้ว</strong><ul style="margin:6px 0 6px 20px;">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>ถ้าความหมายเปลี่ยนไปจากเดิม ควรเพิ่มเป็นตัวเลือกใหม่แทน`);
        accepted = notes.join('\n');
        saveBtn.textContent = 'ยืนยันบันทึก';
        return;
      }
    }
    saving = saveBtn.disabled = true;
    saveBtn.textContent = 'กำลังบันทึก...';
    const pics = {};
    try {
      for (const [key, p] of photos) pics[key] = await p.save();
    } catch (err) {
      saving = saveBtn.disabled = false;
      saveBtn.textContent = saveText;
      return say(esc(picError(err)));
    }
    if (!form.isConnected) return; // ปิดหน้าต่างระหว่างส่งภาพ ถือว่ายกเลิก
    const draft = readDraft(pics);
    closeModal();
    if (id) {
      const poll = current();
      if (!poll) return app.toast('หัวข้อโหวตนี้ถูกลบไปแล้วค่ะ');
      applyPollDraft(poll, draft);
    } else {
      app.getState().polls.unshift({
        id: `poll-${Date.now()}`, ...draft.fields, manualClosed: false,
        authorId: app.committee ? '' : app.me.id, authorName: app.committee ? 'ประธานรุ่น' : app.myName, options: draft.added
      });
    }
    app.save();
    app.toast(id ? 'บันทึกหัวข้อโหวตแล้วค่ะ' : 'ตั้งหัวข้อโหวตแล้ว เพื่อนโหวตได้เลยค่ะ 🗳️');
  };
}

const TAGS = [
  ['🏫 กิจกรรมโรงเรียน ฉ.ส.', '🏫 กิจกรรมโรงเรียนเฉลิมขวัญสตรี'],
  ['🙏 ระดมพลงานบุญ / อาสา / ขอความช่วยเหลือ', '🙏 งานบุญ งานอาสา ขอความช่วยเหลือ']
];
const OFFICIAL_TAGS = [
  ['📣 ประกาศจากประธานรุ่น', '📣 ประกาศจากประธานรุ่น'],
  ['💳 ประกาศแจ้งโอนเงิน', '💳 ประกาศแจ้งโอนเงินงานเลี้ยงรุ่นหรือทริป']
];
const pickList = (pairs, chosen, esc) =>
  (chosen && !pairs.some(([v]) => v === chosen) ? [[chosen, chosen], ...pairs] : pairs)
    .map(([v, label]) => `<option value="${esc(v)}" ${v === chosen ? 'selected' : ''}>${esc(label)}</option>`)
    .join('');

/** id ว่าง = ประกาศใหม่ ปักหมุด บัญชีรับโอน และส่งอีเมล เป็นของกรรมการเท่านั้น */
export function openAnnouncementEditor(app, id = '') {
  const { esc, openModal, closeModal, committee } = app;
  const state = app.getState();
  if (!id && tooMany(app, state.announcements)) return app.toast(tooMany(app, state.announcements));
  const old = id ? state.announcements.find((x) => x.id === id) : { title: '', body: '', tag: committee ? OFFICIAL_TAGS[0][0] : FRIEND_TAG, isPinned: committee };
  if (!old) return;
  const pay = old.paymentInfo || {};
  let qr = pay.qrImageUrl || '';
  let saving = false;
  const tags = [...(committee ? OFFICIAL_TAGS : [[FRIEND_TAG, FRIEND_TAG]]), ...TAGS];
  openModal(`
    <h3>${id ? '✏️ แก้ไขประกาศ' : '📣 ลงประกาศใหม่'}</h3>
    <form id="annEditForm" class="form-grid" style="margin-top:12px;">
      <div class="form-group"><label>หัวข้อ *<textarea class="input" id="edTitle" rows="2" required maxlength="300">${esc(old.title)}</textarea></label></div>
      <div class="form-group"><label>เนื้อหา *<textarea class="input" id="edText" rows="6" required maxlength="4000">${esc(old.body)}</textarea></label></div>
      <div class="form-group"><label>วันและเวลานัด (ไม่มีก็ได้)<input class="input" type="datetime-local" id="edWhen" value="${esc(old.whenAt || '')}" /></label></div>
      ${photoField('ภาพประกอบ (ไม่มีก็ได้)')}
      <div class="form-group"><label>ประเภท<select class="input" id="edTag">${pickList(tags, old.tag, esc)}</select></label></div>
      ${committee ? `
      ${id ? `<div class="form-group"><label>วันที่และชื่อผู้ประกาศที่แสดง<input class="input" id="edBy" value="${esc(old.createdAt || '')}" /></label></div>` : ''}
      <label class="toggle-row"><input type="checkbox" id="edPin" ${old.isPinned ? 'checked' : ''} /> ปักหมุดไว้บนสุด</label>
      <details ${old.paymentInfo ? 'open' : ''} style="padding:12px;border-radius:12px;background:var(--cream);border:1px solid var(--border);">
        <summary style="font-weight:700;color:var(--navy);cursor:pointer;">💳 บัญชีรับโอนในประกาศนี้ (เว้นว่างทุกช่องถ้าไม่ใช้)</summary>
        <div class="form-grid" style="margin-top:10px;">
          <div class="form-group"><label>ธนาคาร<select class="input" id="edBank">${pickList([['', '-- ไม่ระบุ --'], ...app.banks.map((b) => [b, b])], pay.bankName, esc)}</select></label></div>
          <div class="form-group"><label>ชื่อเจ้าของบัญชี<input class="input" id="edHolder" value="${esc(pay.accountHolder || '')}" /></label></div>
          <div class="form-group"><label>เลขที่บัญชี<input class="input" id="edAcct" value="${esc(pay.accountNo || '')}" /></label></div>
          <div class="form-group"><label>เลขพร้อมเพย์<input class="input" id="edPp" value="${esc(pay.promptpayId || '')}" /></label></div>
          <div class="form-group"><label>ยอดเงิน (บาท)<input class="input" type="number" min="0" id="edAmt" value="${pay.amount ? Number(pay.amount) : ''}" /></label></div>
          <div class="form-group"><label>รูป QR บัญชี<input class="input" type="file" accept="image/*" id="edQrFile" style="padding:8px;" /></label>
            <div style="display:flex;gap:10px;align-items:center;margin-top:6px;"><small id="edQrInfo">${qr ? 'มีรูป QR แล้ว' : ''}</small>
            <button type="button" class="btn btn-outline btn-sm" id="edQrDrop" ${qr ? '' : 'hidden'}>เอารูป QR ออก</button></div></div>
        </div>
      </details>
      ${id ? '' : '<label class="toggle-row"><input type="checkbox" id="edEmail" /> เปิดหน้าส่งอีเมลประกาศนี้หาเพื่อนที่ลงทะเบียนหลังบันทึก</label>'}` : ''}
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline" id="edCancel">ยกเลิก</button>
        <button type="submit" class="btn btn-primary" id="edSave">${id ? '💾 บันทึกประกาศ' : '📣 ลงประกาศ'}</button>
      </div>
    </form>`);
  const form = el('annEditForm');
  const photo = photoControl(app, form.querySelector('[data-photo]'), old, () => {});
  const read = (pic) => {
    const now = { title: val('edTitle'), body: val('edText'), tag: el('edTag').value, whenAt: el('edWhen').value, photoId: pic.photoId };
    if (!committee) return now;
    if (id) now.createdAt = val('edBy');
    now.isPinned = el('edPin').checked;
    now.paymentInfo = val('edAcct') || val('edPp') || qr
      ? { bankName: el('edBank').value, accountHolder: val('edHolder'), accountNo: val('edAcct'), promptpayId: val('edPp'), amount: Number(val('edAmt') || 0), qrImageUrl: qr }
      : null;
    return now;
  };
  const before = read({ photoId: old.photoId || '' });
  el('edCancel').onclick = closeModal;
  if (committee) {
    const setQr = (url, note) => {
      qr = url;
      el('edQrInfo').textContent = note;
      el('edQrDrop').hidden = !url;
    };
    el('edQrDrop').onclick = () => {
      el('edQrFile').value = '';
      setQr('', 'เอารูปออกแล้ว');
    };
    el('edQrFile').onchange = async (e) => {
      const f = e.target.files?.[0];
      if (f) setQr((await app.compress(f, 640, 0.78)).dataUrl, 'แนบ QR แล้ว ✓');
    };
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (photo.busy()) return app.toast('กำลังย่อภาพอยู่ รอสักครู่นะคะ');
    if (!val('edTitle') || !val('edText')) return app.toast('กรุณาใส่หัวข้อและเนื้อหาค่ะ');
    saving = el('edSave').disabled = true;
    let now;
    try {
      now = read(await photo.save());
    } catch (err) {
      saving = el('edSave').disabled = false;
      return app.toast(picError(err));
    }
    if (!form.isConnected) return;
    const email = Boolean(el('edEmail')?.checked);
    closeModal();
    const list = app.getState().announcements;
    let item = list.find((x) => x.id === id);
    if (id && !item) return app.toast('ประกาศนี้ถูกลบไปแล้วค่ะ');
    if (id) Object.assign(item, changes(before, now));
    else {
      item = {
        id: `ann-${Date.now()}`, isPinned: false, paymentInfo: null, ...now,
        authorId: committee ? '' : app.me.id, createdAt: `โดย ${committee ? 'ประธานรุ่น' : app.myName}`,
        participants: app.me.id === 'guest' ? [] : [app.me.id], comments: []
      };
      list.unshift(item);
    }
    app.save();
    app.toast(id ? 'บันทึกประกาศแล้วค่ะ' : 'ลงประกาศแล้วค่ะ');
    if (email) app.emailAnnouncement(item);
  };
}
