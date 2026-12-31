/**
 * เปลี่ยนอิโมจินำหน้าปุ่ม หัวข้อ และป้าย เป็นไอคอนลายเส้นชุดเดียวกันทั้งแอพ (js/icons.js)
 * ข้อความในโค้ดเขียนอิโมจิได้ตามเดิม เพราะใช้ทั้งในหน้าเว็บและข้อความส่งเข้า LINE
 * ไม่แตะข้อความที่เพื่อนพิมพ์เอง ปุ่มแสดงความรู้สึก และหัวข้อบนเวทีการ์ตูน
 */
import { icon } from './icons.js';

const MAP = {
  '💬': 'chat', '💭': 'chat', '✅': 'check', '❌': 'close', '✕': 'close', '🗑': 'trash', '👋': 'wave', '📅': 'calendar', '🗓': 'calendar', '👑': 'crown', '📣': 'megaphone', '📢': 'megaphone',
  '🤝': 'people', '👥': 'people', '✏': 'pencil', '✍': 'pencil', '📝': 'pencil', '➕': 'plus', '⏳': 'clock', '⏰': 'clock', '💳': 'card', '💰': 'card', '🏦': 'bank', '👤': 'user', '🪪': 'user', '🙋': 'user', '🔒': 'lock', '🔑': 'key',
  '💾': 'save', '📸': 'camera', '📷': 'camera', '🖼': 'image', '📋': 'copy', '📹': 'video', '🎥': 'video', '📧': 'mail', '📩': 'mail', '💌': 'mail', '📍': 'pin', '📌': 'tack', '🗺': 'map', '✈': 'plane',
  '🛍': 'shop', '📱': 'phone', '📲': 'phone', '🗳': 'vote', '🔍': 'search', '🔎': 'search', '🏫': 'school', '🏠': 'home', '🏆': 'trophy', '🏅': 'trophy', '▶': 'playing', '🎬': 'play', '⏹': 'stop', '❚': 'pause', '⏸': 'pause',
  '🌿': 'leaf', '💡': 'bulb', '🎭': 'mask', '📞': 'call', '🎵': 'music', '🎧': 'music', '🎙': 'mic', '🎤': 'mic', '🔊': 'sound', '🔇': 'mute', '⚠': 'alert', '🛡': 'shield', '🔄': 'refresh', '🧹': 'refresh', '📖': 'book', '📚': 'book',
  '🎮': 'game', '🔗': 'link', '🎟': 'ticket', '🎫': 'ticket', '☁': 'cloud', '🔔': 'bell', '💼': 'bag', '⚙': 'gear', '📊': 'chart', '🎨': 'palette', '🩺': 'pulse'
};
const LEAD = /^\s*(\p{Extended_Pictographic}|✕|❚+)(?:\uFE0F|\u200D[\p{Extended_Pictographic}♀♂]|[\u{1F3FB}-\u{1F3FF}])*\s*/u;
const WHERE = 'button,.btn,summary,label,h2,h3,h4,.badge-soft,.badge-gold,.room-pill,.yb-photo-tag,.yb-meta-list > div,.toggle-row strong,.broadcast-text,.section-sub,[data-icons]';
const SKIP = '.story-ring-item,.react-chip,#newsStrip h2,#newsTrack,#bdayStage h2,[data-react-kind],[data-icons="off"],.story-polaroid h3,article h3,select,textarea,[contenteditable]';

/** ข้อความชิ้นแรกที่มองเห็นในปุ่มหรือหัวข้อ */
function firstText(el) {
  for (const n of el.childNodes) {
    if (n.nodeType === 3) {
      if (n.data.trim()) return n;
    } else if (n.nodeType === 1) {
      return /^(svg|img|input|select|video)$/i.test(n.tagName) ? null : firstText(n);
    }
  }
  return null;
}

function dress(el) {
  if (el.closest(SKIP)) return;
  const text = firstText(el);
  const hit = text?.data.match(LEAD);
  const name = hit && MAP[hit[1][0] === '❚' ? '❚' : hit[1]];
  if (!name) return;
  const tag = document.createElement('span');
  tag.className = 'emo';
  tag.style.cssText = 'display:inline-flex;vertical-align:-0.22em;flex:0 0 auto;';
  tag.innerHTML = icon(name, 20);
  const rest = text.data.slice(hit[0].length);
  text.data = rest;
  if (el.textContent.trim()) tag.style.marginRight = '0.38em';
  text.before(tag);
}

function scan(root) {
  if (root.nodeType === 3) root = root.parentElement;
  if (!root || root.nodeType !== 1) return;
  const host = root.closest(WHERE);
  if (host) dress(host);
  root.querySelectorAll(WHERE).forEach(dress);
}

export function initEmojiIcons() {
  scan(document.body);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') scan(m.target);
      else m.addedNodes.forEach(scan);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
