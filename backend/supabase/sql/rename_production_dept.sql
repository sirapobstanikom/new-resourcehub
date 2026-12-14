-- เปลี่ยนแผนก Production → Marketting&Production (arm / ink และแถวที่ยังเป็น Production)
-- รันใน Supabase SQL Editor

update public.admin_users
set department = 'Marketting&Production'
where lower(email) in ('arm@minddojo.me', 'ink@minddojo.me')
   or lower(trim(coalesce(department, ''))) in ('production', 'marketting&production', 'marketing&production');

select email, full_name, department, position
from public.admin_users
where lower(email) in ('arm@minddojo.me', 'ink@minddojo.me')
   or lower(coalesce(department, '')) like '%production%'
order by email;
