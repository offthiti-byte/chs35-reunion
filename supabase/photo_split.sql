-- ============================================================================
-- ฉ.ส. 35 — แยกรูปประวัติและสลิปออกจากข้อมูลหลัก ให้แอพเร็วเมื่อเพื่อนเข้ามา 300 คน
-- รันหลัง security_lockdown.sql และ room_reps.sql รันซ้ำได้
-- ถ้ารันสองไฟล์นั้นซ้ำภายหลัง ต้องรันไฟล์นี้ตาม   วิธีย้อนกลับ: photo_split_undo.sql
--
-- * รูปเดิมถูกย้ายไปตาราง chs35_faces ในข้อมูลหลักเหลือรหัส 'face:<sha256>'
--   ตรวจว่าประกอบกลับได้เหมือนเดิมทุกตัวอักษรก่อนบันทึก ถ้าไม่ตรงจะยกเลิกทั้งหมด
-- * สำเนาก่อนย้ายเก็บใน chs35_before_split (ไม่ลบเอง)
-- * แอพเวอร์ชันเก่าที่ยังเปิดค้างได้รับรูปเต็มเหมือนเดิม และส่งรูปใหม่ได้ตามปกติ
-- * สิทธิ์เห็นรูปเท่าเดิม: ขอได้เฉพาะรูปที่ chs35_view ให้เครื่องนั้นเห็นอยู่แล้ว
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_rep_view(jsonb,text,text)') is null then
    raise exception 'กรุณารัน security_lockdown.sql และ room_reps.sql ก่อน'; end if;
end $$;

create table if not exists public.chs35_faces (id text primary key, data text not null, created_at timestamptz not null default now());
alter table public.chs35_faces alter column data set storage external;
create table if not exists public.chs35_before_split (id int primary key default 1 check (id = 1), payload jsonb not null, saved_at timestamptz not null default now());
alter table public.chs35_faces enable row level security;
alter table public.chs35_before_split enable row level security;
revoke all on public.chs35_faces, public.chs35_before_split from public, anon, authenticated;

create or replace function public.chs35_face_id(p text) returns text
language sql immutable set search_path = public, extensions as $$ select 'face:' || encode(digest(p, 'sha256'), 'hex') $$;

-- ย้ายรูปที่ฝังอยู่ในข้อมูลไปไว้ในตาราง เหลือแค่รหัส
create or replace function public.chs35_stash(s jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare c text; k text;
begin
  for c, k in values ('profiles','photoNowUrl'), ('profiles','photoThenUrl'), ('registrations','slipDataUrl') loop
    if jsonb_typeof(s->c) is distinct from 'array' or not exists(select 1 from jsonb_array_elements(s->c) e where e->>k like 'data:image/%') then continue; end if;
    insert into chs35_faces(id, data) select distinct on (chs35_face_id(e->>k)) chs35_face_id(e->>k), e->>k
      from jsonb_array_elements(s->c) e where e->>k like 'data:image/%' on conflict do nothing;
    s := jsonb_set(s, array[c], (select jsonb_agg(case when e->>k like 'data:image/%' then e || jsonb_build_object(k, chs35_face_id(e->>k)) else e end order by n)
      from jsonb_array_elements(s->c) with ordinality t(e, n)));
  end loop;
  return s;
end $$;

-- ใส่รูปเต็มกลับ สำหรับแอพเวอร์ชันเก่าและการย้อนกลับ
create or replace function public.chs35_unstash(s jsonb) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c text; k text;
begin
  for c, k in values ('profiles','photoNowUrl'), ('profiles','photoThenUrl'), ('registrations','slipDataUrl') loop
    if jsonb_typeof(s->c) is distinct from 'array' or not exists(select 1 from jsonb_array_elements(s->c) e where e->>k like 'face:%') then continue; end if;
    s := jsonb_set(s, array[c], (select jsonb_agg(case when e->>k like 'face:%' then e || jsonb_build_object(k, coalesce(f.data, '')) else e end order by n)
      from jsonb_array_elements(s->c) with ordinality t(e, n) left join chs35_faces f on f.id = e->>k));
  end loop;
  return s;
end $$;

-- รหัสรูปทั้งหมดที่ข้อมูลชุดนี้อ้างถึง
create or replace function public.chs35_face_refs(s jsonb) returns setof text
language sql immutable as $$
  select x from jsonb_array_elements(coalesce(s->'profiles','[]') || coalesce(s->'registrations','[]')) e,
    lateral (values (e->>'photoNowUrl'), (e->>'photoThenUrl'), (e->>'slipDataUrl')) v(x) where x like 'face:%'
$$;

-- เหมือนใน room_reps.sql ต่างตรง payload: แอพใหม่ (chs35.light) ได้รหัสรูป แอพเก่าได้รูปเต็ม
create or replace function public.chs35_result(p_payload jsonb, p_role text, p_dev text) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select jsonb_build_object('ok', true,
    'role', split_part(p_role, ':', 1), 'room', chs35_rep_room(p_role)::int,
    'payload', (select case when current_setting('chs35.light', true) = '1' then v else chs35_unstash(v) end from (select
      case when chs35_rep_room(p_role) is not null then chs35_rep_view(p_payload, chs35_rep_room(p_role), p_dev) else chs35_view(p_payload, p_role, p_dev) end v offset 0) x),
    'mine', coalesce((select jsonb_agg(jsonb_build_object('id', profile_id, 'approved', approved) order by profile_id) from chs35_devices where device_hash = p_dev), '[]'),
    'claims', coalesce((select jsonb_agg(jsonb_build_object('key', d.device_hash, 'profileId', d.profile_id, 'at', d.created_at) order by d.created_at)
       from chs35_devices d where not d.approved and (p_role = 'committee' or exists(
         select 1 from jsonb_array_elements(coalesce(p_payload->'profiles','[]')) e
         where e->>'id' = d.profile_id and e->>'roomId' = chs35_rep_room(p_role) and e->>'role' <> 'president'))), '[]'),
    'repRooms', case when p_role = 'committee' then coalesce((select jsonb_agg(room_id order by room_id) from chs35_rep_codes), '[]') else '[]'::jsonb end)
$$;

-- เหมือนใน room_reps.sql เพิ่ม chs35_stash ก่อนบันทึก และลบรูปที่ไม่มีใครใช้แล้ววันละครั้ง
create or replace function public.chs35_push(p_code text, p_device text, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); d text := chs35_dev(p_device); s jsonb;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  if pg_column_size(p_patch) > 4000000 then return jsonb_build_object('ok', false, 'error', 'too_big'); end if;
  insert into chs35_live_state(id, payload) values ('main', '{}') on conflict do nothing;
  select payload into s from chs35_live_state where id = 'main' for update;
  insert into chs35_backup(day, payload) values (current_date, s) on conflict do nothing;
  if found then
    delete from chs35_backup where day < current_date - 14;
    -- รูปที่ยังอยู่ในข้อมูลปัจจุบันหรือในสำเนา 15 วันจะไม่ถูกลบ
    delete from chs35_faces f where f.created_at < now() - interval '1 day' and not exists (
      select 1 from (select chs35_face_refs(s) x union select chs35_face_refs(b.payload) from chs35_backup b) u where u.x = f.id);
  end if;
  if r = 'committee' then null;
  elsif r = 'member' then p_patch := chs35_member_patch(s, p_patch, d);
  elsif chs35_rep_room(r) is not null then p_patch := chs35_rep_patch(s, p_patch, chs35_rep_room(r), d);
  else return jsonb_build_object('ok', false, 'error', 'code'); end if;
  if coalesce(p_patch->>'t','') <> 'o' then return jsonb_build_object('ok', false, 'error', 'patch'); end if;
  s := chs35_stash(chs35_apply(s, p_patch));
  update chs35_live_state set payload = s, updated_at = now() where id = 'main';
  -- แอพใหม่ขอข้อมูลล่าสุดแยกอีกครั้ง คนที่รอบันทึกต่อจึงไม่ต้องรอการเตรียมคำตอบ
  if current_setting('chs35.light', true) = '1' then return '{"ok":true,"saved":true}'; end if;
  return chs35_result(s, r, d);
end $$;

-- ส่งเฉพาะรายการที่เครื่องนั้นยังไม่มี  p_have = {"profiles":{"p-1":"รหัสย่อ"}}  รายการที่ไม่มี id ครบหรือซ้ำกันส่งทั้งก้อน
create or replace function public.chs35_delta(s jsonb, p_have jsonb) returns jsonb
language sql immutable as $$
  select coalesce(jsonb_object_agg(k, case when l.ok then jsonb_build_object('ids', l.ids, 'up', l.up) else jsonb_build_object('v', v) end), '{}')
  from jsonb_each(s) t(k, v), lateral (
    select coalesce(bool_and(jsonb_typeof(e) = 'object' and e->>'id' is not null) and count(distinct e->>'id') = count(*), false) ok,
      jsonb_agg(e->>'id' order by n) ids,
      coalesce(jsonb_agg(jsonb_build_array(h, e) order by n) filter (where p_have->k->>(e->>'id') is distinct from h), '[]') up
    from (select e, n, left(md5(e::text), 10) h from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]' end) with ordinality a(e, n)) i) l
$$;

-- ทางเข้าของแอพใหม่: ใช้ฟังก์ชันตรวจสิทธิ์เดิมทุกตัว ต่างแค่ขนาดคำตอบ
--   p_seen = รหัสของข้อมูลที่เครื่องมีอยู่ ถ้ายังไม่เปลี่ยนตอบ same ถ้าเปลี่ยนตอบ stale แล้วแอพถามใหม่พร้อม p_have
create or replace function public.chs35_sync(p_code text, p_device text, p_do text, p_args jsonb default '{}', p_seen text default null, p_have jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare o jsonb; h text;
begin
  perform set_config('chs35.light', '1', true);
  o := case p_do
    when 'pull' then chs35_pull(p_code, p_device)
    when 'push' then chs35_push(p_code, p_device, p_args->'p_patch')
    when 'claim' then chs35_claim(p_code, p_device, p_args->>'p_profile')
    when 'decide' then chs35_decide(p_code, p_device, p_args->>'p_key', p_args->>'p_profile', (p_args->>'p_ok')::boolean)
    when 'rep_code' then chs35_rep_code(p_code, p_device, (p_args->>'p_room')::int, (p_args->>'p_on')::boolean)
    else '{"ok":false,"error":"patch"}' end;
  if not (o->>'ok')::boolean or o ? 'saved' then return o; end if;
  h := md5((o - 'newCode')::text);
  if p_do = 'pull' and p_seen is not null then
    return case when p_seen = h then '{"ok":true,"same":true}'::jsonb else '{"ok":true,"stale":true}'::jsonb end; end if;
  return o || jsonb_build_object('ver', h, 'payload', chs35_delta(o->'payload', coalesce(p_have, '{}')));
end $$;

create or replace function public.chs35_face_get(p_code text, p_device text, p_ids text[]) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); s jsonb;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  select payload into s from chs35_live_state where id = 'main';
  if chs35_rep_room(r) is not null then s := chs35_rep_view(s, chs35_rep_room(r), chs35_dev(p_device)); else s := chs35_view(s, r, chs35_dev(p_device)); end if;
  return jsonb_build_object('ok', true, 'faces', coalesce((select jsonb_object_agg(id, data) from chs35_faces
    where id = any(p_ids[1:8]) and id in (select chs35_face_refs(s))), '{}'));
end $$;

revoke all on function public.chs35_face_id(text), public.chs35_stash(jsonb), public.chs35_unstash(jsonb), public.chs35_face_refs(jsonb), public.chs35_delta(jsonb,jsonb),
  public.chs35_result(jsonb,text,text), public.chs35_push(text,text,jsonb), public.chs35_sync(text,text,text,jsonb,text,jsonb), public.chs35_face_get(text,text,text[]) from public, anon, authenticated;
grant execute on function public.chs35_push(text,text,jsonb), public.chs35_sync(text,text,text,jsonb,text,jsonb), public.chs35_face_get(text,text,text[]) to anon;

-- ย้ายรูปเดิม: ล็อก สำรอง ย้าย ตรวจ แล้วจึงบันทึก
do $$
declare s jsonb; t jsonb;
begin
  select payload into s from chs35_live_state where id = 'main' for update;
  if s is null then return; end if;
  insert into chs35_before_split(payload) values (s) on conflict do nothing;
  t := chs35_stash(s);
  if chs35_unstash(t) is distinct from chs35_unstash(s) then raise exception 'ตรวจรูปหลังย้ายไม่ตรงกับของเดิม ยกเลิกทั้งหมด'; end if;
  update chs35_live_state set payload = t where id = 'main';
end $$;
