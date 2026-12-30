-- ============================================================================
-- ฉ.ส. 35 — รหัสตัวแทนห้อง (รันหลัง security_lockdown.sql เท่านั้น รันซ้ำได้)
-- ตัวแทนห้องดูแลสมาชิก ยืนยันตัวตน และแก้ลิงก์ LINE ได้เฉพาะห้องตัวเอง
-- ไม่เห็นสลิป แก้บัญชีรับเงิน งาน ประกาศ หรือข้อมูลห้องอื่นไม่ได้
--
-- รหัสแต่ละห้องสร้างและยกเลิกในแอพ: จัดการ > 🔑 รหัสตัวแทน (ใช้รหัสกรรมการ)
-- ถ้ารัน security_lockdown.sql ซ้ำภายหลัง ต้องรันไฟล์นี้ซ้ำด้วย มิฉะนั้นรหัสตัวแทนจะใช้ไม่ได้
-- แล้วรัน photo_split.sql ปิดท้ายเสมอ มิฉะนั้นรูปของเพื่อนจะไม่แสดงบนแอพเวอร์ชันเก่า
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_member_patch(jsonb,jsonb,text)') is null then
    raise exception 'กรุณารัน security_lockdown.sql ก่อน'; end if;
end $$;

-- แยกตารางจากรหัสกรรมการ เพื่อให้ฟังก์ชันรุ่นเดิมไม่รู้จักรหัสนี้และปฏิเสธไว้ก่อน
create table if not exists public.chs35_rep_codes (
  room_id smallint primary key check (room_id between 1 and 12), code_hash text not null, created_at timestamptz not null default now()
);
alter table public.chs35_rep_codes enable row level security;
revoke all on public.chs35_rep_codes from public, anon, authenticated;

-- คืนค่า 'committee' | 'member' | 'rep:<ห้อง>' | 'blocked' | null
create or replace function public.chs35_role(p_code text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare h json; v_ip text; v_kind text; c text := trim(coalesce(p_code, ''));
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  v_ip := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), 'unknown');
  delete from chs35_failures where at < now() - interval '1 day';
  if (select count(*) from chs35_failures where ip = v_ip and at > now() - interval '15 minutes') >= 20 then return 'blocked'; end if;
  select kind into v_kind from chs35_access where code_hash = crypt(c, code_hash) order by kind limit 1;
  -- รหัสตัวแทนขึ้นต้นด้วยเลขห้อง จึงตรวจแค่ห้องเดียว
  if v_kind is null and c ~ '^r([1-9]|1[0-2])-' then
    select 'rep:' || room_id into v_kind from chs35_rep_codes
      where room_id = substring(c from '^r(\d+)-')::smallint and code_hash = crypt(c, code_hash);
  end if;
  if v_kind is null then insert into chs35_failures(ip) values (v_ip); perform pg_sleep(0.3); end if;
  return v_kind;
end $$;

create or replace function public.chs35_rep_room(p_role text) returns text
language sql immutable as $$ select substring(p_role from '^rep:(\d+)$') $$;

-- ตัวแทนเห็นเท่าที่เพื่อนเห็น บวกข้อมูลติดต่อและแชทของห้องตัวเอง
create or replace function public.chs35_rep_view(s jsonb, p_room text, p_dev text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare v jsonb := chs35_view(s, 'member', p_dev); c text;
begin
  v := jsonb_set(v, '{profiles}', coalesce((select jsonb_agg(case when f->>'roomId' = p_room and f->>'role' <> 'president' then f - 'closeFriend' else m end order by n)
    from jsonb_array_elements(v->'profiles') with ordinality a(m, n)
    join jsonb_array_elements(s->'profiles') f on f->>'id' = m->>'id'), '[]'));
  foreach c in array array['roomMessages','stories'] loop
    v := jsonb_set(v, array[c], coalesce((select jsonb_agg(m order by n)
      from jsonb_array_elements(coalesce(s->c,'[]')) with ordinality a(m, n)
      where m->>'roomId' = p_room or exists(select 1 from jsonb_array_elements(v->c) x where x->>'id' = m->>'id')), '[]'));
  end loop;
  return jsonb_set(v, '{rooms}', coalesce((select jsonb_agg(case when f->>'id' = p_room then f else m end order by n)
    from jsonb_array_elements(v->'rooms') with ordinality a(m, n)
    join jsonb_array_elements(s->'rooms') f on f->>'id' = m->>'id'), '[]'));
end $$;

create or replace function public.chs35_result(p_payload jsonb, p_role text, p_dev text) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object('ok', true,
    'role', split_part(p_role, ':', 1), 'room', chs35_rep_room(p_role)::int,
    'payload', case when chs35_rep_room(p_role) is not null then chs35_rep_view(p_payload, chs35_rep_room(p_role), p_dev) else chs35_view(p_payload, p_role, p_dev) end,
    'mine', coalesce((select jsonb_agg(jsonb_build_object('id', profile_id, 'approved', approved)) from chs35_devices where device_hash = p_dev), '[]'),
    'claims', coalesce((select jsonb_agg(jsonb_build_object('key', d.device_hash, 'profileId', d.profile_id, 'at', d.created_at) order by d.created_at)
       from chs35_devices d where not d.approved and (p_role = 'committee' or exists(
         select 1 from jsonb_array_elements(coalesce(p_payload->'profiles','[]')) e
         where e->>'id' = d.profile_id and e->>'roomId' = chs35_rep_room(p_role) and e->>'role' <> 'president'))), '[]'),
    'repRooms', case when p_role = 'committee' then coalesce((select jsonb_agg(room_id order by room_id) from chs35_rep_codes), '[]') else '[]'::jsonb end)
$$;

-- สิ่งที่ตัวแทนแก้ได้เพิ่มจากเพื่อนทั่วไป: สมาชิกและลิงก์ LINE ของห้องตัวเอง
create or replace function public.chs35_rep_patch(s jsonb, p jsonb, p_room text, p_dev text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  base jsonb; res jsonb; node jsonb := coalesce(p->'k'->'profiles', '{}'); ups jsonb; news jsonb := '[]'; keys jsonb; id text; item jsonb; old jsonb; k text; v jsonb;
  own_keys text[] := array['nickname','maidenName','currentName','schoolAlias','phone','lineId','email','province','occupation','bioQuote','photoThenUrl','photoNowUrl','showPhone','showLine'];
  reserved text := 'ประธาน|กรรมการ|เหรัญญิก|แอดมิน';
begin
  -- การเพิ่มสมาชิกจัดการแยกด้านล่าง ไม่ให้ถูกนับเป็นการสมัครของเครื่องตัวแทนเอง
  base := case when p->'k' ? 'profiles' then jsonb_set(p, '{k,profiles}', node - 'front' - 'back') else p end;
  res := chs35_member_patch(s, base, p_dev);
  ups := coalesce(res->'k'->'profiles'->'up', '{}');
  for id, item in select * from jsonb_each(case when jsonb_typeof(node->'up') = 'object' then node->'up' else '{}' end) loop
    select e into old from jsonb_array_elements(coalesce(s->'profiles','[]')) e where e->>'id' = id;
    if old is null or old->>'roomId' is distinct from p_room or old->>'role' = 'president' or item->>'t' <> 'o' then continue; end if;
    keys := coalesce(ups->id->'k', '{}');
    for k, v in select * from jsonb_each(coalesce(item->'k', '{}')) loop
      if v->>'t' <> 'v' or jsonb_typeof(v->'v') in ('object','array') then continue; end if;
      if k = 'isVerified' then
        if jsonb_typeof(v->'v') = 'boolean' then keys := keys || jsonb_build_object(k, v); end if;
      elsif k = any(own_keys) and not (k = 'nickname' and coalesce(v->>'v','') ~ reserved) then
        keys := keys || jsonb_build_object(k, jsonb_build_object('t','v','v', chs35_clean(jsonb_build_object(k, v->'v'), '', '')->k));
      end if;
    end loop;
    if keys <> '{}' then ups := ups || jsonb_build_object(id, jsonb_build_object('t','o','k',keys)); end if;
  end loop;
  for item in select e from jsonb_array_elements(coalesce(node->'front','[]') || coalesce(node->'back','[]')) e limit 5 loop
    if jsonb_typeof(item) <> 'object' or item->>'id' is null or coalesce(item->>'nickname','') = '' or item->>'nickname' ~ reserved then continue; end if;
    item := chs35_clean(item, '', '');
    if item is null or exists(select 1 from jsonb_array_elements(coalesce(s->'profiles','[]')) e where e->>'id' = item->>'id') then continue; end if;
    news := news || jsonb_build_array(item || jsonb_build_object('roomId', p_room::int, 'role', 'alumni', 'isVerified', true,
      'isHealthExpert', false, 'expertBadge', '', 'isPrDelegate', false, 'heartsCount', 1, 'friendshipNotes', '[]'::jsonb));
  end loop;
  res := jsonb_set(res, '{k,profiles}', jsonb_build_object('t','l','up',ups,'back',news));

  item := p->'k'->'rooms'->'up'->p_room;
  if item->>'t' = 'o' then
    keys := '{}';
    foreach k in array array['lineGroupName','lineGroupUrl','motto'] loop
      v := item->'k'->k;
      if v->>'t' <> 'v' or jsonb_typeof(v->'v') <> 'string' then continue; end if;
      if v is null or (k = 'lineGroupUrl' and v->>'v' !~ '^(https://line\.me/[^\s"<>]+)?$') then continue; end if;
      keys := keys || jsonb_build_object(k, jsonb_build_object('t','v','v', left(v->>'v', 300)));
    end loop;
    res := jsonb_set(res, '{k,rooms}', jsonb_build_object('t','l','up', jsonb_build_object(p_room, jsonb_build_object('t','o','k',keys))));
  end if;
  return res;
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
  if r = 'committee' then null;
  elsif r = 'member' then p_patch := chs35_member_patch(s, p_patch, d);
  elsif chs35_rep_room(r) is not null then p_patch := chs35_rep_patch(s, p_patch, chs35_rep_room(r), d);
  else return jsonb_build_object('ok', false, 'error', 'code'); end if;
  if coalesce(p_patch->>'t','') <> 'o' then return jsonb_build_object('ok', false, 'error', 'patch'); end if;
  s := chs35_apply(s, p_patch);
  update chs35_live_state set payload = s, updated_at = now() where id = 'main';
  return chs35_result(s, r, d);
end $$;

create or replace function public.chs35_decide(p_code text, p_device text, p_key text, p_profile text, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); s jsonb; t jsonb;
begin
  if r is null or not (r = 'committee' or chs35_rep_room(r) is not null) then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  select payload into s from chs35_live_state where id = 'main' for update;
  select e into t from jsonb_array_elements(coalesce(s->'profiles','[]')) e where e->>'id' = p_profile;
  if r <> 'committee' and (t is null or t->>'roomId' is distinct from chs35_rep_room(r) or t->>'role' = 'president') then
    return jsonb_build_object('ok', false, 'error', 'room'); end if;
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

-- กรรมการสร้างรหัสใหม่ (รหัสเก่าของห้องนั้นใช้ไม่ได้ทันที) หรือยกเลิกรหัส  รหัสจริงแสดงครั้งเดียว ไม่ถูกเก็บไว้
create or replace function public.chs35_rep_code(p_code text, p_device text, p_room int, p_on boolean) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); c text; b bytea := gen_random_bytes(10); a text := 'abcdefghjkmnpqrstuvwxyz23456789'; s jsonb;
begin
  if r is distinct from 'committee' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  if p_room is null or p_room not between 1 and 12 then return jsonb_build_object('ok', false, 'error', 'room'); end if;
  if p_on then
    c := 'r' || p_room || '-';
    for i in 0..9 loop c := c || substr(a, 1 + get_byte(b, i) % length(a), 1); end loop;
    insert into chs35_rep_codes(room_id, code_hash) values (p_room, crypt(c, gen_salt('bf', 8)))
      on conflict (room_id) do update set code_hash = excluded.code_hash, created_at = now();
  else delete from chs35_rep_codes where room_id = p_room; end if;
  select payload into s from chs35_live_state where id = 'main';
  return chs35_result(coalesce(s, '{}'), r, chs35_dev(p_device)) || jsonb_build_object('newCode', c);
end $$;

do $$
declare f record;
begin
  for f in select p.oid::regprocedure sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'chs35\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('chs35_pull','chs35_push','chs35_claim','chs35_decide','chs35_rep_code',
                     'chs35_sync','chs35_face_get','chs35_photo_list','chs35_photo_feed','chs35_photo_get','chs35_photo_add','chs35_photo_act') then
      execute format('grant execute on function %s to anon', f.sig);
    end if;
  end loop;
end $$;
