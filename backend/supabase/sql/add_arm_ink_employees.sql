-- เพิ่มพนักงานใหม่ + วันเริ่มงาน
-- arm@minddojo.me  3 Dec 2026
-- ink@minddojo.me  1 Dec 2026
-- สิทธิ์ <1 ปี = ลากิจ/พักร้อน 6 วัน
--
-- password_hash ชั่วคราว = รหัส ChangeMe123! (hash แบบเดียวกับ approve-admin)
-- แนะนำ: สร้าง User ใน Authentication แล้วให้เปลี่ยนรหัสที่ /admin/change-password
--
-- รันใน Supabase SQL Editor

alter table public.admin_users add column if not exists hire_date date;

-- hash ของ ChangeMe123! (SALT minddojo-admin-v1 + SHA-256)
-- ใช้ตอน insert แถวใหม่เท่านั้น — ไม่ทับรหัสของคนที่มีอยู่แล้ว
create extension if not exists pgcrypto;

-- arm: อัปเดตถ้ามีแถวแล้ว (ไม่แตะ password_hash)
update public.admin_users
set
  hire_date = '2026-12-03',
  leave_days_remaining = coalesce(leave_days_remaining, 6),
  sick_remaining = coalesce(sick_remaining, 30),
  unpaid_remaining = coalesce(unpaid_remaining, 0)
where lower(email) = 'arm@minddojo.me';

-- arm: ยังไม่มีแถว → เพิ่มใหม่
insert into public.admin_users (
  username,
  email,
  password_hash,
  hire_date,
  leave_days_remaining,
  sick_remaining,
  unpaid_remaining
)
select
  'arm',
  'arm@minddojo.me',
  encode(digest('minddojo-admin-v1' || 'ChangeMe123!', 'sha256'), 'hex'),
  '2026-12-03'::date,
  6,
  30,
  0
where not exists (
  select 1 from public.admin_users where lower(email) = 'arm@minddojo.me'
);

-- ink: อัปเดตถ้ามีแถวแล้ว
update public.admin_users
set
  hire_date = '2026-12-01',
  leave_days_remaining = coalesce(leave_days_remaining, 6),
  sick_remaining = coalesce(sick_remaining, 30),
  unpaid_remaining = coalesce(unpaid_remaining, 0)
where lower(email) = 'ink@minddojo.me';

-- ink: ยังไม่มีแถว → เพิ่มใหม่
insert into public.admin_users (
  username,
  email,
  password_hash,
  hire_date,
  leave_days_remaining,
  sick_remaining,
  unpaid_remaining
)
select
  'ink',
  'ink@minddojo.me',
  encode(digest('minddojo-admin-v1' || 'ChangeMe123!', 'sha256'), 'hex'),
  '2026-12-01'::date,
  6,
  30,
  0
where not exists (
  select 1 from public.admin_users where lower(email) = 'ink@minddojo.me'
);

-- ตรวจผล
select email, username, hire_date, leave_days_remaining, sick_remaining,
       (password_hash is not null) as has_password_hash
from public.admin_users
where lower(email) in ('arm@minddojo.me', 'ink@minddojo.me')
order by hire_date;
