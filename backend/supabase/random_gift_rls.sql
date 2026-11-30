-- Random Gift (Secret Match) — รันใน Supabase → SQL Editor
-- แก้: new row violates row-level security policy for table "participants"

-- นับจำนวนสมาชิกโดยไม่เปิดให้ anon อ่าน email/details
create or replace function public.random_gift_participant_count()
returns integer
language sql
security definer
set search_path = public
stable
as $$
  select count(*)::integer from public.participants;
$$;

revoke all on function public.random_gift_participant_count() from public;
grant execute on function public.random_gift_participant_count() to anon, authenticated;

-- participants: ลงทะเบียนได้เมื่อรอบยังไม่ปิด (ไม่ให้ anon SELECT แถว — ป้องกันรั่วอีเมล)
alter table public.participants enable row level security;

drop policy if exists "participants_anon_insert" on public.participants;
create policy "participants_anon_insert"
  on public.participants
  for insert
  to anon, authenticated
  with check (
    coalesce(
      (select d.status from public.draws d where d.id = 1 limit 1),
      'open'
    ) is distinct from 'completed'
  );

-- draws: อ่านสถานะรอบเดียว (id = 1)
alter table public.draws enable row level security;

drop policy if exists "draws_public_select" on public.draws;
create policy "draws_public_select"
  on public.draws
  for select
  to anon, authenticated
  using (id = 1);

-- (ถ้ายังไม่มีแถวเริ่มต้น) ใส่แถว draw กลาง
insert into public.draws (id, status, recipient_count)
values (1, 'open', 0)
on conflict (id) do nothing;

-- ให้ PostgREST เห็นฟังก์ชันใหม่ทันที (ถ้า error ข้ามได้)
notify pgrst, 'reload schema';

-- Realtime: เปิดถ้ายังไม่ได้เปิด (ถ้า error ว่า already member ให้ข้าม)
-- alter publication supabase_realtime add table public.draws;