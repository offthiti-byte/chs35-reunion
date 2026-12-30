-- ============================================================================
-- ฉ.ส. 35 — ปิดช่องมิจฉาชีพ (รันครั้งเดียวใน Supabase > SQL Editor ก่อนขึ้นเว็บเวอร์ชันใหม่)
-- รันซ้ำได้ แม้เคยรันฉบับก่อนหน้าแล้ว ไม่ลบข้อมูลเพื่อนและไม่ล้างรหัสที่ตั้งไว้  ข้อมูลเดิมถูกสำรองไว้ใน chs35_backup ก่อน
--
-- หลังรันไฟล์นี้ ให้ตั้งรหัส 2 ชุด (อย่างน้อย 10 ตัวอักษร ห้ามใช้ชุดเดียวกัน):
--   select public.chs35_set_code('member',    'รหัสที่ส่งใน LINE ห้อง');
--   select public.chs35_set_code('committee', 'รหัสเฉพาะประธานและกรรมการ');
-- เปลี่ยนรหัสเมื่อไรก็ได้ด้วยคำสั่งเดิม ห้ามเขียนรหัสจริงลงในไฟล์นี้หรือใน GitHub
-- ============================================================================
create extension if not exists pgcrypto;

create table if not exists public.chs35_live_state (
  id text primary key, payload jsonb not null default '{}'::jsonb, updated_at timestamptz default now()
);
create table if not exists public.chs35_access (kind text primary key check (kind in ('member','committee')), code_hash text not null);
create table if not exists public.chs35_failures (ip text not null, at timestamptz not null default now());
create table if not exists public.chs35_devices (
  device_hash text not null, profile_id text not null, approved boolean not null default false,
  created_at timestamptz not null default now(), primary key (device_hash, profile_id)
);
create table if not exists public.chs35_backup (day date primary key, payload jsonb not null, saved_at timestamptz default now());

insert into public.chs35_backup(day, payload)
  select current_date, payload from public.chs35_live_state where id = 'main'
  on conflict (day) do nothing;

-- ปิดการอ่าน/เขียนตารางตรงจากหน้าเว็บทั้งหมด เหลือเฉพาะฟังก์ชันที่ตรวจรหัสด้านล่าง
do $$
declare t text; p record;
begin
  foreach t in array array['chs35_live_state','chs35_access','chs35_failures','chs35_devices','chs35_backup'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
  end loop;
  -- ตารางจาก schema.sql ที่หน้าเว็บยังไม่ได้ใช้ ปิดไว้ก่อน (policy เดิมยอมให้คนสมัครตั้งตัวเองเป็นประธานได้)
  foreach t in array array['announcements', 'broadcasts', 'class_stories', 'events', 'friendship_notes', 'global_chat', 'health_answers', 'health_questions', 'merch_items', 'merch_orders', 'payments', 'poll_votes', 'polls', 'profiles', 'registrations', 'room_access_requests', 'room_messages', 'rooms'] loop
    if to_regclass('public.' || t) is not null then
      execute format('revoke all on public.%I from public, anon, authenticated', t);
    end if;
  end loop;
  if to_regprocedure('public.prune_old_chats(integer)') is not null then
    revoke all on function public.prune_old_chats(integer) from public, anon, authenticated;
    grant execute on function public.prune_old_chats(integer) to service_role;
  end if;
  -- view เดิมทำงานด้วยสิทธิ์เจ้าของ จึงข้าม RLS ของ profiles
  if to_regclass('public.safe_yearbook_profiles') is not null then
    revoke all on public.safe_yearbook_profiles from public, anon, authenticated;
  end if;
end $$;

create or replace function public.chs35_set_code(p_kind text, p_code text) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if length(trim(p_code)) < 10 then raise exception 'รหัสต้องยาวอย่างน้อย 10 ตัวอักษร'; end if;
  if exists(select 1 from chs35_access where kind <> p_kind and code_hash = crypt(trim(p_code), code_hash)) then
    raise exception 'รหัสเพื่อนกับรหัสกรรมการต้องไม่ซ้ำกัน'; end if;
  insert into chs35_access values (p_kind, crypt(trim(p_code), gen_salt('bf', 8)))
    on conflict (kind) do update set code_hash = excluded.code_hash;
  return 'ตั้งรหัสแล้ว: ' || p_kind;
end $$;

create or replace function public.chs35_role(p_code text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare h json; v_ip text; v_kind text;
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  v_ip := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), 'unknown');
  delete from chs35_failures where at < now() - interval '1 day';
  if (select count(*) from chs35_failures where ip = v_ip and at > now() - interval '15 minutes') >= 20 then return 'blocked'; end if;
  select kind into v_kind from chs35_access where code_hash = crypt(trim(coalesce(p_code, '')), code_hash)
    order by kind limit 1;
  if v_kind is null then insert into chs35_failures(ip) values (v_ip); perform pg_sleep(0.3); end if;
  return v_kind;
end $$;

create or replace function public.chs35_dev(p_device text) returns text
language sql immutable set search_path = public, extensions as $$
  select case when length(coalesce(p_device,'')) >= 32 then encode(digest(p_device, 'sha256'), 'hex') end
$$;

-- ห้องที่เครื่องนี้มีสิทธิ์เข้า (ห้องตัวเอง + ห้องที่กรรมการอนุญาต)
create or replace function public.chs35_rooms(p_payload jsonb, p_ids text[]) returns text[]
language sql immutable as $$
  select coalesce(array_agg(distinct r), '{}') from (
    select p->>'roomId' r from jsonb_array_elements(coalesce(p_payload->'profiles','[]')) p where p->>'id' = any(p_ids)
    union
    select q->>'targetRoomId' from jsonb_array_elements(coalesce(p_payload->'roomAccessRequests','[]')) q
      where q->>'profileId' = any(p_ids) and q->>'status' = 'approved') x where r is not null
$$;

-- ข้อมูลเท่าที่เพื่อนคนนี้ควรเห็น
create or replace function public.chs35_view(p_payload jsonb, p_role text, p_dev text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare v jsonb := p_payload; ok_ids text[]; my_ids text[]; rooms text[];
begin
  if p_role = 'committee' then return v; end if;
  select coalesce(array_agg(profile_id), '{}'), coalesce(array_agg(profile_id) filter (where approved), '{}')
    into my_ids, ok_ids from chs35_devices where device_hash = p_dev;
  rooms := chs35_rooms(v, ok_ids);
  v := jsonb_set(v, '{profiles}', coalesce((select jsonb_agg(
      case when p->>'id' = any(my_ids) and (p->>'id' = any(ok_ids) or p->>'isVerified' = 'false') then p - 'closeFriend'
      else (p - 'email' - 'closeFriend')  -- closeFriend = คำตอบช่วยยืนยันตัว กรรมการเห็นเท่านั้น
        - (case when p->>'roomId' = any(rooms) and coalesce(p->>'showPhone','false') = 'true' then '' else 'phone' end)
        - (case when p->>'roomId' = any(rooms) and coalesce(p->>'showLine','false') = 'true' then '' else 'lineId' end) end order by n)
      from jsonb_array_elements(coalesce(v->'profiles','[]')) with ordinality t(p, n)), '[]'));
  v := jsonb_set(v, '{roomMessages}', coalesce((select jsonb_agg(m order by n)
      from jsonb_array_elements(coalesce(v->'roomMessages','[]')) with ordinality t(m, n) where m->>'roomId' = any(rooms)), '[]'));
  v := jsonb_set(v, '{stories}', coalesce((select jsonb_agg(m order by n)
      from jsonb_array_elements(coalesce(v->'stories','[]')) with ordinality t(m, n)
      where (m->>'roomId' = '0' and cardinality(ok_ids) > 0) or m->>'roomId' = any(rooms)), '[]'));
  v := jsonb_set(v, '{registrations}', coalesce((select jsonb_agg(
      case when r->>'profileId' = any(my_ids) then r - 'slipDataUrl' else r - 'slipDataUrl' - 'slipHash' - 'dietaryNote' end order by n)
      from jsonb_array_elements(coalesce(v->'registrations','[]')) with ordinality t(r, n)), '[]'));
  v := jsonb_set(v, '{rooms}', coalesce((select jsonb_agg(
      case when r->>'id' = any(rooms) then r else r || '{"lineGroupUrl":""}' end order by n)
      from jsonb_array_elements(coalesce(v->'rooms','[]')) with ordinality t(r, n)), '[]'));
  v := jsonb_set(v, '{roomAccessRequests}', coalesce((select jsonb_agg(r order by n)
      from jsonb_array_elements(coalesce(v->'roomAccessRequests','[]')) with ordinality t(r, n) where r->>'profileId' = any(my_ids)), '[]'));
  if cardinality(ok_ids) = 0 then  -- ยังไม่ผ่านการยืนยัน: ไม่เห็นแชท สุขภาพ ประชุม และลิงก์กลุ่ม
    v := v || '{"globalChat":[],"healthQA":[],"carePosts":[],"meetings":[],"trips":[],"rallies":[]}';
  end if;
  return v - 'reminderLogs';
end $$;

create or replace function public.chs35_result(p_payload jsonb, p_role text, p_dev text) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object('ok', true, 'role', p_role, 'payload', chs35_view(p_payload, p_role, p_dev),
    'mine', coalesce((select jsonb_agg(jsonb_build_object('id', profile_id, 'approved', approved)) from chs35_devices where device_hash = p_dev), '[]'),
    'claims', case when p_role = 'committee' then coalesce((select jsonb_agg(jsonb_build_object('key', device_hash, 'profileId', profile_id, 'at', created_at) order by created_at)
       from chs35_devices where not approved), '[]') else '[]'::jsonb end)
$$;

create or replace function public.chs35_pull(p_code text, p_device text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); s jsonb;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  select payload into s from chs35_live_state where id = 'main';
  return chs35_result(coalesce(s, '{}'), r, chs35_dev(p_device));
end $$;

-- รวมเฉพาะส่วนที่เปลี่ยนเข้าข้อมูลล่าสุด เพื่อไม่ให้เครื่องหนึ่งเขียนทับงานของเพื่อน
create or replace function public.chs35_apply(o jsonb, n jsonb) returns jsonb
language plpgsql immutable as $$
declare k text; v jsonb; res jsonb; ids text[];
begin
  if n->>'t' = 'v' then return n->'v'; end if;
  if n->>'t' = 'o' then
    res := case when jsonb_typeof(o) = 'object' then o else '{}'::jsonb end;
    for k, v in select * from jsonb_each(coalesce(n->'k', '{}')) loop
      res := res || jsonb_build_object(k, chs35_apply(res->k, v));
    end loop;
    return res;
  end if;
  o := case when jsonb_typeof(o) = 'array' then o else '[]'::jsonb end;
  select coalesce(array_agg(e->>'id'), '{}') into ids from jsonb_array_elements(o) e where jsonb_typeof(e) = 'object';
  return coalesce((select jsonb_agg(e order by g, i) from (
    select 0 g, i, e from jsonb_array_elements(coalesce(n->'front','[]')) with ordinality a(e, i) where not (e->>'id' = any(ids))
    union all
    select 1, i, case when jsonb_typeof(e) = 'object' and n->'up' ? (e->>'id') then chs35_apply(e, n->'up'->(e->>'id')) else e end
      from jsonb_array_elements(o) with ordinality b(e, i)
      where not (jsonb_typeof(e) = 'object' and coalesce(n->'del','[]') ? (e->>'id'))
        and not (jsonb_typeof(e) <> 'object' and coalesce(n->'rm','[]') @> jsonb_build_array(e))
    union all
    select 2, i, e from jsonb_array_elements(coalesce(n->'back','[]')) with ordinality c(e, i) where not (e->>'id' = any(ids))
    union all
    select 3, i, e from jsonb_array_elements(coalesce(n->'add','[]')) with ordinality d(e, i) where not (o @> jsonb_build_array(e))
  ) x), '[]');
end $$;

-- ทำความสะอาดของใหม่จากเพื่อน: ลิงก์ต้องเป็น https รูป/เสียงต้องเป็นไฟล์จริง ห้ามแนบบัญชีรับเงิน และชื่อผู้โพสต์มาจากระบบ
create or replace function public.chs35_clean(j jsonb, p_name text, p_id text) returns jsonb
language plpgsql immutable as $$
declare k text; v jsonb; res jsonb := '{}'; s text;
begin
  if jsonb_typeof(j) = 'array' then
    return coalesce((select jsonb_agg(chs35_clean(e, p_name, p_id)) from jsonb_array_elements(j) e), '[]');
  elsif jsonb_typeof(j) = 'string' then return to_jsonb(left(j #>> '{}', 4000));
  elsif jsonb_typeof(j) <> 'object' then return j; end if;
  for k, v in select * from jsonb_each(j) loop
    s := j->>k;
    if k = 'id' and (jsonb_typeof(v) <> 'string' or s !~ '^[A-Za-z0-9_-]{1,64}$') then return null;
    elsif k = 'paymentInfo' then v := 'null';
    elsif k in ('authorName','proposedBy','hostName','organizer') then v := to_jsonb(p_name);
    elsif k in ('authorId','profileId') then v := to_jsonb(p_id);
    elsif k in ('votes','joinedProfileIds','volunteerIds','participants','attendeeIds') then
      v := case when v @> jsonb_build_array(p_id) then jsonb_build_array(p_id) else '[]' end;
    elsif k ~ 'Url$' then
      if length(s) > 1500000 or s !~ '^(https://[^\s"<>]+|data:(image/(png|jpeg|webp)|audio/(webm|mp4|ogg)[^,"<>]*);base64,[A-Za-z0-9+/=]+)$' then v := '""'; end if;
    elsif k = 'avatarTone' and s !~ '^#[0-9A-Fa-f]{6}$' then v := '"#123370"';
    else v := chs35_clean(v, p_name, p_id); end if;
    res := res || jsonb_build_object(k, v);
  end loop;
  return res;
end $$;

-- คัดกรองสิ่งที่เพื่อนทั่วไปแก้ได้
create or replace function public.chs35_member_patch(s jsonb, p jsonb, p_dev text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  me jsonb; me_id text; me_name text; is_ok boolean; c text; node jsonb; k text; id text; item jsonb; old jsonb; v jsonb;
  out_k jsonb := '{}'; ups jsonb; keys jsonb; news jsonb; side text; allow text[]; sub jsonb; o_id text; o_n jsonb; opts jsonb; rooms text[];
  editable jsonb := '{"profiles":["heartsCount","friendshipNotes"],"stories":["reactions"],"healthQA":["answers"],
    "announcements":["participants","comments"],"polls":["options"],"trips":["joinedProfileIds"],"rallies":["volunteerIds"],
    "carePosts":["hearts"],"meetings":["attendeeIds"],"registrations":["rsvpStatus","guestCount","dietaryNote","totalAmount","slipDataUrl","slipKb","slipHash","updatedAt","paymentStatus"]}';
  own_keys text[] := array['nickname','maidenName','currentName','schoolAlias','phone','lineId','email','province','occupation','bioQuote','photoThenUrl','photoNowUrl','showPhone','showLine','feelingMood'];
  creatable text[] := array['profiles','roomMessages','stories','globalChat','healthQA','registrations','trips','rallies','carePosts','roomAccessRequests'];
begin
  select d.profile_id, d.approved into me_id, is_ok from chs35_devices d where d.device_hash = p_dev order by d.approved desc, d.created_at desc limit 1;
  select e into me from jsonb_array_elements(coalesce(s->'profiles','[]')) e where e->>'id' = me_id;
  is_ok := coalesce(is_ok, false) and me is not null;
  rooms := chs35_rooms(s, case when is_ok then array[me_id] else '{}'::text[] end);
  me_name := coalesce(me->>'nickname','เพื่อน') || ' (' || coalesce((select r->>'code' from jsonb_array_elements(coalesce(s->'rooms','[]')) r where r->>'id' = me->>'roomId'), 'ยังไม่ระบุห้อง') || ')';

  for c, node in select * from jsonb_each(coalesce(p->'k', '{}')) loop
    if coalesce(node->>'t','') <> 'l' then continue; end if;
    if not is_ok and c not in ('profiles','registrations') then continue; end if;
    -- คนที่เพิ่งเลือกชื่อเพื่อนแต่กรรมการยังไม่ยืนยัน แก้การลงทะเบียนของชื่อนั้นไม่ได้
    if c = 'registrations' and not is_ok and coalesce(me->>'isVerified','true') <> 'false' then continue; end if;
    ups := '{}'; news := '{"front":[],"back":[]}';

    for id, item in select * from jsonb_each(coalesce(node->'up', '{}')) loop
      if item->>'t' <> 'o' or not editable ? c then continue; end if;
      select e into old from jsonb_array_elements(coalesce(s->c,'[]')) e where e->>'id' = id;
      if old is null then continue; end if;
      allow := array(select jsonb_array_elements_text(editable->c));
      if c = 'profiles' then
        if not is_ok then allow := '{}'; end if;
        if id = me_id and (is_ok or old->>'isVerified' = 'false') then allow := allow || own_keys; end if;
      elsif c = 'registrations' and (old->>'profileId' is distinct from me_id or me is null or old->>'paymentStatus' = 'verified') then continue;
      end if;
      keys := '{}';
      for k, v in select * from jsonb_each(coalesce(item->'k', '{}')) loop
        if not k = any(allow) then continue; end if;
        if k = 'paymentStatus' and coalesce(v->>'v','') not in ('pending','unpaid') then continue; end if;
        if k = 'nickname' and coalesce(v->>'v','') ~ 'ประธาน|กรรมการ|เหรัญญิก|แอดมิน' then continue; end if;
        if k in ('heartsCount','hearts') and coalesce(v->>'v','') <> ((coalesce(old->>k,'0'))::numeric + 1)::text then continue; end if;
        if c = 'polls' then
          if v->>'t' <> 'l' or coalesce(old->>'manualClosed','false') = 'true' then continue; end if;
          opts := '{}';
          for o_id, o_n in select * from jsonb_each(coalesce(v->'up','{}')) loop
            sub := o_n->'k'->'votes';
            if sub->>'t' = 'l' then opts := opts || jsonb_build_object(o_id, jsonb_build_object('t','o','k', jsonb_build_object('votes',
              jsonb_build_object('t','l','add', case when coalesce(sub->'add','[]') ? me_id then jsonb_build_array(me_id) else '[]' end,
                                        'rm',  case when coalesce(sub->'rm','[]') ? me_id then jsonb_build_array(me_id) else '[]' end)))); end if;
          end loop;
          v := jsonb_build_object('t','l','up',opts,'back', case when coalesce(old->>'allowSuggestions','false') = 'true'
                 then chs35_clean(coalesce(v->'back','[]'), me_name, me_id) else '[]' end);
        elsif k in ('joinedProfileIds','volunteerIds','participants','attendeeIds') then
          if v->>'t' = 'v' then v := jsonb_build_object('t','l','add', v->'v'); end if;
          v := jsonb_build_object('t','l','add', case when coalesce(v->'add','[]') ? me_id then jsonb_build_array(me_id) else '[]' end,
                                          'rm',  case when coalesce(v->'rm','[]') ? me_id then jsonb_build_array(me_id) else '[]' end);
        elsif k in ('friendshipNotes','answers','comments') then
          if v->>'t' = 'v' then v := jsonb_build_object('t','l','back', v->'v'); end if;
          sub := chs35_clean(coalesce(v->'back','[]'), me_name, me_id);
          if k = 'answers' then select coalesce(jsonb_agg(e || jsonb_build_object('expertBadge', coalesce(me->>'expertBadge',''))), '[]') into sub from jsonb_array_elements(sub) e; end if;
          v := jsonb_build_object('t','l','back', sub);
        elsif k = 'reactions' then
          if v->>'t' <> 'o' then continue; end if;
          select jsonb_build_object('t','o','k', coalesce(jsonb_object_agg(rk, rv), '{}')) into v from jsonb_each(v->'k') x(rk, rv)
            where rk in ('heart','laugh','fire','teacher') and rv->>'v' = ((coalesce(old->'reactions'->>rk,'0'))::numeric + 1)::text;
        else
          if v->>'t' <> 'v' or jsonb_typeof(v->'v') in ('object','array') then continue; end if;
          v := jsonb_build_object('t','v','v', chs35_clean(jsonb_build_object(k, v->'v'), me_name, me_id)->k);
        end if;
        keys := keys || jsonb_build_object(k, v);
      end loop;
      if keys <> '{}' then ups := ups || jsonb_build_object(id, jsonb_build_object('t','o','k',keys)); end if;
    end loop;

    if c = any(creatable) or (c = 'announcements' and is_ok and coalesce(me->>'isPrDelegate','false') = 'true') then
      foreach side in array array['front','back'] loop
        for item in select e from jsonb_array_elements(coalesce(node->side,'[]')) e limit 5 loop
          if jsonb_typeof(item) <> 'object' or item->>'id' is null then continue; end if;
          if c = 'profiles' then
            -- หนึ่งเครื่องสมัครได้หนึ่งคน ที่เหลือให้กรรมการเพิ่มให้
            if me is not null or p_dev is null or coalesce(item->>'nickname','') ~ 'ประธาน|กรรมการ|เหรัญญิก|แอดมิน' then continue; end if;
            item := chs35_clean(item, '', '');
            if item is null or exists(select 1 from jsonb_array_elements(coalesce(s->'profiles','[]')) e where e->>'id' = item->>'id') then continue; end if;
            item := item || '{"role":"alumni","isVerified":false,"isHealthExpert":false,"expertBadge":"","isPrDelegate":false,"heartsCount":1,"friendshipNotes":[]}';
            insert into chs35_devices(device_hash, profile_id) values (p_dev, item->>'id') on conflict do nothing;
            me := item; me_id := item->>'id'; me_name := item->>'nickname';
          else
            if me is null then continue; end if;
            item := chs35_clean(item, me_name, me_id);
            if item is null then continue; end if;
            if c = 'roomMessages' and not coalesce(item->>'roomId','') = any(rooms) then continue; end if;
            if c = 'stories' and not (item->>'roomId' = '0' or coalesce(item->>'roomId','') = any(rooms)) then continue; end if;
            if c = 'announcements' then item := item || jsonb_build_object('isPinned', false, 'comments', '[]'::jsonb, 'createdAt', 'โดย ' || me_name); end if;
            if c = 'roomAccessRequests' then item := item || '{"status":"pending"}'; end if;
            if c = 'registrations' then
              if exists(select 1 from jsonb_array_elements(coalesce(s->c,'[]')) e where e->>'profileId' = me_id and e->>'eventId' = item->>'eventId') then continue; end if;
              if coalesce(item->>'paymentStatus','') <> 'pending' then item := item || '{"paymentStatus":"unpaid"}'; end if;
            end if;
          end if;
          news := jsonb_set(news, array[side], news->side || jsonb_build_array(item));
        end loop;
      end loop;
    end if;
    -- เพื่อนลบได้เฉพาะเรื่องเล่า คำตอบ หัวข้อคุย และโพสต์ฝากร้านของตัวเอง
    if c in ('stories','healthQA','carePosts') then
      news := news || jsonb_build_object('del', coalesce((select jsonb_agg(e->>'id') from jsonb_array_elements(coalesce(s->c,'[]')) e
        where e->>'authorId' = me_id and coalesce(node->'del','[]') ? (e->>'id')), '[]'));
    end if;
    out_k := out_k || jsonb_build_object(c, jsonb_build_object('t','l','up',ups) || news);
  end loop;
  return jsonb_build_object('t','o','k',out_k);
end $$;

create or replace function public.chs35_push(p_code text, p_device text, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); d text := chs35_dev(p_device); s jsonb;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  if pg_column_size(p_patch) > 4000000 then return jsonb_build_object('ok', false, 'error', 'too_big'); end if;
  insert into chs35_live_state(id, payload) values ('main', '{}') on conflict do nothing;
  select payload into s from chs35_live_state where id = 'main' for update;
  insert into chs35_backup(day, payload) values (current_date, s) on conflict do nothing;
  delete from chs35_backup where day < current_date - 14;
  if r = 'member' then p_patch := chs35_member_patch(s, p_patch, d); end if;
  if coalesce(p_patch->>'t','') <> 'o' then return jsonb_build_object('ok', false, 'error', 'patch'); end if;
  s := chs35_apply(s, p_patch);
  update chs35_live_state set payload = s, updated_at = now() where id = 'main';
  return chs35_result(s, r, d);
end $$;

-- เพื่อนที่มีชื่ออยู่แล้วแตะเลือกชื่อตัวเอง แล้วรอกรรมการยืนยัน
create or replace function public.chs35_claim(p_code text, p_device text, p_profile text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); d text := chs35_dev(p_device); s jsonb;
begin
  if r is null or r = 'blocked' or d is null then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  select payload into s from chs35_live_state where id = 'main';
  if exists(select 1 from jsonb_array_elements(coalesce(s->'profiles','[]')) e where e->>'id' = p_profile and coalesce(e->>'isVerified','true') <> 'false') then
    delete from chs35_devices where device_hash = d and profile_id <> p_profile;
    insert into chs35_devices(device_hash, profile_id) values (d, p_profile) on conflict do nothing;
  end if;
  return chs35_result(s, r, d);
end $$;

create or replace function public.chs35_decide(p_code text, p_device text, p_key text, p_profile text, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); s jsonb;
begin
  if r is distinct from 'committee' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  select payload into s from chs35_live_state where id = 'main' for update;
  if p_ok then
    update chs35_devices set approved = true where device_hash = p_key and profile_id = p_profile;
    s := chs35_apply(s, jsonb_build_object('t','o','k',jsonb_build_object('profiles',jsonb_build_object('t','l','up',
      jsonb_build_object(p_profile, '{"t":"o","k":{"isVerified":{"t":"v","v":true}}}'::jsonb)))));
    update chs35_live_state set payload = s, updated_at = now() where id = 'main';
  else
    delete from chs35_devices where device_hash = p_key and profile_id = p_profile;
  end if;
  return chs35_result(s, r, chs35_dev(p_device));
end $$;

-- หน้าเว็บเรียกได้แค่ 4 ฟังก์ชันนี้
do $$
declare f record;
begin
  for f in select p.oid::regprocedure sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'chs35\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('chs35_pull','chs35_push','chs35_claim','chs35_decide',
                     'chs35_sync','chs35_face_get','chs35_photo_list','chs35_photo_feed','chs35_photo_get','chs35_photo_add','chs35_photo_act') then
      execute format('grant execute on function %s to anon', f.sig);
    end if;
  end loop;
end $$;
