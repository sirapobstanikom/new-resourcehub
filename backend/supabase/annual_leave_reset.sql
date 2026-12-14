-- รีเซ็ตโควตาลากิจ/พักร้อนตามสิทธิ์อายุงาน ทุกวันที่ 1 ม.ค.
-- - ปีแรกที่ติดตั้ง: แค่บันทึกปีปัจจุบัน ไม่บังคับตัดของเดิมที่เกิน
-- - ปีถัดไป (เมื่อข้ามปี): ตั้ง leave_days_remaining = สิทธิ์ตาม hire_date (ไม่เกินสิทธิ์)
--
-- รันใน Supabase SQL Editor ครั้งเดียว แล้วให้แอปเรียก ensure_annual_leave_reset()
-- (หรือตั้ง pg_cron ให้รันทุกวันถ้าต้องการ)

alter table public.admin_users add column if not exists hire_date date;

create table if not exists public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create or replace function public.personal_vacation_entitlement_days(p_hire_date date, p_as_of date default current_date)
returns numeric
language sql
immutable
as $$
  select case
    when p_hire_date is null then null
    when (p_as_of - p_hire_date) / 365.25 < 1 then 6
    when (p_as_of - p_hire_date) / 365.25 < 3 then 9
    when (p_as_of - p_hire_date) / 365.25 < 6 then 10
    when (p_as_of - p_hire_date) / 365.25 < 10 then 11
    when (p_as_of - p_hire_date) / 365.25 < 15 then 12
    else 13
  end::numeric;
$$;

create or replace function public.ensure_annual_leave_reset()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  y int := extract(year from (timezone('Asia/Bangkok', now())))::int;
  last_y int;
  reset_count int := 0;
begin
  select nullif(value, '')::int into last_y
  from public.app_settings
  where key = 'leave_quota_year';

  -- ติดตั้งครั้งแรก: ไม่รีเซ็ตของเดิมที่อาจเกินสิทธิ์
  if last_y is null then
    insert into public.app_settings (key, value, updated_at)
    values ('leave_quota_year', y::text, now())
    on conflict (key) do update
      set value = excluded.value, updated_at = now();
    return jsonb_build_object('ok', true, 'reset', false, 'initialized', true, 'year', y);
  end if;

  if last_y >= y then
    return jsonb_build_object('ok', true, 'reset', false, 'year', y, 'last_year', last_y);
  end if;

  -- ข้ามปีแล้ว → รีเซ็ตโควตาตามสิทธิ์
  -- คนไม่มี hire_date ไม่แตะ · CEO (gee/pink) วันลาไม่จำกัด ไม่รีเซ็ต
  update public.admin_users u
  set leave_days_remaining = public.personal_vacation_entitlement_days(u.hire_date, make_date(y, 1, 1))
  where u.hire_date is not null
    and public.personal_vacation_entitlement_days(u.hire_date, make_date(y, 1, 1)) is not null
    and lower(u.email) not in ('gee@minddojo.me', 'pink@minddojo.me');

  get diagnostics reset_count = row_count;

  insert into public.app_settings (key, value, updated_at)
  values ('leave_quota_year', y::text, now())
  on conflict (key) do update
    set value = excluded.value, updated_at = now();

  return jsonb_build_object(
    'ok', true,
    'reset', true,
    'year', y,
    'from_year', last_y,
    'updated_users', reset_count
  );
end;
$$;

revoke all on function public.ensure_annual_leave_reset() from public;
grant execute on function public.ensure_annual_leave_reset() to anon, authenticated;

-- ทดสอบ (ไม่บังคับ): select public.ensure_annual_leave_reset();
