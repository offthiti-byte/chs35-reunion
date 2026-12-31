/** ฉ.ส. 35 — เพื่อนสมมติในห้องแชทของโหมด ?demo=1 อยู่ในหน่วยความจำ ไม่ส่งไปไหน */
let db = null;

const TALK = [
  [0, 'p-201', 'ใครจำร้านขนมหลังโรงเรียนได้บ้าง'],
  [0, 'p-502', 'ป้าแดงไง! กล้วยทอดห้าบาทได้ถุงใหญ่ 😂'],
  [0, 'p-901', '::miss'],
  [0, 'p-301', 'อยากกินอีกเลย วันเลี้ยงรุ่นแวะไปกันไหม'],
  [0, 'p-1201', 'ไปๆ นับเราด้วยคนนึง 🙋‍♀️'],
  [0, 'p-601', '::go']
];
const REPLY = ['มาแล้วเหรอ คิดถึงงง ❤️', '555 จริงที่สุด', 'เห็นด้วยเลยจ้า', '::hug', 'เย็นนี้มาคุยกันต่อนะ'];

function start(ctx) {
  const p = (id) => ctx.state.profiles.find((x) => x.id === id);
  const nameOf = (id) => `${p(id)?.nickname} (${ctx.roomCode(p(id)?.roomId)})`;
  db = { list: [], rev: 0, id: 0, on: ['p-102', 'p-201', 'p-301', 'p-502', 'p-601', 'p-901', 'p-1201'], typing: null, step: 0, nameOf, mood: '', fly: [], moods: { 'p-201': 'ลืมแว่น อ่านไม่ออก', 'p-901': 'เข่าดัง แต่ใจยังแดนซ์', 'p-601': 'หิวส้มตำ ใครไปบ้าง' } };
  const now = Date.now();
  add(1, 'p-102', 'ห้องเรามีใครไปงานบ้าง ยกมือหน่อย', { at: now - 50 * 60000 });
  add(1, 'p-103', 'เราไปแน่นอน จองโต๊ะติดกันนะ', { at: now - 46 * 60000, n: 2 });
  add(0, 'p-901', 'สวัสดีตอนเช้าจากภูเก็ตจ้า ☀️', { at: now - 14 * 60000, n: 4 });
  add(0, 'p-601', 'เช้านี้อากาศดีมาก เดินออกกำลังกายมาแล้ว', { at: now - 12 * 60000 });
  add(0, 'p-601', '::hi', { at: now - 12 * 60000 + 9000 });
  add(0, 'p-1201', 'เก่งมาก! เราเพิ่งตื่นเอง 😂', { at: now - 9 * 60000, re: 4 });
  setTimeout(talk, 5000);
}
function add(room, by, text, more = {}) {
  db.list.push({ id: ++db.id, room, by, name: db.nameOf(by), text, at: Date.now(), rev: ++db.rev, ...more });
  return db.id;
}
function say(room, by, text, then) {
  db.typing = { room, by };
  setTimeout(() => {
    db.typing = null;
    add(room, by, text);
    then?.();
  }, 2600);
}
function talk() {
  const line = TALK[db.step++];
  if (line) say(...line, () => setTimeout(talk, 3800));
}

export function demoCall(name, b, ctx) {
  if (!db) start(ctx);
  const me = ctx.me.id;
  const card = ({ rev, room, likes, ...m }) => ({ ...m, liked: likes?.includes(me), n: (m.n || 0) + (likes?.length || 0) || undefined });
  if (name === 'chs35_chat_join') return { ok: true, token: 'demo', me, name: ctx.myName, admin: true, rooms: [0, 1, 2, 5], hidden: b.p_hide ?? false, mine: 0, pushKey: 'demo', mood: db.mood, titles: { 'p-601': 'c1', 'p-901': 'v1', 'p-201': 'c2', 'p-1201': 'v2' } };
  if (name === 'chs35_chat_send') {
    const id = add(b.p_room, me, b.p_text, { key: b.p_key, re: b.p_re || undefined, secs: b.p_secs || undefined, audio: b.p_audio || undefined });
    const who = b.p_room ? ctx.state.profiles.find((x) => Number(x.roomId) === b.p_room && x.id !== me)?.id : db.on[id % db.on.length];
    if (who) setTimeout(() => say(b.p_room, who, REPLY[id % REPLY.length]), 1500);
    return { ok: true, id };
  }
  if (b.p_act === 'mood') return (db.mood = b.p_who), { ok: true };
  if (b.p_act === 'fly') return setTimeout(() => db.fly.push([b.p_who, 3]), 900), { ok: true };
  const m = db.list.find((x) => x.id === b.p_id);
  if (name === 'chs35_chat_audio') return { ok: true, audio: m?.audio };
  if (name === 'chs35_chat_act') {
    if (b.p_act === 'like') m.likes = m.likes?.includes(me) ? [] : [me];
    if (b.p_act === 'delete') m.gone = true;
    m.rev = ++db.rev;
    return { ok: true };
  }
  const out = { ok: true, on: [{ id: me, mood: db.mood }, ...db.on.map((id) => ({ id, mood: db.moods[id] }))], onv: 'd', rooms: {} };
  for (const r of [0, 1, 2, 5]) {
    const list = db.list.filter((x) => x.room === r && !x.gone);
    out.rooms[r] = { n: list.filter((x) => x.by !== me && x.id > (Number(b.p_read?.[r]) || 0)).length, last: list.length ? { ...list.at(-1), voice: !!list.at(-1).secs } : undefined };
  }
  if (b.p_room != null) {
    const list = db.list.filter((x) => x.room === b.p_room && (b.p_after == null ? !x.gone : x.rev > b.p_after));
    out.rev = db.rev;
    out.msgs = b.p_before ? [] : list.map((x) => (x.gone ? { id: x.id, gone: true } : card(x)));
    out.fly = db.fly.splice(0);
    if (db.typing?.room === b.p_room) out.typing = [db.nameOf(db.typing.by)];
  }
  return out;
}
