-- ============================================================================
-- ฉ.ส. 35 (Chaloemkwansatree School Class of 2535) — Production Supabase Schema
-- รองรับ:
--   1. ประธานรุ่น (president / Super Admin)
--   2. ตัวแทนห้อง 12 ห้อง ม.6.1–ม.6.12 (room_rep — รองรับหลายคนต่อห้องร่วมดูแลกัน)
--   3. เพื่อนร่วมรุ่น (alumni) + PDPA Privacy Controls
--   4. ลิงก์กลุ่ม LINE ประจำห้อง + กระดานแนะนำตัวและคุยกันในห้อง (Room Lounge)
--   5. หนังสือรุ่นออนไลน์ (รูป 2535 <-> รูปปัจจุบัน, ฉายา, อาชีพ/ฝากร้าน, เฟรนด์ชิป)
--   6. งานเลี้ยงรุ่นหลายปี (Multi-year), โหวต, ลงทะเบียน, PromptPay & ตรวจสลิป
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. ห้องเรียนทั้ง 12 ห้อง (ม.6.1 – ม.6.12) พร้อมลิงก์กลุ่ม LINE ประจำห้อง
create table if not exists public.rooms (
  id smallint primary key check (id between 1 and 12),
  code text not null unique,           -- 'ม.6.1' .. 'ม.6.12'
  motto text default '',               -- คำขวัญ/เอกลักษณ์ประจำห้อง
  line_group_url text default '',      -- ลิงก์เชิญกลุ่ม LINE ประจำห้อง (ตัวแทนห้องแก้ได้)
  line_group_name text default '',     -- ชื่อกลุ่ม LINE ประจำห้อง
  target_members int default 42,       -- จำนวนเพื่อนเป้าหมายในห้อง
  updated_at timestamptz default now()
);

insert into public.rooms (id, code, motto) values
  (1, 'ม.6.1', 'สายวิทย์-คณิต รักเรียนและรักเพื่อน'),
  (2, 'ม.6.2', 'วิทย์-คณิต เฮฮาสามัคคี'),
  (3, 'ม.6.3', 'รวมตัวเมื่อไหร่ เสียงหัวเราะเต็มห้อง'),
  (4, 'ม.6.4', 'เพื่อนกันวันวาน ผูกพันตลอดไป'),
  (5, 'ม.6.5', 'สายกิจกรรม จัดเต็มทุกงาน'),
  (6, 'ม.6.6', 'มิตรภาพอบอุ่นใต้ร่มพญาสัตตบรรณ'),
  (7, 'ม.6.7', 'สายศิลป์-คำนวณ จี๊ดจ๊าดประจำรุ่น'),
  (8, 'ม.6.8', 'เพื่อนแท้ไม่มีวันจาง'),
  (9, 'ม.6.9', 'สายศิลป์-ภาษา อบอุ่นมีสไตล์'),
  (10, 'ม.6.10', 'ตัวตึงหลังห้อง รวมพลครบทีม'),
  (11, 'ม.6.11', 'ใจถึง พึ่งได้ รักกันไม่เปลี่ยน'),
  (12, 'ม.6.12', 'ปิดท้ายอย่างสง่า ฮาไม่แพ้ใคร')
on conflict (id) do nothing;

-- 2. ทำเนียบและหนังสือรุ่นออนไลน์ (Profiles & Digital Yearbook)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,                     -- ผูก Supabase Auth / LINE Login
  line_uid text unique,
  room_id smallint not null references public.rooms(id),
  nickname text not null,                       -- ชื่อเล่น (แสดงเด่นในหนังสือรุ่น)
  maiden_name text not null,                    -- ชื่อ-สกุลเดิมสมัยเรียน 2535
  current_name text default '',                 -- ชื่อ-สกุลปัจจุบัน (ถ้าเปลี่ยน)
  school_alias text default '',                 -- ฉายาสมัย ม.6
  phone text default '',
  line_id text default '',
  facebook_name text default '',
  province text default 'พิษณุโลก',
  occupation text default '',                   -- อาชีพ / ธุรกิจ (ฝากร้านเบาๆ)
  bio_quote text default '',                    -- ข้อความเฟรนด์ชิปถึงเพื่อนรุ่น 35
  photo_then_url text default '',               -- รูปสมัย ม.6 ปี 2535 (<180KB WebP)
  photo_now_url text default '',                -- รูปปัจจุบัน (<180KB WebP)
  role text not null default 'alumni' check (role in ('alumni', 'room_rep', 'president')),
  is_verified boolean not null default false,   -- ตัวแทนห้อง/ประธานรุ่นอนุมัติแล้ว
  verified_by uuid references public.profiles(id),
  show_phone boolean not null default true,     -- สวิตช์ PDPA เปิด/ซ่อนเบอร์โทร
  show_line boolean not null default true,      -- สวิตช์ PDPA เปิด/ซ่อน LINE ID
  pdpa_consent_at timestamptz,
  hearts_count int not null default 0,
  created_by_rep boolean not null default false,-- ตัวแทนห้องช่วยกรอกแทนเพื่อน
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_profiles_room on public.profiles(room_id);
create index if not exists idx_profiles_role on public.profiles(role);

-- 3. กระดานแนะนำตัวและพูดคุยประจำห้อง (Room Lounge Chat — ม.6.1 ถึง ม.6.12)
create table if not exists public.room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id smallint not null references public.rooms(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  message_type text not null default 'chat' check (message_type in ('intro', 'chat', 'line_invite')),
  content text not null check (char_length(content) between 1 and 800),
  is_pinned boolean not null default false,
  created_at timestamptz default now()
);

create index if not exists idx_room_messages_room on public.room_messages(room_id, created_at desc);

-- 4. ข้อความเฟรนด์ชิปบนการ์ดเพื่อน (Friendship Notes)
create table if not exists public.friendship_notes (
  id uuid primary key default gen_random_uuid(),
  target_profile_id uuid not null references public.profiles(id) on delete cascade,
  author_profile_id uuid not null references public.profiles(id) on delete cascade,
  note text not null check (char_length(note) between 1 and 300),
  created_at timestamptz default now()
);

-- 5. งานเลี้ยงรุ่นประจำปี (รองรับจัดซ้ำได้ทุกปี Multi-Year)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  buddhist_year int not null unique,            -- เช่น 2569, 2570
  title text not null,
  theme_name text default '',
  event_date timestamptz,
  venue_name text default '',
  venue_map_url text default '',
  fee_member int not null default 1200,         -- ค่าลงทะเบียนเพื่อนร่วมรุ่น (บาท)
  fee_guest int not null default 800,           -- ค่าผู้ติดตาม/คน (บาท)
  promptpay_id text not null default '',        -- เบอร์พร้อมเพย์/เลขบัญชีกลางของรุ่น
  promptpay_account_name text default '',
  external_album_url text default '',           -- ลิงก์อัลบั้ม Google Photos / FB (ไม่เปลืองพื้นที่ระบบ)
  is_active boolean not null default true,
  created_at timestamptz default now()
);

-- 6. ข่าวประชาสัมพันธ์กลาง (Central PR Announcements)
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete set null,
  title text not null,
  body text not null,
  tag text default 'ประกาศรุ่น',
  is_pinned boolean not null default false,
  author_id uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- 7. โพลโหวตวัน-เวลา-สถานที่-ธีมงาน (Polls & Votes)
create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete cascade,
  question text not null,
  category text default 'ทั่วไป',               -- 'วันเวลา' | 'สถานที่' | 'ธีมงาน' | 'อาหาร'
  is_open boolean not null default true,
  options jsonb not null default '[]'::jsonb,   -- [{"id":"opt1","label":"...","detail":"..."}]
  created_at timestamptz default now()
);

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  option_id text not null,
  updated_at timestamptz default now(),
  unique (poll_id, profile_id)
);

-- 8. ลงทะเบียนร่วมงานประจำปี (RSVP)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  rsvp_status text not null default 'going' check (rsvp_status in ('going', 'maybe', 'not_going')),
  guest_count smallint not null default 0 check (guest_count between 0 and 5),
  dietary_note text default '',
  total_amount int not null default 0,
  registered_by uuid references public.profiles(id), -- หากตัวแทนห้องช่วยลงทะเบียนแทน
  checked_in_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (event_id, profile_id)
);

-- 9. การแจ้งโอนเงินล่วงหน้าและตรวจสลิป (Pre-Payment & Slip Verification)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  amount int not null,
  slip_path text default '',                    -- เก็บใน Private Bucket 'payment-slips' (<180KB)
  slip_hash text,                               -- SHA-256 ป้องกันแนบสลิปซ้ำ
  status text not null default 'pending' check (status in ('unpaid', 'pending', 'verified', 'rejected')),
  reject_reason text default '',
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  created_at timestamptz default now()
);

create unique index if not exists idx_payments_slip_hash
  on public.payments(slip_hash) where slip_hash is not null and status <> 'rejected';

-- ============================================================================
-- HELPER FUNCTIONS & ROW LEVEL SECURITY (RLS) สำหรับ PDPA + สิทธิ์ 3 ระดับ
-- ============================================================================

create or replace function public.current_profile()
returns public.profiles
language sql stable security definer as $$
  select * from public.profiles where auth_user_id = auth.uid() limit 1;
$$;

create or replace function public.is_president()
returns boolean language sql stable security definer as $$
  select exists(
    select 1 from public.profiles
    where auth_user_id = auth.uid() and role = 'president' and is_verified = true
  );
$$;

create or replace function public.is_room_rep_of(target_room smallint)
returns boolean language sql stable security definer as $$
  select exists(
    select 1 from public.profiles
    where auth_user_id = auth.uid()
      and is_verified = true
      and (role = 'president' or (role = 'room_rep' and room_id = target_room))
  );
$$;

-- เปิด RLS ทุกตาราง
alter table public.rooms enable row level security;
alter table public.profiles enable row level security;
alter table public.room_messages enable row level security;
alter table public.friendship_notes enable row level security;
alter table public.events enable row level security;
alter table public.announcements enable row level security;
alter table public.polls enable row level security;
alter table public.poll_votes enable row level security;
alter table public.registrations enable row level security;
alter table public.payments enable row level security;

-- Rooms: ทุกคนดูรายชื่อห้องได้; ประธานรุ่นและตัวแทนห้องนั้นแก้ลิงก์ LINE ห้องตัวเองได้
create policy "rooms_read_all" on public.rooms for select using (true);
create policy "rooms_update_rep_or_president" on public.rooms
  for update using (public.is_room_rep_of(id));

-- Profiles: เพื่อนที่ยืนยันแล้วจึงจะเห็นทำเนียบ; ตัวแทนห้องเพิ่ม/แก้ให้เพื่อนในห้องได้; ประธานรุ่นจัดการได้ทุกห้อง
create policy "profiles_select_verified" on public.profiles
  for select using (
    auth_user_id = auth.uid()
    or exists(select 1 from public.profiles me where me.auth_user_id = auth.uid() and me.is_verified = true)
  );
create policy "profiles_insert_self_or_rep" on public.profiles
  for insert with check (
    auth_user_id = auth.uid() or public.is_room_rep_of(room_id)
  );
create policy "profiles_update_self_rep_president" on public.profiles
  for update using (
    auth_user_id = auth.uid() or public.is_room_rep_of(room_id)
  );

-- PDPA-Safe Directory View (ซ่อนเบอร์/LINE อัตโนมัติหากเจ้าตัวปิดสวิตช์ ยกเว้นประธานรุ่น/ตัวแทนห้อง)
create or replace view public.safe_yearbook_profiles as
select
  p.id, p.room_id, p.nickname, p.maiden_name, p.current_name, p.school_alias,
  case when p.show_phone or p.auth_user_id = auth.uid() or public.is_room_rep_of(p.room_id)
       then p.phone else null end as phone,
  case when p.show_line or p.auth_user_id = auth.uid() or public.is_room_rep_of(p.room_id)
       then p.line_id else null end as line_id,
  p.facebook_name, p.province, p.occupation, p.bio_quote,
  p.photo_then_url, p.photo_now_url, p.role, p.is_verified,
  p.show_phone, p.show_line, p.hearts_count
from public.profiles p;

-- Room Lounge Messages: เพื่อนที่ยืนยันแล้วดูและคุยกันได้
create policy "room_messages_read" on public.room_messages
  for select using (
    exists(select 1 from public.profiles me where me.auth_user_id = auth.uid() and me.is_verified = true)
  );
create policy "room_messages_insert" on public.room_messages
  for insert with check (
    exists(select 1 from public.profiles me where me.id = author_id and me.auth_user_id = auth.uid() and me.is_verified = true)
  );
create policy "room_messages_delete_rep" on public.room_messages
  for delete using (public.is_room_rep_of(room_id));

-- Events, Announcements, Polls: อ่านได้ทุกคน; ประธานรุ่นจัดการได้
create policy "events_read" on public.events for select using (true);
create policy "events_manage_president" on public.events for all using (public.is_president());
create policy "announcements_read" on public.announcements for select using (true);
create policy "announcements_manage_president" on public.announcements for all using (public.is_president());
create policy "polls_read" on public.polls for select using (true);
create policy "polls_manage_president" on public.polls for all using (public.is_president());
create policy "poll_votes_read" on public.poll_votes for select using (true);
create policy "poll_votes_upsert_self" on public.poll_votes for all using (
  exists(select 1 from public.profiles me where me.id = profile_id and me.auth_user_id = auth.uid())
);

-- Registrations & Payments: เจ้าตัว + ตัวแทนห้องนั้น + ประธานรุ่นจัดการได้
create policy "reg_select_verified" on public.registrations for select using (
  exists(select 1 from public.profiles me where me.auth_user_id = auth.uid() and me.is_verified = true)
);
create policy "reg_write_self_or_rep" on public.registrations for all using (
  exists(
    select 1 from public.profiles p
    where p.id = profile_id and (p.auth_user_id = auth.uid() or public.is_room_rep_of(p.room_id))
  )
);

create policy "payments_access_owner_rep_president" on public.payments for all using (
  exists(
    select 1 from public.registrations r
    join public.profiles p on p.id = r.profile_id
    where r.id = registration_id
      and (p.auth_user_id = auth.uid() or public.is_room_rep_of(p.room_id))
  )
);

-- ============================================================================
-- V2 EXTENSIONS: เรื่องเล่าสู่กันฟังแยกห้อง, แชทรวมทั้งรุ่น, ประกาศเห็นทุกกลุ่ม
-- และตารางของที่ระลึก/เสื้อรุ่น (เตรียมพร้อมไว้สำหรับเปิดใช้ในอนาคต)
-- ============================================================================

-- 10. เรื่องเล่าสู่กันฟังประจำห้อง / รวมทั้งรุ่น (Room & Class Stories)
create table if not exists public.class_stories (
  id uuid primary key default gen_random_uuid(),
  room_id smallint references public.rooms(id) on delete set null, -- NULL = เรื่องเล่ารวมทั้งรุ่น
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null check (char_length(body) between 1 and 2000),
  tag text default '#รูปเก่าเล่าใหม่',
  photo_urls jsonb default '[]'::jsonb,         -- จำกัดไม่เกิน 2 รูป (<150KB/รูป)
  reactions jsonb default '{"heart":0,"laugh":0,"fire":0,"teacher":0}'::jsonb,
  is_hidden boolean not null default false,     -- ประธานรุ่น/ตัวแทนห้องซ่อนได้
  created_at timestamptz default now()
);

-- 11. แชทรวมทั้งรุ่น 12 ห้อง (Whole-Class Lounge Chat)
create table if not exists public.global_chat (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  topic text default 'คุยรวมทั้งรุ่น',
  content text not null check (char_length(content) between 1 and 600),
  is_hidden boolean not null default false,
  created_at timestamptz default now()
);

-- 12. ประกาศประชาสัมพันธ์กลางที่แสดงบนแถบ Breaking Banner ทุกหน้า ทุกกลุ่ม
create table if not exists public.broadcasts (
  id uuid primary key default gen_random_uuid(),
  headline text not null,
  detail text not null,
  is_active boolean not null default true,
  author_id uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- 13. โมดูลของที่ระลึก/เสื้อรุ่น (เตรียมไว้สำหรับเปิดใช้งานในอนาคต)
create table if not exists public.merch_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  price int not null default 350,
  sizes jsonb default '["S","M","L","XL","2XL","3XL"]'::jsonb,
  is_active boolean not null default false,     -- ปิดไว้ก่อน รอประธานรุ่นเปิดใช้ในอนาคต
  created_at timestamptz default now()
);

create table if not exists public.merch_orders (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.merch_items(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  room_id smallint not null references public.rooms(id),
  size text not null,
  cut_style text default 'ทรงตรง',
  quantity int not null default 1 check (quantity between 1 and 20),
  delivery_method text not null default 'pickup' check (delivery_method in ('pickup', 'shipping')),
  shipping_address text default '',             -- เก็บแบบ PDPA เฉพาะฝ่ายจัดส่งและเจ้าตัว
  shipping_fee int not null default 0,
  total_price int not null default 0,
  payment_id uuid references public.payments(id),
  status text not null default 'pending',
  created_at timestamptz default now()
);

-- ============================================================================
-- V3 EXTENSIONS: มุมถาม-ตอบสุขภาพวัยเกษียณ (หมอ/พยาบาล/สมาชิก),
-- รองรับเพื่อนที่ "จำห้องไม่ได้" และฟังก์ชันล้างแชทอัตโนมัติทุก 3 เดือน (90 วัน)
-- ============================================================================

-- อนุญาตให้เพื่อนที่ "จำห้องตัวเองไม่ได้" ลงทะเบียนไว้ก่อน (room_id = NULL) แล้วประธาน/ตัวแทนค่อยจัดเข้าห้อง
alter table public.profiles alter column room_id drop not null;
alter table public.profiles add column if not exists email text default '';
alter table public.profiles add column if not exists is_health_expert boolean default false;
alter table public.profiles add column if not exists expert_badge text default '';

-- 14. กระทู้ถาม-ตอบสุขภาพวัยเก๋า & เตรียมเกษียณ (เพื่อนหมอ/พยาบาล/สมาชิกตอบได้)
create table if not exists public.health_questions (
  id uuid primary key default gen_random_uuid(),
  category text default 'สุขภาพวัย 50+',
  question text not null check (char_length(question) between 3 and 1000),
  author_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now()
);

create table if not exists public.health_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.health_questions(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  answer text not null check (char_length(answer) between 1 and 1500),
  created_at timestamptz default now()
);

-- 15. ฟังก์ชันล้างข้อความแชทเก่าเกิน 90 วัน (ทุก 3 เดือน) เพื่อประหยัดพื้นที่ฐานข้อมูลฟรีตลอดไป
-- (ไม่ลบทำเนียบหนังสือรุ่น, ข้อมูลลงทะเบียน, โพล หรือกระทู้ถาม-ตอบสุขภาพ)
create or replace function public.prune_old_chats(retention_days int default 90)
returns int language plpgsql security definer as $$
declare
  deleted_room int := 0;
  deleted_global int := 0;
begin
  delete from public.room_messages
  where is_pinned = false and created_at < now() - make_interval(days => retention_days);
  get diagnostics deleted_room = row_count;

  delete from public.global_chat
  where created_at < now() - make_interval(days => retention_days);
  get diagnostics deleted_global = row_count;

  return deleted_room + deleted_global;
end;
$$;

-- ============================================================================
-- V4 EXTENSION: ล็อกความเป็นส่วนตัวข้ามห้อง + คำขออนุญาตเข้าห้องอื่นโดยแอดมิน
-- (ห้องอื่นเข้าห้องอื่นไม่ได้ เว้นแต่ประธานรุ่นอนุมัติ แต่คุยใน global_chat รวมได้)
-- ============================================================================

create table if not exists public.room_access_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  target_room_id smallint not null references public.rooms(id) on delete cascade,
  reason text default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz default now(),
  unique (profile_id, target_room_id)
);

alter table public.room_access_requests enable row level security;

create or replace function public.can_access_room(target_room smallint)
returns boolean language sql stable security definer as $$
  select exists(
    select 1 from public.profiles me
    where me.auth_user_id = auth.uid()
      and me.is_verified = true
      and (
        me.role = 'president'
        or me.room_id = target_room
        or exists(
          select 1 from public.room_access_requests r
          where r.profile_id = me.id
            and r.target_room_id = target_room
            and r.status = 'approved'
        )
      )
  );
$$;

-- ล็อกแชทประจำห้อง (room_messages) ให้เห็นเฉพาะสมาชิกห้องนั้น / ประธานรุ่น / ผู้ได้รับอนุญาต
drop policy if exists "room_messages_read" on public.room_messages;
create policy "room_messages_read_same_room_or_granted" on public.room_messages
  for select using (public.can_access_room(room_id));

drop policy if exists "room_messages_insert" on public.room_messages;
create policy "room_messages_insert_same_room_or_granted" on public.room_messages
  for insert with check (public.can_access_room(room_id));

-- คำขอเข้าห้องอื่น: เจ้าตัวสร้างและดูของตนได้; ประธานรุ่นดูและอนุมัติได้คนเดียว
create policy "rar_read_self_or_president" on public.room_access_requests
  for select using (
    public.is_president()
    or exists(select 1 from public.profiles me where me.id = profile_id and me.auth_user_id = auth.uid())
  );
create policy "rar_insert_self" on public.room_access_requests
  for insert with check (
    exists(select 1 from public.profiles me where me.id = profile_id and me.auth_user_id = auth.uid())
  );
create policy "rar_update_president_only" on public.room_access_requests
  for update using (public.is_president());
