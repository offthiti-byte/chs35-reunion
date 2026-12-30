-- ============================================================================
-- ฉ.ส. 35 — อวยพรวันเกิดเพื่อน (รันหลัง security_lockdown.sql และ room_reps.sql รันซ้ำได้)
-- เก็บแค่วันกับเดือน ไม่มีช่องสำหรับปีเกิด เจ้าตัวใส่และลบเองเท่านั้น
-- เพื่อนที่กรรมการยืนยันแล้วเห็นเฉพาะ "วันนี้วันเกิดใคร" ไม่มีคำสั่งใดคืนวันเกิดของคนอื่นล่วงหน้า แม้แต่กรรมการ
-- อยู่แยกจากข้อมูลหลักของรุ่นและสำเนารายวัน ลบแล้วจึงหายจริง ไม่แก้และไม่ลบข้อมูลเดิมใดๆ
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_rep_room(text)') is null then
    raise exception 'กรุณารัน security_lockdown.sql และ room_reps.sql ก่อน'; end if;
end $$;

create table if not exists public.chs35_birthdays (
  profile_id text primary key,
  day smallint not null check (day between 1 and 31),
  month smallint not null check (month between 1 and 12)
);
create index if not exists chs35_birthdays_date on public.chs35_birthdays (month, day);

create table if not exists public.chs35_birthday_wishes (
  id bigint generated always as identity primary key,
  to_id text not null,
  from_id text not null,
  body text not null,
  created_at timestamptz not null default now(),
  unique (to_id, from_id)
);

alter table public.chs35_birthdays enable row level security;
alter table public.chs35_birthday_wishes enable row level security;
revoke all on public.chs35_birthdays, public.chs35_birthday_wishes from public, anon, authenticated;

-- p_act: null = ดูอย่างเดียว, 'set' = ใส่วันเกิดตัวเอง, 'clear' = ลบวันเกิดตัวเอง,
--        'wish' = อวยพร, 'unwish' = ลบคำอวยพร, 'forget' = กรรมการลบข้อมูลของสมาชิกที่ถูกลบชื่อ
create or replace function public.chs35_birthday(
  p_code text, p_device text, p_act text default null, p_day int default null, p_month int default null,
  p_to text default null, p_text text default null, p_wish bigint default null, p_ids text[] default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  r text := chs35_role(p_code); d text := chs35_dev(p_device); me text; who text;
  now_th date := (now() at time zone 'Asia/Bangkok')::date; today text[]; t text;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  if d is null then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  select profile_id into me from chs35_devices where device_hash = d and approved order by created_at desc limit 1;
  who := me;
  if who is null and (r = 'committee' or chs35_rep_room(r) is not null) then who := 'staff-' || left(d, 16); end if;
  if who is null then return jsonb_build_object('ok', false, 'error', 'wait'); end if;

  delete from chs35_birthday_wishes where created_at < now() - interval '14 days';
  -- คนที่เกิด 29 ก.พ. ฉลองวันที่ 28 ในปีที่ไม่มีวันที่ 29
  select coalesce(array_agg(profile_id order by profile_id), '{}') into today from chs35_birthdays
    where (month = extract(month from now_th) and day = extract(day from now_th))
       or (month = 2 and day = 29 and to_char(now_th, 'MMDD') = '0228' and to_char(now_th + 1, 'MMDD') = '0301');

  if p_act = 'set' then
    if me is null then return jsonb_build_object('ok', false, 'error', 'who'); end if;
    begin perform make_date(2000, p_month, p_day); exception when others then return jsonb_build_object('ok', false, 'error', 'date'); end;
    if p_day is null or p_month is null then return jsonb_build_object('ok', false, 'error', 'date'); end if;
    insert into chs35_birthdays values (me, p_day, p_month) on conflict (profile_id) do update set day = excluded.day, month = excluded.month;
    return chs35_birthday(p_code, p_device);
  elsif p_act = 'clear' then
    delete from chs35_birthdays where profile_id = me;
    delete from chs35_birthday_wishes where to_id = me;
    return chs35_birthday(p_code, p_device);
  elsif p_act = 'wish' then
    t := left(btrim(coalesce(p_text, '')), 200);
    if t = '' or p_to is null or p_to = who or not p_to = any(today) then return jsonb_build_object('ok', false, 'error', 'day'); end if;
    -- กันมิจฉาชีพใช้คำอวยพรส่งลิงก์
    if t ~* 'https?:|www\.|line\.me|bit\.ly' then return jsonb_build_object('ok', false, 'error', 'link'); end if;
    insert into chs35_birthday_wishes(to_id, from_id, body) values (p_to, who, t) on conflict do nothing;
  elsif p_act = 'unwish' then
    delete from chs35_birthday_wishes where id = p_wish and (r = 'committee' or from_id = who or to_id = me);
  elsif p_act = 'forget' then
    if r <> 'committee' then return jsonb_build_object('ok', false, 'error', 'code'); end if;
    delete from chs35_birthdays where profile_id = any(p_ids);
    delete from chs35_birthday_wishes where to_id = any(p_ids) or from_id = any(p_ids);
    today := array(select x from unnest(today) x where not x = any(coalesce(p_ids, '{}')));
  end if;

  return jsonb_build_object('ok', true, 'today', to_jsonb(today), 'canSet', me is not null,
    'mine', (select jsonb_build_object('day', day, 'month', month) from chs35_birthdays where profile_id = me),
    'wishes', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'to', to_id, 'from', case when from_id like 'staff-%' then 'staff' else from_id end,
      'own', from_id = who, 'text', body) order by id desc) from chs35_birthday_wishes where to_id = any(today) or to_id = me), '[]'));
end $$;

revoke all on function public.chs35_birthday(text, text, text, int, int, text, text, bigint, text[]) from public, anon, authenticated;
grant execute on function public.chs35_birthday(text, text, text, int, int, text, text, bigint, text[]) to anon;
