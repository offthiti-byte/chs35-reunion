/**
 * ฉ.ส. 35 — "ผู้ช่วย AI แนะนำการใช้งานแอพ" ในหน้าบัญชีของฉัน
 * ทำงานในเครื่อง 100% (ฟรี ไม่มีค่า API ไม่ส่งข้อมูลส่วนตัวออกนอกแอพ ตอบไวทันที!)
 * เพื่อนๆ แตะคำถามยอดฮิต หรือพิมพ์ถามด้วยภาษาพูดได้เลย
 */

const KB = [
  {
    q: 'เปลี่ยนเครื่อง / ชื่อหาย ทำไง?',
    keys: ['เปลี่ยนเครื่อง', 'มือถือใหม่', 'ชื่อหาย', 'ไม่เห็นชื่อ', 'เลือกชื่อ', 'สมัครซ้ำ', 'ล้าง', 'หลุด', 'เข้าไม่ได้', 'เครื่องอื่น', 'ล็อกอิน', 'login'],
    a: 'ชื่อเพื่อนไม่ได้หายค่ะ! แค่เปิดแอพด้วยรหัสรุ่นเดิม → แตะปุ่ม “เลือกชื่อ” มุมบนซ้าย → ค้นหาแล้วแตะชื่อเดิมของตัวเอง (ห้ามกดลงทะเบียนซ้ำนะคะ) → รอกรรมการหรือตัวแทนห้องกดยืนยัน 1 แตะ ข้อมูลและรูปทั้งหมดจะกลับมาครบ 100% ค่ะ!'
  },
  {
    q: 'แก้ข้อมูล / เปลี่ยนรูปตัวเอง?',
    keys: ['แก้', 'เปลี่ยนรูป', 'ใส่รูป', 'อัปโหลด', 'รูปใหม่', 'เบอร์', 'ที่อยู่', 'อาชีพ', 'จังหวัด', 'ชื่อเล่น', 'โปรไฟล์'],
    a: 'ทำได้เองตลอดเลยค่ะ! แตะชื่อตัวเองมุมบน → “บัญชีของฉัน” → กด “✏️ แก้ข้อมูลและรูปของฉัน” เพื่อแก้ข้อมูลหรือใส่รูปใหม่ หรือกด “🎭 เลือกการ์ตูนแทนตัวฉัน” ค่ะ (แอพย่อขนาดรูปให้อัตโนมัติไม่เปลืองพื้นที่)'
  },
  {
    q: 'ติดตั้งแอพลงมือถือ / คอม?',
    keys: ['ติดตั้ง', 'โหลด', 'หน้าจอ', 'ไอคอน', 'โฮม', 'iphone', 'ไอโฟน', 'android', 'แอนดรอย', 'mac', 'แมค', 'windows', 'คอม', 'safari', 'chrome'],
    a: 'ติดตั้งฟรี 0 MB และช่วยให้ชื่อไม่หลุดด้วยค่ะ!\n• จาก LINE ให้แตะ ⋮ → “เปิดในเบราว์เซอร์อื่น” (Safari/Chrome) ก่อน\n• Android / คอม Windows / Mac (Chrome, Edge): กดการ์ดสีฟ้าหน้าแรก “ติดตั้งเลย (1 คลิก)”\n• iPhone / iPad (Safari): แตะปุ่มแชร์ → “เพิ่มไปยังหน้าจอโฮม”\n• Mac (Safari): เมนู File → Add to Dock'
  },
  {
    q: 'ฝากร้าน / โปรโมทธุรกิจเพื่อน?',
    keys: ['ร้าน', 'ธุรกิจ', 'ขาย', 'ฝากร้าน', 'สินค้า', 'อุดหนุน', 'โปรโมท', 'shop', 'ร้านเพื่อน'],
    a: 'ได้เลยค่ะ! เข้าได้ 3 ทาง: ① การ์ด “ร้านเพื่อน” หน้าแรก ② แท็บ “งาน/เที่ยว” → “ร้านเพื่อน” ③ “บัญชีของฉัน” → “ฝากร้าน / แก้ร้านของฉัน” เพื่อนทั้ง 12 ห้องจะได้ช่วยกันอุดหนุนค่ะ!'
  },
  {
    q: 'ลงภาพอวดเพื่อน / คอมเมนต์?',
    keys: ['รูป', 'ภาพ', 'อวดภาพ', 'คอมเมนต์', 'คอมเม้น', 'เม้น', 'ลงภาพ', 'photo', 'gallery', 'สุ่ม'],
    a: 'เลื่อนไปที่การ์ด “อวดภาพเด่นของรุ่น” บนหน้าแรก กด “ลงภาพ” ได้เลยค่ะ!\n• ภาพใหม่จะขึ้นไฮไลท์เด่น (มีเกิน 5 ภาพระบบจะโชว์ 2 ภาพล่าสุด + สุ่ม 3 ภาพเก่า พร้อมปุ่ม “สุ่มภาพอื่น”)\n• แตะที่ภาพไหนก็เปิดดูภาพใหญ่ กดถูกใจ และพิมพ์คอมเมนต์คุยใต้ภาพได้ทันที (เก็บภาพไว้ 2 เดือนค่ะ)'
  },
  {
    q: 'เล่นบิงโกทายชื่อเล่น?',
    keys: ['เกม', 'บิงโก', 'ทายชื่อ', 'ทาย', 'bingo', 'เล่น', 'คะแนน', 'แชมป์'],
    a: 'แตะการ์ด “บิงโกทายชื่อเล่น” บนหน้าแรกค่ะ! เป็นกระดาน 3×3 (ช่องกลางฟรี ★ ฉ.ส. 35) แตะเลือกช่องเพื่อนแล้วทายชื่อเล่นให้ถูก เรียงครบ 3 ช่องแนวนอน/แนวตั้ง/แนวทแยง = BINGO!! เล่นจบกดอวดคะแนนแข่งกับเพื่อนใน LINE ได้เลยค่ะ'
  },
  {
    q: 'กรอกวันเกิด / อวยพรเพื่อน?',
    keys: ['วันเกิด', 'เค้ก', 'อวยพร', 'birthday', 'hbd', 'เกิด'],
    a: 'แตะ “บัญชีของฉัน” → “🎂 วันเกิดของฉัน” ใส่แค่วันกับเดือน (ไม่ต้องใส่ปีเกิดก็ได้ค่ะ) พอถึงวันเกิดของเพื่อน แอพจะเปิดเวทีเค้กหน้าแรกให้เพื่อนทั้งรุ่นมารุมอวยพรกันสนุกๆ เลย!'
  },
  {
    q: 'ฝากโพสต์อิท / โน้ตลับ 2 คน?',
    keys: ['โพสต์อิท', 'โน้ตลับ', 'กล่องจดหมาย', 'inbox', 'ฝากข้อความ', 'กระซิบ', 'ส่วนตัว', 'แซว', 'สติกเกอร์'],
    a: 'แตะชื่อหรือรูปของเพื่อนคนไหนก็ได้ (ได้ทั้งห้องเดียวกันและข้ามห้อง 12 ห้อง!) จะมีหน้าต่างเด้งขึ้นมาเลือกได้ 2 โหมด:\n• โพสต์อิทสาธารณะ: แปะสี+สติกเกอร์โชว์หน้าเพื่อน\n• โน้ตลับส่วนตัว: เห็นกันแค่ 2 คน! ถ้ามีคนส่งมาจะมีตัวเลขสีแดงเด้งที่ปุ่มบัญชีและกระดิ่งค่ะ'
  },
  {
    q: 'เข้าห้องแชทสด & LIVE เปิดกล้อง?',
    keys: ['แชท', 'คุยสด', 'ออนไลน์', 'ไลฟ์', 'live', 'กล้อง', 'meet', 'zoom', 'ประชุม', 'ปิดห้อง', 'ออกจากห้อง', 'ออก'],
    a: '• แชทสด: กดการ์ด “ห้องคุย ฉ.ส. 35” หน้าแรก จุดเขียว = มีเพื่อนออนไลน์คุยสดได้! ตอนจะออกกดปุ่มสีชมพู “✕ ปิด” มุมซ้ายบนได้เลย (ข้อความเก็บ 15 วันเพื่อลดพื้นที่)\n• LIVE เปิดกล้อง: เมื่อเห็นป้าย “LIVE NOW” หน้าแรก แตะ “เข้าเปิดกล้องเลย” จะพาเข้า Google Meet สูงสุด 100 คน เปิดกล้อง-ไมค์-แชร์จอได้ครบค่ะ'
  },
  {
    q: 'ปรับตัวหนังสือให้ใหญ่ขึ้น / โหมดมืด?',
    keys: ['เล็ก', 'ใหญ่', 'ตัวหนังสือ', 'มองไม่เห็น', 'อ่านยาก', 'ฟอนต์', 'มืด', 'สว่าง', 'สี', 'ธีม'],
    a: 'ดูที่แถบบนสุดของแอพได้เลยค่ะ!\n• แตะปุ่ม “ก+” เพื่อขยายตัวหนังสือให้อ่านสบายตา (หรือ “ก-” เพื่อลดขนาด)\n• แตะรูปพระจันทร์/พระอาทิตย์ เพื่อสลับโหมดมืด/สว่างได้ตลอดเวลาค่ะ'
  },
  {
    q: 'อากาศ / PM2.5 พิษณุโลก?',
    keys: ['อากาศ', 'ฝุ่น', 'pm', '2.5', 'พิษณุโลก', 'ฝน', 'ร้อน', 'สุขภาพ', 'หน้ากาก'],
    a: 'ดูที่แถบจิ๋ว 1 บรรทัดใต้การ์ดนับถอยหลังวันงานค่ะ จะแสดงอุณหภูมิและค่าฝุ่น PM2.5 สดของพิษณุโลก พร้อมสีเตือนตามเกณฑ์ไทย แตะเข้าไปดูพยากรณ์ 7 วัน คำแนะนำสุขภาพวัย Gen X และปุ่มเปิดแผนที่ได้ทันทีค่ะ'
  },
  {
    q: 'ลืมรหัสรุ่น / รอแอดมินยืนยัน?',
    keys: ['รหัส', 'รหัสรุ่น', 'ลืมรหัส', 'กรรมการ', 'แอดมิน', 'ยืนยัน', 'รอ', 'ติดต่อ', 'อนุมัติ'],
    a: 'เพื่อความปลอดภัยของรุ่น รหัสรุ่นจะแจกเฉพาะในกลุ่ม LINE ห้องของตัวเองค่ะ ห้ามส่งต่อให้คนนอกรุ่นนะคะ หากขึ้น “รอกรรมการยืนยัน” สามารถกดปุ่ม “แจ้งกรรมการใน LINE” ในหน้าบัญชีของฉัน หรือทักประธานห้องได้เลยค่ะ'
  }
];

function answerQuery(raw) {
  const q = String(raw || '').trim().toLowerCase();
  if (!q) return 'พิมพ์คำถามสั้นๆ เช่น “เปลี่ยนเครื่อง”, “เปลี่ยนรูป”, “ฝากร้าน”, “บิงโก”, “ติดตั้งแอพ” หรือแตะปุ่มคำถามด้านบนได้เลยค่ะ!';
  let best = null;
  let bestScore = 0;
  for (const item of KB) {
    let score = 0;
    for (const k of item.keys) {
      if (q.includes(k.toLowerCase())) score += k.length >= 4 ? 3 : 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  if (best) return best.a;
  return 'ขออภัยค่ะ ยังหาคำตอบตรงเป๊ะไม่เจอ ลองถามด้วยคำสั้นๆ เช่น “เปลี่ยนเครื่อง”, “ลงภาพ”, “ฝากร้าน”, “วันเกิด”, “แชทสด”, “ไลฟ์เปิดกล้อง” หรือ “ติดตั้งแอพ” นะคะ หรือทักถามกรรมการในกลุ่ม LINE ห้องได้เลยค่ะ!';
}

export function openHelpAiModal(ctx) {
  const { esc } = ctx;
  const history = [
    { role: 'bot', text: 'สวัสดีค่ะ! ฉันคือผู้ช่วยการใช้งานแอพ ฉ.ส. 35 มีปัญหาหรืออยากรู้วิธีใช้ส่วนไหน แตะปุ่มด้านล่างหรือพิมพ์ถามได้เลยนะคะ!' }
  ];

  const paint = () => {
    ctx.openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <h3 style="margin:0;font-size:1.1rem;">🤖 ผู้ช่วยแนะนำใช้แอพ ฉ.ส. 35</h3>
        <button type="button" class="icon-circle-btn" id="haiClose" aria-label="ปิดผู้ช่วย" style="width:auto;padding:0 12px;border-radius:999px;font-size:.86rem;">✕ ปิด</button>
      </div>
      <div id="haiLog" style="display:flex;flex-direction:column;gap:8px;max-height:38vh;overflow:auto;padding:10px;border-radius:16px;background:#F8F6F0;border:2px solid #111;margin-bottom:8px;">
        ${history
          .map((m) =>
            m.role === 'user'
              ? `<div style="align-self:flex-end;max-width:85%;background:#C6F135;color:#111;border:2px solid #111;border-radius:16px 16px 4px 16px;padding:8px 12px;font-weight:700;font-size:.9rem;white-space:pre-line;">${esc(m.text)}</div>`
              : `<div style="align-self:flex-start;max-width:92%;background:#FFF;color:#111;border:2px solid #111;border-radius:16px 16px 16px 4px;padding:9px 12px;font-size:.9rem;line-height:1.48;white-space:pre-line;box-shadow:2px 2px 0 #111;">${esc(m.text)}</div>`
          )
          .join('')}
      </div>
      <div style="display:flex;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;gap:6px;padding:2px 0 8px;margin-bottom:6px;">
        ${KB.slice(0, 8)
          .map((item, i) => `<button type="button" class="btn btn-outline btn-sm" data-hai-q="${i}" style="flex:0 0 auto;white-space:nowrap;font-size:.8rem;min-height:36px;padding:4px 11px;">${esc(item.q)}</button>`)
          .join('')}
      </div>
      <form id="haiForm" style="display:flex;gap:8px;align-items:center;">
        <input id="haiInput" class="input" type="text" maxlength="160" placeholder="พิมพ์ถาม เช่น เปลี่ยนเครื่องทำไง?" style="flex:1;min-width:0;min-height:44px;" />
        <button type="submit" class="btn btn-primary btn-sm" style="min-height:44px;white-space:nowrap;">ถามเลย</button>
      </form>
      <p style="margin:8px 0 0;font-size:.76rem;color:var(--ink-muted);text-align:center;">ตอบอัตโนมัติในเครื่อง 100% • ไม่ส่งข้อมูลส่วนตัวออกนอกแอพ</p>
    `);
    const log = document.getElementById('haiLog');
    if (log) log.scrollTop = log.scrollHeight;
    document.getElementById('haiClose').onclick = ctx.closeModal;
    document.querySelectorAll('[data-hai-q]').forEach((b) => {
      b.onclick = () => {
        const item = KB[Number(b.dataset.haiQ)];
        history.push({ role: 'user', text: item.q });
        history.push({ role: 'bot', text: item.a });
        paint();
      };
    });
    document.getElementById('haiForm').onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById('haiInput');
      const q = inp.value.trim();
      if (!q) return;
      history.push({ role: 'user', text: q });
      history.push({ role: 'bot', text: answerQuery(q) });
      paint();
    };
  };

  paint();
}
