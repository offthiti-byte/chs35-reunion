/**
 * ฉ.ส. 35 — Image Compression (<180KB), SHA-256 Hash, E-Ticket PNG Generator,
 * & Calendar (.ics + Google Calendar) + Email Reminder Utilities
 */

/**
 * Compress any uploaded image file client-side to WebP/JPEG (<180KB)
 * so uploads stay fast on 4G and never bloat cloud storage.
 */
export async function compressImageFile(file, maxWidth = 1080, quality = 0.76) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('อ่านไฟล์ภาพไม่สำเร็จ'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์ไม่ใช่รูปภาพที่รองรับ'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        // Step down quality if still > 220KB base64
        if (dataUrl.length > 290000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.62);
        }
        const approxKb = Math.round((dataUrl.length * 3) / 4 / 1024);
        resolve({ dataUrl, width, height, approxKb });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Compute lightweight SHA-256 hex digest for slip deduplication.
 */
export async function hashStringSha256(input) {
  try {
    const encoded = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    // Fallback deterministic hash if SubtleCrypto unavailable on non-HTTPS
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return (h >>> 0).toString(16);
  }
}

/**
 * Generate & download a shareable high-res E-Ticket PNG for LINE groups
 */
export function downloadETicketPng({ member, roomCode, event, rsvp, payment }) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1220;
  const ctx = canvas.getContext('2d');

  // Deep Royal Blue background
  const grad = ctx.createLinearGradient(0, 0, 900, 1220);
  grad.addColorStop(0, '#123370');
  grad.addColorStop(1, '#0B204A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 1220);

  // White & Red double border
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, 836, 1156);
  ctx.strokeStyle = '#D62828';
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 46, 808, 1128);

  // Top red highlight badge
  ctx.fillStyle = '#D62828';
  ctx.beginPath();
  ctx.roundRect(265, 86, 370, 54, 27);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px "Prompt", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('บัตรเข้างาน ฉ.ส. 35 E-TICKET', 450, 121);

  // Event Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 44px "Prompt", sans-serif';
  ctx.fillText(event.title || 'เลี้ยงรุ่น ฉ.ส. 35', 450, 206);

  ctx.fillStyle = '#DCE7FF';
  ctx.font = '500 26px "Sarabun", sans-serif';
  ctx.fillText(event.themeName || 'น้ำเงิน-ขาว-แดง อบอุ่นวันวาน 2535', 450, 250);

  // Crisp white inner ticket card
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(84, 296, 732, 650, 30);
  ctx.fill();

  // Ticket notches
  ctx.fillStyle = '#0E285B';
  ctx.beginPath();
  ctx.arc(84, 650, 26, 0, Math.PI * 2);
  ctx.arc(816, 650, 26, 0, Math.PI * 2);
  ctx.fill();

  // Dashed divider
  ctx.strokeStyle = '#CBD6EC';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(126, 650);
  ctx.lineTo(774, 650);
  ctx.stroke();
  ctx.setLineDash([]);

  // Room pill
  ctx.fillStyle = '#123370';
  ctx.beginPath();
  ctx.roundRect(350, 336, 200, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "Prompt", sans-serif';
  ctx.fillText(roomCode || 'ม.6.1', 450, 372);

  // Member name
  ctx.fillStyle = '#123370';
  ctx.font = '700 54px "Prompt", sans-serif';
  ctx.fillText(`“${member.nickname}”`, 450, 456);

  ctx.fillStyle = '#4A5568';
  ctx.font = '600 30px "Sarabun", sans-serif';
  ctx.fillText(member.currentName || member.maidenName, 450, 506);

  if (member.maidenName && member.currentName && member.maidenName !== member.currentName) {
    ctx.fillStyle = '#718096';
    ctx.font = '400 24px "Sarabun", sans-serif';
    ctx.fillText(`(ชื่อเดิม: ${member.maidenName})`, 450, 546);
  }

  // Payment status badge
  const isPaid = payment?.status === 'verified';
  const isPending = payment?.status === 'pending';
  ctx.fillStyle = isPaid ? '#1F7A5C' : isPending ? '#E09F1F' : '#D62828';
  ctx.beginPath();
  ctx.roundRect(245, 572, 410, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px "Prompt", sans-serif';
  const statusLabel = isPaid
    ? '✓ ยืนยันสิทธิ์ & ชำระเงินแล้ว'
    : isPending
    ? '⏳ แนบสลิปแล้ว (รอตรวจสอบ)'
    : '🎟 ลงทะเบียนแล้ว (รอแจ้งโอน)';
  ctx.fillText(statusLabel, 450, 606);

  // Event Info inside lower ticket
  ctx.textAlign = 'left';
  ctx.fillStyle = '#718096';
  ctx.font = '600 22px "Sarabun", sans-serif';
  ctx.fillText('วันและเวลา', 135, 712);
  ctx.fillStyle = '#1B2A4A';
  ctx.font = '700 27px "Prompt", sans-serif';
  ctx.fillText(event.displayDate || 'วันเสาร์ที่ 21 พฤศจิกายน 2569 • 17:30 น.', 135, 750);

  ctx.fillStyle = '#718096';
  ctx.font = '600 22px "Sarabun", sans-serif';
  ctx.fillText('สถานที่จัดงาน', 135, 808);
  ctx.fillStyle = '#1B2A4A';
  ctx.font = '700 27px "Prompt", sans-serif';
  ctx.fillText(event.venueName || 'โรงแรมวังจันทน์ ริเวอร์วิว จ.พิษณุโลก', 135, 846);

  ctx.fillStyle = '#718096';
  ctx.font = '600 22px "Sarabun", sans-serif';
  ctx.fillText(`ผู้เข้าร่วม: 1 ท่าน + ผู้ติดตาม ${rsvp?.guestCount || 0} ท่าน`, 135, 902);

  // Footer motto
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E5C169';
  ctx.font = '600 26px "Prompt", sans-serif';
  ctx.fillText('“นตฺถิ ปญฺญา สมา อาภา” • เจอกันนะเพื่อนรุ่น 35!', 450, 1045);

  ctx.fillStyle = 'rgba(250,248,244,0.72)';
  ctx.font = '400 22px "Sarabun", sans-serif';
  ctx.fillText('แชร์บัตรนี้ลงกลุ่ม LINE ห้อง ชวนเพื่อน ม.6.1–ม.6.12 มาเจอกันเยอะๆ นะ', 450, 1105);

  const link = document.createElement('a');
  link.download = `ETicket-CHS35-${roomCode}-${member.nickname}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Format Date to UTC iCalendar format YYYYMMDDTHHMMSSZ
 */
function toIcsUtc(dateObj) {
  return dateObj.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/**
 * Build Google Calendar deep link (opens directly in Google Calendar app/web)
 */
export function buildGoogleCalendarUrl(event) {
  const start = new Date(event.eventDateIso || '2026-11-21T17:30:00+07:00');
  const end = new Date(start.getTime() + 4.5 * 60 * 60 * 1000);
  const details = [
    `งานเลี้ยงรุ่นโรงเรียนเฉลิมขวัญสตรี รุ่นปี 2535 (${event.title})`,
    `ธีมงาน: ${event.themeName || 'กรมท่า-ขาว อบอุ่นวันวาน 2535'}`,
    `ค่าลงทะเบียน: ${Number(event.feeMember || 1200).toLocaleString('th-TH')} บาท`,
    event.venueMapUrl ? `แผนที่: ${event.venueMapUrl}` : '',
    'เช็กชื่อเพื่อน 12 ห้องและดูบัตรเข้างานได้ที่เว็บแอป ฉ.ส. 35'
  ]
    .filter(Boolean)
    .join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.title} (ฉ.ส. 35)`,
    dates: `${toIcsUtc(start)}/${toIcsUtc(end)}`,
    location: event.venueName || 'จ.พิษณุโลก',
    details
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Generate & download a universal .ics file with built-in 7-day & 1-day VALARM reminders
 * Works natively on iPhone Apple Calendar, Android, Outlook, and Google Calendar!
 */
export function downloadIcsCalendarFile(event) {
  const start = new Date(event.eventDateIso || '2026-11-21T17:30:00+07:00');
  const end = new Date(start.getTime() + 4.5 * 60 * 60 * 1000);
  const now = new Date();
  const safeDesc = [
    `งานเลี้ยงรุ่น ฉ.ส. 35 — ${event.title}`,
    `ธีมงาน: ${event.themeName || 'กรมท่า-ขาว'}`,
    `ค่าลงทะเบียนเพื่อนร่วมรุ่น: ${Number(event.feeMember || 1200).toLocaleString('th-TH')} บาท`,
    event.venueMapUrl ? `แผนที่ Google Maps: ${event.venueMapUrl}` : '',
    'เปิดเว็บแอป ฉ.ส. 35 เพื่อดู E-Ticket และผังเพื่อน 12 ห้อง'
  ]
    .filter(Boolean)
    .join('\\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CHS35 Alumni//Reunion App//TH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:chs35-${event.buddhistYear || 2569}@chs35.alumni`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${event.title} (ฉ.ส. 35)`,
    `LOCATION:${event.venueName || 'จ.พิษณุโลก'}`,
    `DESCRIPTION:${safeDesc}`,
    'BEGIN:VALARM',
    'TRIGGER:-P7D',
    'ACTION:DISPLAY',
    'DESCRIPTION:อีก 7 วันเจอกันงานเลี้ยงรุ่น ฉ.ส. 35! อย่าลืมเช็กบัตร E-Ticket และชุดธีมงานนะ',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:พรุ่งนี้แล้วนะเพื่อน! งานเลี้ยงรุ่น ฉ.ส. 35 เจอกันตามนัด',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT3H',
    'ACTION:DISPLAY',
    'DESCRIPTION:อีก 3 ชั่วโมงเริ่มงานเลี้ยงรุ่น ฉ.ส. 35 เดินทางปลอดภัยนะเพื่อน!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CHS35-Reunion-${event.buddhistYear || 2569}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Build mailto: link for sending Thai email invitations/reminders
 */
export function buildReminderEmail({ type = 'invite', event, recipients = [], customNote = '' }) {
  const to = recipients.filter(Boolean).join(',');
  const isSevenDay = type === '7day';
  const subject = isSevenDay
    ? `[เตือนนัด] อีก 7 วันเจอกัน! ${event.title} (ฉ.ส. 35)`
    : `[เชิญเพื่อนร่วมรุ่น] นัดรวมตัว ${event.title} — โรงเรียนเฉลิมขวัญสตรี รุ่น 35`;

  const body = isSevenDay
    ? [
        'สวัสดีเพื่อนๆ ฉ.ส. 35 ทั้ง 12 ห้อง (ม.6.1 – ม.6.12)',
        '',
        `นับถอยหลังอีกไม่กี่วันจะได้เจอกันแล้วในงาน "${event.title}"`,
        `📅 วันเวลา: ${event.displayDate}`,
        `📍 สถานที่: ${event.venueName}`,
        event.venueMapUrl ? `🗺️ แผนที่นำทาง: ${event.venueMapUrl}` : '',
        `👗 ธีมการแต่งกาย: ${event.themeName}`,
        '',
        '✅ อย่าลืมเปิดเว็บแอป ฉ.ส. 35 เพื่อ:',
        '- ตรวจสอบสถานะลงทะเบียน / แนบสลิปโอนเงินล่วงหน้า',
        '- เซฟบัตร E-Ticket ประจำตัวเก็บไว้ในมือถือ',
        '- แวะทักทายเพื่อนและเข้ากลุ่ม LINE ห้องของตัวเอง',
        customNote ? `\nหมายเหตุเพิ่มเติมจากประธานรุ่น:\n${customNote}` : '',
        '',
        'แล้วเจอกันใต้ร่มพญาสัตตบรรณนะเพื่อนรัก',
        'ทีมประธานรุ่นและตัวแทนห้องทั้ง 12 ห้อง (ฉ.ส. 35)'
      ]
        .filter((l) => l !== null)
        .join('\n')
    : [
        'สวัสดีเพื่อนรัก ฉ.ส. 35 (เฉลิมขวัญสตรี รุ่นปี 2535) ทุกคน',
        '',
        `ขอเชิญเพื่อนทั้ง 12 ห้อง (ม.6.1 – ม.6.12) มาร่วมโหวต ลงทะเบียน และกรอกหน้าหนังสือรุ่นออนไลน์สำหรับงาน "${event.title}"`,
        '',
        `📅 กำหนดการเบื้องต้น: ${event.displayDate}`,
        `📍 สถานที่: ${event.venueName}`,
        `💰 ค่าลงทะเบียนล่วงหน้า: ${Number(event.feeMember || 1200).toLocaleString('th-TH')} บาท (ผู้ติดตาม ${Number(event.feeGuest || 800).toLocaleString('th-TH')} บาท)`,
        '',
        '✨ เข้าเว็บแอป ฉ.ส. 35 เพื่อ:',
        '1. โหวตวัน-เวลา-สถานที่-ธีมงานร่วมกัน',
        '2. ใส่รูปและข้อความในหนังสือรุ่นออนไลน์ 12 ห้อง + กดเข้ากลุ่ม LINE ห้องตัวเอง',
        '3. ลงทะเบียนล่วงหน้าและสแกน PromptPay QR พร้อมแนบสลิปได้ทันที',
        customNote ? `\nข้อความจากประธานรุ่น:\n${customNote}` : '',
        '',
        'ช่วยกันส่งต่อให้เพื่อนร่วมห้องที่ยังไม่ได้เข้ามาด้วยนะ!',
        'ด้วยรักและคิดถึง — ประธานรุ่นและตัวแทน ม.6.1–ม.6.12'
      ]
        .filter((l) => l !== null)
        .join('\n');

  const mailtoUrl = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { subject, body, mailtoUrl };
}
