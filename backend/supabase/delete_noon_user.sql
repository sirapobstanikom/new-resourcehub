-- ลบ noon@minddojo.me ออกจากระบบทั้งหมด
-- รันใน Supabase → SQL Editor

do $$
begin
  if to_regclass('public.leave_cancel_audits') is not null then
    execute $q$delete from public.leave_cancel_audits where lower(user_email) = 'noon@minddojo.me'$q$;
  end if;

  if to_regclass('public.leave_requests') is not null then
    execute $q$delete from public.leave_requests where lower(user_email) = 'noon@minddojo.me'$q$;
  end if;

  if to_regclass('public.admin_users') is not null then
    execute $q$delete from public.admin_users where lower(email) = 'noon@minddojo.me'$q$;
  end if;

  if to_regclass('public.admin_signup_requests') is not null then
    execute $q$delete from public.admin_signup_requests where lower(email) = 'noon@minddojo.me'$q$;
  end if;
end $$;

-- Auth user (ถ้ามีบัญชี login)
do $$
begin
  delete from auth.users where lower(email) = 'noon@minddojo.me';
exception
  when insufficient_privilege then
    raise notice 'ข้าม auth.users — ลบใน Authentication → Users ด้วยมือถ้าจำเป็น';
  when undefined_table then
    raise notice 'ไม่มี auth.users';
end $$;

-- ตรวจว่าไม่เหลือ
select 'admin_users' as tbl, count(*) as remaining
from public.admin_users where lower(email) = 'noon@minddojo.me'
union all
select 'leave_requests', count(*)
from public.leave_requests where lower(user_email) = 'noon@minddojo.me';
