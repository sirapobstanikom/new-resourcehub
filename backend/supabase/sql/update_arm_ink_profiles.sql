-- อัปเดตโปรไฟล์พนักงาน (แถวเดิม — ไม่ insert ใหม่)
-- arm@minddojo.me = นาย อรรถพันธ์ ภู่โต · Production · Graphic
-- ink@minddojo.me = ภัสฌิมา ทองอำพัน · Production · Marketing · 080-051-1812
--
-- รันใน Supabase SQL Editor

alter table public.admin_users add column if not exists full_name text;
alter table public.admin_users add column if not exists phone text;
alter table public.admin_users add column if not exists department text;
alter table public.admin_users add column if not exists position text;

update public.admin_users
set
  email = 'arm@minddojo.me',
  username = 'arm',
  full_name = 'นาย อรรถพันธ์ ภู่โต',
  department = 'Marketting&Production',
  position = 'Graphic',
  hire_date = coalesce(hire_date, '2026-12-03'::date),
  leave_days_remaining = coalesce(leave_days_remaining, 6)
where lower(email) in ('arm@minddojo.me', 'arm')
   or (lower(coalesce(username, '')) = 'arm' and lower(coalesce(email, '')) not like '%@%');

update public.admin_users
set
  email = 'ink@minddojo.me',
  username = 'ink',
  full_name = 'ภัสฌิมา ทองอำพัน',
  department = 'Marketting&Production',
  position = 'Marketing',
  phone = '080-051-1812',
  hire_date = coalesce(hire_date, '2026-12-01'::date),
  leave_days_remaining = coalesce(leave_days_remaining, 6)
where lower(email) in ('ink@minddojo.me', 'ink')
   or (lower(coalesce(username, '')) = 'ink' and lower(coalesce(email, '')) not like '%@%');

select email, full_name, department, position, phone, hire_date, leave_days_remaining
from public.admin_users
where lower(email) in ('arm@minddojo.me', 'ink@minddojo.me')
order by email;
