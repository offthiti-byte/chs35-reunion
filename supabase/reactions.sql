-- ============================================================================
-- ฉ.ส. 35 — นับ ❤️ 👍 😂 🎉 บนเวทีทักทาย (รันหลัง security_lockdown.sql และ room_reps.sql รันซ้ำได้)
-- เก็บแยกจากข้อมูลหลัก แตะหนึ่งครั้งส่งข้อมูลไม่ถึง 1 KB ไม่ต้องส่งข้อมูลทั้งรุ่น
-- ไม่แก้และไม่ลบข้อมูลเดิมใดๆ ของรุ่น
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_rep_room(text)') is null then
    raise exception 'กรุณารัน security_lockdown.sql และ room_reps.sql ก่อน'; end if;
end $$;

create table if not exists public.chs35_reactions (
  note_id text not null,
  kind text not null check (kind in ('heart','like','laugh','party')),
  who text not null,
  created_at timestamptz not null default now(),
  primary key (note_id, kind, who)
);
alter table public.chs35_reactions enable row level security;
revoke all on public.chs35_reactions from public, anon, authenticated;

-- ใช้ได้เฉพาะเพื่อนที่กรรมการยืนยันแล้ว หรือผู้ถือรหัสกรรมการ/ตัวแทนห้อง  หนึ่งคนนับหนึ่งครั้งต่ออิโมจิต่อข้อความ
-- ไม่ส่ง p_note = ขอดูจำนวนอย่างเดียว
create or replace function public.chs35_react(p_code text, p_device text, p_note text default null, p_kind text default null) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r text := chs35_role(p_code); d text := chs35_dev(p_device); v_who text;
begin
  if r is null or r = 'blocked' then return jsonb_build_object('ok', false, 'error', coalesce(r, 'code')); end if;
  if d is null then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  select profile_id into v_who from chs35_devices where device_hash = d and approved order by created_at desc limit 1;
  if v_who is null and (r = 'committee' or chs35_rep_room(r) is not null) then v_who := 'staff-' || left(d, 16); end if;
  if v_who is null then return jsonb_build_object('ok', false, 'error', 'wait'); end if;
  if p_note is not null and p_kind in ('heart','like','laugh','party') then
    -- รับเฉพาะข้อความทักทายหรือคำอวยพรปีใหม่ (js/newyear.js) ที่มีอยู่จริง
    if exists(select 1 from chs35_live_state l, jsonb_array_elements(coalesce(l.payload->'profiles','[]')) p,
        jsonb_array_elements(coalesce(p->'friendshipNotes','[]')) n
        where l.id = 'main' and n->>'id' = p_note and (n->>'hello' = 'true' or n->>'greet' = 'true'))
      or exists(select 1 from chs35_live_state l, jsonb_array_elements(coalesce(l.payload->'stories','[]')) w
        where l.id = 'main' and w->>'id' = p_note and w->>'questionId' like 'newyear-%') then
      insert into chs35_reactions(note_id, kind, who) values (p_note, p_kind, v_who) on conflict do nothing;
    end if;
    delete from chs35_reactions where created_at < now() - interval '60 days';
  end if;
  return jsonb_build_object('ok', true, 'counts', coalesce((select jsonb_object_agg(note_id, c) from (
    select note_id, jsonb_object_agg(kind, n) c from (select note_id, kind, count(*) n from chs35_reactions group by 1, 2) x group by 1) y), '{}'));
end $$;
revoke all on function public.chs35_react(text, text, text, text) from public, anon, authenticated;
grant execute on function public.chs35_react(text, text, text, text) to anon;
