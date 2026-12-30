/**
 * ฉ.ส. 35 — Genuine Thai PromptPay (EMVCo) Payload + QR SVG Generator
 * Follows Bank of Thailand PromptPay standard (AID A000000677010111, THB 764, CRC16-CCITT-FALSE).
 */

function tlv(tag, value) {
  const len = String(value.length).padStart(2, '0');
  return `${tag}${len}${value}`;
}

function crc16Ccitt(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function sanitizePromptPayTarget(raw) {
  return String(raw || '').replace(/[^0-9]/g, '');
}

export function generatePromptPayPayload(targetRaw, amount = 0) {
  const digits = sanitizePromptPayTarget(targetRaw);
  if (!digits) return '';

  let subTag = '01';
  let formattedTarget = digits;

  if (digits.length === 10 && digits.startsWith('0')) {
    // Thai mobile phone: 0066 + 9 digits
    subTag = '01';
    formattedTarget = '0066' + digits.slice(1);
  } else if (digits.length === 13) {
    // National ID / Tax ID
    subTag = '02';
    formattedTarget = digits;
  } else if (digits.length === 15) {
    // e-Wallet ID
    subTag = '03';
    formattedTarget = digits;
  } else {
    // Fallback pad/trim as phone
    subTag = '01';
    formattedTarget = digits.startsWith('66') ? '00' + digits : '0066' + digits.replace(/^0+/, '');
  }

  const merchantInfo = tlv('00', 'A000000677010111') + tlv(subTag, formattedTarget);
  const numAmount = Number(amount);
  const hasAmount = Number.isFinite(numAmount) && numAmount > 0;

  let payload =
    tlv('00', '01') + // Payload Format Indicator
    tlv('01', hasAmount ? '12' : '11') + // 12 = Dynamic (with amount), 11 = Static
    tlv('29', merchantInfo) +
    tlv('58', 'TH') +
    tlv('53', '764'); // THB

  if (hasAmount) {
    payload += tlv('54', numAmount.toFixed(2));
  }

  payload += '6304';
  payload += crc16Ccitt(payload);
  return payload;
}

/**
 * Render any text/URL/PromptPay payload into a crisp SVG QR code
 * using global `qrcode` (qrcode-generator) with a graceful fallback.
 */
export function renderQrSvg(text, cellSize = 5, margin = 3) {
  if (!text) return '';
  if (typeof window !== 'undefined' && typeof window.qrcode === 'function') {
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize, margin, scalable: true });
  }
  return `<div class="qr-fallback">QR Ready: ${text.slice(0, 18)}...</div>`;
}

/**
 * Render a downloadable PromptPay QR PNG card (with header, account name & amount)
 * so Gen X users can tap "บันทึก QR ไว้สแกนในแอปธนาคาร" effortlessly.
 */
export function downloadPromptPayQrImage({ target, accountName, bankName, accountNo, amount, eventTitle }) {
  const payload = generatePromptPayPayload(target, amount);
  if (!payload || typeof window.qrcode !== 'function') return false;

  const qr = window.qrcode(0, 'M');
  qr.addData(payload);
  qr.make();
  const count = qr.getModuleCount();

  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 980;
  const ctx = canvas.getContext('2d');

  // Background Crisp White
  ctx.fillStyle = '#F6F8FC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header Royal Blue Bar
  ctx.fillStyle = '#123370';
  ctx.fillRect(0, 0, canvas.width, 148);

  // Red Highlight accent line
  ctx.fillStyle = '#D62828';
  ctx.fillRect(0, 148, canvas.width, 10);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 38px "Prompt", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('พร้อมเพย์ ฉ.ส. 35 (PromptPay)', 360, 74);

  ctx.fillStyle = '#DCE7FF';
  ctx.font = '500 24px "Sarabun", sans-serif';
  ctx.fillText(eventTitle || 'งานเลี้ยงรุ่นเฉลิมขวัญสตรี รุ่น 35', 360, 118);

  // White QR container
  const boxSize = 450;
  const boxX = (720 - boxSize) / 2;
  const boxY = 190;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#123370';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxSize, boxSize, 24);
  ctx.fill();
  ctx.stroke();

  // Draw QR modules
  const qrPad = 34;
  const tile = (boxSize - qrPad * 2) / count;
  ctx.fillStyle = '#123370';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        ctx.fillRect(
          Math.floor(boxX + qrPad + c * tile),
          Math.floor(boxY + qrPad + r * tile),
          Math.ceil(tile),
          Math.ceil(tile)
        );
      }
    }
  }

  // Amount & Bank Account Details
  ctx.fillStyle = '#D62828';
  ctx.font = '700 44px "Prompt", sans-serif';
  const amtText = amount > 0 ? `ยอดโอน ${Number(amount).toLocaleString('th-TH')} บาท` : 'ระบุยอดตามจริง';
  ctx.fillText(amtText, 360, 708);

  ctx.fillStyle = '#123370';
  ctx.font = '700 28px "Sarabun", sans-serif';
  ctx.fillText(accountName || 'บัญชีกลางรุ่น ฉ.ส. 35', 360, 760);

  ctx.fillStyle = '#132038';
  ctx.font = '600 25px "Sarabun", sans-serif';
  ctx.fillText(`${bankName || 'พร้อมเพย์'} ${accountNo ? `• เลขบัญชี: ${accountNo}` : ''}`, 360, 804);

  ctx.fillStyle = '#5B6478';
  ctx.font = '500 23px "Sarabun", sans-serif';
  ctx.fillText(`พร้อมเพย์: ${target}`, 360, 846);
  ctx.fillText('สแกนจ่ายได้ทุกแอปธนาคาร แล้วนำสลิปกลับมาแนบในเว็บ ฉ.ส. 35', 360, 912);

  const link = document.createElement('a');
  link.download = `PromptPay-CHS35-${amount || 'reunion'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return true;
}
