-- ============================================================================
-- ฉ.ส. 35 — เพลงประกอบแอพที่กรรมการเลือกหรืออัปโหลด (รันหลัง security_lockdown.sql รันซ้ำได้)
-- ไฟล์เพลงเก็บแยกจากข้อมูลหลัก เครื่องเพื่อนโหลดเฉพาะเพลงที่ใช้อยู่และเก็บไว้ในเครื่อง
-- ไม่แก้และไม่ลบข้อมูลเดิมใดๆ ของรุ่น
-- ============================================================================
create table if not exists public.chs35_music (
  id bigint generated always as identity primary key,
  title text not null,
  mime text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);
create table if not exists public.chs35_music_pick (
  one boolean primary key default true check (one),
  pick text not null default 'auto'
);
alter table public.chs35_music enable row level security;
alter table public.chs35_music_pick enable row level security;
revoke all on public.chs35_music, public.chs35_music_pick from public, anon, authenticated;

-- เพลงที่ใช้อยู่ ทุกคนที่มีรหัสรุ่นดูได้  รายการไฟล์เห็นเฉพาะกรรมการ
create or replace function public.chs35_music_now(p_code text, p_device text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code);
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  return jsonb_build_object('ok', true, 'pick', coalesce((select pick from chs35_music_pick), 'auto'))
    || case when r = 'committee' then jsonb_build_object('files', coalesce((select jsonb_agg(
      jsonb_build_object('id', id, 'title', title, 'bytes', length(data)) order by id) from chs35_music), '[]')) else '{}' end;
end $$;

create or replace function public.chs35_music_file(p_code text, p_device text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); m chs35_music;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  select * into m from chs35_music where id = p_id;
  if m.id is null then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  return jsonb_build_object('ok', true, 'mime', m.mime, 'data', translate(encode(m.data, 'base64'), E'\n', ''));
end $$;

-- เฉพาะรหัสกรรมการ  p_act: pick | add | delete
create or replace function public.chs35_music_set(p_code text, p_device text, p_act text, p_value text default '', p_title text default '', p_data text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); b bytea; k text; n bigint;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  if r <> 'committee' then return jsonb_build_object('ok', false, 'error', 'committee'); end if;
  if p_act = 'pick' then
    if p_value ~ '^file:\d{1,15}$' then
      if not exists(select 1 from chs35_music where id = substring(p_value from 6)::bigint) then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
    elsif p_value !~ '^[a-z]{1,20}$' then return jsonb_build_object('ok', false, 'error', 'pick'); end if;
    insert into chs35_music_pick(one, pick) values (true, p_value) on conflict (one) do update set pick = excluded.pick;
  elsif p_act = 'add' then
    if length(coalesce(p_data, '')) > 4194304 then return jsonb_build_object('ok', false, 'error', 'too_big'); end if; -- ไฟล์ 3 MB
    begin b := decode(p_data, 'base64'); exception when others then return jsonb_build_object('ok', false, 'error', 'audio'); end;
    k := case when substr(b, 1, 3) = 'ID3'::bytea or (get_byte(b || '\x0000'::bytea, 0) = 255 and get_byte(b || '\x0000'::bytea, 1) >= 224) then 'audio/mpeg'
      when substr(b, 5, 4) = 'ftyp'::bytea then 'audio/mp4' end;
    if b is null or k is null then return jsonb_build_object('ok', false, 'error', 'audio'); end if;
    lock table chs35_music in exclusive mode;
    if (select count(*) from chs35_music) >= 5 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
    insert into chs35_music(title, mime, data) values (coalesce(nullif(left(trim(p_title), 60), ''), 'เพลงของรุ่น'), k, b) returning id into n;
  elsif p_act = 'delete' and p_value ~ '^\d{1,15}$' then
    delete from chs35_music where id = p_value::bigint;
    update chs35_music_pick set pick = 'auto' where pick = 'file:' || p_value;
  else return jsonb_build_object('ok', false, 'error', 'act'); end if;
  return chs35_music_now(p_code) || jsonb_build_object('id', n);
end $$;

revoke all on function public.chs35_music_now(text, text) from public, anon, authenticated;
revoke all on function public.chs35_music_file(text, text, bigint) from public, anon, authenticated;
revoke all on function public.chs35_music_set(text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.chs35_music_now(text, text) to anon;
grant execute on function public.chs35_music_file(text, text, bigint) to anon;
grant execute on function public.chs35_music_set(text, text, text, text, text, text) to anon;
