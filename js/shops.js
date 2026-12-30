/**
 * ฉ.ส. 35 — "ร้านเพื่อน" ฝากร้าน ฝากธุรกิจ ให้เพื่อนร่วมรุ่นอุดหนุนกัน
 *
 * เก็บใน carePosts หมวด shop เซิร์ฟเวอร์จึงรับเฉพาะคนที่กรรมการยืนยันแล้ว ใส่ authorId ให้เอง
 * (สวมชื่อกันโพสต์ไม่ได้) และไม่ส่งให้คนที่ยังไม่ยืนยัน
 * แก้โพสต์ = โพสต์ใหม่ที่ระบุ replaces เพราะเพื่อนทั่วไปแก้เนื้อหาโพสต์เดิมบนเซิร์ฟเวอร์ไม่ได้
 * สไตล์อยู่ในไฟล์นี้ เครื่องที่ยังค้าง styles.css เก่าจะได้แสดงถูกต้อง
 */

import { titleIcon } from './icons.js';

const SHOP_LABEL = '🛍️ เพื่อนช่วยเพื่อน / ฝากร้าน';
const TYPES = ['🍜 อาหาร ขนม เครื่องดื่ม', '🏡 ที่พัก ท่องเที่ยว', '💆‍♀️ สุขภาพ ความงาม', '👗 เสื้อผ้า ของใช้', '🌾 เกษตร ของฝาก', '🧰 บริการ งานช่าง ที่ปรึกษา', '✨ อื่นๆ'];
const PAYMENT_TALK = /พร้อมเพย์|พร้อมเพล|เลข(ที่)?\s*บัญชี|prompt\s*pay|\d{3}-\d-\d{5}-\d/i;

const NOTICE = 'background:#FFF3CD;color:#5F4500;border:2px solid #E5B93C;border-radius:16px;padding:12px 14px;margin:0 0 16px;font-size:0.98rem;line-height:1.6;';

export const isShop = (post) => post.category === 'shop';
const replacedBy = (post, all) => all.some((q) => q.replaces === post.id && q.authorId && q.authorId === post.authorId);

/** โพสต์นี้และฉบับเก่าทั้งหมดของมัน ต้องลบพร้อมกัน ไม่อย่างนั้นฉบับเก่าจะโผล่กลับมา */
function withOlder(post, all) {
  const ids = new Set([post.id]);
  for (let p = post; p?.replaces && !ids.has(p.replaces); ) {
    p = all.find((q) => q.id === p.replaces && q.authorId === post.authorId);
    if (p) ids.add(p.id);
  }
  return ids;
}

/** ร้านที่แสดงได้ เรียงใหม่สุดก่อน โพสต์ของคนที่ถูกลบออกจากรุ่นเห็นเฉพาะกรรมการ */
export function visibleShops({ state, committee }) {
  const all = state.carePosts || [];
  const known = new Set(state.profiles.map((p) => p.id));
  return all
    .filter((p) => isShop(p) && !replacedBy(p, all) && (committee || !p.authorId || known.has(p.authorId)))
    .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
}

export const hasShop = (state, profileId) => visibleShops({ state, committee: false }).some((p) => p.authorId === profileId);

const thaiDate = (ms) => (ms ? new Date(ms).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }) : '');
const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

/**
 * ctx: { state, me, trusted, committee, esc, roomCode }
 * trusted = เพื่อนที่กรรมการยืนยันแล้ว จึงเห็นและฝากร้านได้
 */
export function renderShops(ctx) {
  const { trusted } = ctx;
  const shops = trusted ? visibleShops(ctx) : [];
  return `
    <div class="section-head" style="margin-top:4px;">
      <div>
        <h2 class="section-title">${titleIcon('shop')}<span>ร้านเพื่อน ฉ.ส. 35</span></h2>
        <p class="section-sub">ใครมีร้าน มีธุรกิจ หรือรับงานอะไรอยู่ มาฝากไว้ที่นี่ เพื่อนจะได้อุดหนุนกัน</p>
      </div>
      ${trusted ? '<button type="button" class="btn btn-primary" data-shop-new>➕ ฝากร้านของฉัน</button>' : ''}
    </div>
    <div style="${NOTICE}">
      📞 <strong>ก่อนโอนเงิน โทรคุยให้ได้ยินเสียงเพื่อนก่อนทุกครั้ง</strong><br/>
      ใช้เบอร์ที่คุณมีอยู่แล้วหรือถามจากเพื่อนในห้อง แอพนี้ไม่รับโอนเงินค่าสินค้า ซื้อขายกันเองโดยตรงค่ะ
    </div>
    ${
      !trusted
        ? '<div class="card">🔒 ลงทะเบียนและให้กรรมการยืนยันก่อน จึงจะเห็นร้านของเพื่อนและฝากร้านได้ค่ะ</div>'
        : shops.length
        ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px;margin-bottom:24px;">${shops.map((p) => shopCard(p, ctx)).join('')}</div>`
        : '<div class="card" style="text-align:center;padding:28px 16px;"><div style="font-size:2.6rem;" aria-hidden="true">🛍️</div><strong>ยังไม่มีร้านไหนฝากไว้</strong><p style="margin:6px 0 0;">มาเปิดเป็นร้านแรกของรุ่นกันค่ะ</p></div>'
    }`;
}

function shopCard(p, { state, me, committee, esc, roomCode }) {
  const owner = state.profiles.find((x) => x.id === p.authorId);
  const own = Boolean(p.authorId) && p.authorId === me.id;
  const name = owner ? `${owner.nickname} (${roomCode(owner.roomId)})` : p.authorName || 'ไม่ทราบชื่อ';
  const tel = String(p.phone || '').replace(/[^0-9+]/g, '');
  const host = hostOf(p.pageUrl);
  return `
    <article class="card" data-shop="${esc(p.id)}" style="margin:0;display:flex;flex-direction:column;gap:10px;overflow-wrap:anywhere;">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <span class="badge-soft">${esc(p.shopType || SHOP_LABEL)}</span>
        ${p.province ? `<span class="badge-soft badge-navy">📍 ${esc(p.province)}</span>` : ''}
      </div>
      <h3 style="font-size:1.22rem;margin:0;">${esc(p.title)}</h3>
      <div style="font-size:0.95rem;">👤 ร้านของ <strong>${esc(name)}</strong>${p.authorId && !owner ? ' <span class="badge-soft badge-coral">เจ้าของโพสต์ถูกลบแล้ว เห็นเฉพาะกรรมการ</span>' : ''}</div>
      <p style="margin:0;white-space:pre-line;">${esc(p.content)}</p>
      ${p.friendDeal ? `<div style="background:#E4F5EE;color:#14543F;border-radius:12px;padding:8px 12px;">🎁 <strong>เพื่อน ฉ.ส. 35:</strong> ${esc(p.friendDeal)}</div>` : ''}
      ${p.contactInfo ? `<div style="font-size:0.95rem;">ติดต่อ: ${esc(p.contactInfo)}</div>` : ''}
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;">
        ${tel ? `<a class="btn btn-primary btn-sm" href="tel:${esc(tel)}">📞 โทร ${esc(p.phone)}</a>` : ''}
        ${p.lineId ? `<button type="button" class="btn btn-line btn-sm" data-shop-line="${esc(p.lineId)}">💬 LINE: ${esc(p.lineId)}</button>` : ''}
        ${host ? `<a class="btn btn-outline btn-sm" href="${esc(p.pageUrl)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(host)}</a>` : ''}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid var(--border);padding-top:10px;">
        <button type="button" class="btn btn-outline btn-sm" data-shop-heart="${esc(p.id)}">❤️ เป็นกำลังใจ (${Number(p.hearts) || 0})</button>
        ${own || (committee && !p.authorId) ? `<button type="button" class="btn btn-outline btn-sm" data-shop-edit="${esc(p.id)}">✏️ แก้ไข</button>` : ''}
        ${own || committee ? `<button type="button" class="btn btn-outline btn-sm" data-shop-remove="${esc(p.id)}" style="color:#B3261E;">🗑️ ลบ</button>` : ''}
        <span style="font-size:0.82rem;color:var(--ink-muted);margin-left:auto;">${esc(thaiDate(p.createdAtMs) || p.createdAt || '')}</span>
      </div>
    </article>`;
}

/**
 * app: { esc, openModal, closeModal, toast, copy, getState, getMe, isCommittee, canPost, roomCode, provinces, save, sync }
 * save = บันทึกและวาดใหม่, sync = ส่งขึ้นเซิร์ฟเวอร์ทันที คืน true เมื่อสำเร็จ
 */
export function bindShops(app) {
  const find = (id) => (app.getState().carePosts || []).find((p) => p.id === id);
  const each = (attr, fn) => document.querySelectorAll(`[${attr}]`).forEach((el) => (el.onclick = () => fn(el.getAttribute(attr))));

  each('data-shop-new', () => app.canPost() && openShopForm(app));
  each('data-shop-edit', (id) => app.canPost() && find(id) && openShopForm(app, find(id)));
  each('data-shop-line', (id) => app.copy(id, 'คัดลอก LINE ID แล้ว ก่อนโอนเงินโทรคุยกับเพื่อนก่อนนะคะ'));
  each('data-shop-heart', (id) => {
    const post = find(id);
    if (!post || !app.canPost()) return;
    post.hearts = (Number(post.hearts) || 0) + 1;
    app.save();
    app.toast('ส่งกำลังใจให้ร้านเพื่อนแล้ว ❤️');
  });
  each('data-shop-remove', (id) => find(id) && confirmRemove(app, find(id)));
}

function confirmRemove(app, post) {
  app.openModal(`
    <h3>🗑️ ลบร้าน “${app.esc(post.title)}”?</h3>
    <p>เพื่อนๆ จะไม่เห็นร้านนี้อีก</p>
    <div class="btn-row" style="justify-content:flex-end;">
      <button type="button" class="btn btn-outline" id="shKeep">ไม่ลบ</button>
      <button type="button" class="btn btn-primary" id="shDrop">ลบร้านนี้</button>
    </div>`);
  document.getElementById('shKeep').onclick = app.closeModal;
  document.getElementById('shDrop').onclick = async () => {
    const state = app.getState();
    const now = state.carePosts.find((p) => p.id === post.id);
    if (now) {
      const ids = withOlder(now, state.carePosts);
      state.carePosts = state.carePosts.filter((p) => !ids.has(p.id));
    }
    app.closeModal();
    app.save();
    const sent = await app.sync();
    // เซิร์ฟเวอร์ยังไม่เปิดให้เจ้าของลบเอง โพสต์จะกลับมา จึงต้องบอกตามจริง
    if (app.getState().carePosts.some((p) => p.id === post.id)) app.toast('ยังลบเองไม่ได้ แจ้งกรรมการหรือประธานรุ่นให้ช่วยลบนะคะ');
    else app.toast(sent ? 'ลบร้านแล้วค่ะ' : 'จะลบให้เมื่อกลับมามีอินเทอร์เน็ตค่ะ');
  };
}

function openShopForm(app, old = null) {
  const { esc } = app;
  const me = app.getMe();
  const val = (key, fallback = '') => esc(old ? old[key] || '' : fallback);
  const type = old?.shopType || '';
  app.openModal(`
    <h3>${old ? '✏️ แก้ไขร้านของฉัน' : '🛍️ ฝากร้าน ฝากธุรกิจ'}</h3>
    <p style="margin:4px 0 12px;">ลงในชื่อ <strong>${esc(me.nickname)} (${esc(app.roomCode(me.roomId))})</strong> เพื่อนที่กรรมการยืนยันแล้วทุกห้องจะเห็น รวมถึงเบอร์และ LINE ที่ใส่ไว้</p>
    <form id="shopForm" class="form-grid">
      <div class="form-group"><label for="shTitle">ชื่อร้านหรือธุรกิจ *</label><input class="input" id="shTitle" required maxlength="80" value="${val('title')}" placeholder="เช่น ขนมไทยบ้านตุ๊กตา" /></div>
      <div class="form-group"><label for="shType">ประเภท</label><select class="input" id="shType">${TYPES.map((t) => `<option ${t === type ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="form-group"><label for="shBody">ขายอะไร หรือรับทำอะไร *</label><textarea class="input" id="shBody" required maxlength="600" rows="4" placeholder="เล่าสั้นๆ เหมือนบอกเพื่อน">${val('content')}</textarea></div>
      <div class="form-group"><label for="shDeal">ราคาพิเศษให้เพื่อนรุ่น (ไม่มีก็ได้)</label><input class="input" id="shDeal" maxlength="120" value="${val('friendDeal')}" placeholder="เช่น ลด 10% บอกว่าเพื่อน ฉ.ส. 35" /></div>
      <div class="form-group"><label for="shProv">จังหวัด</label><select class="input" id="shProv">${app.provinces(old?.province || me.province || 'พิษณุโลก')}</select></div>
      <div class="form-group"><label for="shPhone">เบอร์โทรร้าน</label><input class="input" id="shPhone" type="tel" inputmode="tel" maxlength="20" value="${val('phone', me.showPhone ? me.phone || '' : '')}" /></div>
      <div class="form-group"><label for="shLine">LINE ID</label><input class="input" id="shLine" maxlength="60" value="${val('lineId', me.showLine ? me.lineId || '' : '')}" /></div>
      <div class="form-group"><label for="shUrl">ลิงก์เพจหรือร้านออนไลน์ (ไม่มีก็ได้)</label><input class="input" id="shUrl" inputmode="url" maxlength="300" value="${val('pageUrl')}" placeholder="https://www.facebook.com/..." /></div>
      <p id="shError" role="alert" style="margin:0;color:#B3261E;font-weight:600;"></p>
      <div class="btn-row" style="justify-content:flex-end;">
        <button type="button" class="btn btn-outline" id="shCancel">ยกเลิก</button>
        <button type="submit" class="btn btn-primary">${old ? 'บันทึก' : 'ฝากร้าน'}</button>
      </div>
    </form>`);
  const get = (id) => document.getElementById(id).value.trim();
  document.getElementById('shCancel').onclick = app.closeModal;
  document.getElementById('shopForm').onsubmit = (e) => {
    e.preventDefault();
    const fail = (msg) => (document.getElementById('shError').textContent = msg);
    let pageUrl = get('shUrl');
    if (pageUrl && !/^https?:\/\//i.test(pageUrl)) pageUrl = `https://${pageUrl}`;
    pageUrl = pageUrl.replace(/^http:/i, 'https:');
    const fields = {
      title: get('shTitle'), shopType: get('shType'), content: get('shBody'), friendDeal: get('shDeal'),
      province: get('shProv'), phone: get('shPhone'), lineId: get('shLine'), pageUrl
    };
    if (!fields.title || !fields.content) return fail('ใส่ชื่อร้านและบอกว่าขายอะไรด้วยนะคะ');
    if (!fields.phone && !fields.lineId && !pageUrl) return fail('ใส่เบอร์โทร LINE หรือลิงก์เพจอย่างน้อย 1 อย่าง เพื่อนจะได้ติดต่อได้ค่ะ');
    if (fields.phone && !/^\+?\d{9,13}$/.test(fields.phone.replace(/[\s().-]/g, ''))) return fail('เบอร์โทรไม่ถูกต้อง ลองดูอีกครั้งนะคะ');
    if (pageUrl && (/[\s"<>]/.test(pageUrl) || !hostOf(pageUrl).includes('.'))) return fail('ลิงก์เพจไม่ถูกต้อง คัดลอกจากหน้าเพจมาวางได้เลยค่ะ');
    if (PAYMENT_TALK.test([fields.title, fields.content, fields.friendDeal, fields.lineId].join(' '))) {
      return fail('ไม่ใส่เลขบัญชีหรือพร้อมเพย์ในแอพนะคะ ให้เพื่อนโทรคุยกันก่อน แล้วค่อยบอกเลขบัญชี');
    }
    const state = app.getState();
    const now = old && state.carePosts.find((p) => p.id === old.id);
    if (now && app.isCommittee()) {
      Object.assign(now, fields, { createdAtMs: Date.now() });
    } else {
      const ids = now ? withOlder(now, state.carePosts) : new Set();
      state.carePosts = state.carePosts.filter((p) => !ids.has(p.id));
      state.carePosts.unshift({
        id: `shop-${Date.now()}`,
        category: 'shop',
        categoryLabel: SHOP_LABEL,
        ...fields,
        contactInfo: '',
        authorId: me.id,
        authorName: `${me.nickname} (${app.roomCode(me.roomId)})`,
        createdAt: '',
        createdAtMs: Date.now(),
        hearts: now ? Number(now.hearts) || 0 : 0,
        ...(now ? { replaces: now.id } : {})
      });
    }
    app.closeModal();
    app.save();
    app.toast(old ? 'บันทึกแล้วค่ะ' : 'ฝากร้านเรียบร้อย ขอให้ขายดีนะคะ 🎉');
  };
}
