-- ============================================================================
-- ฉ.ส. 35 — การ์ด "ฉันคือ ฉ.ส. 35" ที่เพื่อนโพสต์ในแอพ (รันหลัง security_lockdown.sql และ room_reps.sql รันซ้ำได้)
-- เก็บเฉพาะตัวเลือกของการ์ด ไม่เก็บภาพ คนละ 1 ใบ อยู่แยกจากข้อมูลหลัก จึงไม่ติดไปกับสำเนารายวัน chs35_backup
-- ขึ้นสัปดาห์ใหม่ (จันทร์ 00:00 เวลาไทย) ลบออกจากระบบจริงทันทีที่มีเพื่อนเปิดแอพคนแรก
-- การ์ดที่ยังไม่ครบ 1 วันอยู่ต่อจนครบ 1 วันแล้วจึงลบ
-- ไม่แก้และไม่ลบข้อมูลเดิมใดๆ ของรุ่น
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_rep_room(text)') is null then
    raise exception 'กรุณารัน security_lockdown.sql และ room_reps.sql ก่อน'; end if;
end $$;

create table if not exists public.chs35_cards (
  id text primary key,
  profile_id text not null unique,
  body text not null check (body ~ '^[a-z]{1,12}\|[a-z]{1,16}\|[0-9]{1,2}\|[01]\|[01]$'),
  created_at timestamptz not null default now()
);
create table if not exists public.chs35_card_hearts (
  card_id text not null references public.chs35_cards(id) on delete cascade,
  kind text not null check (kind in ('heart','like','laugh','party')),
  who text not null,
  primary key (card_id, kind, who)
);
alter table public.chs35_cards enable row level security;
alter table public.chs35_card_hearts enable row level security;
revoke all on public.chs35_cards, public.chs35_card_hearts from public, anon, authenticated;

create or replace function public.chs35_cards_clear() returns void
language sql security definer set search_path = public, extensions as $$
  delete from chs35_cards where created_at < now() - interval '1 day'
    and created_at < (date_trunc('week', now() at time zone 'Asia/Bangkok') at time zone 'Asia/Bangkok');
$$;
revoke all on function public.chs35_cards_clear() from public, anon, authenticated;

-- p_act: null = ขอดูการ์ดทั้งหมด, 'post' p_text = ตัวเลือกของการ์ด, 'delete' ลบการ์ด p_id, 'react' p_text = อิโมจิ
create or replace function public.chs35_card(p_code text, p_device text, p_act text default null, p_id text default null, p_text text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); d text := chs35_dev(p_device); me text; staff boolean;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  if d is null then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  select profile_id into me from chs35_devices where device_hash = d and approved order by created_at desc limit 1;
  staff := r = 'committee' or chs35_rep_room(r) is not null;
  if me is null and not staff then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  perform chs35_cards_clear();

  if p_act = 'post' then
    if me is null then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
    if coalesce(p_text, '') !~ '^[a-z]{1,12}\|[a-z]{1,16}\|[0-9]{1,2}\|[01]\|[01]$' then return jsonb_build_object('ok', false, 'error', 'card'); end if;
    delete from chs35_cards where profile_id = me;
    insert into chs35_cards(id, profile_id, body) values
      ('card-' || floor(extract(epoch from now()) * 1000)::bigint || '-' || substr(md5(random()::text), 1, 8), me, p_text);
  elsif p_act = 'delete' then
    delete from chs35_cards where id = p_id and (profile_id = me or r = 'committee');
  elsif p_act = 'react' and p_text in ('heart','like','laugh','party') then
    insert into chs35_card_hearts(card_id, kind, who)
      select c.id, p_text, coalesce(me, 'staff-' || left(d, 16)) from chs35_cards c where c.id = p_id
      on conflict do nothing;
  end if;

  return jsonb_build_object('ok', true, 'cards', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'owner', c.profile_id, 'body', c.body,
      'n', coalesce((select jsonb_object_agg(kind, n) from (select kind, count(*) n from chs35_card_hearts h where h.card_id = c.id group by kind) x), '{}'))
      order by c.created_at desc) from chs35_cards c), '[]'));
end $$;
revoke all on function public.chs35_card(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.chs35_card(text, text, text, text, text) to anon;
