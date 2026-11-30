-- เริ่มรอบใหม่ (ทดสอบ / รอบถัดไป) — รันใน Supabase → SQL Editor
-- ลบเฉพาะ participants ไม่พอ: draws.status = 'completed' จะปิดฟอร์ม + บล็อก INSERT (RLS)

delete from public.assignments;
delete from public.participants;

update public.draws
set
  status = 'open',
  completed_at = null,
  recipient_count = 0
where id = 1;

insert into public.draws (id, status, recipient_count)
values (1, 'open', 0)
on conflict (id) do update
set status = excluded.status,
    completed_at = null,
    recipient_count = 0;

-- ถ้ามีล็อกค้างจาก send-matches (มี RPC นี้ในโปรเจกต์)
-- select public.release_draw_lock();