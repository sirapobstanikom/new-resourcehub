// เปลี่ยนรหัสผ่านแอดมิน: ตรวจรหัสเดิม แล้วอัปเดต Supabase Auth + admin_users.password_hash
declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Promise<Response> | Response): void;
};

const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

const SALT = 'minddojo-admin-v1';

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(SALT + password);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return json(500, { error: 'Server config missing' });
  }

  try {
    const body = await req.json();
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const oldPassword = typeof body?.old_password === 'string' ? body.old_password : '';
    const newPassword = typeof body?.new_password === 'string' ? body.new_password : '';

    const email = rawEmail.includes('@')
      ? rawEmail
      : rawEmail
        ? `${rawEmail}@minddojo.me`
        : '';

    if (!email || !oldPassword || !newPassword) {
      return json(400, { error: 'กรุณากรอกอีเมล รหัสผ่านเดิม และรหัสผ่านใหม่' });
    }
    if (newPassword.length < 6) {
      return json(400, { error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' });
    }
    if (oldPassword === newPassword) {
      return json(400, { error: 'รหัสผ่านใหม่ต้องต่างจากรหัสผ่านเดิม' });
    }

    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    const anonKey = SUPABASE_ANON_KEY || SUPABASE_SERVICE_ROLE_KEY;
    const authClient = createClient(SUPABASE_URL, anonKey);
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: signInData, error: signInErr } = await authClient.auth.signInWithPassword({
      email,
      password: oldPassword,
    });

    if (signInErr || !signInData.user) {
      // fallback: ตรวจ password_hash ใน admin_users (กรณีล็อกอินแบบเก่า)
      const oldHash = await hashPassword(oldPassword);
      const { data: byEmail } = await admin
        .from('admin_users')
        .select('id, email')
        .ilike('email', email)
        .eq('password_hash', oldHash)
        .limit(1);
      let rows = byEmail;
      if (!rows?.length) {
        const username = email.split('@')[0];
        const { data: byUser } = await admin
          .from('admin_users')
          .select('id, email')
          .ilike('username', username)
          .eq('password_hash', oldHash)
          .limit(1);
        rows = byUser;
      }

      if (!rows?.length) {
        return json(401, { error: 'อีเมลหรือรหัสผ่านเดิมไม่ถูกต้อง' });
      }

      const { data: listed, error: listErr } = await admin.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      if (listErr) {
        return json(500, { error: listErr.message });
      }
      const authUser = (listed?.users ?? []).find(
        (u: { email?: string | null }) => (u.email || '').toLowerCase() === email,
      );
      if (!authUser?.id) {
        // ไม่มีใน Auth — อัปเดตเฉพาะตาราง admin_users
        const newHash = await hashPassword(newPassword);
        const { error: updErr } = await admin
          .from('admin_users')
          .update({ password_hash: newHash })
          .ilike('email', email);
        if (updErr) return json(500, { error: updErr.message });
        return json(200, {
          ok: true,
          message: 'เปลี่ยนรหัสผ่านในระบบแล้ว (admin_users)',
          auth_updated: false,
        });
      }

      const { error: updAuthErr } = await admin.auth.admin.updateUserById(authUser.id, {
        password: newPassword,
      });
      if (updAuthErr) return json(500, { error: updAuthErr.message });

      const newHash = await hashPassword(newPassword);
      await admin.from('admin_users').update({ password_hash: newHash }).ilike('email', email);

      return json(200, {
        ok: true,
        message: 'เปลี่ยนรหัสผ่านสำเร็จ',
        auth_updated: true,
      });
    }

    const userId = signInData.user.id;
    const { error: updAuthErr } = await admin.auth.admin.updateUserById(userId, {
      password: newPassword,
    });
    if (updAuthErr) return json(500, { error: updAuthErr.message });

    const newHash = await hashPassword(newPassword);
    await admin.from('admin_users').update({ password_hash: newHash }).ilike('email', email);

    // ออกจากเซสชันชั่วคราวของ edge (ไม่กระทบ client)
    try {
      await authClient.auth.signOut();
    } catch {
      /* ignore */
    }

    return json(200, {
      ok: true,
      message: 'เปลี่ยนรหัสผ่านสำเร็จ',
      auth_updated: true,
    });
  } catch (e) {
    return json(500, { error: String(e) });
  }
});
