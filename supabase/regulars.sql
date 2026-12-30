-- ============================================================================
-- ฉ.ส. 35 — 6 อันดับขาประจำ (รันหลัง security_lockdown.sql และ room_reps.sql รันซ้ำได้)
-- นับการเข้าแอพของเพื่อนที่กรรมการยืนยันแล้ว ห่างกันอย่างน้อย 1 ชั่วโมงจึงนับเป็นครั้งใหม่ ย้อนหลัง 30 วัน
-- ไม่นับประธาน กรรมการ และตัวแทนห้อง ทั้งจากตำแหน่งและจากเครื่องที่เคยเปิดด้วยรหัสกรรมการหรือรหัสตัวแทน
-- คืนเฉพาะ 6 อันดับแรกกับจำนวนของตัวเอง ไม่มีคำสั่งใดบอกว่าใครมาน้อย หรือใครเข้าล่าสุดเมื่อไร
-- อยู่แยกจากข้อมูลหลักของรุ่น ไม่แก้และไม่ลบข้อมูลเดิมใดๆ
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_rep_room(text)') is null then
    raise exception 'กรุณารัน security_lockdown.sql และ room_reps.sql ก่อน'; end if;
end $$;

create table if not exists public.chs35_visits (
  profile_id text not null, day date not null, n int not null default 1,
  last_at timestamptz not null default now(), primary key (profile_id, day)
);
create table if not exists public.chs35_visit_staff (device_hash text primary key); -- เครื่องที่เคยเปิดด้วยรหัสกรรมการ/ตัวแทน
create table if not exists public.chs35_visit_hidden (profile_id text primary key); -- คนที่ขอไม่ขึ้นอันดับ

alter table public.chs35_visits enable row level security;
alter table public.chs35_visit_staff enable row level security;
alter table public.chs35_visit_hidden enable row level security;
revoke all on public.chs35_visits, public.chs35_visit_staff, public.chs35_visit_hidden from public, anon, authenticated;

-- p_act: null = นับการเข้าครั้งนี้แล้วคืนอันดับ, 'hide' = ไม่ขึ้นอันดับและลบที่นับไว้, 'show' = กลับมานับใหม่
create or replace function public.chs35_visit(p_code text, p_device text, p_act text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  r text := chs35_role(p_code); d text := chs35_dev(p_device); me text; staff boolean; hidden boolean;
  today date := (now() at time zone 'Asia/Bangkok')::date;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  if d is null then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  if r <> 'member' then insert into chs35_visit_staff values (d) on conflict do nothing; end if;
  select profile_id into me from chs35_devices where device_hash = d and approved order by created_at desc limit 1;
  if me is null and r = 'member' then return jsonb_build_object('ok', false, 'error', 'wait'); end if;

  staff := r <> 'member'
    or exists(select 1 from chs35_devices v join chs35_visit_staff using (device_hash) where v.profile_id = me and v.approved)
    or exists(select 1 from chs35_live_state l, jsonb_array_elements(coalesce(l.payload->'profiles', '[]')) p
              where l.id = 'main' and p->>'id' = me and p->>'role' in ('president', 'room_rep'));

  if p_act = 'hide' and me is not null then insert into chs35_visit_hidden values (me) on conflict do nothing;
  elsif p_act = 'show' then delete from chs35_visit_hidden where profile_id = me; end if;
  hidden := exists(select 1 from chs35_visit_hidden where profile_id = me);

  delete from chs35_visits where day <= today - 30 or ((staff or hidden) and profile_id = me);
  if not staff and not hidden and not exists(select 1 from chs35_visits where profile_id = me and last_at > now() - interval '1 hour') then
    insert into chs35_visits(profile_id, day) values (me, today)
      on conflict (profile_id, day) do update set n = chs35_visits.n + 1, last_at = now()
      where chs35_visits.last_at <= now() - interval '1 hour';
  end if;

  return jsonb_build_object('ok', true, 'staff', staff, 'hidden', hidden,
    'mine', coalesce((select sum(n) from chs35_visits where profile_id = me), 0),
    'top', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'n', n) order by n desc, at, id) from (
      select v.profile_id id, sum(v.n) n, max(v.last_at) at from chs35_visits v
      where v.profile_id in (
          select p->>'id' from chs35_live_state l, jsonb_array_elements(coalesce(l.payload->'profiles', '[]')) p
          where l.id = 'main' and coalesce(p->>'isVerified', 'true') <> 'false' and coalesce(p->>'role', '') not in ('president', 'room_rep'))
        and not exists(select 1 from chs35_devices x join chs35_visit_staff using (device_hash) where x.profile_id = v.profile_id and x.approved)
        and not exists(select 1 from chs35_visit_hidden h where h.profile_id = v.profile_id)
      group by v.profile_id order by sum(v.n) desc, max(v.last_at), v.profile_id limit 6) t), '[]'));
end $$;

revoke all on function public.chs35_visit(text, text, text) from public, anon, authenticated;
grant execute on function public.chs35_visit(text, text, text) to anon;
