import { createClient } from 'npm:@supabase/supabase-js@2'
import nodemailer from 'npm:nodemailer@6'

const TARGET = 17
/** หน่วงระหว่างฉบับ (ms) — ปรับได้ด้วย secret SEND_DELAY_MS */
const DEFAULT_SEND_DELAY_MS = 1500

type Participant = { id: string; email: string; details: string }
type Assignment = { id: string; recipient_email: string; message: string }

const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...corsHeaders },
  })
}

/** สุ่มลำดับที่ไม่มีใครได้ตัวเอง (derangement) */
function derange(size: number): number[] {
  for (let attempt = 0; attempt < 5000; attempt++) {
    const order = Array.from({ length: size }, (_, i) => i)
    for (let i = size - 1; i > 0; i--) {
      const random = crypto.getRandomValues(new Uint32Array(1))[0]
      const j = random % (i + 1)
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    if (order.every((senderIndex, i) => senderIndex !== i)) return order
  }
  return Array.from({ length: size }, (_, i) => (i + 1) % size)
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function sendDelayMs(): number {
  const raw = Deno.env.get('SEND_DELAY_MS')
  if (!raw) return DEFAULT_SEND_DELAY_MS
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? Math.min(n, 10_000) : DEFAULT_SEND_DELAY_MS
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { status: 200, headers: corsHeaders })
  }
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  // ใช้ service_role เพราะต้องอ่าน participants/assignments ที่ anon อ่านไม่ได้
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )

  // ล็อกก่อน เพื่อกันหลายเบราว์เซอร์ยิงพร้อมกันแล้วส่งซ้ำ
  const { data: acquired, error: lockError } = await supabase.rpc('try_lock_draw')
  if (lockError) return json({ error: 'lock_error' }, 500)

  const { data: drawState } = await supabase
    .from('draws')
    .select('status')
    .eq('id', 1)
    .single()

  if (!acquired) {
    return json({
      ok: true,
      skipped: true,
      completed: drawState?.status === 'completed',
      sent: 0,
      total: 0,
    })
  }

  const finish = () => supabase.rpc('release_draw_lock')

  const { data: participants, error: peopleError } = await supabase
    .from('participants')
    .select('id, email, details')
    .order('created_at', { ascending: true })
    .limit(TARGET + 1)
  if (peopleError) {
    await finish()
    return json({ error: 'load_participants_error' }, 500)
  }

  if (participants.length !== TARGET) {
    await finish()
    return json({ error: 'not_enough_participants', count: participants.length, target: TARGET }, 400)
  }

  // สร้างผลสุ่มครั้งเดียว (ไม่บันทึกว่าข้อมูลมาจากใคร)
  const { data: existing, error: existingError } = await supabase
    .from('assignments')
    .select('id')
  if (existingError) {
    await finish()
    return json({ error: 'load_assignments_error' }, 500)
  }

  if (existing.length === 0) {
    const senderOrder = derange(participants.length)
    const rows = participants.map((recipient, i) => ({
      recipient_email: recipient.email,
      message: participants[senderOrder[i]].details,
    }))
    const { error: insertError } = await supabase.from('assignments').insert(rows)
    if (insertError && insertError.code !== '23505') {
      await finish()
      return json({ error: 'save_assignments_error' }, 500)
    }
  }

  const { data: pending, error: pendingError } = await supabase
    .from('assignments')
    .select('id, recipient_email, message')
    .is('email_sent_at', null)
  if (pendingError) {
    await finish()
    return json({ error: 'load_pending_error' }, 500)
  }

  if (pending.length === 0) {
    await supabase
      .from('draws')
      .update({ status: 'completed', completed_at: new Date().toISOString(), recipient_count: TARGET })
      .eq('id', 1)
    return json({ ok: true, alreadyCompleted: true, sent: TARGET, total: TARGET, completed: true })
  }

  const gmailUser = Deno.env.get('GMAIL_USER')
  const gmailAppPassword = Deno.env.get('GMAIL_APP_PASSWORD')
  if (!gmailUser || !gmailAppPassword) {
    await finish()
    return json({ error: 'email_not_configured' }, 500)
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: { user: gmailUser, pass: gmailAppPassword },
  })

  const delayMs = sendDelayMs()
  let sentCount = 0
  let failedCount = 0
  const failureReasons: string[] = []

  for (let i = 0; i < pending.length; i++) {
    if (i > 0) await sleep(delayMs)

    const assignment = pending[i] as Assignment
    const mailOptions = {
      from: `"Secret Match" <${gmailUser}>`,
      to: assignment.recipient_email,
      subject: '🎁 รายละเอียดที่สุ่มให้คุณ (กรุณารักษาความลับ)',
      text:
        `สวัสดีครับ/ค่ะ,\n\n` +
        `นี่คือรายละเอียดที่ระบบสุ่มมาให้คุณ:\n\n` +
        `--------------------------------\n` +
        `${assignment.message}\n` +
        `--------------------------------\n\n` +
        `💰 งบประมาณที่กำหนด: 300 บาท\n\n` +
        `ระบบไม่ได้ระบุว่าข้อมูลนี้มาจากใคร กรุณารักษาความลับและสนุกกับการสุ่มนะครับ 🎉\n`,
    }

    try {
      await transporter.sendMail(mailOptions)
    } catch (err) {
      failedCount++
      const reason = err instanceof Error ? err.message : String(err)
      failureReasons.push(`${assignment.recipient_email}: ${reason}`)
      console.error('[send-matches] SMTP failed:', assignment.recipient_email, reason)
      continue
    }

    const { error: updateError } = await supabase
      .from('assignments')
      .update({ email_sent_at: new Date().toISOString() })
      .eq('id', assignment.id)
    if (updateError) {
      failedCount++
      failureReasons.push(`${assignment.recipient_email}: update_db`)
      console.error('[send-matches] DB update failed:', assignment.id, updateError.message)
      continue
    }
    sentCount++
  }

  const { count: remaining, error: countError } = await supabase
    .from('assignments')
    .select('id', { count: 'exact', head: true })
    .is('email_sent_at', null)
  if (countError) {
    await finish()
    return json({ error: 'count_pending_error' }, 500)
  }

  const completed = remaining === 0
  if (completed) {
    await supabase
      .from('draws')
      .update({ status: 'completed', completed_at: new Date().toISOString(), recipient_count: TARGET })
      .eq('id', 1)
  } else {
    // ส่งไม่ครบ => ปลดล็อกให้ลองส่งฉบับที่ค้างได้อีกครั้ง
    await finish()
  }

  return json({
    ok: true,
    sent: sentCount,
    total: pending.length,
    failed: failedCount,
    completed,
    ...(failureReasons.length > 0 ? { failureReasons } : {}),
  })
})
