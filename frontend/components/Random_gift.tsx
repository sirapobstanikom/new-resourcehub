import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const TARGET = 18;

type DrawRow = {
  status: string | null;
  completed_at: string | null;
  recipient_count: number | null;
};

type SendMatchesResult = {
  ok?: boolean;
  skipped?: boolean;
  completed?: boolean;
  alreadyCompleted?: boolean;
  sent?: number;
  total?: number;
  failed?: number;
  error?: string;
  count?: number;
  target?: number;
};

const SEND_ERROR_TH: Record<string, string> = {
  method_not_allowed: 'คำขอไม่ถูกต้อง',
  lock_error: 'ล็อกระบบสุ่มไม่สำเร็จ ลองใหม่อีกครั้ง',
  load_participants_error: 'โหลดรายชื่อไม่สำเร็จ',
  not_enough_participants: 'ยังสมัครไม่ครบ 18 คน',
  load_assignments_error: 'โหลดผลสุ่มไม่สำเร็จ',
  save_assignments_error: 'บันทึกผลสุ่มไม่สำเร็จ',
  load_pending_error: 'โหลดรายการอีเมลที่ค้างไม่สำเร็จ',
  email_not_configured: 'เซิร์ฟเวอร์ยังไม่ได้ตั้งค่าอีเมล',
  update_sent_error: 'อัปเดตสถานะการส่งไม่สำเร็จ',
  count_pending_error: 'นับรายการค้างไม่สำเร็จ',
};

function parseParticipantCount(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string' && raw.trim() !== '') {
    const n = Number(raw);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

type CountFetchResult = {
  count: number | null;
  source: 'rpc' | 'fallback' | 'none';
  error?: string;
};

function resolveParticipantCount(fetched: CountFetchResult, drawCount: number | null | undefined): number | null {
  const drawN = parseParticipantCount(drawCount);
  const rpcN = fetched.source === 'rpc' ? fetched.count : null;
  const fallbackN = fetched.source === 'fallback' ? fetched.count : null;

  const candidates = [rpcN, drawN, fallbackN].filter((n): n is number => n !== null);
  if (candidates.length > 0) return Math.max(...candidates);
  return null;
}

async function fetchParticipantCount(): Promise<CountFetchResult> {
  const { data, error } = await supabase.rpc('random_gift_participant_count');
  if (!error) {
    const count = parseParticipantCount(data);
    if (count !== null) return { count, source: 'rpc' };
  }

  const rpcMissing =
    error &&
    (/could not find the function|does not exist|PGRST202/i.test(error.message) ||
      error.code === 'PGRST202' ||
      error.code === '42883');

  if (!rpcMissing) {
    return { count: null, source: 'none', error: error?.message || 'นับจำนวนไม่สำเร็จ' };
  }

  const { count, error: headErr } = await supabase.from('participants').select('id', { count: 'exact', head: true });
  if (headErr) return { count: null, source: 'none', error: headErr.message };
  return { count: count ?? 0, source: 'fallback' };
}

function mapSendError(payload: SendMatchesResult | null, fallback?: string): string {
  if (!payload?.error) return fallback || 'เกิดข้อผิดพลาดไม่ทราบสาเหตุ';
  if (payload.error === 'not_enough_participants') {
    return `ยังสมัครไม่ครบ (มี ${payload.count ?? '?'} / ${payload.target ?? TARGET} คน)`;
  }
  return SEND_ERROR_TH[payload.error] || payload.error;
}

export default function RandomGilfPage() {
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [participantCount, setParticipantCount] = useState<number | null>(null);
  const [draw, setDraw] = useState<DrawRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const sendStartedRef = useRef(false);

  const completed = draw?.status === 'completed';

  const refreshStats = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const [countResult, { data: drawRow, error: drawErr }] = await Promise.all([
      fetchParticipantCount(),
      supabase.from('draws').select('status, completed_at, recipient_count').eq('id', 1).maybeSingle(),
    ]);
    setParticipantCount((prev) => {
      const resolved = resolveParticipantCount(countResult, drawRow?.recipient_count);
      if (resolved === null) return prev;
      return Math.max(prev ?? 0, resolved);
    });
    if (!drawErr && drawRow) setDraw(drawRow as DrawRow);
  }, []);

  const invokeSendMatches = useCallback(async (): Promise<SendMatchesResult | null> => {
    if (!isSupabaseConfigured) {
      setMessage({ type: 'error', text: 'ยังไม่ได้ตั้งค่า Supabase' });
      return null;
    }
    setSending(true);
    const { data, error } = await supabase.functions.invoke<SendMatchesResult>('send-matches', {
      body: {},
    });
    setSending(false);
    await refreshStats();

    if (error) {
      const corsLike = /failed to fetch|cors|network/i.test(error.message || '');
      setMessage({
        type: 'error',
        text: corsLike
          ? 'เรียก send-matches ไม่ได้ (มักยังไม่ได้ deploy Edge Function หรือ deploy โดยไม่มี --no-verify-jwt) — ดู backend/supabase/functions/send-matches/README.md'
          : error.message || 'เรียก send-matches ไม่สำเร็จ',
      });
      return null;
    }

    const payload = data ?? null;
    if (payload?.error) {
      setMessage({ type: 'error', text: mapSendError(payload) });
      return payload;
    }

    if (payload?.skipped) {
      setMessage({
        type: 'info',
        text: payload.completed
          ? 'ระบบสุ่มเสร็จแล้ว — กำลังส่งอีเมลจากเซสชันอื่น'
          : 'มีผู้อื่นกำลังสุ่มและส่งอีเมลอยู่ รอสักครู่แล้วรีเฟรช',
      });
      return payload;
    }

    if (payload?.alreadyCompleted || payload?.completed) {
      setMessage({
        type: 'success',
        text: 'สุ่มครบแล้ว — อีเมลรายละเอียดของคุณถูกส่งแล้ว (หรือส่งครบทุกคนแล้ว)',
      });
      return payload;
    }

    if (typeof payload?.sent === 'number') {
      const fail = payload.failed ?? 0;
      setMessage({
        type: fail > 0 ? 'info' : 'success',
        text:
          fail > 0
            ? `ส่งอีเมลได้ ${payload.sent} จาก ${payload.total ?? payload.sent} ฉบับ (เหลือที่ส่งไม่สำเร็จ ${fail})`
            : `ส่งอีเมลสำเร็จ ${payload.sent} ฉบับ — ตรวจอีเมลของคุณ (งบของขวัญ 300 บาท)`,
      });
    }

    return payload;
  }, [refreshStats]);

  const tryStartSendIfReady = useCallback(async () => {
    if (!isSupabaseConfigured || sendStartedRef.current || completed) return;
    if (participantCount !== TARGET) return;
    sendStartedRef.current = true;
    await invokeSendMatches();
    sendStartedRef.current = false;
  }, [completed, invokeSendMatches, participantCount]);

  useEffect(() => {
    void refreshStats();
    const poll = window.setInterval(() => void refreshStats(), 4000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refreshStats();
    };
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(poll);
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refreshStats]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const channel = supabase
      .channel('random-gilf-draws')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'draws' }, () => {
        void refreshStats();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [refreshStats]);

  useEffect(() => {
    void tryStartSendIfReady();
  }, [tryStartSendIfReady]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!isSupabaseConfigured) {
      setMessage({ type: 'error', text: 'ยังไม่ได้ตั้งค่า Supabase' });
      return;
    }
    if (completed) {
      setMessage({ type: 'info', text: 'รอบนี้ปิดรับและสุ่มครบแล้ว' });
      return;
    }

    const mail = email.trim().toLowerCase();
    const body = details.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      setMessage({ type: 'error', text: 'รูปแบบอีเมลไม่ถูกต้อง' });
      return;
    }
    if (body.length < 10) {
      setMessage({ type: 'error', text: 'กรุณากรอกรายละเอียดของขวัญอย่างน้อย 10 ตัวอักษร' });
      return;
    }

    if (participantCount !== null && participantCount >= TARGET) {
      setMessage({ type: 'error', text: `รับสมัครครบ ${TARGET} คนแล้ว` });
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('participants').insert({ email: mail, details: body });
    setSubmitting(false);

    if (error) {
      if (error.code === '23505') {
        setMessage({ type: 'error', text: 'อีเมลนี้ลงทะเบียนไปแล้ว' });
      } else {
        setMessage({ type: 'error', text: error.message || 'บันทึกไม่สำเร็จ' });
      }
      return;
    }

    setSubmitted(true);
    setEmail('');
    setDetails('');
    setParticipantCount((prev) => Math.min(TARGET, (prev ?? 0) + 1));
    setMessage({
      type: 'success',
      text: 'ลงทะเบียนแล้ว — เมื่อครบ 18 คน ระบบจะสุ่มและส่งรายละเอียดไปที่อีเมลของคุณโดยอัตโนมัติ',
    });
    await new Promise((r) => window.setTimeout(r, 250));
    await refreshStats();
    void tryStartSendIfReady();
  };

  const countLabel = participantCount === null ? '…' : `${participantCount} / ${TARGET}`;
  const slotsLeft = participantCount === null ? null : Math.max(0, TARGET - participantCount);

  return (
    <div className="md-page min-h-dvh">
      <header className="border-b border-[#D6D4CC] bg-white/80 px-4 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2">
            <BrandLogo className="text-[22px]" />
          </Link>
          <span className="text-xs font-bold text-gray-500">Secret Match · สุ่มของขวัญ</span>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-8">
        <div className="md-card rounded-3xl p-6 sm:p-8">
          <h1 className="text-xl font-bold text-gray-900">ลงทะเบียนสุ่มของขวัญ</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            กรอกอีเมลและรายละเอียดที่อยากให้คู่สุ่มรู้ (ไซส์ สิ่งที่ชอบ/ไม่ชอบ ฯลฯ) เมื่อครบ{' '}
            <strong>{TARGET} คน</strong> ระบบจะสุ่มแบบไม่มีใครได้ตัวเอง แล้วส่งรายละเอียดให้ทางอีเมล (งบประมาณ 300 บาท)
          </p>

          <div className="mt-5 rounded-2xl border border-yellow-400/40 bg-yellow-50/80 px-4 py-3">
            <p className="text-sm font-bold text-gray-900">สมัครแล้ว {countLabel} คน</p>
            {slotsLeft !== null && !completed && slotsLeft > 0 && (
              <p className="mt-1 text-xs text-gray-600">เหลืออีก {slotsLeft} ที่</p>
            )}
            {completed && (
              <p className="mt-1 text-xs font-semibold text-emerald-800">รอบนี้สุ่มและส่งอีเมลครบแล้ว</p>
            )}
            {sending && <p className="mt-2 text-xs font-medium text-blue-800">กำลังสุ่มและส่งอีเมล…</p>}
          </div>

          {submitted && !completed && (
            <p className="mt-4 text-sm font-medium text-emerald-800">ขอบคุณที่ลงทะเบียน — รอผลทางอีเมลเมื่อครบคน</p>
          )}

          {message && (
            <p
              className={`mt-4 rounded-xl px-3 py-2 text-sm font-medium ${
                message.type === 'error'
                  ? 'bg-red-50 text-red-800'
                  : message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-blue-50 text-blue-900'
              }`}
              role="status"
            >
              {message.text}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="rg-email" className="mb-1 block text-sm font-semibold text-gray-800">
                อีเมล
              </label>
              <input
                id="rg-email"
                type="email"
                autoComplete="email"
                className="md-input w-full"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                disabled={submitting || completed || (participantCount !== null && participantCount >= TARGET)}
                placeholder="you@company.com"
              />
            </div>
            <div>
              <label htmlFor="rg-details" className="mb-1 block text-sm font-semibold text-gray-800">
                รายละเอียดของขวัญ / คำใบ้
              </label>
              <textarea
                id="rg-details"
                className="md-input w-full min-h-[120px] resize-y"
                value={details}
                onChange={(ev) => setDetails(ev.target.value)}
                disabled={submitting || completed || (participantCount !== null && participantCount >= TARGET)}
                placeholder="เช่น ชอบช็อกโกแลตเข้ม ไซส์เสื้อ L แพ้ถั่ว..."
              />
            </div>
            <button
              type="submit"
              className="md-btn-primary w-full !rounded-xl disabled:opacity-50"
              disabled={
                submitting ||
                sending ||
                completed ||
                participantCount === null ||
                participantCount >= TARGET
              }
            >
              {submitting ? 'กำลังบันทึก…' : completed ? 'ปิดรับแล้ว' : participantCount !== null && participantCount >= TARGET ? 'ครบจำนวนแล้ว' : 'ลงทะเบียน'}
            </button>
          </form>

          {!completed && participantCount === TARGET && (
            <button
              type="button"
              className="mt-3 w-full rounded-xl border border-[#D6D4CC] bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-50"
              disabled={sending}
              onClick={() => void invokeSendMatches()}
            >
              {sending ? 'กำลังส่ง…' : 'ลองส่งอีเมลอีกครั้ง (กรณีค้าง)'}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}