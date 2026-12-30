-- ============================================================================
-- ฉ.ส. 35 — ให้เพื่อนลบเรื่องเล่าและคำตอบของตัวเองได้ (รันหลัง security_lockdown.sql รันซ้ำได้)
-- แก้ฟังก์ชันเดียว ไม่แตะข้อมูลเพื่อน รหัส หรือสิทธิ์อื่น
-- ============================================================================
create or replace function public.chs35_member_patch(s jsonb, p jsonb, p_dev text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  me jsonb; me_id text; me_name text; is_ok boolean; c text; node jsonb; k text; id text; item jsonb; old jsonb; v jsonb;
  out_k jsonb := '{}'; ups jsonb; keys jsonb; news jsonb; side text; allow text[]; sub jsonb; o_id text; o_n jsonb; opts jsonb; rooms text[];
  editable jsonb := '{"profiles":["heartsCount","friendshipNotes"],"stories":["reactions"],"healthQA":["answers"],
    "announcements":["participants","comments"],"polls":["options"],"trips":["joinedProfileIds"],"rallies":["volunteerIds"],
    "carePosts":["hearts"],"meetings":["attendeeIds"],"registrations":["rsvpStatus","guestCount","dietaryNote","totalAmount","slipDataUrl","slipKb","slipHash","updatedAt","paymentStatus"]}';
  own_keys text[] := array['nickname','maidenName','currentName','schoolAlias','phone','lineId','email','province','occupation','bioQuote','photoThenUrl','photoNowUrl','showPhone','showLine','feelingMood'];
  creatable text[] := array['profiles','roomMessages','stories','globalChat','healthQA','registrations','trips','rallies','carePosts','roomAccessRequests'];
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
      keys := '{}';
      for k, v in select * from jsonb_each(coalesce(item->'k', '{}')) loop
        if not k = any(allow) then continue; end if;
        if k = 'paymentStatus' and coalesce(v->>'v','') not in ('pending','unpaid') then continue; end if;
        if k = 'nickname' and coalesce(v->>'v','') ~ 'ประธาน|กรรมการ|เหรัญญิก|แอดมิน' then continue; end if;
        if k in ('heartsCount','hearts') and coalesce(v->>'v','') <> ((coalesce(old->>k,'0'))::numeric + 1)::text then continue; end if;
        if c = 'polls' then
          if v->>'t' <> 'l' or coalesce(old->>'manualClosed','false') = 'true' then continue; end if;
          opts := '{}';
          for o_id, o_n in select * from jsonb_each(coalesce(v->'up','{}')) loop
            sub := o_n->'k'->'votes';
            if sub->>'t' = 'l' then opts := opts || jsonb_build_object(o_id, jsonb_build_object('t','o','k', jsonb_build_object('votes',
              jsonb_build_object('t','l','add', case when coalesce(sub->'add','[]') ? me_id then jsonb_build_array(me_id) else '[]' end,
                                        'rm',  case when coalesce(sub->'rm','[]') ? me_id then jsonb_build_array(me_id) else '[]' end)))); end if;
          end loop;
          v := jsonb_build_object('t','l','up',opts,'back', case when coalesce(old->>'allowSuggestions','false') = 'true'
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

    if c = any(creatable) or (c = 'announcements' and is_ok and coalesce(me->>'isPrDelegate','false') = 'true') then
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
            if c = 'announcements' then item := item || jsonb_build_object('isPinned', false, 'comments', '[]'::jsonb, 'createdAt', 'โดย ' || me_name); end if;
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
    out_k := out_k || jsonb_build_object(c, jsonb_build_object('t','l','up',ups) || news);
  end loop;
  return jsonb_build_object('t','o','k',out_k);
end $$;
