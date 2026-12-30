-- ============================================================================
-- ฉ.ส. 35 — รายการภาพใหม่สำหรับสตอรี่บนหน้าแรก (รันหลัง photo_corner.sql รันซ้ำได้)
-- ไม่แก้และไม่ลบภาพใดๆ ส่งเฉพาะชื่อและคำบรรยาย ไม่ส่งตัวภาพ หน้าแรกจึงไม่หนักขึ้น
-- ตัวภาพโหลดทีละภาพผ่าน chs35_photo_get เมื่อเพื่อนเปิดดูจริง สิทธิ์เดียวกับมุมอวดภาพทุกอย่าง
-- ============================================================================
do $$ begin
  if to_regprocedure('public.chs35_photo_me(text,text)') is null then
    raise exception 'กรุณารัน photo_corner.sql ก่อน'; end if;
end $$;

create or replace function public.chs35_photo_feed(p_code text, p_device text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare me jsonb := chs35_photo_me(p_code, p_device);
begin
  if not (me->>'ok')::boolean then return me; end if;
  -- 7 วันล่าสุด คนละไม่เกิน 3 ภาพ รวมไม่เกิน 40 ภาพ
  return jsonb_build_object('ok', true, 'items', coalesce((
    select jsonb_agg(jsonb_build_object('id', id, 'authorId', author_id, 'author', author_name, 'caption', caption,
        'at', created_at, 'likes', cardinality(liked_by), 'liked', me->>'id' = any(liked_by)) order by id desc)
    from (select id, author_id, author_name, caption, created_at, liked_by from (
        select id, author_id, author_name, caption, created_at, liked_by, row_number() over (partition by author_id order by id desc) n
        from chs35_photos where created_at > now() - interval '7 days') x
      where n <= 3 order by id desc limit 40) p), '[]'));
end $$;
revoke all on function public.chs35_photo_feed(text, text) from public, anon, authenticated;
grant execute on function public.chs35_photo_feed(text, text) to anon;
