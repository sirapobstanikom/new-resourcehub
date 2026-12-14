import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { formatTotalHoursAsDaysHalves, requestedLeaveHoursEquivalent } from '../lib/leaveUnits';
import { isWfhSwapRequest, stripWfhSwapTag } from '../lib/wfhFridaySwap';
import { isUnlimitedLeaveEmail } from '../lib/leaveEntitlement';

const ADMIN_LEAVE_MANAGER_EMAILS = ['pink@minddojo.me', 'koy@minddojo.me', 'tonji@minddojo.me'];

const LEAVE_TYPES = [
  { id: 'personal_vacation', label: 'ลากิจ / ลาพักร้อน' },
  { id: 'sick', label: 'ลาป่วย' },
  { id: 'wfh', label: 'Work from Home' },
  { id: 'unpaid', label: 'ลาไม่รับเงินเดือน' },
  { id: 'other', label: 'ลาอื่นๆ' },
] as const;

const LEGACY_LEAVE_LABELS: Record<string, string> = {
  personal: 'ลากิจ (เก่า)',
  vacation: 'ลาพักร้อน (เก่า)',
};

function resolveLeaveTypeLabel(id: string): string {
  return LEAVE_TYPES.find((t) => t.id === id)?.label ?? LEGACY_LEAVE_LABELS[id] ?? id;
}

function leaveTypeLabelForRow(row: { leave_type: string; reason?: string | null }): string {
  if (isWfhSwapRequest(row)) return 'สลับวัน WFH';
  return resolveLeaveTypeLabel(row.leave_type);
}

/** รวม personal + vacation + personal_vacation เป็นคอลัมน์เดียวในสรุป */
function normalizeLeaveTypeForSummary(leaveType: string): string {
  if (leaveType === 'personal' || leaveType === 'vacation' || leaveType === 'personal_vacation') {
    return 'personal_vacation';
  }
  return leaveType;
}

type LeaveRequestRow = {
  id: string;
  user_email: string;
  user_display_name: string | null;
  leave_type: string;
  start_date: string;
  end_date: string;
  start_time: string | null;
  end_time: string | null;
  reason: string | null;
  attachment_url?: string | null;
  other_leave_purpose?: string | null;
  cancel_reason?: string | null;
  cancel_decided_by_email?: string | null;
  cancel_decided_at?: string | null;
  cancel_decision?: string | null;
  status: string;
  created_at: string;
};

/** คืนค่า { days, hours } ที่ใช้ไปของใบลานี้ (สำหรับเอากลับเข้า balance) — สอดคล้องเต็มวัน/ครึ่งวัน */
function getLeaveDaysAndHours(row: LeaveRequestRow): { days: number; hours: number } {
  const totalH = requestedLeaveHoursEquivalent(row.start_date, row.end_date, row.start_time, row.end_time);
  return { days: Math.floor(totalH / 8), hours: totalH % 8 };
}

function formatThaiDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00Z');
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('th-TH', {
    timeZone: 'Asia/Bangkok',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

const AdminLeaveManagePage: React.FC = () => {
  const { user } = useAuth();
  const [pendingList, setPendingList] = useState<LeaveRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [debugLogs, setDebugLogs] = useState<
    Array<{ at: string; level: 'info' | 'warn' | 'error'; text: string }>
  >([]);

  const [approvedSummaryLoading, setApprovedSummaryLoading] = useState(false);
  const [approvedSummaryError, setApprovedSummaryError] = useState<string | null>(null);
  const [approvedSummaryRows, setApprovedSummaryRows] = useState<
    Array<{
      user_email: string;
      user_display_name: string | null;
      totalsByType: Record<string, number>; // hours-equivalent
    }>
  >([]);
  const [approvedSummaryRefreshKey, setApprovedSummaryRefreshKey] = useState(0);

  const isAdmin = user?.email != null && ADMIN_LEAVE_MANAGER_EMAILS.includes(user.email);

  useEffect(() => {
    if (!isSupabaseConfigured || !isAdmin) return;
    void supabase.rpc('ensure_annual_leave_reset').then(({ error }) => {
      if (error && !/could not find|does not exist|schema cache/i.test(error.message)) {
        console.warn('[leave] ensure_annual_leave_reset:', error.message);
      }
    });
  }, [isAdmin]);

  useEffect(() => {
    if (!isSupabaseConfigured || !isAdmin) {
      setLoading(false);
      return;
    }
    supabase
      .from('leave_requests')
      .select('id, user_email, user_display_name, leave_type, start_date, end_date, start_time, end_time, reason, attachment_url, other_leave_purpose, cancel_reason, cancel_decided_by_email, cancel_decided_at, cancel_decision, status, created_at')
      .in('status', ['pending', 'cancel_requested'])
      .order('created_at', { ascending: true })
      .then(({ data, error: err }) => {
        setLoading(false);
        if (err) {
          setError(err.message);
          return;
        }
        setPendingList((data as LeaveRequestRow[]) ?? []);
      });
  }, [isAdmin, actionId]);

  // โหลดสรุปการลา (รายคน แยกตามประเภท) จากใบลา approved เท่านั้น
  useEffect(() => {
    const run = async () => {
      if (!isSupabaseConfigured || !isAdmin) return;

      setApprovedSummaryLoading(true);
      setApprovedSummaryError(null);

      const year = new Date().getFullYear();
      const yearStart = `${year}-01-01`;
      const yearEnd = `${year}-12-31`;

      const { data, error: err } = await supabase
        .from('leave_requests')
        .select('user_email, user_display_name, leave_type, start_date, end_date, start_time, end_time, status')
        .eq('status', 'approved')
        // เผื่อเคสลากยาวข้ามปี: เอาแถวที่ช่วงวันชนปีนั้น
        .lte('start_date', yearEnd)
        .gte('end_date', yearStart)
        .limit(5000);

      setApprovedSummaryLoading(false);
      if (err) {
        setApprovedSummaryError(err.message);
        return;
      }

      const rows = (data ?? []) as Array<Pick<
        LeaveRequestRow,
        'user_email' | 'user_display_name' | 'leave_type' | 'start_date' | 'end_date' | 'start_time' | 'end_time' | 'status'
      >>;

      const map = new Map<string, { user_email: string; user_display_name: string | null; totalsByType: Record<string, number> }>();

      for (const r of rows) {
        const key = r.user_email;
        if (!map.has(key)) {
          map.set(key, { user_email: r.user_email, user_display_name: r.user_display_name ?? null, totalsByType: {} });
        }
        const entry = map.get(key)!;

        // ใช้ logic นับวันทำงาน/ชั่วโมงเดียวกับระบบเดิม
        const daysHours = getLeaveDaysAndHours({
          id: 'na',
          user_email: r.user_email,
          user_display_name: r.user_display_name ?? null,
          leave_type: r.leave_type,
          start_date: r.start_date,
          end_date: r.end_date,
          start_time: r.start_time ?? null,
          end_time: r.end_time ?? null,
          reason: null,
          cancel_reason: null,
          cancel_decided_by_email: null,
          cancel_decided_at: null,
          cancel_decision: null,
          status: r.status,
          created_at: '',
        } as LeaveRequestRow);

        const hoursEquivalent = daysHours.days * 8 + daysHours.hours;
        const sumKey = normalizeLeaveTypeForSummary(r.leave_type);
        entry.totalsByType[sumKey] = (entry.totalsByType[sumKey] ?? 0) + hoursEquivalent;
      }

      // จัดเรียงตามชื่อผู้ใช้ (แล้วแต่ต้องการ)
      const out = Array.from(map.values()).sort((a, b) => (a.user_display_name ?? a.user_email).localeCompare(b.user_display_name ?? b.user_email));
      setApprovedSummaryRows(out);
    };

    run();
  }, [isAdmin, approvedSummaryRefreshKey]);

  const pushDebugLog = (level: 'info' | 'warn' | 'error', label: string, details: Record<string, unknown>) => {
    const text = `${label} ${JSON.stringify(details)}`;
    setDebugLogs((prev) => {
      const next = [...prev, { at: new Date().toISOString(), level, text }];
      // กัน state โตเกินไป
      return next.length > 200 ? next.slice(next.length - 200) : next;
    });
  };

  const updateAdminUserBalance = async (
    email: string,
    payload: Record<string, number>
  ): Promise<void> => {
    const normalizedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase
      .from('admin_users')
      .update(payload)
      .ilike('email', normalizedEmail)
      .select('email')
      .maybeSingle();
    if (error || !data) {
      throw new Error(error?.message || `ไม่พบข้อมูล admin_users ของ ${normalizedEmail}`);
    }
  };

  const handleStatus = async (
    row: LeaveRequestRow,
    action: 'approve' | 'reject'
  ) => {
    setError(null);
    setActionId(row.id);
    const isCancelFlow = row.status === 'cancel_requested';
    const nextStatus: 'approved' | 'rejected' | 'cancelled' =
      isCancelFlow
        ? (action === 'approve' ? 'cancelled' : 'approved')
        : (action === 'approve' ? 'approved' : 'rejected');

    // Log รายละเอียดการตัดสินใจของแอดมิน
    const requestedLeaveRefund = row.leave_type !== 'wfh' && isCancelFlow && action === 'approve';
    const computed = requestedLeaveRefund ? getLeaveDaysAndHours(row) : { days: 0, hours: 0 };
    console.log('[LeaveAdminDecision] action', {
      leave_request_id: row.id,
      user_email: row.user_email,
      user_display_name: row.user_display_name,
      leave_type: row.leave_type,
      start_date: row.start_date,
      end_date: row.end_date,
      start_time: row.start_time,
      end_time: row.end_time,
      leave_reason: row.reason,
      prev_status: row.status,
      is_cancel_flow: isCancelFlow,
      admin_action: action,
      next_status: nextStatus,
      admin_email: user?.email ?? null,
      at: new Date().toISOString(),
      refund_days: computed.days,
      refund_hours: computed.hours,
    });
    const cancelActionDetails = isCancelFlow
      ? {
          leave_request_id: row.id,
          'ผู้ที่ขอยกเลิก': row.user_email,
          'เหตุผลที่ขอยกเลิก': row.cancel_reason,
          'ผู้อนุมัติ': user?.email ?? null,
          'การตัดสินใจ': action === 'approve' ? 'อนุมัติยกเลิก' : 'ไม่อนุมัติยกเลิก',
          prev_status: row.status,
          next_status: nextStatus,
          leave_type: row.leave_type,
          start_date: row.start_date,
          end_date: row.end_date,
          start_time: row.start_time,
          end_time: row.end_time,
        }
      : {
          leave_request_id: row.id,
          user_email: row.user_email,
          user_display_name: row.user_display_name,
          leave_type: row.leave_type,
          start_date: row.start_date,
          end_date: row.end_date,
          start_time: row.start_time,
          end_time: row.end_time,
          leave_reason: row.reason,
          prev_status: row.status,
          is_cancel_flow: isCancelFlow,
          admin_action: action,
          next_status: nextStatus,
          admin_email: user?.email ?? null,
          refund_days: computed.days,
          refund_hours: computed.hours,
        };

    pushDebugLog(
      'info',
      isCancelFlow ? '[รายการลาที่ขอยกเลิก]' : '[LeaveAdminDecision] action',
      cancelActionDetails
    );

    const payload: {
      status: 'approved' | 'rejected' | 'cancelled';
      approved_by_email?: string;
      approved_at?: string;
      cancel_decided_by_email?: string | null;
      cancel_decided_at?: string | null;
      cancel_decision?: string | null;
    } = { status: nextStatus };
    // บันทึกผู้อนุมัติเฉพาะตอน "อนุมัติคำขอลา" (ไม่เขียนทับตอนอนุมัติยกเลิก)
    if (!isCancelFlow && action === 'approve' && user?.email) {
      payload.approved_by_email = user.email;
      payload.approved_at = new Date().toISOString();
    }
    // เก็บผู้อนุมัติ/ผู้ไม่อนุมัติการยกเลิกลง Supabase
    if (isCancelFlow) {
      payload.cancel_decided_by_email = user?.email ?? null;
      payload.cancel_decided_at = new Date().toISOString();
      payload.cancel_decision = action;
    }
    const { data, error: err } = await supabase
      .from('leave_requests')
      .update(payload)
      .eq('id', row.id)
      .select('id');
    setActionId(null);
    if (err) {
      console.error('[LeaveAdminDecision] update failed', {
        leave_request_id: row.id,
        prev_status: row.status,
        next_status: nextStatus,
        admin_email: user?.email ?? null,
        error: err.message,
      });
      setError(err.message || 'ไม่สามารถอัปเดตได้ กรุณาตรวจสอบว่าเข้าสู่ระบบด้วยอีเมลผู้จัดการลา (pink/koy/tonji@minddojo.me) และรัน SQL ไฟล์ backend/supabase/fix_leave_requests_manager_policy.sql');
      return;
    }
    if (!data || data.length === 0) {
      setError('อัปเดตไม่สำเร็จ (ไม่มีสิทธิ์หรือไม่พบแถว) — ตรวจสอบว่าเข้าสู่ระบบด้วยอีเมลผู้จัดการลา (pink/koy/tonji@minddojo.me) และรัน policy ใน Supabase แล้ว');
      return;
    }

    // อัปเดต audit row ของคำขอยกเลิกที่กำลังรออนุมัติ (เก็บประวัติทุกครั้ง)
    if (isCancelFlow) {
      const auditStatus = action === 'approve' ? 'cancelled' : 'rejected';
      const auditDecision = action === 'approve' ? 'approve' : 'reject';

      const { data: auditRow, error: auditFetchErr } = await supabase
        .from('leave_cancel_audits')
        .select('id')
        .eq('leave_request_id', row.id)
        .eq('status', 'cancel_requested')
        .order('requested_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (auditFetchErr) {
        console.warn('[LeaveCancelAudit] fetch failed', { leave_request_id: row.id, error: auditFetchErr.message });
      }

      const auditId = auditRow?.id as string | undefined;
      if (auditId) {
        await supabase
          .from('leave_cancel_audits')
          .update({
            status: auditStatus,
            decided_by_email: user?.email ?? null,
            decided_at: new Date().toISOString(),
            decision: auditDecision,
          })
          .eq('id', auditId);
      } else {
        console.warn('[LeaveCancelAudit] no audit row found to update', { leave_request_id: row.id });
      }
    }

    // อนุมัติคำขอลา: ตัดวันลาจากคอลัมน์แบบ "วัน" (รองรับครึ่งวัน = 0.5)
    // CEO (gee/pink): ไม่หักโควตาลากิจ/พักร้อน
    const skipPersonalDeductForCeo =
      isUnlimitedLeaveEmail(row.user_email) &&
      (row.leave_type === 'personal_vacation' ||
        row.leave_type === 'personal' ||
        row.leave_type === 'vacation');
    if (
      !isCancelFlow &&
      action === 'approve' &&
      row.leave_type !== 'wfh' &&
      row.leave_type !== 'other' &&
      !skipPersonalDeductForCeo
    ) {
      const { days, hours } = getLeaveDaysAndHours(row);
      if (days > 0 || hours > 0) {
        const { data: userRow, error: userErr } = await supabase
          .from('admin_users')
          .select('leave_days_remaining, personal_remaining, sick_remaining, annual_remaining, unpaid_remaining')
          .ilike('email', row.user_email.trim().toLowerCase())
          .maybeSingle();
        if (!userErr && userRow) {
          const u = userRow as Record<string, number | null | undefined>;
          const usedDays = (days * 8 + hours) / 8;
          const dayKey =
            row.leave_type === 'personal_vacation'
              ? 'leave_days_remaining'
              : row.leave_type === 'sick'
                ? 'sick_remaining'
                : row.leave_type === 'unpaid'
                  ? 'unpaid_remaining'
                  : row.leave_type === 'vacation'
                    ? 'annual_remaining'
                    : 'personal_remaining';
          const currentDays = Number(u[dayKey] ?? (dayKey === 'leave_days_remaining' ? 10 : 0));
          const newDays = Math.max(0, Math.round((currentDays - usedDays) * 10) / 10);
          await updateAdminUserBalance(row.user_email, { [dayKey]: newDays } as Record<string, number>);
          pushDebugLog('info', '[LeaveAdminDecision] deduct day balance', {
            leave_request_id: row.id,
            user_email: row.user_email,
            dayKey,
            usedDays,
            currentDays,
            newDays,
          });
        } else {
          console.warn('[LeaveAdminDecision] deduct skipped (no admin_users row or userErr)', {
            leave_request_id: row.id,
            user_email: row.user_email,
            userErr: userErr?.message ?? null,
            at: new Date().toISOString(),
          });
          pushDebugLog('warn', '[LeaveAdminDecision] deduct skipped', {
            leave_request_id: row.id,
            user_email: row.user_email,
            userErr: userErr?.message ?? null,
          });
        }
      }
    }

    // อนุมัติยกเลิก: คืนวันลาตามจำนวนที่เคยใช้ (รองรับครึ่งวัน = 0.5)
    // CEO: ไม่คืนโควตาลากิจ/พักร้อน (เพราะไม่เคยหัก)
    if (
      isCancelFlow &&
      action === 'approve' &&
      row.leave_type !== 'wfh' &&
      row.leave_type !== 'other' &&
      !skipPersonalDeductForCeo
    ) {
      const { days, hours } = getLeaveDaysAndHours(row);
      if (days > 0 || hours > 0) {
        const { data: userRow, error: userErr } = await supabase
          .from('admin_users')
          .select('leave_days_remaining, personal_remaining, sick_remaining, annual_remaining, unpaid_remaining')
          .ilike('email', row.user_email.trim().toLowerCase())
          .maybeSingle();
        if (!userErr && userRow) {
          const u = userRow as Record<string, number | null | undefined>;
          const refundDays = (days * 8 + hours) / 8;
          const dayKey =
            row.leave_type === 'personal_vacation'
              ? 'leave_days_remaining'
              : row.leave_type === 'sick'
                ? 'sick_remaining'
                : row.leave_type === 'unpaid'
                  ? 'unpaid_remaining'
                  : row.leave_type === 'vacation'
                    ? 'annual_remaining'
                    : 'personal_remaining';
          const currentDays = Number(u[dayKey] ?? (dayKey === 'leave_days_remaining' ? 10 : 0));
          const newDays = Math.round((currentDays + refundDays) * 10) / 10;
          await updateAdminUserBalance(row.user_email, { [dayKey]: newDays } as Record<string, number>);
          pushDebugLog('info', '[LeaveAdminDecision] refund day balance', {
            leave_request_id: row.id,
            user_email: row.user_email,
            dayKey,
            refundDays,
            currentDays,
            newDays,
          });
        } else {
          console.warn('[LeaveAdminDecision] refund skipped (no admin_users row or userErr)', {
            leave_request_id: row.id,
            user_email: row.user_email,
            userErr: userErr?.message ?? null,
            at: new Date().toISOString(),
          });
          pushDebugLog('warn', '[LeaveAdminDecision] refund skipped', {
            leave_request_id: row.id,
            user_email: row.user_email,
            userErr: userErr?.message ?? null,
          });
        }
      }
    }

    console.log('[LeaveAdminDecision] done', {
      leave_request_id: row.id,
      prev_status: row.status,
      next_status: nextStatus,
      admin_email: user?.email ?? null,
      at: new Date().toISOString(),
    });
    pushDebugLog('info', '[LeaveAdminDecision] done', {
      leave_request_id: row.id,
      prev_status: row.status,
      next_status: nextStatus,
      admin_email: user?.email ?? null,
    });

    setPendingList((prev) => prev.filter((r) => r.id !== row.id));
    setApprovedSummaryRefreshKey((k) => k + 1);
  };

  if (user && !ADMIN_LEAVE_MANAGER_EMAILS.includes(user.email)) {
    return <Navigate to="/admin/leave" replace />;
  }

  return (
    <div className="min-h-full bg-transparent text-gray-900 flex flex-col">
      <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 px-4 sm:px-6 py-4 sm:py-6 border-b border-[#D6D4CC]">
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 min-w-0">
          <Link to="/admin/leave" className="flex items-center gap-2 sm:gap-3 shrink-0">
            <BrandLogo className="text-[22px] sm:text-[28px]" tone="dark" />
          </Link>
          <span className="hidden sm:inline text-gray-500">|</span>
          <span className="text-amber-700 font-semibold text-sm sm:text-base truncate">จัดการคำขอลา</span>
        </div>
        <Link
          to="/admin/leave"
          className="min-h-[44px] flex items-center justify-center px-4 py-3 rounded-xl font-medium bg-gray-100 text-gray-900 hover:bg-gray-200 border border-[#D6D4CC] w-full sm:w-auto text-center"
        >
          กลับหน้าระบบลา
        </Link>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <h2 className="text-xl font-bold text-gray-700">จัดการคำขอลา — อนุมัติ/ไม่อนุมัติ</h2>
        <p className="text-sm text-gray-500">หน้านี้เห็นได้เฉพาะผู้จัดการลา (pink, koy, tonji@minddojo.me)</p>

        {error && (
          <div className="rounded-xl bg-red-500/20 border border-red-500/40 text-red-600 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="min-h-[200px] rounded-xl bg-white border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-sm">
            กำลังโหลด...
          </div>
        ) : pendingList.length === 0 ? (
          <div className="min-h-[200px] rounded-xl bg-white border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-sm">
            ไม่มีคำขอลาที่รออนุมัติ/รออนุมัติยกเลิก
          </div>
        ) : (
          <>
          <p className="sm:hidden text-xs text-gray-500 mb-2">เลื่อนซ้าย-ขวาเพื่อดูตาราง</p>
          <div className="rounded-xl border border-[#D6D4CC] overflow-x-auto -mx-1 sm:mx-0">
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead>
                <tr className="border-b border-[#D6D4CC] bg-white">
                  <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">ผู้ลา</th>
                  <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">คำขอ</th>
                  <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">ประเภท</th>
                  <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">วันเริ่ม</th>
                  <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">วันสิ้นสุด</th>
                  <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">เหตุผล / ลาอื่น</th>
                  <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">แนบ</th>
                  <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700 text-right">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody>
                {pendingList.map((row) => (
                  <tr key={row.id} className="border-b border-gray-100 hover:bg-white">
                    <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">
                      {row.user_display_name || row.user_email}
                    </td>
                    <td className="px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">
                      <span className={row.status === 'cancel_requested' ? 'text-amber-700' : 'text-amber-700'}>
                        {row.status === 'cancel_requested' ? 'ขอยกเลิก' : 'ขอลา'}
                      </span>
                    </td>
                    <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">
                      {leaveTypeLabelForRow(row)}
                    </td>
                    <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">{formatThaiDate(row.start_date)}</td>
                    <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">{formatThaiDate(row.end_date)}</td>
                    <td
                      className="px-3 sm:px-4 py-2 sm:py-3 text-gray-400 text-xs max-w-[200px]"
                      title={(row.status === 'cancel_requested' ? row.cancel_reason : stripWfhSwapTag(row.reason)) || ''}
                    >
                      {row.other_leave_purpose ? (
                        <span className="block text-cyan-800 text-[11px] mb-0.5">ลาอื่น: {row.other_leave_purpose}</span>
                      ) : null}
                      <span className="truncate block">
                        {(row.status === 'cancel_requested' ? row.cancel_reason : stripWfhSwapTag(row.reason)) || '—'}
                      </span>
                    </td>
                    <td className="px-3 sm:px-4 py-2 sm:py-3 text-xs">
                      {row.attachment_url ? (
                        <a
                          href={row.attachment_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-yellow-700 hover:underline"
                        >
                          เปิดไฟล์
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-3 sm:px-4 py-2 sm:py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleStatus(row, 'approve')}
                          disabled={actionId === row.id}
                          className="min-h-[40px] min-w-[72px] px-3 py-2 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-500/30 border border-emerald-500/30 disabled:opacity-50 touch-manipulation"
                        >
                          {row.status === 'cancel_requested' ? 'อนุมัติยกเลิก' : 'อนุมัติ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatus(row, 'reject')}
                          disabled={actionId === row.id}
                          className="min-h-[40px] min-w-[72px] px-3 py-2 rounded-lg text-xs font-medium bg-red-500/20 text-red-600 hover:bg-red-500/30 border border-red-500/30 disabled:opacity-50 touch-manipulation"
                        >
                          {row.status === 'cancel_requested' ? 'ไม่อนุมัติยกเลิก' : 'ไม่อนุมัติ'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}

        <section className="rounded-2xl border border-[#D6D4CC] bg-white p-4 sm:p-6">
          <h3 className="font-bold text-gray-700 mb-1">สรุปการลา (รายคน)</h3>
          <p className="text-xs text-gray-500 mb-3">นับเฉพาะใบลาที่ `อนุมัติแล้ว` ภายในปีปัจจุบัน แยกตามประเภทการลา</p>

          {approvedSummaryLoading ? (
            <div className="min-h-[80px] rounded-xl bg-white border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-xs">
              กำลังโหลด...
            </div>
          ) : approvedSummaryError ? (
            <div className="min-h-[80px] rounded-xl bg-red-50 border border-red-500/20 flex items-center justify-center text-red-600 text-xs p-4 text-center">
              {approvedSummaryError}
            </div>
          ) : approvedSummaryRows.length === 0 ? (
            <div className="min-h-[80px] rounded-xl bg-white border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-xs p-4 text-center">
              ยังไม่มีข้อมูลใบลา approved
            </div>
          ) : (
            <div className="rounded-xl border border-[#D6D4CC] overflow-x-auto -mx-1 sm:mx-0">
              <table className="w-full text-left text-xs min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#D6D4CC] bg-white">
                    <th className="px-2 py-2 font-semibold text-gray-700">ผู้ลา</th>
                    {LEAVE_TYPES.map((t) => (
                      <th key={t.id} className="px-2 py-2 font-semibold text-gray-700">
                        {t.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {approvedSummaryRows.map((row) => (
                    <tr key={row.user_email} className="border-b border-gray-100 hover:bg-white">
                      <td className="px-2 py-2 text-gray-700 whitespace-nowrap">
                        {row.user_display_name || row.user_email}
                      </td>
                      {LEAVE_TYPES.map((t) => (
                        <td key={`${row.user_email}-${t.id}`} className="px-2 py-2 text-gray-400">
                          {row.totalsByType[t.id] != null && row.totalsByType[t.id] > 0
                            ? formatTotalHoursAsDaysHalves(row.totalsByType[t.id])
                            : '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#D6D4CC] bg-white p-4 sm:p-6">
          <h3 className="font-bold text-gray-700 mb-2">Leave Debug Logs</h3>
          <p className="text-xs text-gray-500 mb-3">แสดง log เฉพาะตอนแอดมินทำการอนุมัติ/ไม่อนุมัติ (ไม่ใช่ console)</p>
          <div className="max-h-64 overflow-auto rounded-xl bg-gray-100 border border-[#D6D4CC] p-3 font-mono text-[11px] text-gray-700 space-y-2">
            {debugLogs.length === 0 ? (
              <div className="text-gray-500">ยังไม่มี log</div>
            ) : (
              debugLogs.map((l, idx) => (
                <div key={`${l.at}-${idx}`} className="break-words whitespace-pre-wrap">
                  <span className={l.level === 'error' ? 'text-red-600' : l.level === 'warn' ? 'text-amber-700' : 'text-emerald-700'}>
                    [{l.level.toUpperCase()}]
                  </span>{' '}
                  {l.at} {l.text}
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminLeaveManagePage;
