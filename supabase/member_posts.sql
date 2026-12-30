-- ============================================================================
-- ฉ.ส. 35 — ให้เพื่อนที่ยืนยันแล้วตั้งโหวตและประกาศเองได้ พร้อมภาพประกอบ
-- รันหลัง own_answers.sql และ photo_corner.sql รันซ้ำได้ ไม่แตะข้อมูลเพื่อนหรือรหัส
-- ถ้ารัน security_lockdown.sql หรือ own_answers.sql ซ้ำ ต้องรันไฟล์นี้ตาม
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_photo_me(text,text)') is null then raise exception 'กรุณารัน photo_corner.sql ก่อน'; end if;
end $$;

-- ภาพประกอบโหวตและประกาศ เก็บแยกจากข้อมูลหลัก และไม่มีกำหนดลบ 2 เดือนเหมือนมุมอวดภาพ
create table if not exists public.chs35_pics (
  id text primary key,
  author_id text not null,
  mime text not null,
  photo bytea not null,
  created_at timestamptz not null default now()
);
alter table public.chs35_pics enable row level security;
revoke all on public.chs35_pics from public, anon, authenticated;

create or replace function public.chs35_pic_add(p_code text, p_device text, p_photo text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := chs35_photo_me(p_code, p_device); f bytea; new_id text := 'pic-' || replace(gen_random_uuid()::text, '-', '');
begin
  if not (me->>'ok')::boolean then return me; end if;
  if length(coalesce(p_photo,'')) > 200000 then return jsonb_build_object('ok', false, 'error', 'too_big'); end if;
  begin f := decode(p_photo, 'base64'); exception when others then return jsonb_build_object('ok', false, 'error', 'image'); end;
  if chs35_photo_kind(f) is null then return jsonb_build_object('ok', false, 'error', 'image'); end if;
  -- ภาพที่ไม่มีโหวตหรือประกาศไหนใช้แล้วเกิน 1 วัน ลบทิ้งเพื่อคืนพื้นที่
  delete from chs35_pics p where p.created_at < now() - interval '1 day'
    and not exists (select 1 from chs35_live_state s where s.id = 'main' and position(p.id in s.payload::text) > 0);
  if (select count(*) from chs35_pics where author_id = me->>'id') >= 60 or (select count(*) from chs35_pics) >= 500 then
    return jsonb_build_object('ok', false, 'error', 'full'); end if;
  insert into chs35_pics(id, author_id, mime, photo) values (new_id, me->>'id', chs35_photo_kind(f), f);
  return jsonb_build_object('ok', true, 'id', new_id);
end $$;

create or replace function public.chs35_pic_get(p_code text, p_device text, p_ids text[]) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := chs35_photo_me(p_code, p_device);
begin
  if not (me->>'ok')::boolean then return me; end if;
  return jsonb_build_object('ok', true, 'pics', coalesce((select jsonb_object_agg(id, 'data:' || mime || ';base64,' || translate(encode(photo, 'base64'), E'\n', ''))
    from chs35_pics where id = any(p_ids[1:20])), '{}'));
end $$;

revoke all on function public.chs35_pic_add(text,text,text), public.chs35_pic_get(text,text,text[]) from public, anon, authenticated;
grant execute on function public.chs35_pic_add(text,text,text), public.chs35_pic_get(text,text,text[]) to anon;

create or replace function public.chs35_member_patch(s jsonb, p jsonb, p_dev text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  mine boolean; f text; me jsonb; me_id text; me_name text; is_ok boolean; c text; node jsonb; k text; id text; item jsonb; old jsonb; v jsonb;
  out_k jsonb := '{}'; ups jsonb; keys jsonb; news jsonb; side text; allow text[]; sub jsonb; o_id text; o_n jsonb; opts jsonb; rooms text[];
  editable jsonb := '{"profiles":["heartsCount","friendshipNotes"],"stories":["reactions"],"healthQA":["answers"],
    "announcements":["participants","comments"],"polls":["options"],"trips":["joinedProfileIds"],"rallies":["volunteerIds"],
    "carePosts":["hearts"],"meetings":["attendeeIds"],"registrations":["rsvpStatus","guestCount","dietaryNote","totalAmount","slipDataUrl","slipKb","slipHash","updatedAt","paymentStatus"]}';
  own_keys text[] := array['nickname','maidenName','currentName','schoolAlias','phone','lineId','email','province','occupation','bioQuote','photoThenUrl','photoNowUrl','showPhone','showLine','feelingMood'];
  -- สิ่งที่เจ้าของโหวตหรือประกาศแก้ของตัวเองได้ (ปักหมุดและบัญชีรับโอนเป็นของกรรมการเท่านั้น)
  own_post jsonb := '{"polls":["category","question","detail","opensAt","closesAt","manualClosed","allowSuggestions"],"announcements":["title","body","tag","whenAt","photoId"]}';
  creatable text[] := array['polls','announcements','profiles','roomMessages','stories','globalChat','healthQA','registrations','trips','rallies','carePosts','roomAccessRequests'];
begin
  select d.profile_id, d.approved into me_id, is_ok from chs35_devices d where d.device_hash = p_dev order by d.approved desc, d.created_at desc limit 1;
  select e into me from jsonb_array_elements(coalesce(s->'profiles','[]')) e where e->>'id' = me_id;
  is_ok := coalesce(is_ok, false) and me is not null;
  rooms := chs35_rooms(s, case when is_ok then array[me_id] else '{}'::text[] end);
  me_name := coalesce(me->>'nickname','เพื่อน') || ' (' || coalesce((select r->>'code' from jsonb_array_elements(coalesce(s->'rooms','[]')) r where r->>'id' = me->>'roomId'), 'ยังไม่ระบุห้อง') || ')';

  for c, node in select * from jsonb_each(coalesce(p->'k', '{}')) loop
    if coalesce(node->>'t','') <> 'l' then continue; end if;
    if not is_ok and c not in ('profiles','registrations') then continue; end if;
    -- คนที่เพิ่งเลือกชื่อเพื่อนแต่กรรมการยังไม่ยืนยัน แก้การลงทะเบียนของชื่อนั้นไม่ได้
    if c = 'registrations' and not is_ok and coalesce(me->>'isVerified','true') <> 'false' then continue; end if;
    ups := '{}'; news := '{"front":[],"back":[]}';

    for id, item in select * from jsonb_each(coalesce(node->'up', '{}')) loop
      if item->>'t' <> 'o' or not editable ? c then continue; end if;
      select e into old from jsonb_array_elements(coalesce(s->c,'[]')) e where e->>'id' = id;
      if old is null then continue; end if;
      allow := array(select jsonb_array_elements_text(editable->c));
      if c = 'profiles' then
        if not is_ok then allow := '{}'; end if;
        if id = me_id and (is_ok or old->>'isVerified' = 'false') then allow := allow || own_keys; end if;
      elsif c = 'registrations' and (old->>'profileId' is distinct from me_id or me is null or old->>'paymentStatus' = 'verified') then continue;
      end if;
      mine := c in ('polls','announcements') and coalesce(old->>'authorId','') = me_id
        and coalesce(old->>'isPinned','false') <> 'true' and jsonb_typeof(coalesce(old->'paymentInfo','null')) = 'null';
      if mine then allow := allow || array(select jsonb_array_elements_text(own_post->c)); end if;
      keys := '{}';
      for k, v in select * from jsonb_each(coalesce(item->'k', '{}')) loop
        if not k = any(allow) then continue; end if;
        if k = 'paymentStatus' and coalesce(v->>'v','') not in ('pending','unpaid') then continue; end if;
        if k = 'nickname' and coalesce(v->>'v','') ~ 'ประธาน|กรรมการ|เหรัญญิก|แอดมิน' then continue; end if;
        if k in ('heartsCount','hearts') and coalesce(v->>'v','') <> ((coalesce(old->>k,'0'))::numeric + 1)::text then continue; end if;
        if k in ('tag','category') and coalesce(v->>'v','') ~ 'ประธาน|กรรมการ|เหรัญญิก|แอดมิน|โอนเงิน' then continue; end if;
        if c = 'polls' and k = 'options' then
          if v->>'t' <> 'l' or (coalesce(old->>'manualClosed','false') = 'true' and not mine) then continue; end if;
          opts := '{}';
          for o_id, o_n in select * from jsonb_each(coalesce(v->'up','{}')) loop
            sub := '{}';
            if o_n->'k'->'votes'->>'t' = 'l' and coalesce(old->>'manualClosed','false') <> 'true' then
              sub := jsonb_build_object('votes', jsonb_build_object('t','l',
                'add', case when coalesce(o_n->'k'->'votes'->'add','[]') ? me_id then jsonb_build_array(me_id) else '[]' end,
                'rm',  case when coalesce(o_n->'k'->'votes'->'rm','[]') ? me_id then jsonb_build_array(me_id) else '[]' end));
            end if;
            if mine then
              foreach f in array array['label','detail','videoUrl','photoUrl','photoId'] loop
                if o_n->'k'->f->>'t' = 'v' and jsonb_typeof(o_n->'k'->f->'v') = 'string' then
                  sub := sub || jsonb_build_object(f, jsonb_build_object('t','v','v', chs35_clean(jsonb_build_object(f, o_n->'k'->f->'v'), me_name, me_id)->f));
                end if;
              end loop;
            end if;
            if sub <> '{}' then opts := opts || jsonb_build_object(o_id, jsonb_build_object('t','o','k', sub)); end if;
          end loop;
          v := jsonb_build_object('t','l','up',opts,'del', case when mine then coalesce(v->'del','[]') else '[]' end,
                 'back', case when mine or coalesce(old->>'allowSuggestions','false') = 'true'
                 then chs35_clean(coalesce(v->'back','[]'), me_name, me_id) else '[]' end);
        elsif k in ('joinedProfileIds','volunteerIds','participants','attendeeIds') then
          if v->>'t' = 'v' then v := jsonb_build_object('t','l','add', v->'v'); end if;
          v := jsonb_build_object('t','l','add', case when coalesce(v->'add','[]') ? me_id then jsonb_build_array(me_id) else '[]' end,
                                          'rm',  case when coalesce(v->'rm','[]') ? me_id then jsonb_build_array(me_id) else '[]' end);
        elsif k in ('friendshipNotes','answers','comments') then
          if v->>'t' = 'v' then v := jsonb_build_object('t','l','back', v->'v'); end if;
          sub := chs35_clean(coalesce(v->'back','[]'), me_name, me_id);
          if k = 'answers' then select coalesce(jsonb_agg(e || jsonb_build_object('expertBadge', coalesce(me->>'expertBadge',''))), '[]') into sub from jsonb_array_elements(sub) e; end if;
          v := jsonb_build_object('t','l','back', sub);
        elsif k = 'reactions' then
          if v->>'t' <> 'o' then continue; end if;
          select jsonb_build_object('t','o','k', coalesce(jsonb_object_agg(rk, rv), '{}')) into v from jsonb_each(v->'k') x(rk, rv)
            where rk in ('heart','laugh','fire','teacher') and rv->>'v' = ((coalesce(old->'reactions'->>rk,'0'))::numeric + 1)::text;
        else
          if v->>'t' <> 'v' or jsonb_typeof(v->'v') in ('object','array') then continue; end if;
          v := jsonb_build_object('t','v','v', chs35_clean(jsonb_build_object(k, v->'v'), me_name, me_id)->k);
        end if;
        keys := keys || jsonb_build_object(k, v);
      end loop;
      if keys <> '{}' then ups := ups || jsonb_build_object(id, jsonb_build_object('t','o','k',keys)); end if;
    end loop;

    if c = any(creatable) then
      foreach side in array array['front','back'] loop
        for item in select e from jsonb_array_elements(coalesce(node->side,'[]')) e limit 5 loop
          if jsonb_typeof(item) <> 'object' or item->>'id' is null then continue; end if;
          if c = 'profiles' then
            -- หนึ่งเครื่องสมัครได้หนึ่งคน ที่เหลือให้กรรมการเพิ่มให้
            if me is not null or p_dev is null or coalesce(item->>'nickname','') ~ 'ประธาน|กรรมการ|เหรัญญิก|แอดมิน' then continue; end if;
            item := chs35_clean(item, '', '');
            if item is null or exists(select 1 from jsonb_array_elements(coalesce(s->'profiles','[]')) e where e->>'id' = item->>'id') then continue; end if;
            item := item || '{"role":"alumni","isVerified":false,"isHealthExpert":false,"expertBadge":"","isPrDelegate":false,"heartsCount":1,"friendshipNotes":[]}';
            insert into chs35_devices(device_hash, profile_id) values (p_dev, item->>'id') on conflict do nothing;
            me := item; me_id := item->>'id'; me_name := item->>'nickname';
          else
            if me is null then continue; end if;
            item := chs35_clean(item, me_name, me_id);
            if item is null then continue; end if;
            if c = 'roomMessages' and not coalesce(item->>'roomId','') = any(rooms) then continue; end if;
            if c = 'stories' and not (item->>'roomId' = '0' or coalesce(item->>'roomId','') = any(rooms)) then continue; end if;
            if c in ('announcements','polls') then
              -- ชื่อผู้ตั้งมาจากระบบ คนละไม่เกิน 10 เรื่อง และใช้ป้ายของประธานหรือป้ายโอนเงินไม่ได้
              if (select count(*) from jsonb_array_elements(coalesce(s->c,'[]') || (news->'front') || (news->'back')) e where e->>'authorId' = me_id) >= 10 then continue; end if;
              item := item || jsonb_build_object('authorId', me_id, 'authorName', me_name);
            end if;
            if c = 'announcements' then
              item := item || jsonb_build_object('isPinned', false, 'paymentInfo', null, 'comments', '[]'::jsonb, 'createdAt', 'โดย ' || me_name);
              if coalesce(item->>'title','') = '' or jsonb_typeof(item->'title') <> 'string' then continue; end if;
              if coalesce(item->>'tag','') ~ 'ประธาน|กรรมการ|เหรัญญิก|แอดมิน|โอนเงิน' then item := item || '{"tag":"💬 ประกาศจากเพื่อน"}'; end if;
            end if;
            if c = 'polls' then
              if item->>'id' = 'poll-songs' or coalesce(item->>'question','') = '' or jsonb_typeof(item->'options') <> 'array' then continue; end if;
              if jsonb_array_length(item->'options') not between 2 and 50 or exists(select 1 from jsonb_array_elements(item->'options') o
                where jsonb_typeof(o) <> 'object' or o->>'id' is null or jsonb_typeof(o->'votes') is distinct from 'array') then continue; end if;
              if coalesce(item->>'category','') ~ 'ประธาน|กรรมการ|เหรัญญิก|แอดมิน|โอนเงิน' then item := item || '{"category":"โหวตจากเพื่อน"}'; end if;
            end if;
            if c = 'roomAccessRequests' then item := item || '{"status":"pending"}'; end if;
            if c = 'registrations' then
              if exists(select 1 from jsonb_array_elements(coalesce(s->c,'[]')) e where e->>'profileId' = me_id and e->>'eventId' = item->>'eventId') then continue; end if;
              if coalesce(item->>'paymentStatus','') <> 'pending' then item := item || '{"paymentStatus":"unpaid"}'; end if;
            end if;
          end if;
          news := jsonb_set(news, array[side], news->side || jsonb_build_array(item));
        end loop;
      end loop;
    end if;
    -- เพื่อนลบได้เฉพาะเรื่องเล่า คำตอบ หัวข้อคุย และโพสต์ฝากร้านของตัวเอง
    if c in ('stories','healthQA','carePosts') then
      news := news || jsonb_build_object('del', coalesce((select jsonb_agg(e->>'id') from jsonb_array_elements(coalesce(s->c,'[]')) e
        where e->>'authorId' = me_id and coalesce(node->'del','[]') ? (e->>'id')), '[]'));
    end if;
    -- โหวตและประกาศที่ตัวเองตั้งก็ลบได้ ยกเว้นที่กรรมการปักหมุดหรือใส่บัญชีไว้
    if c in ('polls','announcements') then
      news := news || jsonb_build_object('del', coalesce((select jsonb_agg(e->>'id') from jsonb_array_elements(coalesce(s->c,'[]')) e
        where e->>'authorId' = me_id and coalesce(node->'del','[]') ? (e->>'id')
          and coalesce(e->>'isPinned','false') <> 'true' and jsonb_typeof(coalesce(e->'paymentInfo','null')) = 'null'), '[]'));
    end if;
    out_k := out_k || jsonb_build_object(c, jsonb_build_object('t','l','up',ups) || news);
  end loop;
  return jsonb_build_object('t','o','k',out_k);
end $$;
