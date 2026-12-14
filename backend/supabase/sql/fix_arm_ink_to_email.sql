-- แก้แถวเดิม arm / ink → แสดงเป็นเมลเต็ม (ไม่อัปเดตซ้ำ / ไม่ insert แถวใหม่)
-- arm → arm@minddojo.me
-- ink → ink@minddojo.me
--
-- รันใน Supabase SQL Editor

-- กรณีมีแถวสั้นอยู่แล้ว และยังไม่มีเมลเต็ม → แก้ email ของแถวเดิม
update public.admin_users
set email = 'arm@minddojo.me', username = 'arm'
where (
    lower(coalesce(email, '')) = 'arm'
    or (lower(coalesce(username, '')) = 'arm' and position('@' in coalesce(email, '')) = 0)
  )
  and not exists (
    select 1 from public.admin_users u2
    where lower(u2.email) = 'arm@minddojo.me'
      and u2.id <> admin_users.id
  );

update public.admin_users
set email = 'ink@minddojo.me', username = 'ink'
where (
    lower(coalesce(email, '')) = 'ink'
    or (lower(coalesce(username, '')) = 'ink' and position('@' in coalesce(email, '')) = 0)
  )
  and not exists (
    select 1 from public.admin_users u2
    where lower(u2.email) = 'ink@minddojo.me'
      and u2.id <> admin_users.id
  );

-- กรณีมีทั้งแถวสั้นและเมลเต็มอยู่แล้ว → ลบแถวสั้น (เหลือเมลเต็มอันเดิม)
delete from public.admin_users
where lower(coalesce(email, '')) = 'arm'
  and exists (select 1 from public.admin_users u2 where lower(u2.email) = 'arm@minddojo.me');

delete from public.admin_users
where lower(coalesce(email, '')) = 'ink'
  and exists (select 1 from public.admin_users u2 where lower(u2.email) = 'ink@minddojo.me');

-- ตรวจผล
select id, username, email, hire_date, leave_days_remaining
from public.admin_users
where lower(coalesce(username, '')) in ('arm', 'ink')
   or lower(coalesce(email, '')) in ('arm', 'ink', 'arm@minddojo.me', 'ink@minddojo.me')
order by email;
