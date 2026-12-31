-- ============================================================================
-- ฉ.ส. 35 — ฝากข้อความถึงเพื่อน: โพสต์อิทหน้าโปรไฟล์ (Public Guestbook) + โน้ตลับส่วนตัว (Private Note / Inbox)
-- ส่งหากันได้ทั้งอยู่ห้องเดียวกันและข้ามห้อง (อ้างอิงสิทธิ์สมาชิกที่ยืนยันแล้วจาก chs35_photo_me)
-- รันหลัง security_lockdown.sql และ photo_corner.sql  รันซ้ำได้  ไม่แก้และไม่ลบข้อมูลเดิมใดๆ
-- ความปลอดภัยโน้ตลับ: อ่านได้เฉพาะผู้ส่ง (author_id) และผู้รับ (target_id) เท่านั้น แม้แอดมินก็อ่านโน้ตลับของคนอื่นไม่ได้
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_photo_me(text,text)') is null then
    raise exception 'กรุณารัน security_lockdown.sql และ photo_corner.sql ก่อน'; end if;
end $$;

create table if not exists public.chs35_friend_notes (
  id text primary key,
  author_id text not null,
  author_name text not null,
  target_id text not null,
  kind text not null check (kind in ('public', 'private')),
  body text not null default '' check (char_length(body) <= 400),
  color text not null default 'yellow' check (color in ('yellow', 'pink', 'blue', 'mint', 'lavender')),
  sticker text check (sticker is null or sticker ~ '^[a-z0-9_-]{1,24}$'),
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint chs35_friend_notes_content check (btrim(body) <> '' or sticker is not null)
);

create index if not exists chs35_fn_target_kind on public.chs35_friend_notes (target_id, kind, created_at desc);
create index if not exists chs35_fn_author_kind on public.chs35_friend_notes (author_id, kind, created_at desc);
create index if not exists chs35_fn_unread on public.chs35_friend_notes (target_id, created_at desc) where kind = 'private' and read_at is null;

alter table public.chs35_friend_notes enable row level security;
revoke all on public.chs35_friend_notes from public, anon, authenticated;

-- p_act:
--   'summary'      → จำนวนโน้ตลับที่ยังไม่อ่านของฉัน
--   'profile'      → โพสต์อิททั้งหมดบนโปรไฟล์ p_target + โน้ตลับที่คุยกันระหว่างฉันกับ p_target เท่านั้น
--   'inbox'        → โน้ตลับที่ฉันได้รับและที่ฉันส่ง
--   'send_public'  → ฝากโพสต์อิทบนโปรไฟล์ p_target (โชว์ให้เพื่อนเห็น)
--   'send_private' → ส่งโน้ตลับถึง p_target (เห็นกันแค่ 2 คน)
--   'mark_read'    → ทำเครื่องหมายว่าอ่านโน้ตลับแล้ว (p_target ว่าง = อ่านทั้งหมด, ระบุ = เฉพาะจากคนนั้น)
--   'delete'       → ลบโพสต์อิท/โน้ตลับ p_id (ผู้เขียน/เจ้าของโปรไฟล์/ผู้รับ หรือแอดมินเฉพาะโพสต์อิทสาธารณะ)
create or replace function public.chs35_friend_note(
  p_code text,
  p_device text,
  p_act text default 'summary',
  p_target text default null,
  p_text text default '',
  p_color text default 'yellow',
  p_sticker text default null,
  p_id text default null
) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  me jsonb := chs35_photo_me(p_code, p_device);
  my_id text;
  my_name text;
  is_admin boolean;
  v_body text := left(btrim(regexp_replace(coalesce(p_text, ''), '[\x01-\x08\x0B-\x1F]', '', 'g')), 400);
  v_color text := case when p_color in ('yellow','pink','blue','mint','lavender') then p_color else 'yellow' end;
  v_stk text := case when coalesce(p_sticker, '') ~ '^[a-z0-9_-]{1,24}$' then p_sticker else null end;
  v_id text;
  rec chs35_friend_notes;
  v_unread int;
begin
  if not (me->>'ok')::boolean then return me; end if;
  my_id := me->>'id';
  my_name := coalesce(me->>'name', 'เพื่อน ฉ.ส. 35');
  is_admin := coalesce((me->>'admin')::boolean, false);

  if p_act = 'summary' then
    select count(*) into v_unread from chs35_friend_notes
      where kind = 'private' and target_id = my_id and read_at is null;
    return jsonb_build_object('ok', true, 'unread', v_unread);
  end if;

  if p_act = 'profile' then
    if coalesce(p_target, '') = '' then return '{"ok":false,"error":"target"}'; end if;
    return jsonb_build_object(
      'ok', true,
      'publicNotes', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', n.id, 'authorId', n.author_id, 'authorName', n.author_name,
          'targetId', n.target_id, 'kind', n.kind, 'body', n.body,
          'color', n.color, 'sticker', n.sticker,
          'at', (extract(epoch from n.created_at) * 1000)::bigint
        ) order by n.created_at desc)
        from (select * from chs35_friend_notes where kind = 'public' and target_id = p_target order by created_at desc limit 80) n
      ), '[]'::jsonb),
      'privateNotes', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', n.id, 'authorId', n.author_id, 'authorName', n.author_name,
          'targetId', n.target_id, 'kind', n.kind, 'body', n.body,
          'color', n.color, 'sticker', n.sticker,
          'readAt', case when n.read_at is not null then (extract(epoch from n.read_at) * 1000)::bigint end,
          'at', (extract(epoch from n.created_at) * 1000)::bigint
        ) order by n.created_at asc)
        from (
          select * from chs35_friend_notes
          where kind = 'private' and ((author_id = my_id and target_id = p_target) or (author_id = p_target and target_id = my_id))
          order by created_at desc limit 60
        ) n
      ), '[]'::jsonb),
      'unread', (select count(*) from chs35_friend_notes where kind = 'private' and target_id = my_id and read_at is null)
    );
  end if;

  if p_act = 'inbox' then
    return jsonb_build_object(
      'ok', true,
      'received', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', n.id, 'authorId', n.author_id, 'authorName', n.author_name,
          'targetId', n.target_id, 'body', n.body, 'color', n.color, 'sticker', n.sticker,
          'readAt', case when n.read_at is not null then (extract(epoch from n.read_at) * 1000)::bigint end,
          'at', (extract(epoch from n.created_at) * 1000)::bigint
        ) order by n.created_at desc)
        from (select * from chs35_friend_notes where kind = 'private' and target_id = my_id order by created_at desc limit 100) n
      ), '[]'::jsonb),
      'sent', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', n.id, 'authorId', n.author_id, 'authorName', n.author_name,
          'targetId', n.target_id, 'body', n.body, 'color', n.color, 'sticker', n.sticker,
          'readAt', case when n.read_at is not null then (extract(epoch from n.read_at) * 1000)::bigint end,
          'at', (extract(epoch from n.created_at) * 1000)::bigint
        ) order by n.created_at desc)
        from (select * from chs35_friend_notes where kind = 'private' and author_id = my_id order by created_at desc limit 60) n
      ), '[]'::jsonb),
      'unread', (select count(*) from chs35_friend_notes where kind = 'private' and target_id = my_id and read_at is null)
    );
  end if;

  if p_act in ('send_public', 'send_private') then
    if coalesce(p_target, '') = '' then return '{"ok":false,"error":"target"}'; end if;
    if v_body = '' and v_stk is null then return '{"ok":false,"error":"empty"}'; end if;
    if p_act = 'send_private' and p_target = my_id then return '{"ok":false,"error":"self"}'; end if;
    if (select count(*) from chs35_friend_notes where author_id = my_id and created_at > now() - interval '1 minute') >= 20 then
      return '{"ok":false,"error":"slow"}';
    end if;
    -- จำกัดจำนวนโพสต์อิทต่อคนไว้ไม่ให้บวม
    if p_act = 'send_public' then
      delete from chs35_friend_notes where id in (
        select id from chs35_friend_notes where kind = 'public' and target_id = p_target order by created_at desc offset 120
      );
    end if;
    v_id := 'fn-' || replace(gen_random_uuid()::text, '-', '');
    insert into chs35_friend_notes(id, author_id, author_name, target_id, kind, body, color, sticker)
      values (v_id, my_id, my_name, p_target, case when p_act = 'send_private' then 'private' else 'public' end, v_body, v_color, v_stk);
    return jsonb_build_object(
      'ok', true, 'id', v_id,
      'note', jsonb_build_object('id', v_id, 'authorId', my_id, 'authorName', my_name, 'targetId', p_target,
        'kind', case when p_act = 'send_private' then 'private' else 'public' end,
        'body', v_body, 'color', v_color, 'sticker', v_stk, 'at', (extract(epoch from now()) * 1000)::bigint),
      'unread', (select count(*) from chs35_friend_notes where kind = 'private' and target_id = my_id and read_at is null)
    );
  end if;

  if p_act = 'mark_read' then
    update chs35_friend_notes set read_at = now()
      where kind = 'private' and target_id = my_id and read_at is null
        and (coalesce(p_target, '') = '' or author_id = p_target);
    select count(*) into v_unread from chs35_friend_notes
      where kind = 'private' and target_id = my_id and read_at is null;
    return jsonb_build_object('ok', true, 'unread', v_unread);
  end if;

  if p_act = 'delete' then
    select * into rec from chs35_friend_notes where id = p_id;
    if rec.id is null then return '{"ok":false,"error":"gone"}'; end if;
    if rec.kind = 'private' then
      if rec.author_id <> my_id and rec.target_id <> my_id then return '{"ok":false,"error":"no"}'; end if;
    else
      if rec.author_id <> my_id and rec.target_id <> my_id and not is_admin then return '{"ok":false,"error":"no"}'; end if;
    end if;
    delete from chs35_friend_notes where id = p_id;
    select count(*) into v_unread from chs35_friend_notes
      where kind = 'private' and target_id = my_id and read_at is null;
    return jsonb_build_object('ok', true, 'unread', v_unread);
  end if;

  return '{"ok":false,"error":"act"}';
end $$;

revoke all on function public.chs35_friend_note(text,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.chs35_friend_note(text,text,text,text,text,text,text,text) to anon;
