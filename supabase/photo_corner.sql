-- ============================================================================
-- ฉ.ส. 35 — มุมอวดภาพ (รันหลัง security_lockdown.sql และ room_reps.sql รันซ้ำได้)
-- ภาพเก็บแยกจากข้อมูลหลักของรุ่น เครื่องเพื่อนโหลดเฉพาะภาพที่กำลังดู
-- ภาพไม่มีลิงก์สาธารณะ ต้องมีรหัสรุ่นและกรรมการยืนยันแล้วเท่านั้น
--
-- การลบเมื่อครบ 2 เดือนลบได้เฉพาะแถวในตาราง chs35_photos
-- ไม่แตะรูปประวัติ แชท การลงทะเบียน (chs35_live_state) และตารางสำรอง (chs35_backup)
-- ภาพในมุมนี้ไม่อยู่ในสำเนารายวัน ลบแล้วจึงหายจริงและกู้คืนไม่ได้
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_rep_room(text)') is null then
    raise exception 'กรุณารัน security_lockdown.sql และ room_reps.sql ก่อน'; end if;
end $$;

create table if not exists public.chs35_photos (
  id bigint generated always as identity primary key,
  author_id text not null,
  author_name text not null,
  caption text not null default '',
  mime text not null,
  thumb bytea not null,
  photo bytea not null,
  liked_by text[] not null default '{}',
  comments jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index if not exists chs35_photos_created on public.chs35_photos (created_at);
alter table public.chs35_photos enable row level security;
revoke all on public.chs35_photos from public, anon, authenticated;

create or replace function public.chs35_photo_purge() returns void
language sql security definer set search_path = public as $$
  delete from chs35_photos where created_at + interval '2 months' <= now()
$$;

-- ผู้ที่ใช้มุมนี้ได้: เพื่อนที่กรรมการยืนยันแล้วและยังมีชื่ออยู่ หรือผู้ถือรหัสกรรมการ/ตัวแทนห้อง
create or replace function public.chs35_photo_me(p_code text, p_device text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); d text := chs35_dev(p_device); s jsonb; me jsonb; staff boolean;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  if d is null then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  staff := r = 'committee' or chs35_rep_room(r) is not null;
  select payload into s from chs35_live_state where id = 'main';
  select e into me from chs35_devices v join jsonb_array_elements(coalesce(s->'profiles','[]')) e on e->>'id' = v.profile_id
    where v.device_hash = d and (v.approved or staff) order by v.approved desc, v.created_at desc limit 1;
  if me is null and not staff then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  return jsonb_build_object('ok', true, 'admin', r = 'committee',
    'id', coalesce(me->>'id', 'staff-' || left(d, 16)),
    'name', case when me is null then case when r = 'committee' then 'กรรมการรุ่น' else 'ตัวแทนห้อง' end
      else left(coalesce(me->>'nickname','เพื่อน'), 60) || coalesce(' (' || (select e->>'code' from jsonb_array_elements(coalesce(s->'rooms','[]')) e
        where e->>'id' = me->>'roomId') || ')', '') end);
end $$;

create or replace function public.chs35_photo_card(p public.chs35_photos, me jsonb) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object('id', p.id, 'author', p.author_name, 'caption', p.caption, 'at', p.created_at,
    'expires', p.created_at + interval '2 months', 'likes', cardinality(p.liked_by), 'liked', me->>'id' = any(p.liked_by),
    'comments', jsonb_array_length(p.comments), 'canDelete', (me->>'admin')::boolean or p.author_id = me->>'id')
$$;

create or replace function public.chs35_photo_list(p_code text, p_device text, p_before bigint default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := chs35_photo_me(p_code, p_device); items jsonb;
begin
  if not (me->>'ok')::boolean then return me; end if;
  perform chs35_photo_purge();
  select coalesce(jsonb_agg(chs35_photo_card(p, me) || jsonb_build_object('thumb', 'data:' || p.mime || ';base64,' || translate(encode(p.thumb, 'base64'), E'\n', '')) order by p.id desc), '[]')
    into items from (select * from chs35_photos where p_before is null or id < p_before order by id desc limit 12) p;
  return jsonb_build_object('ok', true, 'items', items, 'total', (select count(*) from chs35_photos),
    'more', exists(select 1 from chs35_photos where id < (items->-1->>'id')::bigint));
end $$;

-- ภาพใหญ่และความเห็น โหลดเมื่อแตะดูทีละภาพ
create or replace function public.chs35_photo_get(p_code text, p_device text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := chs35_photo_me(p_code, p_device); p chs35_photos;
begin
  if not (me->>'ok')::boolean then return me; end if;
  perform chs35_photo_purge();
  select * into p from chs35_photos where id = p_id;
  if p.id is null then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  return jsonb_build_object('ok', true, 'item', chs35_photo_card(p, me),
    'photo', 'data:' || p.mime || ';base64,' || translate(encode(p.photo, 'base64'), E'\n', ''),
    'notes', coalesce((select jsonb_agg(jsonb_build_object('id', c->>'id', 'author', c->>'author', 'text', c->>'text', 'at', c->>'at',
      'canDelete', (me->>'admin')::boolean or c->>'authorId' = me->>'id') order by n) from jsonb_array_elements(p.comments) with ordinality t(c, n)), '[]'));
end $$;

create or replace function public.chs35_photo_kind(b bytea) returns text
language sql immutable as $$
  select case when substr(b, 1, 3) = '\xffd8ff'::bytea then 'image/jpeg'
    when substr(b, 1, 4) = 'RIFF'::bytea and substr(b, 9, 4) = 'WEBP'::bytea then 'image/webp' end
$$;

create or replace function public.chs35_photo_add(p_code text, p_device text, p_thumb text, p_photo text, p_caption text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := chs35_photo_me(p_code, p_device); t bytea; f bytea; new_id bigint;
begin
  if not (me->>'ok')::boolean then return me; end if;
  if length(coalesce(p_thumb,'')) > 80000 or length(coalesce(p_photo,'')) > 400000 then return jsonb_build_object('ok', false, 'error', 'too_big'); end if;
  begin t := decode(p_thumb, 'base64'); f := decode(p_photo, 'base64');
  exception when others then return jsonb_build_object('ok', false, 'error', 'image'); end;
  if chs35_photo_kind(f) is null or chs35_photo_kind(t) is distinct from chs35_photo_kind(f) then return jsonb_build_object('ok', false, 'error', 'image'); end if;
  perform chs35_photo_purge();
  -- กันพื้นที่ฟรีของรุ่นเต็ม: คนละไม่เกิน 20 ภาพ รวมทั้งรุ่นไม่เกิน 1,200 ภาพในช่วง 2 เดือน
  if (select count(*) from chs35_photos where author_id = me->>'id') >= 20 then return jsonb_build_object('ok', false, 'error', 'quota'); end if;
  if (select count(*) from chs35_photos) >= 1200 then return jsonb_build_object('ok', false, 'error', 'full'); end if;
  insert into chs35_photos(author_id, author_name, caption, mime, thumb, photo)
    values (me->>'id', me->>'name', left(trim(coalesce(p_caption,'')), 200), chs35_photo_kind(f), t, f) returning id into new_id;
  return jsonb_build_object('ok', true, 'id', new_id);
end $$;

-- p_act: like | unlike | comment | uncomment | delete | remove_author (กรรมการลบทุกภาพและความเห็นของสมาชิกที่ถูกลบ, p_text = รหัสสมาชิก)
create or replace function public.chs35_photo_act(p_code text, p_device text, p_id bigint, p_act text, p_text text default '') returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := chs35_photo_me(p_code, p_device); who text := me->>'id'; boss boolean := coalesce((me->>'admin')::boolean, false); note text := left(trim(coalesce(p_text,'')), 300); p chs35_photos;
begin
  if not (me->>'ok')::boolean then return me; end if;
  if p_act = 'remove_author' then
    if not boss or note = '' then return jsonb_build_object('ok', false, 'error', 'code'); end if;
    delete from chs35_photos where author_id = note;
    update chs35_photos set liked_by = array_remove(liked_by, note),
      comments = coalesce((select jsonb_agg(c order by n) from jsonb_array_elements(comments) with ordinality t(c, n) where c->>'authorId' is distinct from note), '[]')
      where note = any(liked_by) or comments @> jsonb_build_array(jsonb_build_object('authorId', note));
    return '{"ok":true}';
  elsif p_act = 'delete' then
    delete from chs35_photos where id = p_id and (boss or author_id = who);
    return case when found then '{"ok":true}'::jsonb else jsonb_build_object('ok', false, 'error', 'gone') end;
  elsif p_act = 'like' then
    update chs35_photos set liked_by = array_append(liked_by, who) where id = p_id and not who = any(liked_by);
  elsif p_act = 'unlike' then
    update chs35_photos set liked_by = array_remove(liked_by, who) where id = p_id;
  elsif p_act = 'comment' and note <> '' then
    update chs35_photos set comments = comments || jsonb_build_array(jsonb_build_object('id', gen_random_uuid(), 'authorId', who, 'author', me->>'name', 'text', note, 'at', now()))
      where id = p_id and jsonb_array_length(comments) < 100;
  elsif p_act = 'uncomment' then
    update chs35_photos set comments = coalesce((select jsonb_agg(c order by n) from jsonb_array_elements(comments) with ordinality t(c, n)
      where not (c->>'id' = note and (boss or c->>'authorId' = who))), '[]') where id = p_id;
  end if;
  select * into p from chs35_photos where id = p_id;
  if p.id is null then return jsonb_build_object('ok', false, 'error', 'gone'); end if;
  return jsonb_build_object('ok', true, 'item', chs35_photo_card(p, me));
end $$;

-- หน้าเว็บเรียกได้แค่ฟังก์ชันเหล่านี้ของมุมอวดภาพ (chs35_photo_feed อยู่ใน story_feed.sql)
do $$
declare f record;
begin
  for f in select p.oid::regprocedure sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'chs35\_photo\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('chs35_photo_list','chs35_photo_feed','chs35_photo_get','chs35_photo_add','chs35_photo_act') then
      execute format('grant execute on function %s to anon', f.sig);
    end if;
  end loop;
end $$;
