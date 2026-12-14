-- อัปเดตวันเริ่มงาน + ปรับโควตาลากิจ/พักร้อนให้ตรงสิทธิ์ตามอายุงาน
-- รันใน Supabase → SQL Editor
-- สิทธิ์: <1ปี=6, 1–<3=9, 3–<6=10, 6–<10=11, 10–<15=12, 15+=13
-- คงเหลือใหม่ = max(0, สิทธิ์ − วันที่ใช้ไปปีนี้) เฉพาะลากิจ/พักร้อน

alter table public.admin_users add column if not exists hire_date date;

update public.admin_users set hire_date = '2013-11-13' where lower(email) = 'koy@minddojo.me';
update public.admin_users set hire_date = '2016-01-04' where lower(email) = 'tonji@minddojo.me';
update public.admin_users set hire_date = '2016-06-16' where lower(email) in ('namking@minddojo.me', 'namkhing@minddojo.me');
update public.admin_users set hire_date = '2016-10-10' where lower(email) = 'amm@minddojo.me';
update public.admin_users set hire_date = '2019-11-01' where lower(email) = 'ping@minddojo.me';
update public.admin_users set hire_date = '2021-02-01' where lower(email) in ('film@minddojo.me', 'film@minddjo.me');
update public.admin_users set hire_date = '2022-09-15' where lower(email) = 'nahm@minddojo.me';
update public.admin_users set hire_date = '2022-09-26' where lower(email) in ('bung@minddojo.me', 'bung@minddjo.me');
update public.admin_users set hire_date = '2023-03-07' where lower(email) in ('robert@minddojo.me', 'robert@minddjo.me');
update public.admin_users set hire_date = '2023-05-15' where lower(email) = 'mos@minddojo.me';
update public.admin_users set hire_date = '2024-01-02' where lower(email) = 'phet@minddojo.me';
update public.admin_users set hire_date = '2024-03-06' where lower(email) = 'pipo@minddojo.me';
update public.admin_users set hire_date = '2025-03-25' where lower(email) = 'sarawut@minddojo.me';
update public.admin_users set hire_date = '2025-08-01' where lower(email) = 'poom@minddojo.me';
update public.admin_users set hire_date = '2026-03-02' where lower(email) in ('prim@minddojo.me', 'prim@minddojho.me');

create or replace function public._leave_hours_equiv(p_start date, p_end date, p_start_time text, p_end_time text)
returns numeric
language plpgsql
immutable
as $$
declare
  d date;
  weekdays int := 0;
  sh numeric;
  eh numeric;
  h numeric;
  st text := nullif(btrim(coalesce(p_start_time, '')), '');
  et text := nullif(btrim(coalesce(p_end_time, '')), '');
begin
  if p_start is null or p_end is null then
    return 0;
  end if;
  if p_start = p_end then
    if st is null or et is null then
      return 8;
    end if;
    begin
      sh := extract(hour from st::time) + extract(minute from st::time) / 60.0;
      eh := extract(hour from et::time) + extract(minute from et::time) / 60.0;
    exception when others then
      return 8;
    end;
    h := eh - sh;
    if h >= 7.5 then
      return 8;
    end if;
    if h > 0 then
      return 4;
    end if;
    return 8;
  end if;

  d := p_start;
  while d <= p_end loop
    if extract(dow from d) not in (0, 6) then
      weekdays := weekdays + 1;
    end if;
    d := d + 1;
  end loop;
  return weekdays * 8;
end;
$$;

with entitlement as (
  select
    u.email,
    u.hire_date,
    case
      when u.hire_date is null then null
      when (current_date - u.hire_date) / 365.25 < 1 then 6
      when (current_date - u.hire_date) / 365.25 < 3 then 9
      when (current_date - u.hire_date) / 365.25 < 6 then 10
      when (current_date - u.hire_date) / 365.25 < 10 then 11
      when (current_date - u.hire_date) / 365.25 < 15 then 12
      else 13
    end as entitled_days
  from public.admin_users u
  where u.hire_date is not null
),
used as (
  select
    lower(lr.user_email) as email,
    coalesce(sum(public._leave_hours_equiv(
      lr.start_date::date,
      lr.end_date::date,
      lr.start_time::text,
      lr.end_time::text
    )), 0) / 8.0 as used_days
  from public.leave_requests lr
  where lr.status = 'approved'
    and lr.leave_type in ('personal_vacation', 'personal', 'vacation')
    and lr.end_date >= date_trunc('year', current_date)::date
    and lr.start_date <= (date_trunc('year', current_date) + interval '1 year' - interval '1 day')::date
  group by 1
),
calc as (
  select
    e.email,
    e.entitled_days,
    coalesce(u.used_days, 0) as used_days,
    greatest(0, round((e.entitled_days - coalesce(u.used_days, 0))::numeric, 1)) as new_remaining
  from entitlement e
  left join used u on u.email = lower(e.email)
)
update public.admin_users au
set leave_days_remaining = c.new_remaining
from calc c
where lower(au.email) = lower(c.email)
  and c.entitled_days is not null;

select
  email,
  hire_date,
  round(((current_date - hire_date) / 365.25)::numeric, 1) as years,
  case
    when (current_date - hire_date) / 365.25 < 1 then 6
    when (current_date - hire_date) / 365.25 < 3 then 9
    when (current_date - hire_date) / 365.25 < 6 then 10
    when (current_date - hire_date) / 365.25 < 10 then 11
    when (current_date - hire_date) / 365.25 < 15 then 12
    else 13
  end as entitled_days,
  leave_days_remaining
from public.admin_users
where hire_date is not null
order by hire_date;
