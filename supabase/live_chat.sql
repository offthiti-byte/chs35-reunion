-- ============================================================================
-- ฉ.ส. 35 — ห้องแชทสด คนออนไลน์ และแจ้งเตือน (รันหลัง security_lockdown.sql, room_reps.sql, photo_corner.sql และ regulars.sql รันซ้ำได้)
-- เก็บแยกจากข้อมูลหลัก ข้อความใหม่ส่งไม่ถึง 1 KB ไม่ต้องส่งข้อมูลทั้งรุ่น  ไม่แก้และไม่ลบข้อมูลเดิมใดๆ
-- ห้อง 0 = ห้องรวม เข้าได้เฉพาะเพื่อนที่กรรมการยืนยันแล้ว  ห้อง 1-13 = เฉพาะคนที่มีสิทธิ์เข้าห้องนั้น (กฎเดิม chs35_rooms)
-- บอกเฉพาะว่าใครออนไลน์อยู่ตอนนี้ ไม่มีคำสั่งใดบอกว่าใครเข้าล่าสุดเมื่อไร
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_photo_me(text,text)') is null or to_regprocedure('public.chs35_visit(text,text,text)') is null then
    raise exception 'กรุณารัน security_lockdown.sql, room_reps.sql, photo_corner.sql และ regulars.sql ก่อน'; end if;
end $$;

create sequence if not exists public.chs35_chat_rev;
create table if not exists public.chs35_chat (
  id bigint generated always as identity primary key,
  room smallint not null check (room between 0 and 13),
  author_id text not null, author_name text not null,
  body text not null default '', audio text, secs smallint,
  reply_to bigint, liked_by text[] not null default '{}', gone boolean not null default false,
  key text not null, rev bigint not null default nextval('public.chs35_chat_rev'),
  pushed boolean not null default false, created_at timestamptz not null default now(),
  unique (author_id, key)
);
create index if not exists chs35_chat_room_id on public.chs35_chat (room, id);
create index if not exists chs35_chat_room_rev on public.chs35_chat (room, rev);

-- บัตรผ่านชั่วคราว: ตรวจรหัสรุ่นครั้งเดียวต่อ 12 นาที การถามข้อความใหม่จึงเบามาก หายได้ไม่เป็นไร แอพขอใหม่เอง
create unlogged table if not exists public.chs35_chat_on (
  token_hash text primary key, device_hash text not null, who text not null, name text not null, rooms int[] not null,
  admin boolean not null, shown boolean not null, made_at timestamptz not null default now(), seen_at timestamptz not null default now(),
  typing_room smallint, typing_at timestamptz
);
create index if not exists chs35_chat_on_seen on public.chs35_chat_on (seen_at);
create table if not exists public.chs35_chat_hidden (who text primary key); -- คนที่ขอไม่โชว์ว่าออนไลน์

create table if not exists public.chs35_chat_mood (who text primary key, body text not null, at timestamptz not null default now()); -- ข้อความสถานะใต้ชื่อ
-- อิโมจิลอย อยู่ไม่ถึงนาทีแล้วลบ
create unlogged table if not exists public.chs35_chat_fly (id bigint generated always as identity primary key, room smallint not null, who text not null, kind text not null, n smallint not null, at timestamptz not null default clock_timestamp());

-- เครื่องที่เปิดรับแจ้งเตือน  waiting = ห้องที่แจ้งไปแล้วและเจ้าของยังไม่ได้เปิดอ่าน จะไม่แจ้งซ้ำรัวๆ
create table if not exists public.chs35_push_subs (
  endpoint text primary key, p256dh text not null, auth text not null, device_hash text not null, who text not null, staff boolean not null default false,
  rooms int[] not null, waiting int[] not null default '{}', last_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.chs35_push_key (id int primary key default 1 check (id = 1), pub text not null, priv jsonb not null);

do $$ declare t text; begin
  foreach t in array array['chs35_chat','chs35_chat_on','chs35_chat_hidden','chs35_chat_mood','chs35_chat_fly','chs35_push_subs','chs35_push_key'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop;
end $$;
revoke all on sequence public.chs35_chat_rev from public, anon, authenticated;

create or replace function public.chs35_chat_me(p_token text) returns public.chs35_chat_on
language sql stable security definer set search_path = public, extensions as $$
  select * from chs35_chat_on where token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex') and made_at > now() - interval '12 minutes'
$$;

-- ฉายาข้างชื่อ 30 วันล่าสุด: c1/c2 = คุยเก่งอันดับ 1 / 2-3, v1/v2 = เข้าแอพบ่อยอันดับ 1 / 2-3
-- กติกาเดียวกับ 6 อันดับขาประจำ: ไม่นับประธาน กรรมการ ตัวแทน และคนที่ขอไม่ขึ้นอันดับ
create or replace function public.chs35_chat_titles(s jsonb) returns jsonb
language sql stable security definer set search_path = public as $$
  with ok as (
    select p->>'id' id from jsonb_array_elements(coalesce(s->'profiles', '[]')) p
    where coalesce(p->>'isVerified', 'true') <> 'false' and coalesce(p->>'role', '') not in ('president', 'room_rep')
      and not exists(select 1 from chs35_visit_hidden h where h.profile_id = p->>'id')
      and not exists(select 1 from chs35_devices x join chs35_visit_staff using (device_hash) where x.profile_id = p->>'id' and x.approved)),
  c as (select author_id id, row_number() over (order by count(*) desc, max(id)) k from chs35_chat
    where not gone and created_at > now() - interval '30 days' and author_id in (select id from ok) group by author_id having count(*) >= 10 order by k limit 3),
  v as (select profile_id id, row_number() over (order by sum(n) desc, max(last_at)) k from chs35_visits
    where profile_id in (select id from ok) group by profile_id having sum(n) >= 3 order by k limit 3)
  select coalesce(jsonb_object_agg(id, t), '{}') from (select distinct on (id) id, t from (
    select id, case when k = 1 then 'c1' else 'c2' end t, case when k = 1 then 1 else 3 end o from c
    union all select id, case when k = 1 then 'v1' else 'v2' end, case when k = 1 then 2 else 4 end from v) x order by id, o) y
$$;

-- p_hide: true = ไม่โชว์ว่าฉันออนไลน์, false = โชว์, null = คงเดิม
create or replace function public.chs35_chat_join(p_code text, p_device text, p_hide boolean default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := chs35_photo_me(p_code, p_device); s jsonb; v_rooms int[]; r text; tok text := encode(gen_random_bytes(24), 'hex'); d text := chs35_dev(p_device); keep int;
begin
  if not (me->>'ok')::boolean then return me; end if;
  select payload into s from chs35_live_state where id = 'main';
  if (me->>'admin')::boolean then v_rooms := array(select generate_series(0, 13));
  else
    select coalesce(array_agg(x::int), '{}') into v_rooms from unnest(chs35_rooms(s, array[me->>'id'])) x where x ~ '^([1-9]|1[0-3])$';
    if me->>'id' like 'staff-%' or exists(select 1 from chs35_devices where device_hash = d and profile_id = me->>'id' and not approved) then
      r := chs35_rep_room(chs35_role(p_code)); v_rooms := '{}'; -- ชื่อที่ยังไม่ยืนยันไม่ให้สิทธิ์ห้องของชื่อนั้น
    elsif exists(select 1 from chs35_rep_codes) then r := chs35_rep_room(chs35_role(p_code)); end if;
    if r is not null and not r::int = any(v_rooms) then v_rooms := v_rooms || r::int; end if;
    v_rooms := 0 || v_rooms;
  end if;
  if p_hide then insert into chs35_chat_hidden values (me->>'id') on conflict do nothing;
  elsif p_hide = false then delete from chs35_chat_hidden where who = me->>'id'; end if;

  keep := least(greatest(case when s->>'chatRetentionDays' ~ '^\d{1,3}$' then (s->>'chatRetentionDays')::int else 90 end, 7), 365);
  delete from chs35_chat where created_at < now() - make_interval(days => keep);
  delete from chs35_chat_on where device_hash = d or made_at < now() - interval '15 minutes';
  insert into chs35_chat_on(token_hash, device_hash, who, name, rooms, admin, shown)
    values (encode(digest(tok, 'sha256'), 'hex'), d, me->>'id', me->>'name', v_rooms, (me->>'admin')::boolean,
      me->>'id' not like 'staff-%' and not exists(select 1 from chs35_chat_hidden where who = me->>'id'));
  return jsonb_build_object('ok', true, 'token', tok, 'me', me->>'id', 'name', me->>'name', 'admin', (me->>'admin')::boolean, 'rooms', to_jsonb(v_rooms),
    'hidden', exists(select 1 from chs35_chat_hidden where who = me->>'id'),
    'mine', (select count(*) from chs35_chat where author_id = me->>'id' and not gone),
    'mood', (select body from chs35_chat_mood where who = me->>'id'), 'titles', chs35_chat_titles(s),
    'pushKey', (select pub from chs35_push_key),
    'push', (select to_jsonb(rooms) from chs35_push_subs where device_hash = d and who = me->>'id' order by created_at desc limit 1));
end $$;

create or replace function public.chs35_chat_card(m public.chs35_chat, p_who text) returns jsonb
language sql stable set search_path = public as $$
  select case when m.gone then jsonb_build_object('id', m.id, 'gone', true) else jsonb_strip_nulls(jsonb_build_object(
    'id', m.id, 'by', m.author_id, 'name', m.author_name, 'text', m.body, 'at', (extract(epoch from m.created_at) * 1000)::bigint,
    'secs', m.secs, 're', m.reply_to, 'n', nullif(cardinality(m.liked_by), 0), 'liked', nullif(p_who = any(m.liked_by), false),
    'key', case when m.author_id = p_who then m.key end)) end
$$;

-- เรียกซ้ำทุกไม่กี่วินาที จึงคืนเฉพาะสิ่งที่เปลี่ยน
--   p_room = ห้องที่เปิดอยู่, p_after = rev ล่าสุดที่มี (null = เปิดห้องใหม่ ขอ 40 ข้อความล่าสุด), p_before = ขอข้อความเก่ากว่า id นี้
--   p_read = {"0": id ล่าสุดที่อ่านแล้ว} ใช้นับที่ยังไม่อ่าน, p_on = รหัสย่อของรายชื่อออนไลน์ที่มีอยู่, p_bye = กำลังออกจากแอพ
create or replace function public.chs35_chat_live(p_token text, p_room int default null, p_after bigint default null, p_before bigint default null,
  p_typing boolean default false, p_read jsonb default '{}', p_on text default null, p_fly bigint default null, p_bye boolean default false) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me chs35_chat_on := chs35_chat_me(p_token); o jsonb; h text; v_rev bigint; msgs jsonb;
begin
  if me.who is null then return '{"ok":false,"error":"join"}'; end if;
  if p_bye then update chs35_chat_on set seen_at = now() - interval '1 hour', typing_room = null where token_hash = me.token_hash; return '{"ok":true}'; end if;
  if p_room is not null and not p_room = any(me.rooms) then return '{"ok":false,"error":"room"}'; end if;
  if me.seen_at < now() - interval '20 seconds' or p_typing or me.typing_room is not null then
    update chs35_chat_on set seen_at = now(), typing_room = case when p_typing then p_room end, typing_at = case when p_typing then now() end where token_hash = me.token_hash;
  end if;

  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', x.who, 'mood', m.body)) order by x.who), '[]') into o
    from (select distinct who from chs35_chat_on where shown and seen_at > now() - interval '75 seconds') x left join chs35_chat_mood m using (who);
  h := left(md5(o::text), 8);
  o := jsonb_build_object('ok', true, 'onv', h) || case when h is distinct from p_on then jsonb_build_object('on', o) else '{}' end;
  update chs35_push_subs set waiting = '{}' where device_hash = me.device_hash and waiting <> '{}';

  if p_room is not null then
    if p_before is not null then
      select coalesce(jsonb_agg(chs35_chat_card(m, me.who) order by m.id), '[]') into msgs from
        (select * from chs35_chat where room = p_room and id < p_before and not gone order by id desc limit 40) m;
      return o || jsonb_build_object('msgs', msgs, 'more', jsonb_array_length(msgs) = 40);
    end if;
    select coalesce(max(rev), 0) into v_rev from chs35_chat where room = p_room;
    if p_after is null then
      select coalesce(jsonb_agg(chs35_chat_card(m, me.who) order by m.id), '[]') into msgs from
        (select * from chs35_chat where room = p_room and not gone order by id desc limit 40) m;
      o := o || jsonb_build_object('more', jsonb_array_length(msgs) = 40);
    elsif v_rev > p_after then
      select coalesce(jsonb_agg(chs35_chat_card(m, me.who) order by m.id), '[]'), max(m.rev) into msgs, v_rev from
        (select * from chs35_chat where room = p_room and rev > p_after order by rev limit 100) m;
    end if;
    o := o || jsonb_build_object('rev', v_rev) || case when jsonb_array_length(msgs) > 0 or p_after is null then jsonb_build_object('msgs', msgs) else '{}' end
      || coalesce((select jsonb_build_object('typing', jsonb_agg(distinct name)) from chs35_chat_on
           where typing_room = p_room and typing_at > now() - interval '7 seconds' and who <> me.who and shown having count(*) > 0), '{}')
      || jsonb_build_object('flyv', (select coalesce(max(id), 0) from chs35_chat_fly))
      || coalesce((select jsonb_build_object('fly', jsonb_agg(jsonb_build_array(kind, n))) from (select kind, n from chs35_chat_fly
           where room = p_room and id > p_fly and who <> me.who and at > now() - interval '15 seconds' order by id desc limit 20) f having count(*) > 0), '{}');
  end if;

  return o || jsonb_build_object('rooms', (select jsonb_object_agg(r, jsonb_build_object(
      'n', (select count(*) from (select 1 from chs35_chat c where c.room = r and c.id > case when p_read->>(r::text) ~ '^\d{1,15}$' then (p_read->>(r::text))::bigint else 0 end
              and c.author_id <> me.who and not c.gone limit 100) x),
      'last', (select jsonb_build_object('id', c.id, 'by', c.author_id, 'name', c.author_name, 'text', left(c.body, 80), 'voice', c.secs is not null, 'at', (extract(epoch from c.created_at) * 1000)::bigint)
              from chs35_chat c where c.room = r and not c.gone order by c.id desc limit 1)))
    from unnest(me.rooms) r));
end $$;

create or replace function public.chs35_chat_send(p_token text, p_room int, p_key text, p_text text default '', p_re bigint default null, p_audio text default null, p_secs int default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me chs35_chat_on := chs35_chat_me(p_token); v_id bigint; t text := left(btrim(regexp_replace(coalesce(p_text, ''), '[\x01-\x08\x0B-\x1F]', '', 'g')), 1000);
begin
  if me.who is null then return '{"ok":false,"error":"join"}'; end if;
  if not p_room = any(me.rooms) then return '{"ok":false,"error":"room"}'; end if;
  if coalesce(p_key, '') !~ '^[\w-]{8,40}$' then return '{"ok":false,"error":"key"}'; end if;
  if p_audio is not null and (length(p_audio) > 400000 or p_audio !~ '^data:audio/(webm|mp4|ogg)[^,"<>]{0,40};base64,[A-Za-z0-9+/=]+$') then return '{"ok":false,"error":"audio"}'; end if;
  if t = '' and p_audio is null then return '{"ok":false,"error":"empty"}'; end if;
  perform pg_advisory_xact_lock(353501); -- เขียนทีละคน ลำดับ rev จึงไม่สลับ คนที่ถามต่อจะไม่พลาดข้อความ
  select id into v_id from chs35_chat where author_id = me.who and key = p_key;
  if v_id is not null then return jsonb_build_object('ok', true, 'id', v_id); end if; -- เน็ตสะดุดแล้วส่งซ้ำ ไม่ขึ้นสองครั้ง
  if (select count(*) from chs35_chat where author_id = me.who and created_at > now() - interval '1 minute') >= 20 then return '{"ok":false,"error":"slow"}'; end if;
  insert into chs35_chat(room, author_id, author_name, body, audio, secs, reply_to, key)
    values (p_room, me.who, me.name, t, p_audio, case when p_audio is not null then least(greatest(coalesce(p_secs, 1), 1), 60) end,
      (select id from chs35_chat where id = p_re and room = p_room), p_key) returning id into v_id;
  update chs35_chat_on set seen_at = now(), typing_room = null where token_hash = me.token_hash;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- p_act: fly = ส่งอิโมจิลอย (p_who = อิโมจิ, p_id = ห้อง, p_n = กี่ดวง), mood = ตั้งข้อความสถานะ (p_who = ข้อความ ว่าง = เอาออก)
--        like = กด/เลิกกดหัวใจ, delete = ลบของตัวเอง (กรรมการลบได้ทุกข้อความ), purge = กรรมการลบข้อความทั้งหมดของ p_who, clear = กรรมการล้างทุกห้อง
create or replace function public.chs35_chat_act(p_token text, p_act text, p_id bigint default null, p_who text default null, p_n int default 1) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me chs35_chat_on := chs35_chat_me(p_token); m chs35_chat; n int := 0;
begin
  if me.who is null then return '{"ok":false,"error":"join"}'; end if;
  if p_act = 'fly' then
    if p_who in ('heart','like','laugh','party','wow','rose') and p_id = any(me.rooms) then
      delete from chs35_chat_fly where at < now() - interval '1 minute';
      insert into chs35_chat_fly(room, who, kind, n) values (p_id, me.who, p_who, least(greatest(p_n, 1), 12));
    end if;
    return '{"ok":true}';
  end if;
  if p_act = 'mood' then
    if me.who like 'staff-%' then return '{"ok":false,"error":"no"}'; end if;
    p_who := left(btrim(regexp_replace(coalesce(p_who, ''), '\s+', ' ', 'g')), 40);
    if p_who = '' then delete from chs35_chat_mood where who = me.who;
    else insert into chs35_chat_mood values (me.who, p_who) on conflict (who) do update set body = excluded.body, at = now(); end if;
    return '{"ok":true}';
  end if;
  perform pg_advisory_xact_lock(353501);
  if p_act in ('purge', 'clear') then
    if not me.admin then return '{"ok":false,"error":"no"}'; end if;
    update chs35_chat set gone = true, body = '', audio = null, secs = null, rev = nextval('chs35_chat_rev') where not gone and (p_act = 'clear' or author_id = p_who);
    get diagnostics n = row_count;
    if p_act = 'purge' then delete from chs35_push_subs where who = p_who; delete from chs35_chat_mood where who = p_who; delete from chs35_chat_on where who = p_who; end if;
    return jsonb_build_object('ok', true, 'n', n);
  end if;
  select * into m from chs35_chat where id = p_id and not gone;
  if m.id is null or not m.room = any(me.rooms) then return '{"ok":false,"error":"gone"}'; end if;
  if p_act = 'like' then
    update chs35_chat set liked_by = case when me.who = any(liked_by) then array_remove(liked_by, me.who) else liked_by || me.who end, rev = nextval('chs35_chat_rev') where id = m.id;
  elsif p_act = 'delete' and (me.admin or m.author_id = me.who) then
    update chs35_chat set gone = true, body = '', audio = null, secs = null, rev = nextval('chs35_chat_rev') where id = m.id;
  else return '{"ok":false,"error":"no"}'; end if;
  return '{"ok":true}';
end $$;

create or replace function public.chs35_chat_audio(p_token text, p_id bigint) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select coalesce((select jsonb_build_object('ok', true, 'audio', c.audio) from chs35_chat c, chs35_chat_me(p_token) me
    where c.id = p_id and c.audio is not null and c.room = any(me.rooms)), '{"ok":false,"error":"gone"}')
$$;

-- เปิด ปิด หรือเปลี่ยนห้องที่รับแจ้งเตือนของเครื่องนี้  p_rooms ว่าง = ปิด
create or replace function public.chs35_push_set(p_token text, p_endpoint text, p_p256dh text, p_auth text, p_rooms int[]) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me chs35_chat_on := chs35_chat_me(p_token); v int[];
begin
  if me.who is null then return '{"ok":false,"error":"join"}'; end if;
  select coalesce(array_agg(distinct x), '{}') into v from unnest(p_rooms) x where x = any(me.rooms);
  delete from chs35_push_subs where device_hash = me.device_hash or endpoint = p_endpoint;
  if v = '{}' then return '{"ok":true,"push":null}'; end if;
  -- รับเฉพาะที่อยู่ของบริการแจ้งเตือนจริงของเบราว์เซอร์ เซิร์ฟเวอร์จะได้ไม่ถูกหลอกให้ยิงไปที่อื่น
  if coalesce(p_endpoint, '') !~ '^https://([a-z0-9.-]+\.googleapis\.com|[a-z0-9-]+\.google\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)/[^\s"<>]{8,}$' or length(p_endpoint) > 1500
    or coalesce(p_p256dh, '') !~ '^[\w-]{80,100}$' or coalesce(p_auth, '') !~ '^[\w-]{16,40}$' then return '{"ok":false,"error":"push"}'; end if;
  insert into chs35_push_subs(endpoint, p256dh, auth, device_hash, who, staff, rooms)
    values (p_endpoint, p_p256dh, p_auth, me.device_hash, me.who, not exists(select 1 from chs35_devices where device_hash = me.device_hash and profile_id = me.who and approved), v);
  return jsonb_build_object('ok', true, 'push', to_jsonb(v));
end $$;

-- สำหรับ Edge Function chat-push เท่านั้น: ข้อความหนึ่งแจ้งได้ครั้งเดียว และผู้ส่งต้องเป็นเจ้าของข้อความ
-- ไม่แจ้งคนที่ออนไลน์อยู่  ห้องเดียวกันแจ้งครั้งเดียวจนกว่าจะเปิดอ่าน (หรือครบ 3 ชั่วโมง)  ไม่ส่งเนื้อข้อความออกนอกระบบ
create or replace function public.chs35_push_due(p_token text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me chs35_chat_on := chs35_chat_me(p_token); m chs35_chat; subs jsonb;
begin
  update chs35_chat set pushed = true where id = p_id and author_id = me.who and not pushed and not gone and created_at > now() - interval '5 minutes' returning * into m;
  if m.id is null then return '{"ok":false,"error":"none"}'; end if;
  with due as (
    update chs35_push_subs s set waiting = array(select distinct unnest(s.waiting || m.room::int)), last_at = now()
    where m.room = any(s.rooms) and s.who <> m.author_id
      and (not m.room = any(s.waiting) or s.last_at < now() - interval '3 hours')
      and not exists(select 1 from chs35_chat_on o where o.who = s.who and o.seen_at > now() - interval '75 seconds')
      and (s.staff or exists(select 1 from chs35_devices d where d.device_hash = s.device_hash and d.profile_id = s.who and d.approved))
    returning s.endpoint, s.p256dh, s.auth, cardinality(s.waiting) n)
  select coalesce(jsonb_agg(to_jsonb(due)), '[]') into subs from due;
  return jsonb_build_object('ok', true, 'room', m.room, 'name', m.author_name, 'subs', subs, 'key', (select to_jsonb(k) - 'id' from chs35_push_key k));
end $$;
create or replace function public.chs35_push_dead(p_endpoints text[]) returns void
language sql security definer set search_path = public as $$ delete from chs35_push_subs where endpoint = any(p_endpoints) $$;
-- กุญแจลงชื่อแจ้งเตือน สร้างครั้งเดียวโดย Edge Function เก็บในฐานข้อมูล ไม่อยู่ในโค้ด
create or replace function public.chs35_push_init(p_pub text, p_priv jsonb) returns text
language plpgsql security definer set search_path = public as $$
begin
  insert into chs35_push_key(pub, priv) values (p_pub, p_priv) on conflict do nothing;
  return (select pub from chs35_push_key);
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and (p.proname like 'chs35\_chat\_%' or p.proname like 'chs35\_push\_%') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('chs35_chat_join','chs35_chat_live','chs35_chat_send','chs35_chat_act','chs35_chat_audio','chs35_push_set') then
      execute format('grant execute on function %s to anon', f.sig);
    elsif f.proname in ('chs35_push_due','chs35_push_dead','chs35_push_init') then
      execute format('grant execute on function %s to service_role', f.sig);
    end if;
  end loop;
end $$;
