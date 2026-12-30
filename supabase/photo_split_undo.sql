-- ============================================================================
-- ฉ.ส. 35 — ย้อนกลับ photo_split.sql: ใส่รูปกลับเข้าข้อมูลหลัก งานที่เพื่อนทำหลังย้ายไม่หาย
-- ถอยหน้าเว็บกลับเวอร์ชันเก่าก่อน แล้วจึงรันไฟล์นี้  ตาราง chs35_faces และ chs35_before_split ยังเก็บไว้
-- ============================================================================
do $$
begin
  perform 1 from chs35_live_state where id = 'main' for update;
  if exists(select 1 from chs35_live_state l, chs35_face_refs(l.payload) x where l.id = 'main' and not exists(select 1 from chs35_faces f where f.id = x)) then
    raise exception 'มีรูปที่หาไม่พบ หยุดก่อน ยังไม่ได้แก้อะไร'; end if;
  update chs35_live_state set payload = chs35_unstash(payload) where id = 'main';
  update chs35_backup set payload = chs35_unstash(payload) where day is not null;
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

drop function if exists public.chs35_sync(text,text,text,jsonb,text,jsonb);
drop function if exists public.chs35_face_get(text,text,text[]);
