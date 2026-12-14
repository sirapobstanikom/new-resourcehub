-- อัปเดตวันเริ่มงาน namking@minddojo.me = 16 Jun 2016
-- แล้วปรับ leave_days_remaining ตามสิทธิ์อายุงาน (คงเหลือ = สิทธิ์ − ใช้ไปปีนี้)

alter table public.admin_users add column if not exists hire_date date;

update public.admin_users
set hire_date = '2016-06-16'
where lower(email) in ('namking@minddojo.me', 'namkhing@minddojo.me');

-- สิทธิ์ ณ อายุงาน ~10.5 ปี (3–ไม่เกิน 15 ปี ช่วง 10–<15) = 12 วัน
with used as (
  select
    lower(lr.user_email) as email,
    coalesce(sum(
      case
        when lr.start_date = lr.end_date then
          case
            when lr.start_time is null or lr.end_time is null then 8
            when extract(epoch from (lr.end_time::time - lr.start_time::time)) / 3600.0 >= 7.5 then 8
            else 4
          end
        else (
          select count(*)::numeric * 8
          from generate_series(lr.start_date::date, lr.end_date::date, '1 day'::interval) d
          where extract(dow from d) not in (0, 6)
        )
      end
    ), 0) / 8.0 as used_days
  from public.leave_requests lr
  where lr.status = 'approved'
    and lr.leave_type in ('personal_vacation', 'personal', 'vacation')
    and lower(lr.user_email) in ('namking@minddojo.me', 'namkhing@minddojo.me')
    and lr.end_date >= date_trunc('year', current_date)::date
    and lr.start_date <= (date_trunc('year', current_date) + interval '1 year' - interval '1 day')::date
  group by 1
)
update public.admin_users au
set leave_days_remaining = greatest(
  0,
  round((12 - coalesce((select used_days from used u where u.email = lower(au.email)), 0))::numeric, 1)
)
where lower(au.email) in ('namking@minddojo.me', 'namkhing@minddojo.me');

select email, hire_date, leave_days_remaining
from public.admin_users
where lower(email) in ('namking@minddojo.me', 'namkhing@minddojo.me');
