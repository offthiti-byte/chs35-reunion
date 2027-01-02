/**
 * ฉ.ส. 35 — "แถบจิ๋ว 1 บรรทัด อากาศ & PM2.5 พิษณุโลก + คำแนะนำสุขภาพวัย Gen X"
 * ใช้ข้อมูลฟรีจาก Open-Meteo (ไม่ต้องใช้ API Key, ไม่กระทบฐานข้อมูลสมาชิก)
 * แคชไว้ 30 นาทีเพื่อให้แอพเปิดไว และไม่รบกวนหน้าแรก
 */
import { icon } from './icons.js';

const LAT = 16.8211;
const LON = 100.2659;
const CACHE_KEY = 'chs35_plk_wx_v1';
const TTL_MS = 30 * 60 * 1000;

const WX_LABEL = (code) => {
  if (code === 0) return 'ฟ้าโปร่ง';
  if (code <= 3) return 'มีเมฆบางส่วน';
  if (code === 45 || code === 48) return 'มีหมอก';
  if (code >= 51 && code <= 67) return 'มีฝน';
  if (code >= 80 && code <= 82) return 'ฝนซู่';
  if (code >= 95) return 'ฝนฟ้าคะนอง';
  return 'อากาศปกติ';
};

/** เกณฑ์ PM2.5 ของไทย (กรมควบคุมมลพิษ µg/m³) */
function pmLevel(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return { label: 'กำลังเช็ก', bg: '#E5E7EB', fg: '#111', tip: 'แตะอัปเดตข้อมูลฝุ่นและอากาศล่าสุดของพิษณุโลกค่ะ' };
  if (n <= 15) return { label: 'ดีมาก', bg: '#70D6FF', fg: '#111', tip: 'อากาศสดชื่นมาก! เหมาะแก่การเดินออกกำลังกายตอนเช้าและท่องเที่ยวพิษณุโลกค่ะ' };
  if (n <= 25) return { label: 'ดี', bg: '#C6F135', fg: '#111', tip: 'อากาศดี สบายตัว ออกไปเดินเล่นรับลมและนัดเจอเพื่อนๆ ได้ตามปกติเลยค่ะ' };
  if (n <= 37.5) return { label: 'ปานกลาง', bg: '#FFD670', fg: '#111', tip: 'คนที่มีภูมิแพ้หรือทางเดินหายใจไว ควรลดกิจกรรมกลางแจ้งนานๆ และดื่มน้ำเยอะๆ นะคะ' };
  if (n <= 75) return { label: 'เริ่มมีผลกระทบ', bg: '#FB923C', fg: '#111', tip: 'แนะนำใส่หน้ากากอนามัย (N95/KF94) เมื่อออกกลางแจ้ง ปิดหน้าต่าง และพักผ่อนให้เพียงพอนะคะ' };
  return { label: 'มีผลกระทบ', bg: '#FF2E63', fg: '#FFF', tip: 'ค่าฝุ่นสูงมากค่ะ! งดออกกำลังกายกลางแจ้ง ใส่หน้ากาก N95 และดูแลสุขภาพเป็นพิเศษนะคะ' };
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (!obj?.at || !obj?.data) return null;
    return obj;
  } catch {
    return null;
  }
}

function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
  } catch { /* ignore */ }
}

let inflight = null;

async function fetchWeather(force = false) {
  const cached = readCache();
  if (!force && cached && Date.now() - cached.at < TTL_MS) return cached.data;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const [wxRes, aqRes] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,relative_humidity_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FBangkok&forecast_days=7`),
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&current=pm2_5,pm10&timezone=Asia%2FBangkok`)
      ]);
      const wx = wxRes.ok ? await wxRes.json() : null;
      const aq = aqRes.ok ? await aqRes.json() : null;
      if (!wx?.current && !aq?.current) return cached?.data || null;
      const data = {
        temp: Math.round(Number(wx?.current?.temperature_2m)),
        humidity: Math.round(Number(wx?.current?.relative_humidity_2m)),
        code: Number(wx?.current?.weather_code ?? 0),
        pm25: aq?.current?.pm2_5 != null ? Math.round(Number(aq.current.pm2_5) * 10) / 10 : null,
        pm10: aq?.current?.pm10 != null ? Math.round(Number(aq.current.pm10)) : null,
        daily: (wx?.daily?.time || []).map((t, i) => ({
          date: t,
          code: Number(wx.daily.weather_code?.[i] ?? 0),
          tmax: Math.round(Number(wx.daily.temperature_2m_max?.[i] ?? 0)),
          tmin: Math.round(Number(wx.daily.temperature_2m_min?.[i] ?? 0)),
          rain: Number(wx.daily.precipitation_probability_max?.[i] ?? 0)
        })),
        updatedAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
      };
      writeCache(data);
      return data;
    } catch {
      return cached?.data || null;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

const CSS = `
.plk-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:9px 13px;border-radius:16px;background:#FFF;border:2px solid #111;box-shadow:3px 3px 0 #111;color:#111;font-family:var(--font-body);font-size:.86rem;font-weight:700;cursor:pointer;text-align:left;min-height:44px;box-sizing:border-box;transition:transform .12s ease,box-shadow .12s ease}
.plk-strip:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #111}
.plk-main{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0;line-height:1.3}
.plk-pm{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;border:1.5px solid #111;font-family:'Space Grotesk','Mitr',sans-serif;font-size:.78rem;font-weight:700;white-space:nowrap}
.plk-more{flex:0 0 auto;font-size:.8rem;font-weight:700;color:#111;white-space:nowrap;text-decoration:underline}
.plk-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}
.plk-kpi{border:2px solid #111;border-radius:14px;padding:10px 12px;background:#F8F6F0;text-align:center;box-shadow:2px 2px 0 #111}
.plk-kpi strong{display:block;font-family:'Space Grotesk','Mitr',sans-serif;font-size:1.35rem;line-height:1.15;color:#111}
.plk-kpi span{font-size:.8rem;font-weight:700;color:#333}
.plk-tip{padding:11px 13px;border-radius:14px;border:2px solid #111;font-size:.9rem;line-height:1.45;font-weight:600;margin:8px 0 12px}
.plk-days{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.plk-day{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 11px;border-radius:12px;border:1.5px solid #111;background:#FFF;font-size:.85rem;font-weight:600}
.plk-day.reunion{background:#C6F135;border-width:2px;font-weight:700}
`;

function ensureCss() {
  if (!document.getElementById('plkWxCss')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="plkWxCss">${CSS}</style>`);
  }
}

function stripInner(data) {
  if (!data) {
    return `<span class="plk-main">${icon('sun', 16)}<span>พิษณุโลก • แตะเช็กอากาศ &amp; PM2.5</span></span><span class="plk-more">ดูรายละเอียด ›</span>`;
  }
  const lv = pmLevel(data.pm25);
  const tempTxt = Number.isFinite(data.temp) ? `${data.temp}°C ${WX_LABEL(data.code)}` : WX_LABEL(data.code);
  const pmTxt = data.pm25 != null ? `PM2.5: ${data.pm25} (${lv.label})` : 'PM2.5: -';
  return `<span class="plk-main"><span>พิษณุโลก ${tempTxt}</span><span class="plk-pm" style="background:${lv.bg};color:${lv.fg};">${pmTxt}</span></span><span class="plk-more">สุขภาพ/7 วัน ›</span>`;
}

export function renderPlkWeatherStrip() {
  ensureCss();
  const cached = readCache()?.data || null;
  return `<button type="button" id="plkWeatherStrip" class="plk-strip" aria-label="สภาพอากาศและค่าฝุ่น PM2.5 จังหวัดพิษณุโลก">${stripInner(cached)}</button>`;
}

export function bindPlkWeatherStrip(ctx) {
  const btn = document.getElementById('plkWeatherStrip');
  if (!btn) return;
  btn.onclick = () => openPlkWeatherModal(ctx);
  fetchWeather(false).then((data) => {
    const live = document.getElementById('plkWeatherStrip');
    if (live && data) live.innerHTML = stripInner(data);
  });
}

async function openPlkWeatherModal(ctx) {
  ensureCss();
  const { esc } = ctx;
  const paint = (data, loading = false) => {
    const lv = pmLevel(data?.pm25);
    const mapUrl = ctx.venueMapUrl || 'https://maps.google.com/?q=พิษณุโลก';
    const dayRows = (data?.daily || [])
      .map((d) => {
        const dt = new Date(`${d.date}T00:00:00+07:00`);
        const label = dt.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' });
        const isReunion = d.date === '2027-03-13';
        return `<div class="plk-day${isReunion ? ' reunion' : ''}">
          <span>${esc(label)}${isReunion ? ' • วันงาน!' : ''}</span>
          <span>${esc(WX_LABEL(d.code))}${d.rain >= 25 ? ` • ฝน ${d.rain}%` : ''}</span>
          <strong>${d.tmin}–${d.tmax}°C</strong>
        </div>`;
      })
      .join('');

    ctx.openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <h3 style="margin:0;font-size:1.12rem;">อากาศ &amp; PM2.5 พิษณุโลก</h3>
        <button type="button" class="icon-circle-btn" id="plkCloseBtn" aria-label="ปิดหน้าต่าง" style="width:auto;padding:0 12px;border-radius:999px;font-size:.86rem;">✕ ปิด</button>
      </div>
      ${
        loading && !data
          ? '<p style="text-align:center;padding:20px;">กำลังดึงข้อมูลอากาศล่าสุดจากพิษณุโลก...</p>'
          : !data
            ? '<p style="text-align:center;padding:16px;">ตอนนี้ดึงข้อมูลอากาศไม่ได้ กรุณาลองใหม่อีกครั้งค่ะ</p>'
            : `<div class="plk-grid">
                 <div class="plk-kpi">
                   <strong>${Number.isFinite(data.temp) ? `${data.temp}°C` : '-'}</strong>
                   <span>${esc(WX_LABEL(data.code))}${Number.isFinite(data.humidity) ? ` • ชื้น ${data.humidity}%` : ''}</span>
                 </div>
                 <div class="plk-kpi" style="background:${lv.bg};color:${lv.fg};">
                   <strong style="color:${lv.fg};">${data.pm25 != null ? `${data.pm25}` : '-'} µg/m³</strong>
                   <span style="color:${lv.fg};">PM2.5 • ${esc(lv.label)}</span>
                 </div>
               </div>
               <div class="plk-tip" style="background:${lv.bg}33;">
                 <strong>คำแนะนำสุขภาพวัย Gen X:</strong><br/>${esc(lv.tip)}
                 ${data.pm10 != null ? `<div style="font-size:.8rem;color:#444;margin-top:4px;">PM10: ${data.pm10} µg/m³ • อัปเดต ${esc(data.updatedAt || '')} น. (Open-Meteo)</div>` : ''}
               </div>
               ${dayRows ? `<strong style="font-size:.92rem;">พยากรณ์ 7 วัน (เตรียมชุด &amp; เดินทาง)</strong><div class="plk-days">${dayRows}</div>` : ''}`
      }
      <div class="btn-row" style="margin-top:12px;">
        <button type="button" class="btn btn-outline btn-sm" id="plkRefreshBtn" style="flex:1;">รีเฟรช</button>
        <a href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="flex:1;text-align:center;">เปิดแผนที่พิษณุโลก</a>
      </div>
    `);
    document.getElementById('plkCloseBtn').onclick = ctx.closeModal;
    document.getElementById('plkRefreshBtn').onclick = async () => {
      const fresh = await fetchWeather(true);
      paint(fresh, false);
      const strip = document.getElementById('plkWeatherStrip');
      if (strip && fresh) strip.innerHTML = stripInner(fresh);
    };
  };

  const cached = readCache()?.data || null;
  paint(cached, !cached);
  const fresh = await fetchWeather(false);
  if (document.getElementById('plkCloseBtn')) paint(fresh || cached, false);
}
