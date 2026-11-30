import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const TARGET = 18;
const DETAILS_MIN_LENGTH = 1;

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
  const rpcN = fetched.source === 'rpc' ? fetched.count : null;
  if (rpcN !== null) return rpcN;

  const drawN = parseParticipantCount(drawCount);
  if (drawN !== null) return drawN;

  if (fetched.source === 'fallback' && fetched.count !== null) return fetched.count;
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
    const resolved = resolveParticipantCount(countResult, drawRow?.recipient_count);
    if (resolved !== null) setParticipantCount(resolved);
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

  useEffect(() => {
    document.documentElement.classList.add('rg-active');
    document.body.classList.add('rg-active');
    return () => {
      document.documentElement.classList.remove('rg-active');
      document.body.classList.remove('rg-active');
    };
  }, []);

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
    if (body.length < DETAILS_MIN_LENGTH) {
      setMessage({ type: 'error', text: 'กรุณากรอกรายละเอียดของขวัญ' });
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
  const progressPct =
    participantCount !== null ? Math.min(100, Math.round((participantCount / TARGET) * 100)) : 0;

  return (
    <div className="rg-page md-page flex min-h-[100dvh] w-full min-w-0 flex-col overflow-x-hidden">
      <header
        className="sticky top-0 z-20 w-full shrink-0 border-b border-[#D6D4CC] bg-white px-3 py-3 sm:bg-white/90 sm:backdrop-blur-sm sm:px-4 sm:py-4"
        style={{
          paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
        }}
      >
        <div className="mx-auto flex w-full max-w-lg min-w-0 items-center justify-between gap-2">
          <Link
            to="/"
            className="flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-2 rounded-lg active:opacity-80"
          >
            <BrandLogo className="text-[20px] sm:text-[22px]" />
          </Link>
          <span className="max-w-[48%] text-right text-[10px] font-bold leading-tight text-gray-500 sm:max-w-none sm:text-xs">
            <span className="hidden sm:inline">Secret Match · </span>สุ่มของขวัญ
          </span>
        </div>
      </header>

      <main
        className="rg-main mx-auto w-full min-w-0 max-w-lg flex-1 pt-0 sm:px-4 sm:py-8"
        style={{
          paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
          paddingLeft: 'max(0px, env(safe-area-inset-left))',
          paddingRight: 'max(0px, env(safe-area-inset-right))',
        }}
      >
        <div className="rg-card md-card w-full border-x-0 border-t-0 p-4 shadow-none sm:rounded-3xl sm:border sm:p-8 sm:shadow-[0_1px_3px_rgba(0,0,0,0.06),0_10px_28px_rgba(0,0,0,0.08)]">
          <h1 className="text-[1.35rem] font-bold leading-snug text-gray-900 sm:text-xl">
            ลงทะเบียนสุ่มของขวัญ
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-gray-600 sm:text-[15px]">
            กรอกอีเมลและรายละเอียดที่อยากให้คู่สุ่มรู้ (ไซส์ สิ่งที่ชอบ/ไม่ชอบ ฯลฯ) เมื่อครบ{' '}
            <strong>{TARGET} คน</strong> ระบบจะสุ่มแบบไม่มีใครได้ตัวเอง แล้วส่งรายละเอียดให้ทางอีเมล (งบประมาณ
            300&nbsp;บาท)
          </p>

          <div className="mt-4 rounded-2xl border border-yellow-400/40 bg-yellow-50/80 px-3.5 py-3 sm:mt-5 sm:px-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-bold text-gray-900 sm:text-base">สมัครแล้ว {countLabel} คน</p>
              {slotsLeft !== null && !completed && (
                <span className="shrink-0 text-xs font-semibold text-amber-900/80">
                  {slotsLeft > 0 ? `เหลือ ${slotsLeft}` : 'ครบแล้ว'}
                </span>
              )}
            </div>
            <div
              className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-yellow-200/70"
              role="progressbar"
              aria-valuenow={participantCount ?? 0}
              aria-valuemin={0}
              aria-valuemax={TARGET}
              aria-label="ความคืบหน้าการสมัคร"
            >
              <div
                className="h-full rounded-full bg-[#F5C400] transition-[width] duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {slotsLeft !== null && !completed && slotsLeft > 0 && (
              <p className="mt-2 text-xs text-gray-600">เหลืออีก {slotsLeft} ที่ว่าง</p>
            )}
            {completed && (
              <p className="mt-2 text-xs font-semibold text-emerald-800 sm:text-sm">รอบนี้สุ่มและส่งอีเมลครบแล้ว</p>
            )}
            {sending && (
              <p className="mt-2 text-xs font-medium text-blue-800 sm:text-sm">กำลังสุ่มและส่งอีเมล…</p>
            )}
          </div>

          {submitted && !completed && (
            <p className="mt-4 text-sm font-medium text-emerald-800">ขอบคุณที่ลงทะเบียน — รอผลทางอีเมลเมื่อครบคน</p>
          )}

          {message && (
            <p
              className={`mt-4 break-words rounded-xl px-3 py-2.5 text-[13px] font-medium leading-relaxed sm:text-sm ${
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

          <form onSubmit={handleSubmit} className="mt-5 space-y-4 sm:mt-6">
            <div>
              <label htmlFor="rg-email" className="mb-1.5 block text-sm font-semibold text-gray-800">
                อีเมล
              </label>
              <input
                id="rg-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                enterKeyHint="next"
                className="md-input w-full min-h-[48px] touch-manipulation text-base"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                disabled={submitting || completed || (participantCount !== null && participantCount >= TARGET)}
                placeholder="you@company.com"
              />
            </div>
            <div>
              <label htmlFor="rg-details" className="mb-1.5 block text-sm font-semibold text-gray-800">
                รายละเอียดของขวัญ / คำใบ้
              </label>
              <textarea
                id="rg-details"
                className="md-input w-full min-h-[min(40vh,160px)] resize-y touch-manipulation text-base leading-relaxed sm:min-h-[120px]"
                value={details}
                onChange={(ev) => setDetails(ev.target.value)}
                disabled={submitting || completed || (participantCount !== null && participantCount >= TARGET)}
                placeholder="เช่น ชอบช็อกโกแลตเข้ม ไซส์เสื้อ L แพ้ถั่ว..."
              />
            </div>
            <button
              type="submit"
              className="md-btn-primary w-full min-h-[48px] touch-manipulation !rounded-xl text-base active:scale-[0.98] disabled:opacity-50 sm:text-sm"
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
              className="mt-3 min-h-[48px] w-full touch-manipulation rounded-xl border border-[#D6D4CC] bg-white px-4 py-3 text-sm font-semibold text-gray-800 active:bg-gray-100 disabled:opacity-50 sm:py-2.5 sm:hover:bg-gray-50"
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