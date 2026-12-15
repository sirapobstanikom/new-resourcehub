import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { logoutAdmin } from '../lib/auth';
import {
  LEAVE_DAY_PART_TIMES,
  type LeaveDayPart,
  countWeekdaysInRange,
  formatLeaveSlotLabel,
  isWeekendDate,
  requestedLeaveHoursEquivalent,
} from '../lib/leaveUnits';
import {
  formatWfhSwapReason,
  isAllowedWfhSwapTarget,
  isFridaySwappedAway,
  isWfhSwapRequest,
  pendingSwapFridayKeys,
  stripWfhSwapTag,
  swappedAwayFridayKeys,
  upcomingFridays,
  weekdayIndex,
  fridayKey,
} from '../lib/wfhFridaySwap';
import {
  FIXED_LEAVE_ENTITLEMENT,
  PERSONAL_VACATION_BY_TENURE,
  ackLeaveEntitlementMinYears,
  entitlementForTenureYears,
  entitledPersonalVacationDays,
  formatEntitlementForHireDate,
  formatEntitlementFromLeaveDays,
  formatYearsOfServiceLabel,
  getAckedLeaveEntitlementMinYears,
  isUnlimitedLeaveEmail,
  leaveEntitlementMilestoneDelta,
  shouldShowLeaveEntitlementMilestone,
  yearsOfService,
  type LeaveEntitlementMilestone,
} from '../lib/leaveEntitlement';
/** ตัวเลือกในฟอร์ม — ลากิจ+พักร้อนรวมเป็นกลุ่มเดียว */
const LEAVE_TYPES = [
  { id: 'personal_vacation', label: 'ลากิจ / ลาพักร้อน' },
  { id: 'sick', label: 'ลาป่วย' },
  { id: 'wfh', label: 'Work from Home' },
  { id: 'unpaid', label: 'ลาไม่รับเงินเดือน' },
  { id: 'other', label: 'ลาอื่นๆ' },
] as const;

const LEGACY_LEAVE_TYPE_LABELS: Record<string, string> = {
  personal: 'ลากิจ (ข้อมูลเก่า)',
  vacation: 'ลาพักร้อน (ข้อมูลเก่า)',
};

function resolveLeaveTypeLabel(id: string): string {
  return LEAVE_TYPES.find((t) => t.id === id)?.label ?? LEGACY_LEAVE_TYPE_LABELS[id] ?? id;
}

function leaveTypeLabelForRow(row: { leave_type: string; reason?: string | null }): string {
  if (isWfhSwapRequest(row)) return 'สลับวัน WFH';
  return resolveLeaveTypeLabel(row.leave_type);
}

function isSyntheticForcedWfhRow(row: { id: string }): boolean {
  return row.id.startsWith('forced-wfh-');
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
  approved_by_email: string | null;
  approved_at: string | null;
  created_at: string;
};

type LeaveCancelAuditRow = {
  id: string;
  leave_request_id: string;
  user_id?: string | null;
  user_email: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  start_time: string | null;
  end_time: string | null;
  cancel_reason: string | null;
  status: 'cancel_requested' | 'cancelled' | 'rejected';
  requested_at: string;
  decided_by_email: string | null;
  decided_at: string | null;
  decision: string | null;
};

function formatDayValue(days: number | null | undefined): string {
  const v = Number(days ?? 0);
  if (Number.isNaN(v)) return '0 วัน';
  return `${Number.isInteger(v) ? v : v.toFixed(1)} วัน`;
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

/** เวลาที่ยื่นคำขอลา (จาก created_at) แสดงเป็น 24 ชม. เช่น 13.00 */
function formatSubmittedAt(createdAt: string | null | undefined): string {
  if (!createdAt) return '—';
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hour12: false });
}

/** วันที่+เวลา แบบไทย 24 ชม. (ไม่มี AM/PM) */
function formatDateTime24(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const date = d.toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: '2-digit', month: '2-digit', year: 'numeric' });
  const time = d.toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hour12: false });
  return `${date} ${time}`;
}

const MAX_LEAVE_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const LEAVE_ATTACHMENT_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,application/pdf';

async function uploadLeaveAttachmentFile(userId: string, file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'bin';
  const safe = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const path = `${userId}/${safe}`;
  const { error } = await supabase.storage.from('leave-attachments').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;
  const { data } = supabase.storage.from('leave-attachments').getPublicUrl(path);
  return data.publicUrl;
}

async function notifyLeaveLine(payload: {
  event_type: 'leave_created' | 'leave_cancel_requested' | 'leave_cancelled';
  leave_id?: string | null;
  user_display_name?: string | null;
  user_email?: string | null;
  leave_type?: string | null;
  slot_label?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  reason?: string | null;
  cancel_reason?: string | null;
}): Promise<void> {
  try {
    const { error } = await supabase.functions.invoke('notify-leave-line', { body: payload });
    if (error) console.warn('[LeaveLineNotify] invoke error:', error.message);
  } catch (e) {
    console.warn('[LeaveLineNotify] unexpected error:', e);
  }
}

/** วันในสัปดาห์ (อาทิตย์–เสาร์) สำหรับหัวตาราง */
const WEEKDAY_LABELS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

/** คืน ISO date string (YYYY-MM-DD) สำหรับวันนั้นใน timezone Bangkok */
function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** ตรวจว่าช่วงลาทับกับวันนี้หรือไม่ (end_date เป็น inclusive) — เสาร์–อาทิตย์ไม่แสดงว่าใครลา */
function leaveOverlapsDay(row: LeaveRequestRow, dayKey: string): boolean {
  if (isWeekendDate(dayKey)) return false;
  const start = row.start_date;
  const end = row.end_date;
  if (!start) return false;
  return dayKey >= start && dayKey <= end;
}

/** สร้าง grid 42 ช่อง (6 สัปดาห์) สำหรับเดือนที่กำหนด */
function getMonthGrid(year: number, month: number): { date: Date; isCurrentMonth: boolean }[] {
  const first = new Date(year, month - 1, 1);
  const startSunday = new Date(first);
  startSunday.setDate(first.getDate() - first.getDay());
  const out: { date: Date; isCurrentMonth: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(startSunday);
    d.setDate(startSunday.getDate() + i);
    out.push({
      date: d,
      isCurrentMonth: d.getMonth() === month - 1,
    });
  }
  return out;
}

/** ตัดสัปดาห์ท้ายที่ไม่มีวันในเดือนนี้ออก เพื่อให้ปฏิทินเตี้ยลง */
function getVisibleMonthGrid(year: number, month: number): { date: Date; isCurrentMonth: boolean }[] {
  const cells = getMonthGrid(year, month);
  let weeks = 6;
  for (let w = 5; w >= 4; w--) {
    const week = cells.slice(w * 7, w * 7 + 7);
    if (week.every((c) => !c.isCurrentMonth)) weeks = w;
    else break;
  }
  return cells.slice(0, weeks * 7);
}

function shortLeaveName(row: LeaveRequestRow): string {
  const raw = (row.user_display_name || row.user_email || '—').trim();
  const first = raw.split(/\s+/)[0] || raw;
  return first.length > 10 ? `${first.slice(0, 9)}…` : first;
}

const ADMIN_LEAVE_MANAGER_EMAILS = ['pink@minddojo.me', 'koy@minddojo.me', 'tonji@minddojo.me'];
const FORCED_MONTHLY_WFH_EMAILS = ['nahm@minddojo.me'];
/** ใบลาที่บันทึก/อนุมัติโดยระบบ — ไม่แสดงในรายการลาที่อนุมัติแล้วของทุกคน */
const SYSTEM_LEAVE_APPROVER_EMAIL = 'system@minddojo.me';

const THAI_MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const PUBLIC_HOLIDAYS_RLS_SQL = `-- Run in Supabase SQL Editor
grant select on table public.public_holidays to anon, authenticated;

alter table public.public_holidays enable row level security;

drop policy if exists "public_holidays_select_policy" on public.public_holidays;
create policy "public_holidays_select_policy"
on public.public_holidays
for select
to anon, authenticated
using (true);`;

type PublicHoliday = { id: number; month: number; day: number; name: string | null };

function buildCompactPageItems(totalPages: number, currentPage: number): Array<number | '...'> {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set<number>([1, 2, totalPages - 1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const sorted = Array.from(pages).filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out: Array<number | '...'> = [];
  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    if (i > 0 && p - sorted[i - 1] > 1) out.push('...');
    out.push(p);
  }
  return out;
}

function allFridaysOfMonth(year: number, monthOneBased: number): string[] {
  const fridays: string[] = [];
  const d = new Date(year, monthOneBased - 1, 1);
  while (d.getMonth() === monthOneBased - 1) {
    if (d.getDay() === 5) {
      fridays.push(toDateKey(d));
    }
    d.setDate(d.getDate() + 1);
  }
  return fridays;
}

function buildForcedMonthlyWfhRows(year: number): LeaveRequestRow[] {
  const rows: LeaveRequestRow[] = [];
  for (const email of FORCED_MONTHLY_WFH_EMAILS) {
    for (let month = 1; month <= 12; month++) {
      const fridayKeys = allFridaysOfMonth(year, month);
      for (const dateKey of fridayKeys) {
        rows.push({
          id: `forced-wfh-${email}-${dateKey}`,
          user_email: email,
          user_display_name: email.split('@')[0],
          leave_type: 'wfh',
          start_date: dateKey,
          end_date: dateKey,
          start_time: '09:00:00',
          end_time: '17:00:00',
          reason: 'WFH ทุกวันศุกร์ (ตั้งค่าโดยแอดมิน)',
          status: 'approved',
          approved_by_email: SYSTEM_LEAVE_APPROVER_EMAIL,
          approved_at: `${dateKey}T02:00:00.000Z`,
          created_at: `${dateKey}T01:00:00.000Z`,
        });
      }
    }
  }
  return rows;
}

const AdminLeavePage: React.FC = () => {
  const { user } = useAuth();
  const handleAdminLogout = async () => {
    logoutAdmin();
    await supabase.auth.signOut();
    window.location.href = '/admin/login';
  };
  const [publicHolidays, setPublicHolidays] = useState<PublicHoliday[]>([]);
  const [publicHolidaysLoading, setPublicHolidaysLoading] = useState(true);
  const [publicHolidaysError, setPublicHolidaysError] = useState<string | null>(null);
  const [holidaysOpen, setHolidaysOpen] = useState(false);
  const [myLeaveListOpen, setMyLeaveListOpen] = useState(false);
  const [approvedListOpen, setApprovedListOpen] = useState(false);
  const [cancelListOpen, setCancelListOpen] = useState(false);
  const [leaveType, setLeaveType] = useState<string>(LEAVE_TYPES[0].id);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [leaveDayPart, setLeaveDayPart] = useState<LeaveDayPart>('full');
  const [startTime, setStartTime] = useState(LEAVE_DAY_PART_TIMES.full.start);
  const [endTime, setEndTime] = useState(LEAVE_DAY_PART_TIMES.full.end);
  const [reason, setReason] = useState('');
  const [otherLeavePurpose, setOtherLeavePurpose] = useState('');
  const [sickAttachment, setSickAttachment] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [leaveList, setLeaveList] = useState<LeaveRequestRow[]>([]);
  const [leaveListLoading, setLeaveListLoading] = useState(true);
  const [leaveListError, setLeaveListError] = useState<string | null>(null);
  const [approvedLeaves, setApprovedLeaves] = useState<LeaveRequestRow[]>([]);
  const [calendarViewDate, setCalendarViewDate] = useState<Date>(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequestRow | null>(null);
  const [selectedDayLeaves, setSelectedDayLeaves] = useState<LeaveRequestRow[] | null>(null);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const [myLeaveList, setMyLeaveList] = useState<LeaveRequestRow[]>([]);
  const [myLeaveListLoading, setMyLeaveListLoading] = useState(false);
  const [leaveBalance, setLeaveBalance] = useState<{
    leave_days_remaining: number;
    personal_remaining: number;
    sick_remaining: number;
    annual_remaining: number;
    unpaid_remaining: number;
  } | null>(null);
  const [myHireDate, setMyHireDate] = useState<string | null>(null);
  const [entitlementMilestonePopup, setEntitlementMilestonePopup] =
    useState<LeaveEntitlementMilestone | null>(null);
  const entitlementMilestoneApplyingRef = React.useRef(false);
  type StaffLeaveBalanceRow = {
    email: string;
    username: string | null;
    full_name: string | null;
    department: string | null;
    position: string | null;
    hire_date: string | null;
    leave_days_remaining: number;
    leave_days_used: number;
    leave_days_total: number;
    sick_remaining: number;
    unpaid_remaining: number;
  };
  const [staffBalances, setStaffBalances] = useState<StaffLeaveBalanceRow[]>([]);
  const [staffBalancesLoading, setStaffBalancesLoading] = useState(false);
  const [staffBalancesError, setStaffBalancesError] = useState<string | null>(null);
  const [hasHireDateColumn, setHasHireDateColumn] = useState(false);
  const [staffBalancesOpen, setStaffBalancesOpen] = useState(true);
  const [myLeaveDaysUsed, setMyLeaveDaysUsed] = useState(0);
  const [wfhUsedThisMonth, setWfhUsedThisMonth] = useState<boolean>(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [debugLogs, setDebugLogs] = useState<
    Array<{ at: string; level: 'info' | 'warn' | 'error'; text: string }>
  >([]);
  const APPROVED_ROWS_PER_PAGE = 5;
  const CANCEL_ROWS_PER_PAGE = 5;
  const [approvedPage, setApprovedPage] = useState(1);
  const [approvedRows, setApprovedRows] = useState<LeaveRequestRow[]>([]);
  const [approvedTotal, setApprovedTotal] = useState(0);
  const [approvedLoading, setApprovedLoading] = useState(false);
  const [approvedError, setApprovedError] = useState<string | null>(null);
  const [cancelAuditsPage, setCancelAuditsPage] = useState(1);
  const [cancelAuditsTotal, setCancelAuditsTotal] = useState(0);

  const [cancelAudits, setCancelAudits] = useState<LeaveCancelAuditRow[]>([]);
  const [cancelAuditsLoading, setCancelAuditsLoading] = useState(false);
  const [cancelAuditsError, setCancelAuditsError] = useState<string | null>(null);
  const [cancelAuditsRefreshKey, setCancelAuditsRefreshKey] = useState(0);
  const isForcedMonthlyWfhUser = user?.email != null && FORCED_MONTHLY_WFH_EMAILS.includes(user.email.toLowerCase());
  const [swapFromFriday, setSwapFromFriday] = useState('');
  const [swapToDate, setSwapToDate] = useState('');
  const [swapNote, setSwapNote] = useState('');
  const [swapError, setSwapError] = useState<string | null>(null);
  const [swapLoading, setSwapLoading] = useState(false);
  const [swapSubmitted, setSwapSubmitted] = useState(false);

  const pushDebugLog = (level: 'info' | 'warn' | 'error', label: string, details: Record<string, unknown>) => {
    const text = `${label} ${JSON.stringify(details)}`;
    setDebugLogs((prev) => {
      const next = [...prev, { at: new Date().toISOString(), level, text }];
      return next.length > 200 ? next.slice(next.length - 200) : next;
    });
  };

  // รวมยอดคงเหลือในรูป "ชั่วโมงเทียบเท่า" โดย 1 วัน = 8 ชั่วโมง
  // เพื่อให้กรณีเดิมที่ระบบเก็บ days+hours สามารถตัดสินว่า "คงเหลือ 0" ได้ตรงกันทั้ง UI และ logic
  const isCeoUnlimitedLeave = isUnlimitedLeaveEmail(user?.email);

  const getLeaveRemainingHoursEquivalent = (leaveTypeId: string): number => {
    if (!leaveBalance) return 0;
    // CEO: ลากิจ/พักร้อน (และประเภทเก่า personal/vacation) ไม่จำกัด
    if (
      isCeoUnlimitedLeave &&
      (leaveTypeId === 'personal_vacation' || leaveTypeId === 'personal' || leaveTypeId === 'vacation')
    ) {
      return 999999;
    }
    switch (leaveTypeId) {
      case 'personal_vacation':
        return (leaveBalance.leave_days_remaining ?? 0) * 8;
      case 'other':
        return 999999;
      case 'personal':
        return (leaveBalance.personal_remaining ?? 0) * 8;
      case 'sick':
        return (leaveBalance.sick_remaining ?? 0) * 8;
      case 'vacation':
        return (leaveBalance.annual_remaining ?? 0) * 8;
      case 'unpaid':
        return (leaveBalance.unpaid_remaining ?? 0) * 8;
      case 'wfh':
        if (isForcedMonthlyWfhUser) return 0;
        // UI เดิมผูกกับ "เดือนปัจจุบัน" เท่านั้น
        // เพื่อให้เลือก WFH ใน "เดือนใหม่" ได้ แม้เดือนปัจจุบันจะใช้ครบแล้ว
        // (คำขอจะถูกตรวจซ้ำอีกครั้งตอน submit ด้วย)
        if (!wfhUsedThisMonth) return 8;
        if (!startDate) return 0;
        // compare YYYY-MM
        return startDate.slice(0, 7) === today.slice(0, 7) ? 0 : 8; // WFH 1 วัน/เดือน = 8 ชั่วโมง
      default:
        return 0;
    }
  };

  // ถ้าประเภทที่เลือกอยู่ "คงเหลือ 0" แล้ว ให้สลับไปประเภทอื่นอัตโนมัติ
  useEffect(() => {
    if (!leaveBalance) return;
    const currentRemaining = getLeaveRemainingHoursEquivalent(leaveType);
    if (currentRemaining > 0) return;
    const firstAvailable = LEAVE_TYPES.map((t) => t.id).find((id) => getLeaveRemainingHoursEquivalent(id) > 0);
    if (firstAvailable) setLeaveType(firstAvailable);
  }, [leaveBalance, wfhUsedThisMonth, isForcedMonthlyWfhUser]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentYear = new Date().getFullYear();
  const now = new Date();
  const thisMonthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const thisMonthEnd = `${lastDayOfMonth.getFullYear()}-${String(lastDayOfMonth.getMonth() + 1).padStart(2, '0')}-${String(lastDayOfMonth.getDate()).padStart(2, '0')}`;
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLeaveListLoading(false);
      setLeaveListError(null);
      return;
    }
    setLeaveListError(null);
    supabase
      .from('leave_requests')
      .select('id, user_email, user_display_name, leave_type, start_date, end_date, start_time, end_time, reason, attachment_url, other_leave_purpose, cancel_reason, cancel_decided_by_email, cancel_decided_at, cancel_decision, status, approved_by_email, approved_at, created_at')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data, error }) => {
        setLeaveListLoading(false);
        if (error) {
          setLeaveListError(error.message);
          setLeaveList([]);
          return;
        }
        setLeaveList((data as LeaveRequestRow[]) ?? []);
      });
  }, [submitted]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setPublicHolidaysLoading(false);
      return;
    }
    const loadPublicHolidays = async () => {
      setPublicHolidaysLoading(true);
      setPublicHolidaysError(null);

      const runQuery = async (tableName: 'public_holidays' | 'public_holiday') =>
        supabase.from(tableName).select('id, month, day, name').order('month').order('day');

      let result = await runQuery('public_holidays');
      if (result.error && /does not exist|could not find the table/i.test(result.error.message || '')) {
        result = await runQuery('public_holiday');
      }

      if (result.error) {
        setPublicHolidays([]);
        setPublicHolidaysError(
          /row-level security|permission denied|new row violates row-level security|not allowed/i.test(result.error.message || '')
            ? `ไม่มีสิทธิ์อ่านตารางวันหยุด (RLS)\n${PUBLIC_HOLIDAYS_RLS_SQL}`
            : `โหลดวันหยุดไม่สำเร็จ: ${result.error.message}`
        );
      } else {
        setPublicHolidays((result.data as PublicHoliday[]) ?? []);
      }
      setPublicHolidaysLoading(false);
    };
    void loadPublicHolidays();
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !user?.id) return;
    setMyLeaveListLoading(true);
    supabase
      .from('leave_requests')
      .select('id, user_email, user_display_name, leave_type, start_date, end_date, start_time, end_time, reason, attachment_url, other_leave_purpose, cancel_reason, cancel_decided_by_email, cancel_decided_at, cancel_decision, status, approved_by_email, approved_at, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        setMyLeaveListLoading(false);
        if (error) return;
        const dbRows = (data as LeaveRequestRow[]) ?? [];
        if (!isForcedMonthlyWfhUser || !user?.email) {
          setMyLeaveList(dbRows);
          return;
        }
        const year = new Date().getFullYear();
        const away = swappedAwayFridayKeys(dbRows);
        const forcedRows = buildForcedMonthlyWfhRows(year)
          .filter((r) => r.user_email === user.email?.toLowerCase())
          .filter((r) => !isFridaySwappedAway(away, r.user_email, r.start_date));
        const rowKey = (r: LeaveRequestRow) => `${r.leave_type}-${r.start_date}-${r.end_date}`;
        const existingKeys = new Set(dbRows.map(rowKey));
        const merged = [...dbRows, ...forcedRows.filter((r) => !existingKeys.has(rowKey(r)))];
        merged.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
        setMyLeaveList(merged);
      });
  }, [user?.id, user?.email, submitted, isForcedMonthlyWfhUser]);

  // โหลดประวัติคำขอยกเลิก (ทุกครั้ง/ทุกคน) จาก audit table
  const fetchCancelAudits = async (page: number = cancelAuditsPage) => {
    if (!isSupabaseConfigured) return;
    setCancelAuditsLoading(true);
    setCancelAuditsError(null);
    const from = (page - 1) * CANCEL_ROWS_PER_PAGE;
    const to = from + CANCEL_ROWS_PER_PAGE - 1;
    const { data, error, count } = await supabase
      .from('leave_cancel_audits')
      .select('id, leave_request_id, user_id, user_email, leave_type, start_date, end_date, start_time, end_time, cancel_reason, status, requested_at, decided_by_email, decided_at, decision', { count: 'exact' })
      .order('requested_at', { ascending: false })
      .range(from, to);
    setCancelAuditsLoading(false);
    if (error) {
      setCancelAuditsError(error.message);
      return;
    }
    setCancelAudits((data as LeaveCancelAuditRow[]) ?? []);
    setCancelAuditsTotal(count ?? 0);
  };

  useEffect(() => {
    fetchCancelAudits(cancelAuditsPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSupabaseConfigured, cancelAuditsRefreshKey, cancelAuditsPage]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    setApprovedLoading(true);
    setApprovedError(null);
    supabase
      .from('leave_requests')
      .select('id, user_email, user_display_name, leave_type, start_date, end_date, start_time, end_time, reason, attachment_url, other_leave_purpose, status, approved_by_email, approved_at, created_at')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .then(({ data, error, count }) => {
        setApprovedLoading(false);
        if (error) {
          setApprovedError(error.message);
          return;
        }
        const dbRows = (data as LeaveRequestRow[]) ?? [];
        const systemApprover = SYSTEM_LEAVE_APPROVER_EMAIL.toLowerCase();
        const visibleRows = dbRows.filter(
          (r) => (r.approved_by_email ?? '').toLowerCase() !== systemApprover
        );
        const sorted = [...visibleRows].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

        const from = (approvedPage - 1) * APPROVED_ROWS_PER_PAGE;
        const to = from + APPROVED_ROWS_PER_PAGE;
        setApprovedRows(sorted.slice(from, to));
        setApprovedTotal(sorted.length);
      });
  }, [isSupabaseConfigured, approvedPage, submitted, leaveList.length]);

  useEffect(() => {
    setCancelAuditsPage(1);
  }, [cancelAuditsRefreshKey]);

  // (ส่วนการรีเฟรช/แสดงรายการยกเลิกย้ายไปใช้ audit table แล้ว)

  useEffect(() => {
    if (!isSupabaseConfigured || !user?.email) return;
    const loadMine = async () => {
      const base =
        'leave_days_remaining, personal_remaining, sick_remaining, annual_remaining, unpaid_remaining';
      let { data, error } = await supabase
        .from('admin_users')
        .select(`${base}, hire_date`)
        .ilike('email', user.email.trim())
        .maybeSingle();
      if (error && /hire_date/i.test(error.message)) {
        ({ data, error } = await supabase
          .from('admin_users')
          .select(base)
          .ilike('email', user.email.trim())
          .maybeSingle());
      }
      if (data) {
        const d = data as {
          leave_days_remaining?: number;
          personal_remaining?: number;
          sick_remaining?: number;
          annual_remaining?: number;
          unpaid_remaining?: number;
          hire_date?: string | null;
        };
        setLeaveBalance({
          leave_days_remaining: d.leave_days_remaining ?? 10,
          personal_remaining: d.personal_remaining ?? 15,
          sick_remaining: d.sick_remaining ?? 30,
          annual_remaining: d.annual_remaining ?? 6,
          unpaid_remaining: d.unpaid_remaining ?? 0,
        });
        setMyHireDate(d.hire_date ?? null);
      } else {
        setLeaveBalance({
          leave_days_remaining: 10,
          personal_remaining: 15,
          sick_remaining: 30,
          annual_remaining: 6,
          unpaid_remaining: 0,
        });
        setMyHireDate(null);
      }
    };
    void loadMine();
  }, [user?.email]);

  // รีเซ็ตโควตาอัตโนมัติเมื่อข้ามปี (1 ม.ค.) — ปีแรกแค่ init ไม่ตัดของเดิมที่เกิน
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void supabase.rpc('ensure_annual_leave_reset').then(({ error }) => {
      if (error && !/could not find|does not exist|schema cache/i.test(error.message)) {
        console.warn('[leave] ensure_annual_leave_reset:', error.message);
      }
    });
  }, []);

  // ครบสิทธิ์ตามอายุงาน → บวกวันลาคงเหลือทันที (RPC) + ป๊อปอัปครั้งเดียวต่อขั้น
  useEffect(() => {
    if (!isSupabaseConfigured || !user?.email) return;
    if (isUnlimitedLeaveEmail(user.email)) return;
    if (entitlementMilestoneApplyingRef.current) return;
    entitlementMilestoneApplyingRef.current = true;

    let cancelled = false;
    let settled = false;
    const email = user.email.trim().toLowerCase();

    const applyLocalFallback = async () => {
      if (myHireDate == null) {
        entitlementMilestoneApplyingRef.current = false;
        return;
      }
      const milestone = shouldShowLeaveEntitlementMilestone(email, myHireDate);
      if (!milestone) return;
      const acked = getAckedLeaveEntitlementMinYears(email);
      const daysAdded = leaveEntitlementMilestoneDelta(milestone, acked);
      if (daysAdded > 0) {
        const { data, error: readErr } = await supabase
          .from('admin_users')
          .select('leave_days_remaining')
          .ilike('email', email)
          .maybeSingle();
        if (readErr || !data) {
          entitlementMilestoneApplyingRef.current = false;
          return;
        }
        const current = Number(
          (data as { leave_days_remaining?: number | null }).leave_days_remaining ?? 0,
        );
        const newDays = Math.round((current + daysAdded) * 10) / 10;
        const { error: updErr } = await supabase
          .from('admin_users')
          .update({ leave_days_remaining: newDays })
          .ilike('email', email);
        if (updErr) {
          console.warn('[leave] tenure bump fallback failed:', updErr.message);
          entitlementMilestoneApplyingRef.current = false;
          return;
        }
        if (!cancelled) {
          setLeaveBalance((prev) =>
            prev ? { ...prev, leave_days_remaining: newDays } : prev,
          );
        }
      }
      ackLeaveEntitlementMinYears(email, milestone.minYears);
      if (!cancelled) setEntitlementMilestonePopup({ ...milestone, daysAdded });
    };

    const run = async () => {
      const { data, error } = await supabase.rpc('ensure_tenure_leave_entitlement_bump');
      if (cancelled) return;
      settled = true;

      if (error) {
        if (/could not find|does not exist|schema cache/i.test(error.message)) {
          await applyLocalFallback();
          return;
        }
        console.warn('[leave] ensure_tenure_leave_entitlement_bump:', error.message);
        entitlementMilestoneApplyingRef.current = false;
        return;
      }

      const payload = data as {
        bumped?: Array<{
          email?: string;
          min_years?: number;
          days_added?: number;
          previous_days?: number;
          personal_vacation_days?: number;
          new_remaining?: number;
        }>;
      } | null;
      const mine = (payload?.bumped ?? []).find(
        (b) => String(b.email ?? '').trim().toLowerCase() === email,
      );
      if (!mine) return;

      const minYears = Number(mine.min_years ?? 0);
      const daysAdded = Number(mine.days_added ?? 0);
      const newRemaining = Number(mine.new_remaining);
      const tier = entitlementForTenureYears(minYears);

      if (Number.isFinite(newRemaining)) {
        setLeaveBalance((prev) =>
          prev ? { ...prev, leave_days_remaining: newRemaining } : prev,
        );
        setStaffBalances((prev) =>
          prev.map((row) =>
            row.email.trim().toLowerCase() === email
              ? {
                  ...row,
                  leave_days_remaining: newRemaining,
                  leave_days_total:
                    Math.round((newRemaining + row.leave_days_used) * 10) / 10,
                }
              : row,
          ),
        );
      }

      ackLeaveEntitlementMinYears(email, minYears);
      setEntitlementMilestonePopup({
        minYears,
        personalVacationDays: Number(
          mine.personal_vacation_days ?? tier.personalVacationDays,
        ),
        previousDays: Number(mine.previous_days ?? 0),
        label: tier.label,
        daysAdded,
      });
    };

    void run();
    return () => {
      cancelled = true;
      if (!settled) entitlementMilestoneApplyingRef.current = false;
    };
  }, [user?.email, myHireDate]);

  const dismissEntitlementMilestonePopup = () => {
    setEntitlementMilestonePopup(null);
  };

  // โหลดวันลาคงเหลือ + ที่ใช้ไป (เฉพาะลากิจ/พักร้อน) — สิทธิ์ = คงเหลือ + ใช้ไป (ไม่นับซ้ำ)
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    // เฉพาะลากิจ / พักร้อน เท่านั้น — ไม่นับ sick / wfh / unpaid / other
    const PERSONAL_LEAVE_TYPES = new Set(['personal_vacation', 'personal', 'vacation']);
    const roundDays = (n: number) => Math.round(Math.max(0, n) * 10) / 10;
    const year = new Date().getFullYear();
    const yearStart = `${year}-01-01`;
    const yearEnd = `${year}-12-31`;

    const run = async () => {
      setStaffBalancesLoading(true);
      setStaffBalancesError(null);
      const baseSelect =
        'email, username, full_name, department, leave_days_remaining, sick_remaining, unpaid_remaining';
      let withHire = true;
      let withPosition = true;
      let selectCols = `${baseSelect}, hire_date, position`;
      let { data, error } = await supabase
        .from('admin_users')
        .select(selectCols)
        .order('full_name', { ascending: true });
      if (error && /position/i.test(error.message)) {
        withPosition = false;
        selectCols = `${baseSelect}, hire_date`;
        ({ data, error } = await supabase
          .from('admin_users')
          .select(selectCols)
          .order('full_name', { ascending: true }));
      }
      if (error && /hire_date/i.test(error.message)) {
        withHire = false;
        selectCols = withPosition ? `${baseSelect}, position` : baseSelect;
        ({ data, error } = await supabase.from('admin_users').select(selectCols).order('full_name', { ascending: true }));
      }
      if (error) {
        setStaffBalancesLoading(false);
        setStaffBalancesError(error.message);
        setStaffBalances([]);
        setHasHireDateColumn(false);
        return;
      }
      setHasHireDateColumn(withHire);

      // ดึงใบลาครั้งเดียว แล้ว dedupe ด้วย id — กันนับซ้ำจากหลายแหล่ง
      const { data: usedRows, error: usedErr } = await supabase
        .from('leave_requests')
        .select('id, user_email, leave_type, start_date, end_date, start_time, end_time, status')
        .eq('status', 'approved')
        .limit(5000);

      type UsedRow = {
        id?: string;
        user_email?: string | null;
        leave_type?: string | null;
        status?: string | null;
        start_date?: string | null;
        end_date?: string | null;
        start_time?: string | null;
        end_time?: string | null;
      };

      const seenIds = new Set<string>();
      const usedHoursByEmail = new Map<string, number>();

      const consider = (r: UsedRow) => {
        if ((r.status || '').toLowerCase() !== 'approved') return;
        if (!PERSONAL_LEAVE_TYPES.has(String(r.leave_type || ''))) return;
        const start = String(r.start_date || '').slice(0, 10);
        const end = String(r.end_date || '').slice(0, 10);
        if (!start || !end) return;
        if (end < yearStart || start > yearEnd) return;
        const dedupeKey =
          r.id != null && String(r.id)
            ? `id:${r.id}`
            : `k:${String(r.user_email || '').trim().toLowerCase()}|${r.leave_type}|${start}|${end}|${r.start_time || ''}|${r.end_time || ''}`;
        if (seenIds.has(dedupeKey)) return;
        seenIds.add(dedupeKey);
        const email = String(r.user_email || '')
          .trim()
          .toLowerCase();
        if (!email) return;
        const hours = requestedLeaveHoursEquivalent(start, end, r.start_time, r.end_time);
        if (hours <= 0) return;
        usedHoursByEmail.set(email, (usedHoursByEmail.get(email) ?? 0) + hours);
      };

      if (!usedErr && usedRows) {
        for (const r of usedRows as UsedRow[]) consider(r);
      } else {
        // fallback ถ้า query หลักไม่ได้ — ใช้รายการบนหน้า แต่ยัง dedupe
        for (const r of [...leaveList, ...approvedLeaves, ...myLeaveList] as UsedRow[]) consider(r);
      }

      const parseRemaining = (raw: unknown): number => {
        if (raw == null || raw === '') return 10;
        const n = Number(raw);
        return Number.isFinite(n) ? n : 10;
      };

      const normalizeStaffEmail = (rawEmail: string, username: string | null): string => {
        const e = rawEmail.trim().toLowerCase();
        const u = (username || '').trim().toLowerCase();
        // แถวเก่าที่เก็บแค่ชื่อสั้น → แสดง/รวมเป็นเมลเต็ม (ไม่สร้างแถวใหม่)
        if (e === 'arm' || (u === 'arm' && !e.includes('@'))) return 'arm@minddojo.me';
        if (e === 'ink' || (u === 'ink' && !e.includes('@'))) return 'ink@minddojo.me';
        return rawEmail.trim();
      };

      const rows = ((data ?? []) as Array<Record<string, unknown>>)
        .map((d) => {
          const username = (d.username as string | null) ?? null;
          const email = normalizeStaffEmail(String(d.email ?? ''), username);
          const emailKey = email.trim().toLowerCase();
          // คงเหลือเฉพาะโควตาลากิจ/พักร้อน (leave_days_remaining) — ไม่รวมป่วย/WFH/ไม่รับเงิน
          const remaining = parseRemaining(d.leave_days_remaining);
          const usedDays = roundDays((usedHoursByEmail.get(emailKey) ?? 0) / 8);
          return {
            email,
            username,
            full_name: (d.full_name as string | null) ?? null,
            department: (d.department as string | null) ?? null,
            position: withPosition ? ((d.position as string | null) ?? null) : null,
            hire_date: withHire ? ((d.hire_date as string | null) ?? null) : null,
            leave_days_remaining: remaining,
            leave_days_used: usedDays,
            leave_days_total: roundDays(remaining + usedDays),
            sick_remaining: Number(d.sick_remaining ?? 30),
            unpaid_remaining: Number(d.unpaid_remaining ?? 0),
          };
        })
        .filter((r) => r.email.includes('@'));
      // อีเมลซ้ำเหลือแถวเดียว (เก็บแถวแรกที่มี hire_date ก่อน)
      const byEmail = new Map<string, (typeof rows)[number]>();
      for (const r of rows) {
        const key = r.email.trim().toLowerCase();
        const prev = byEmail.get(key);
        if (!prev || (!prev.hire_date && r.hire_date)) byEmail.set(key, r);
      }
      const uniqueRows = [...byEmail.values()];
      // เรียงตามอายุงานมาก → น้อย (ไม่มีวันเริ่มงานไปท้าย)
      uniqueRows.sort((a, b) => {
        const ya = yearsOfService(a.hire_date);
        const yb = yearsOfService(b.hire_date);
        if (ya == null && yb == null) {
          return a.email.localeCompare(b.email, 'th');
        }
        if (ya == null) return 1;
        if (yb == null) return -1;
        if (yb !== ya) return yb - ya;
        return a.email.localeCompare(b.email, 'th');
      });
      setStaffBalances(uniqueRows);

      if (user?.email) {
        const meKey = user.email.trim().toLowerCase();
        const me = uniqueRows.find((r) => r.email.trim().toLowerCase() === meKey);
        setMyLeaveDaysUsed(me?.leave_days_used ?? 0);
      }
      setStaffBalancesLoading(false);
    };
    void run();
  }, [submitted, leaveList, approvedLeaves, myLeaveList, user?.email]);

  useEffect(() => {
    if (leaveType !== 'sick') setSickAttachment(null);
  }, [leaveType]);

  useEffect(() => {
    if (startDate && endDate && startDate === endDate) {
      const { start, end } = LEAVE_DAY_PART_TIMES[leaveDayPart];
      setStartTime(start);
      setEndTime(end);
    }
  }, [leaveDayPart, startDate, endDate]);

  useEffect(() => {
    if (leaveType !== 'wfh') return;
    setLeaveDayPart('full');
    setStartTime(LEAVE_DAY_PART_TIMES.full.start);
    setEndTime(LEAVE_DAY_PART_TIMES.full.end);
  }, [leaveType]);

  useEffect(() => {
    if (!isSupabaseConfigured || !user?.id) return;
    supabase
      .from('leave_requests')
      .select('id')
      .eq('user_id', user.id)
      .eq('leave_type', 'wfh')
      .eq('status', 'approved')
      .gte('end_date', thisMonthStart)
      .lte('start_date', thisMonthEnd)
      .then(({ data }) => {
        setWfhUsedThisMonth((data?.length ?? 0) > 0);
      });
  }, [user?.id, thisMonthStart, thisMonthEnd]);

  useEffect(() => {
    if (!user?.email) return;
    if (FORCED_MONTHLY_WFH_EMAILS.includes(user.email.toLowerCase())) {
      setWfhUsedThisMonth(true);
    }
  }, [user?.email]);

  useEffect(() => {
    if (leaveType !== 'sick' && startDate && startDate < today) {
      setStartDate(today);
      setEndDate(today);
    }
  }, [leaveType, today]);

  const monthStart = `${calendarViewDate.getFullYear()}-${String(calendarViewDate.getMonth() + 1).padStart(2, '0')}-01`;
  const lastDay = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 0);
  const monthEnd = `${lastDay.getFullYear()}-${String(lastDay.getMonth() + 1).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`;

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from('leave_requests')
      .select('id, user_email, user_display_name, leave_type, start_date, end_date, start_time, end_time, reason, attachment_url, other_leave_purpose, status, approved_by_email, approved_at, created_at')
      .eq('status', 'approved')
      .lte('start_date', monthEnd)
      .gte('end_date', monthStart)
      .order('start_date', { ascending: true })
      .then(async ({ data, error }) => {
        if (error) return;
        const dbRows = (data as LeaveRequestRow[]) ?? [];
        const year = calendarViewDate.getFullYear();
        const { data: swapSource } = await supabase
          .from('leave_requests')
          .select('user_email, leave_type, status, reason')
          .in('user_email', FORCED_MONTHLY_WFH_EMAILS)
          .eq('leave_type', 'wfh')
          .in('status', ['approved', 'cancel_requested']);
        const away = swappedAwayFridayKeys((swapSource as LeaveRequestRow[]) ?? []);
        const forcedRows = buildForcedMonthlyWfhRows(year).filter(
          (r) => !isFridaySwappedAway(away, r.user_email, r.start_date)
        );
        const rowKey = (r: LeaveRequestRow) => `${r.user_email}-${r.leave_type}-${r.start_date}-${r.end_date}`;
        const existingKeys = new Set(dbRows.map(rowKey));
        const merged = [...dbRows, ...forcedRows.filter((r) => !existingKeys.has(rowKey(r)))];
        setApprovedLeaves(merged);
      });
  }, [monthStart, monthEnd, submitted]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!user?.id || !user?.email) {
      setSubmitError('กรุณาเข้าสู่ระบบใหม่');
      return;
    }
    if (!isSupabaseConfigured) {
      setSubmitError('ยังไม่ได้ตั้งค่า Supabase');
      return;
    }
    if (!leaveBalance) {
      setSubmitError('กำลังโหลดข้อมูลคงเหลือ กรุณาลองใหม่อีกครั้ง');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    if (leaveType !== 'sick' && (startDate < today || endDate < today)) {
      setSubmitError('เฉพาะลาป่วยเท่านั้นที่ยื่นย้อนหลังได้');
      return;
    }
    const weekdayCount = countWeekdaysInRange(startDate, endDate);
    if (weekdayCount <= 0) {
      setSubmitError('ช่วงวันที่ที่เลือกไม่มีวันทำงาน (จันทร์–ศุกร์) — เสาร์–อาทิตย์ไม่นับเป็นวันลา');
      return;
    }

    // กันส่งคำขอลาซ้ำช่วงวันเดิม: ถ้ามีใบลาที่ยังไม่ยกเลิกอยู่แล้ว ต้องยกเลิกรายการเดิมก่อน
    const { data: overlapRows, error: overlapErr } = await supabase
      .from('leave_requests')
      .select('id')
      .eq('user_id', user.id)
      .in('status', ['pending', 'approved', 'cancel_requested'])
      .lte('start_date', endDate)
      .gte('end_date', startDate)
      .limit(1);
    if (overlapErr) {
      setSubmitError(overlapErr.message);
      return;
    }
    if ((overlapRows?.length ?? 0) > 0) {
      setSubmitError('คุณมีรายการลาในช่วงวันที่นี้อยู่แล้ว กรุณายกเลิกรายการเดิมก่อน');
      return;
    }

    // กันส่งคำขอลาของประเภทที่คงเหลือ 0 แล้ว (ลาอื่นๆ ไม่หักโควตา)
    if (leaveBalance && leaveType !== 'other') {
      const remaining = getLeaveRemainingHoursEquivalent(leaveType);
      if (remaining <= 0) {
        const label = resolveLeaveTypeLabel(leaveType);
        setSubmitError(`${label} คงเหลือ 0 แล้ว กรุณาเลือกประเภทอื่น`);
        return;
      }
      const requestHours = requestedLeaveHoursEquivalent(
        startDate,
        endDate,
        startDate === endDate ? startTime : null,
        startDate === endDate ? endTime : null,
      );
      if (requestHours > remaining) {
        setSubmitError('จำนวนลาที่ขอเกินโควตาคงเหลือ (คิดเป็นเต็มวัน/ครึ่งวัน)');
        return;
      }
    }

    if (leaveType === 'other' && !otherLeavePurpose.trim()) {
      setSubmitError('กรุณาระบุประเภทลา / ลาไปทำอะไร (เช่น ลาบวช ลาคลอด)');
      return;
    }

    const sickWeekdays =
      leaveType === 'sick' && startDate && endDate ? countWeekdaysInRange(startDate, endDate) : 0;
    if (leaveType === 'sick' && sickWeekdays >= 3) {
      if (!sickAttachment) {
        setSubmitError('ลาป่วยติดต่อกันตั้งแต่ 3 วันทำงานขึ้นไป (ไม่นับเสาร์–อาทิตย์) ต้องแนบรูปหรือ PDF (ใบรับรองแพทย์หรือเอกสารประกอบ)');
        return;
      }
      if (sickAttachment.size > MAX_LEAVE_ATTACHMENT_BYTES) {
        setSubmitError('ไฟล์แนบต้องไม่เกิน 5 MB');
        return;
      }
      const allowMime = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif']);
      if (sickAttachment.type && !allowMime.has(sickAttachment.type)) {
        setSubmitError('รองรับเฉพาะไฟล์ PDF หรือรูปภาพ (JPEG, PNG, WebP, GIF)');
        return;
      }
    }

    if (leaveType === 'wfh') {
      if (isForcedMonthlyWfhUser) {
        setSubmitError('บัญชีนี้ตั้งค่า Work from Home รายเดือนไว้แล้ว (วันศุกร์ของทุกเดือน) และใช้โควต้าเดือนนี้แล้ว');
        return;
      }
      if (startDate !== endDate) {
        setSubmitError('ลาประเภท Work from Home ได้แค่ 1 วันต่อเดือน กรุณาเลือกวันเริ่มต้นและวันสิ้นสุดเป็นวันเดียวกัน');
        return;
      }
      const [y, m] = startDate.split('-').map(Number);
      const monthStart = `${y}-${String(m).padStart(2, '0')}-01`;
      const lastDay = new Date(y, m, 0).getDate();
      const monthEnd = `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      const { data: existingWfh } = await supabase
        .from('leave_requests')
        .select('id')
        .eq('user_id', user.id)
        .eq('leave_type', 'wfh')
        .eq('status', 'approved')
        .lte('start_date', monthEnd)
        .gte('end_date', monthStart);
      if (existingWfh && existingWfh.length > 0) {
        setSubmitError('ลาประเภท Work from Home ได้แค่ 1 วันต่อเดือน ถ้าลาแล้วจะลาอีกได้ในเดือนถัดไป');
        return;
      }
    }
    setLoading(true);
    let attachmentUrl: string | null = null;
    if (leaveType === 'sick' && sickWeekdays >= 3 && sickAttachment) {
      try {
        attachmentUrl = await uploadLeaveAttachmentFile(user.id, sickAttachment);
      } catch (err) {
        setLoading(false);
        const msg = err instanceof Error ? err.message : String(err);
        setSubmitError(
          `อัปโหลดไฟล์ไม่สำเร็จ: ${msg} — ตรวจสอบว่าสร้าง bucket ชื่อ leave-attachments ใน Supabase Storage และรัน SQL เพิ่มคอลัมน์แล้ว`,
        );
        return;
      }
    }

    const displayName = user.user_metadata?.full_name ?? user.email.split('@')[0];
    const isOneDay = startDate === endDate;
    const payload: Record<string, unknown> = {
      user_id: user.id,
      user_email: user.email,
      user_display_name: displayName,
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      reason: reason.trim() || null,
      status: 'pending',
    };
    if (attachmentUrl) payload.attachment_url = attachmentUrl;
    if (leaveType === 'other') payload.other_leave_purpose = otherLeavePurpose.trim();
    if (isOneDay) {
      const fromTime = leaveType === 'wfh' ? LEAVE_DAY_PART_TIMES.full.start : (startTime || '09:00');
      const toTime = leaveType === 'wfh' ? LEAVE_DAY_PART_TIMES.full.end : (endTime || '17:00');
      payload.start_time = fromTime.length === 5 ? `${fromTime}:00` : fromTime;
      payload.end_time = toTime.length === 5 ? `${toTime}:00` : toTime;
    }
    const { data: insertedRows, error } = await supabase
      .from('leave_requests')
      .insert(payload)
      .select('id')
      .limit(1);
    setLoading(false);
    if (error) {
      setSubmitError(error.message);
      return;
    }
    void notifyLeaveLine({
      event_type: 'leave_created',
      leave_id: insertedRows?.[0]?.id ?? null,
      user_display_name: displayName,
      user_email: user.email,
      leave_type: leaveType,
      slot_label: formatLeaveSlotLabel(startDate, endDate, isOneDay ? startTime : null, isOneDay ? endTime : null),
      start_date: startDate,
      end_date: endDate,
      reason: reason.trim() || null,
    });
    setSubmitted((s) => !s);
    setStartDate('');
    setEndDate('');
    setLeaveDayPart('full');
    setStartTime(LEAVE_DAY_PART_TIMES.full.start);
    setEndTime(LEAVE_DAY_PART_TIMES.full.end);
    setReason('');
    setOtherLeavePurpose('');
    setSickAttachment(null);
  };

  const handleWfhSwapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSwapError(null);
    setSwapSubmitted(false);
    if (!user?.id || !user?.email || !isForcedMonthlyWfhUser) {
      setSwapError('บัญชีนี้ไม่สามารถสลับวัน WFH ได้');
      return;
    }
    if (!isSupabaseConfigured) {
      setSwapError('ยังไม่ได้ตั้งค่า Supabase');
      return;
    }
    if (!swapFromFriday || !swapToDate) {
      setSwapError('กรุณาเลือกวันศุกร์ที่สลับออก และวันที่ต้องการ WFH แทน');
      return;
    }
    if (weekdayIndex(swapFromFriday) !== 5) {
      setSwapError('เบื้องต้นสลับได้เฉพาะจากวันศุกร์');
      return;
    }
    if (swapFromFriday < today) {
      setSwapError('ไม่สามารถสลับวันศุกร์ที่ผ่านไปแล้ว');
      return;
    }
    if (!isAllowedWfhSwapTarget(swapToDate)) {
      setSwapError('สลับไปได้เฉพาะวันจันทร์–พฤหัสบดี (ยังไม่เปิดสลับไปวันศุกร์หรือวันหยุดเสาร์–อาทิตย์)');
      return;
    }
    if (swapToDate < today) {
      setSwapError('วันที่ต้องการ WFH แทนต้องไม่ย้อนหลัง');
      return;
    }
    const [, monthNum, dayNum] = swapToDate.split('-').map(Number);
    if (publicHolidays.some((h) => h.month === monthNum && h.day === dayNum)) {
      setSwapError('วันนั้นเป็นวันหยุดประจำปี กรุณาเลือกวันทำงานอื่น');
      return;
    }
    const email = user.email.toLowerCase();
    const away = swappedAwayFridayKeys(myLeaveList);
    const pending = pendingSwapFridayKeys(myLeaveList);
    if (isFridaySwappedAway(away, email, swapFromFriday) || pending.has(fridayKey(email, swapFromFriday))) {
      setSwapError('วันศุกร์นี้มีคำขอสลับแล้ว หรือถูกสลับไปแล้ว');
      return;
    }

    const { data: overlapRows, error: overlapErr } = await supabase
      .from('leave_requests')
      .select('id')
      .eq('user_id', user.id)
      .in('status', ['pending', 'approved', 'cancel_requested'])
      .lte('start_date', swapToDate)
      .gte('end_date', swapToDate)
      .limit(1);
    if (overlapErr) {
      setSwapError(overlapErr.message);
      return;
    }
    if ((overlapRows?.length ?? 0) > 0) {
      setSwapError('คุณมีรายการลาในวันที่ต้องการ WFH แทนอยู่แล้ว กรุณายกเลิกรายการเดิมก่อน');
      return;
    }

    setSwapLoading(true);
    const displayName = user.user_metadata?.full_name ?? user.email.split('@')[0];
    const payload = {
      user_id: user.id,
      user_email: user.email,
      user_display_name: displayName,
      leave_type: 'wfh',
      start_date: swapToDate,
      end_date: swapToDate,
      start_time: '09:00:00',
      end_time: '17:00:00',
      reason: formatWfhSwapReason(swapFromFriday, swapNote),
      status: 'pending',
    };
    const { data: insertedRows, error } = await supabase
      .from('leave_requests')
      .insert(payload)
      .select('id')
      .limit(1);
    setSwapLoading(false);
    if (error) {
      setSwapError(error.message);
      return;
    }
    void notifyLeaveLine({
      event_type: 'leave_created',
      leave_id: insertedRows?.[0]?.id ?? null,
      user_display_name: displayName,
      user_email: user.email,
      leave_type: 'wfh',
      slot_label: formatLeaveSlotLabel(swapToDate, swapToDate, '09:00:00', '17:00:00'),
      start_date: swapToDate,
      end_date: swapToDate,
      reason: formatWfhSwapReason(swapFromFriday, swapNote),
    });
    setSwapSubmitted(true);
    setSubmitted((s) => !s);
    setSwapFromFriday('');
    setSwapToDate('');
    setSwapNote('');
  };

  const handleCancelRequest = async (row: LeaveRequestRow) => {
    if (isSyntheticForcedWfhRow(row)) {
      setCancelError('วันศุกร์ WFH ประจำไม่สามารถยกเลิกตรงนี้ได้ — ใช้ฟอร์มสลับวัน WFH ด้านบน');
      return;
    }
    setCancelError(null);
    setCancellingId(row.id);
    const nextStatus = row.status === 'approved' ? 'cancel_requested' : 'cancelled';

    // ให้ผู้ใช้กรอกเหตุผลที่ขอยกเลิก เพื่อให้แอดมินเห็นและใช้ทำ log ตรวจสอบย้อนหลัง
    const cancelReasonInput = window.prompt('เหตุผลที่ขอยกเลิก (จะแสดงให้แอดมิน)');
    if (cancelReasonInput === null) {
      setCancellingId(null);
      return; // ยกเลิกการทำรายการ
    }
    const cancelReason = cancelReasonInput.trim();
    if (!cancelReason) {
      setCancelError('กรุณากรอกเหตุผลที่ขอยกเลิก');
      setCancellingId(null);
      return;
    }

    // Log รายละเอียดคำขอยกเลิก (สำหรับดีบัก/ตรวจสอบภายหลัง)
    console.log('[LeaveCancel] request', {
      leave_request_id: row.id,
      leave_type: row.leave_type,
      user_email: row.user_email,
      start_date: row.start_date,
      end_date: row.end_date,
      start_time: row.start_time,
      end_time: row.end_time,
      cancel_reason: cancelReason,
      prev_status: row.status,
      next_status: nextStatus,
      requested_by: user?.email ?? null,
      at: new Date().toISOString(),
    });
    pushDebugLog('info', 'รายการลาที่ขอยกเลิก', {
      leave_request_id: row.id,
      leave_type: row.leave_type,
      user_email: row.user_email,
      start_date: row.start_date,
      end_date: row.end_date,
      start_time: row.start_time,
      end_time: row.end_time,
      'ผู้ที่ขอยกเลิก': row.user_email,
      'เหตุผลที่ขอยกเลิก': cancelReason,
      prev_status: row.status,
      next_status: nextStatus,
      'ผู้ทำรายการ': user?.email ?? null,
    });

    // เก็บประวัติ "ทุกครั้งที่ขอยกเลิก" ลง audit table
    const auditPayload = {
      leave_request_id: row.id,
      user_id: user?.id ?? null,
      user_email: row.user_email,
      leave_type: row.leave_type,
      start_date: row.start_date,
      end_date: row.end_date,
      start_time: row.start_time,
      end_time: row.end_time,
      cancel_reason: cancelReason,
      status: nextStatus === 'cancel_requested' ? 'cancel_requested' : 'cancelled',
      decided_by_email: nextStatus === 'cancelled' ? user?.email ?? null : null,
      decided_at: nextStatus === 'cancelled' ? new Date().toISOString() : null,
      decision: nextStatus === 'cancelled' ? 'self_cancel' : null,
    };

    const { error: auditErr } = await supabase.from('leave_cancel_audits').insert(auditPayload);
    if (auditErr) {
      setCancelError(auditErr.message || 'บันทึกคำขอยกเลิกไม่สำเร็จ กรุณาลองใหม่');
      setCancellingId(null);
      return;
    }

    const decidedFields =
      nextStatus === 'cancelled'
        ? { cancel_decided_by_email: user?.email ?? null, cancel_decided_at: new Date().toISOString(), cancel_decision: 'self_cancel' }
        : { cancel_decided_by_email: null, cancel_decided_at: null, cancel_decision: null };

    const { data, error } = await supabase
      .from('leave_requests')
      .update({
        status: nextStatus,
        cancel_reason: cancelReason,
        ...decidedFields,
      })
      .eq('id', row.id)
      .select('id, status');
    setCancellingId(null);
    if (error) {
      console.error('[LeaveCancel] request failed', {
        leave_request_id: row.id,
        prev_status: row.status,
        next_status: nextStatus,
        error: error.message,
      });
      pushDebugLog('error', '[LeaveCancel] request failed', {
        leave_request_id: row.id,
        prev_status: row.status,
        next_status: nextStatus,
        error: error.message,
      });
      setCancelError(error.message || 'ยกเลิกไม่สำเร็จ กรุณาลองใหม่');
      return;
    }
    if (!data || data.length === 0) {
      setCancelError(
        row.status === 'approved'
          ? 'ส่งคำขอยกเลิกไม่สำเร็จ (ไม่มีสิทธิ์หรือไม่พบแถว) — ตรวจสอบว่าเป็นคำขอของตัวเองและสถานะอนุมัติแล้ว'
          : 'ยกเลิกไม่สำเร็จ (ไม่มีสิทธิ์หรือไม่พบแถว) — ตรวจสอบว่าเป็นคำขอของตัวเองและสถานะรออนุมัติ'
      );
      console.warn('[LeaveCancel] request no rows updated', {
        leave_request_id: row.id,
        prev_status: row.status,
        next_status: nextStatus,
        returned_rows: data?.length ?? 0,
      });
      pushDebugLog('warn', '[LeaveCancel] request no rows updated', {
        leave_request_id: row.id,
        prev_status: row.status,
        next_status: nextStatus,
        returned_rows: data?.length ?? 0,
      });
      return;
    }

    console.log('[LeaveCancel] request updated', {
      leave_request_id: row.id,
      prev_status: row.status,
      next_status: nextStatus,
      updated_rows: data.length,
      at: new Date().toISOString(),
    });
    pushDebugLog('info', 'รายการลาที่ขอยกเลิก', {
      leave_request_id: row.id,
      prev_status: row.status,
      next_status: nextStatus,
      updated_rows: data.length,
      'เหตุผลที่ขอยกเลิก': cancelReason,
      'ผู้ที่ขอยกเลิก': row.user_email,
    });

    // รีเฟรชรายการยกเลิกจาก audit table
    setCancelAuditsRefreshKey((k) => k + 1);
    void notifyLeaveLine({
      event_type: nextStatus === 'cancelled' ? 'leave_cancelled' : 'leave_cancel_requested',
      leave_id: row.id,
      user_display_name: row.user_display_name,
      user_email: row.user_email,
      leave_type: row.leave_type,
      slot_label: formatLeaveSlotLabel(row.start_date, row.end_date, row.start_time, row.end_time),
      start_date: row.start_date,
      end_date: row.end_date,
      cancel_reason: cancelReason,
    });

    if (nextStatus === 'cancelled') {
      // เก็บไว้ใน state เพื่อให้กล่อง log แสดงได้ (ตารางหลักจะกรองออกเอง)
      setMyLeaveList((prev) =>
        prev.map((r) =>
          r.id === row.id
            ? {
                ...r,
                status: 'cancelled',
                cancel_reason: cancelReason,
                cancel_decided_by_email: null,
                cancel_decided_at: null,
                cancel_decision: null,
              }
            : r,
        ),
      );
      setLeaveList((prev) =>
        prev.map((r) =>
          r.id === row.id
            ? {
                ...r,
                status: 'cancelled',
                cancel_reason: cancelReason,
                cancel_decided_by_email: null,
                cancel_decided_at: null,
                cancel_decision: null,
              }
            : r,
        ),
      );
      return;
    }

    // cancel_requested: อัปเดตสถานะใน list เพื่อรอแอดมินอนุมัติ
    setMyLeaveList((prev) =>
      prev.map((r) =>
        r.id === row.id
          ? {
              ...r,
              status: 'cancel_requested',
              cancel_reason: cancelReason,
              cancel_decided_by_email: null,
              cancel_decided_at: null,
              cancel_decision: null,
            }
          : r,
      ),
    );
    setLeaveList((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, status: 'cancel_requested', cancel_reason: cancelReason } : r)),
    );
  };

  const formWeekdayCount =
    startDate && endDate ? countWeekdaysInRange(startDate, endDate) : 0;
  const sickWeekdayCountForForm = leaveType === 'sick' ? formWeekdayCount : 0;
  const formLeaveSlotLabel =
    startDate && endDate
      ? formatLeaveSlotLabel(
          startDate,
          endDate,
          startDate === endDate ? startTime : null,
          startDate === endDate ? endTime : null,
        )
      : '';

  const swapFridayOptions = (() => {
    if (!isForcedMonthlyWfhUser || !user?.email) return [];
    const email = user.email.toLowerCase();
    const away = swappedAwayFridayKeys(myLeaveList);
    const pending = pendingSwapFridayKeys(myLeaveList);
    return upcomingFridays(today, 16).filter(
      (fri) => !isFridaySwappedAway(away, email, fri) && !pending.has(fridayKey(email, fri))
    );
  })();

  return (
    <div className="min-h-full bg-transparent text-gray-900 flex flex-col overflow-x-hidden">
      <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 px-4 sm:px-6 py-4 sm:py-6 border-b border-[#D6D4CC]">
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 min-w-0">
          <Link to="/" className="flex items-center gap-2 sm:gap-3 shrink-0">
            <BrandLogo className="text-[22px] sm:text-[28px]" tone="dark" />
          </Link>
          <span className="hidden sm:inline text-gray-500">|</span>
          <span className="text-yellow-700 font-semibold text-sm sm:text-base truncate">ระบบลา MindDojo</span>
        </div>
        <div className="w-full sm:w-auto flex items-center justify-end gap-3">
          <Link
            to="/"
            className="min-h-[44px] flex items-center justify-center px-4 py-3 rounded-xl font-medium bg-gray-100 text-gray-900 hover:bg-gray-200 border border-[#D6D4CC] w-full sm:w-auto text-center"
          >
            กลับหน้าหลัก
          </Link>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center px-4 py-3 rounded-xl font-medium bg-gray-100 text-gray-900 hover:bg-red-50/20 hover:text-red-600 border border-[#D6D4CC] transition-colors"
          >
            ออกจากระบบ
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-3 sm:px-6 py-5 sm:py-8 space-y-6 sm:space-y-10 overflow-x-hidden">
        <h2 className="text-xl font-bold text-gray-700">ยื่นคำขอลา</h2>

        {leaveBalance !== null && (
          <div className="rounded-xl border border-[#D6D4CC] bg-white px-4 py-3 text-sm text-gray-700">
            <span className="font-medium text-gray-700">ลาคงเหลือของคุณ (ปี {currentYear}):</span>{' '}
            {isCeoUnlimitedLeave ? (
              <>
                ลากิจ / พักร้อน <span className="font-semibold text-amber-800">ไม่จำกัด (CEO)</span>
              </>
            ) : (
              <>ลากิจ / พักร้อน (รวม) {formatDayValue(leaveBalance.leave_days_remaining)}</>
            )}{' '}
            · ลาป่วย {formatDayValue(leaveBalance.sick_remaining)} ·{' '}
            {isForcedMonthlyWfhUser
              ? 'WFH ทุกวันศุกร์ (ตั้งค่าประจำ) — สลับไปวันอื่นได้จากฟอร์มด้านล่าง'
              : `WFH 1 วัน/เดือน (เดือนนี้${wfhUsedThisMonth ? 'ใช้แล้ว — ลาอีกได้เดือนถัดไป' : 'ยังใช้ได้'})`}{' '}
            · ลาไม่รับเงิน {formatDayValue(leaveBalance.unpaid_remaining)}
            {isCeoUnlimitedLeave ? (
              <span className="block mt-2 text-xs text-amber-800">
                สิทธิ์: ไม่จำกัดโควตาลากิจ/พักร้อน (CEO) · ใช้ไปปีนี้ {formatDayValue(myLeaveDaysUsed)}
              </span>
            ) : (
              <>
                <span className="block mt-2 text-xs text-amber-800">
                  สิทธิ์ตามอายุงาน: {formatEntitlementForHireDate(myHireDate)}
                  <span className="text-gray-500">
                    {' '}
                    · ใช้ไป {formatDayValue(myLeaveDaysUsed)} · คงเหลือ{' '}
                    {formatDayValue(leaveBalance.leave_days_remaining)}
                    {entitledPersonalVacationDays(myHireDate) != null
                      ? ` · รวมปีนี้ ${formatDayValue(
                          Math.round((leaveBalance.leave_days_remaining + myLeaveDaysUsed) * 10) / 10,
                        )} / สิทธิ์ ${formatDayValue(entitledPersonalVacationDays(myHireDate)!)}`
                      : ''}
                  </span>
                </span>
                <span className="block mt-1 text-[11px] text-gray-500">
                  สิทธิ์ขยับเมื่อครบวันครบรอบอายุงานจริง (เช่น เริ่ม 3 ธ.ค. → ครบ 1 ปี วันที่ 3 ธ.ค. ปีถัดไป) · ทุก 1 ม.ค. รีเซ็ตโควตาให้ไม่เกินสิทธิ์ปีนั้น
                </span>
              </>
            )}
            <span className="block mt-2 text-gray-500 text-xs">
              ยื่นลากิจหรือลาพักร้อนเลือกประเภทเดียวกัน &quot;ลากิจ / ลาพักร้อน&quot; — ระบบหักจากโควตาทั้งสองกลุ่มรวมกัน
            </span>
          </div>
        )}

        <section className="rounded-2xl border border-[#D6D4CC] bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setStaffBalancesOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 text-left hover:bg-gray-50 transition"
          >
            <span className="font-bold text-gray-700">วันลาของแต่ละคน</span>
            <svg
              className={`w-5 h-5 text-gray-400 shrink-0 transition-transform ${staffBalancesOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {staffBalancesOpen && (
            <div className="px-4 sm:px-6 pb-4 sm:pb-6 border-t border-[#D6D4CC] space-y-4">
              <div className="mt-3">
                <p className="text-xs font-semibold text-gray-700 mb-2">สิทธิวันลาตามอายุงาน</p>
                <div className="rounded-xl border border-[#D6D4CC] overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[480px]">
                    <thead>
                      <tr className="border-b border-[#D6D4CC] bg-gray-50">
                        <th className="px-3 py-2 font-semibold text-gray-700">อายุงาน</th>
                        <th className="px-3 py-2 font-semibold text-gray-700">ลากิจ / พักร้อน (วัน/ปี)</th>
                        <th className="px-3 py-2 font-semibold text-gray-700">หมายเหตุ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PERSONAL_VACATION_BY_TENURE.map((tier) => (
                        <tr key={tier.minYears} className="border-b border-gray-100">
                          <td className="px-3 py-2 text-gray-800 font-medium">{tier.label}</td>
                          <td className="px-3 py-2 text-amber-800 font-semibold">{tier.personalVacationDays} วัน</td>
                          <td className="px-3 py-2 text-gray-500">{tier.note || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="mt-2 text-xs text-gray-600 space-y-1 list-disc pl-5">
                  <li>
                    ลาป่วย: <span className="font-semibold">{FIXED_LEAVE_ENTITLEMENT.sickDaysPerYear} วัน/ปี</span>
                  </li>
                  <li>
                    WFH: <span className="font-semibold">{FIXED_LEAVE_ENTITLEMENT.wfhDaysPerMonth} วัน/เดือน</span>
                  </li>
                  <li>ลาไม่รับเงิน: {FIXED_LEAVE_ENTITLEMENT.unpaidNote}</li>
                  <li>
                    สิทธิ์อายุงานขยับเมื่อครบวันครบรอบจริงเท่านั้น (เช่น เริ่ม 3 ธ.ค. → ได้สิทธิ์ 1 ปี ในวันที่ 3 ธ.ค. ปีถัดไป)
                  </li>
                  <li>
                    ทุกวันที่ <span className="font-semibold">1 มกราคม</span> ระบบรีเซ็ตโควตาลากิจ/พักร้อนให้เท่าสิทธิ์ตามอายุงาน
                    (ไม่เกินสิทธิ์) — ของเดิมที่เกินในปีปัจจุบันยังใช้ได้จนกว่าจะถึงรอบรีเซ็ต
                  </li>
                  <li>
                    CEO (<span className="font-semibold">gee@ / pink@</span>): ลากิจ/พักร้อนไม่จำกัดโควตา
                  </li>
                </ul>
                {!hasHireDateColumn && (
                  <p className="mt-2 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    ยังไม่มีคอลัมน์ <code className="bg-amber-100 px-1 rounded">hire_date</code> — เพิ่มแล้วจะโชว์อายุงานรายคนได้
                    <code className="block mt-1 whitespace-pre-wrap bg-white/80 rounded p-2 text-[10px] text-gray-700">
                      {`alter table public.admin_users add column if not exists hire_date date;`}
                    </code>
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">
                  ของแต่ละคน — สิทธิ์ตามวันเริ่มงาน · ใช้ไป/คงเหลือเฉพาะลากิจ/พักร้อน · เรียงอายุงานมาก→น้อย · รีเซ็ตโควตาทุก 1 ม.ค.
                </p>
                {staffBalancesLoading ? (
                  <div className="min-h-[72px] rounded-xl border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-xs">
                    กำลังโหลด...
                  </div>
                ) : staffBalancesError ? (
                  <div className="min-h-[72px] rounded-xl border border-red-200 bg-red-50 flex items-center justify-center text-red-600 text-xs p-3 text-center">
                    {staffBalancesError}
                  </div>
                ) : staffBalances.length === 0 ? (
                  <div className="min-h-[72px] rounded-xl border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-xs">
                    ไม่พบข้อมูลผู้ใช้
                  </div>
                ) : (
                  <>
                    <p className="sm:hidden text-xs text-gray-500 mb-2">เลื่อนซ้าย-ขวาเพื่อดูตาราง</p>
                    <div className="rounded-xl border border-[#D6D4CC] overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[1000px]">
                        <thead>
                          <tr className="border-b border-[#D6D4CC] bg-gray-50">
                            <th className="px-2 py-2 font-semibold text-gray-700">ชื่อ / อีเมล</th>
                            <th className="px-2 py-2 font-semibold text-gray-700">แผนก</th>
                            <th className="px-2 py-2 font-semibold text-gray-700">ตำแหน่ง</th>
                            <th className="px-2 py-2 font-semibold text-gray-700">อายุงาน</th>
                            <th className="px-2 py-2 font-semibold text-gray-700">สิทธิ์ตามอายุงาน</th>
                            <th className="px-2 py-2 font-semibold text-gray-700">ใช้ไป+คงเหลือ (ปีนี้)</th>
                            <th className="px-2 py-2 font-semibold text-gray-700">ใช้ไป</th>
                            <th className="px-2 py-2 font-semibold text-gray-700">คงเหลือ</th>
                            <th className="px-2 py-2 font-semibold text-gray-700">คงเหลือ ป่วย</th>
                            <th className="px-2 py-2 font-semibold text-gray-700">คงเหลือ ไม่รับเงิน</th>
                          </tr>
                        </thead>
                        <tbody>
                          {staffBalances.map((row) => {
                            const yearsExact = yearsOfService(row.hire_date);
                            const unlimited = isUnlimitedLeaveEmail(row.email);
                            const entitled = unlimited ? null : entitledPersonalVacationDays(row.hire_date);
                            const isMe =
                              user?.email != null &&
                              row.email.trim().toLowerCase() === user.email.trim().toLowerCase();
                            return (
                              <tr
                                key={row.email}
                                className={`border-b border-gray-100 ${isMe ? 'bg-amber-50/60' : 'hover:bg-gray-50/80'}`}
                              >
                                <td className="px-2 py-2 text-gray-800 font-medium whitespace-nowrap">
                                  <span className="block">{row.full_name || row.email}</span>
                                  {row.full_name ? (
                                    <span className="block text-[10px] text-gray-500 font-normal">{row.email}</span>
                                  ) : null}
                                  {isMe ? <span className="ml-1 text-[10px] text-amber-700">(คุณ)</span> : null}
                                  {unlimited ? (
                                    <span className="ml-1 text-[10px] font-semibold text-violet-700">CEO</span>
                                  ) : null}
                                </td>
                                <td className="px-2 py-2 text-gray-500 whitespace-nowrap">{row.department || '—'}</td>
                                <td className="px-2 py-2 text-gray-500 whitespace-nowrap">{row.position || '—'}</td>
                                <td className="px-2 py-2 text-gray-700 whitespace-nowrap">
                                  {formatYearsOfServiceLabel(yearsExact)}
                                  {row.hire_date ? (
                                    <span className="block text-[10px] text-gray-400">
                                      เริ่ม {formatThaiDate(row.hire_date)}
                                    </span>
                                  ) : null}
                                </td>
                                <td className="px-2 py-2 text-amber-800 whitespace-nowrap">
                                  {unlimited
                                    ? 'ไม่จำกัด (CEO)'
                                    : row.hire_date
                                      ? formatEntitlementForHireDate(row.hire_date)
                                      : formatEntitlementFromLeaveDays(row.leave_days_total)}
                                </td>
                                <td
                                  className={`px-2 py-2 font-semibold whitespace-nowrap ${
                                    !unlimited &&
                                    entitled != null &&
                                    row.leave_days_total > entitled
                                      ? 'text-amber-700'
                                      : 'text-gray-800'
                                  }`}
                                  title={
                                    !unlimited && entitled != null && row.leave_days_total > entitled
                                      ? 'เกินสิทธิ์ปีนี้ — จะถูกปรับให้ไม่เกินสิทธิ์ในรอบรีเซ็ต 1 ม.ค.'
                                      : undefined
                                  }
                                >
                                  {unlimited
                                    ? `${formatDayValue(row.leave_days_total)} / ไม่จำกัด`
                                    : `${formatDayValue(row.leave_days_total)}${
                                        entitled != null ? ` / ${formatDayValue(entitled)}` : ''
                                      }`}
                                </td>
                                <td className="px-2 py-2 text-gray-700 whitespace-nowrap">
                                  {formatDayValue(row.leave_days_used)}
                                </td>
                                <td className="px-2 py-2 text-gray-700 whitespace-nowrap">
                                  {unlimited ? 'ไม่จำกัด' : formatDayValue(row.leave_days_remaining)}
                                </td>
                                <td className="px-2 py-2 text-gray-700 whitespace-nowrap">
                                  {formatDayValue(row.sick_remaining)}
                                </td>
                                <td className="px-2 py-2 text-gray-700 whitespace-nowrap">
                                  {formatDayValue(row.unpaid_remaining)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </section>

        <div className="rounded-xl border border-amber-300 bg-amber-400/5 overflow-hidden">
          <button
            type="button"
            onClick={() => setHolidaysOpen((o) => !o)}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-amber-400/10 transition"
          >
            <span className="font-semibold text-amber-700">วันหยุดประจำปี</span>
            <span className="text-gray-400 text-sm">
              {publicHolidaysLoading ? 'โหลด...' : `${publicHolidays.length} วัน`}
            </span>
            <svg className={`w-5 h-5 text-gray-400 transition-transform ${holidaysOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {holidaysOpen && (
            <div className="px-4 pb-4 pt-0 border-t border-amber-400/20">
              <p className="text-xs text-gray-600 mt-2 mb-3">วันเหล่านี้ไม่หักวันลา (นอกจากเสาร์–อาทิตย์)</p>
              {publicHolidaysError && (
                <p className="text-xs text-amber-700 whitespace-pre-wrap mb-3">{publicHolidaysError}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                {THAI_MONTHS.map((monthName, i) => {
                  const monthNum = i + 1;
                  const days = publicHolidays.filter((h) => h.month === monthNum);
                  if (days.length === 0) return null;
                  return (
                    <div key={monthNum} className="rounded-lg bg-gray-50 px-3 py-2">
                      <span className="text-amber-700 font-medium text-sm">{monthName}</span>
                      <ul className="mt-1 space-y-0.5 text-sm text-gray-700">
                        {days.map((h) => (
                          <li key={h.id}>วันที่ {h.day} — {h.name || 'วันหยุด'}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {isForcedMonthlyWfhUser && (
          <form
            onSubmit={handleWfhSwapSubmit}
            className="rounded-2xl border border-sky-300 bg-sky-500/5 p-4 sm:p-6 space-y-4"
          >
            <div>
              <h3 className="text-base font-semibold text-sky-800">สลับวัน Work from Home (วันศุกร์)</h3>
              <p className="text-xs text-gray-600 mt-1">
                บัญชีนี้ WFH ทุกวันศุกร์ — ขอสลับวันศุกร์ไปวันจันทร์–พฤหัสบดีได้ (รอผู้จัดการอนุมัติ)
                จนกว่าจะอนุมัติ วันศุกร์เดิมยังนับเป็น WFH ตามปกติ
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label className="block text-sm font-medium text-gray-700 mb-2">วันศุกร์ที่ต้องการสลับออก</label>
                <select
                  value={swapFromFriday}
                  onChange={(e) => {
                    setSwapFromFriday(e.target.value);
                    setSwapError(null);
                    setSwapSubmitted(false);
                  }}
                  required
                  className="block w-full min-w-0 px-4 py-3 rounded-xl md-input !text-sm text-sm focus:outline-none focus:border-sky-400"
                >
                  <option value="" className="bg-white text-gray-900">
                    เลือกวันศุกร์
                  </option>
                  {swapFridayOptions.map((fri) => (
                    <option key={fri} value={fri} className="bg-white text-gray-900">
                      {formatThaiDate(fri)} (ศุกร์)
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0">
                <label className="block text-sm font-medium text-gray-700 mb-2">วันที่ต้องการ WFH แทน (จ.–พฤ.)</label>
                <input
                  type="date"
                  value={swapToDate}
                  min={today}
                  onChange={(e) => {
                    const v = e.target.value;
                    setSwapSubmitted(false);
                    if (v && !isAllowedWfhSwapTarget(v)) {
                      setSwapError('สลับไปได้เฉพาะวันจันทร์–พฤหัสบดี');
                      setSwapToDate('');
                      return;
                    }
                    setSwapError(null);
                    setSwapToDate(v);
                  }}
                  required
                  className="ios-date-input-fix block !w-full min-w-0 px-4 py-3 rounded-xl md-input !text-sm text-base focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">เหตุผลเพิ่มเติม (ถ้ามี)</label>
              <input
                type="text"
                value={swapNote}
                onChange={(e) => setSwapNote(e.target.value)}
                placeholder="เช่น มีนัดออฟฟิศวันศุกร์"
                className="block w-full px-4 py-3 rounded-xl md-input !text-sm text-sm focus:outline-none focus:border-sky-400"
              />
            </div>
            {swapError && <p className="text-sm text-red-600">{swapError}</p>}
            {swapSubmitted && (
              <p className="text-sm text-emerald-700">ส่งคำขอสลับวันแล้ว รอผู้จัดการอนุมัติ</p>
            )}
            <button
              type="submit"
              disabled={swapLoading || swapFridayOptions.length === 0}
              className="min-h-[44px] px-5 py-3 rounded-xl font-medium bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-300 disabled:opacity-50"
            >
              {swapLoading ? 'กำลังส่ง...' : 'ส่งคำขอสลับวัน WFH'}
            </button>
          </form>
        )}

        <form onSubmit={handleSubmit} className="leave-form rounded-2xl border border-[#D6D4CC] bg-white p-4 sm:p-6 space-y-5 min-w-0">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ประเภทการลา</label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              className="block w-full min-w-0 max-w-full px-4 py-3 rounded-xl md-input !text-sm text-sm focus:outline-none focus:border-yellow-400"
            >
              {LEAVE_TYPES.map((t) => (
                <option
                  key={t.id}
                  value={t.id}
                  disabled={leaveBalance ? getLeaveRemainingHoursEquivalent(t.id) <= 0 : false}
                  className="bg-white text-gray-900"
                >
                  {t.label}
                  {leaveBalance && getLeaveRemainingHoursEquivalent(t.id) <= 0 ? ' (คงเหลือ 0)' : ''}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">เฉพาะลาป่วยเท่านั้นที่ยื่นย้อนหลังได้</p>
          </div>
          <p className="text-xs text-gray-500 break-words">
            เวลาทำงาน จันทร์–ศุกร์ 9.00–17.00 น. — ลายาวข้ามเสาร์–อาทิตย์ได้ โดยเสาร์–อาทิตย์ไม่นับเป็นวันลา · ลาวันเดียวเลือกได้เต็มวันหรือครึ่งวันเช้า/บ่าย
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0 overflow-hidden">
              <label className="block text-sm font-medium text-gray-700 mb-2">วันเริ่มต้น</label>
              <input
                type="date"
                value={startDate}
                min={leaveType === 'sick' ? undefined : today}
                onChange={(e) => {
                  const v = e.target.value;
                  setSubmitError(null);
                  setStartDate(v);
                  if (v && endDate && v > endDate) {
                    setEndDate(v);
                  }
                }}
                required
                className="ios-date-input-fix block !w-full min-w-0 max-w-full px-4 py-3 rounded-xl md-input !text-sm text-base focus:outline-none focus:border-yellow-400"
              />
            </div>
            <div className="min-w-0 overflow-hidden">
              <label className="block text-sm font-medium text-gray-700 mb-2">วันสิ้นสุด</label>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => {
                  const v = e.target.value;
                  setSubmitError(null);
                  setEndDate(v);
                }}
                required
                className="ios-date-input-fix block !w-full min-w-0 max-w-full px-4 py-3 rounded-xl md-input !text-sm text-base focus:outline-none focus:border-yellow-400"
              />
            </div>
          </div>
          {startDate && endDate && formWeekdayCount > 0 && (
            <p className="rounded-xl border border-[#D6D4CC] bg-[#F8F7F3] px-3 py-2 text-sm text-gray-700">
              นับเป็นวันลา: <strong>{formLeaveSlotLabel}</strong>
              {startDate !== endDate ? (
                <span className="text-gray-500"> — รวม {formWeekdayCount} วันทำงาน (ไม่นับเสาร์–อาทิตย์)</span>
              ) : null}
            </p>
          )}
          {startDate && endDate && formWeekdayCount <= 0 && (
            <p className="text-sm text-amber-700">
              ช่วงนี้มีแต่เสาร์–อาทิตย์ จึงยังไม่นับเป็นวันลา — เลือกให้มีอย่างน้อย 1 วันทำงาน (จันทร์–ศุกร์)
            </p>
          )}
          {startDate && endDate && startDate === endDate && !isWeekendDate(startDate) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ลา 1 วัน — เต็มวันหรือครึ่งวัน</label>
              {leaveType === 'wfh' ? (
                <div className="block w-full min-w-0 max-w-full px-4 py-3 rounded-xl md-input !text-sm text-sm">
                  เต็มวัน (09.00–17.00 น.) — Work from Home เลือกได้เฉพาะเต็มวัน
                </div>
              ) : (
                <select
                  value={leaveDayPart}
                  onChange={(e) => setLeaveDayPart(e.target.value as LeaveDayPart)}
                  className="block w-full min-w-0 max-w-full px-4 py-3 rounded-xl md-input !text-sm text-sm focus:outline-none focus:border-yellow-400"
                >
                  <option value="full" className="bg-white text-gray-900">
                    เต็มวัน (09.00–17.00 น.)
                  </option>
                  <option value="morning" className="bg-white text-gray-900">
                    ครึ่งวันเช้า (09.00–13.00 น.)
                  </option>
                  <option value="afternoon" className="bg-white text-gray-900">
                    ครึ่งวันบ่าย (13.00–17.00 น.)
                  </option>
                </select>
              )}
              <p className="text-xs text-gray-500 mt-1.5">
                ระบบจะบันทึกช่วงเวลาตามตัวเลือกนี้ — โควตาหักเป็นเต็มวัน (8 ชม.) หรือครึ่งวัน (4 ชม.)
              </p>
            </div>
          )}
          {leaveType === 'sick' && startDate && endDate && sickWeekdayCountForForm >= 3 && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 space-y-2">
              <p className="text-sm text-amber-900">
                ลาป่วยในช่วงนี้นับได้ <strong>{sickWeekdayCountForForm}</strong> วันทำงานในช่วงวันที่ (ไม่นับเสาร์–อาทิตย์)
                — ต้องแนบรูปหรือ PDF (เช่น ใบรับรองแพทย์) ขนาดไม่เกิน 5 MB
              </p>
              <input
                type="file"
                accept={LEAVE_ATTACHMENT_ACCEPT}
                onChange={(e) => setSickAttachment(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-yellow-400/20 file:text-yellow-900"
              />
              {sickAttachment ? (
                <p className="text-xs text-gray-600">เลือกแล้ว: {sickAttachment.name}</p>
              ) : null}
            </div>
          )}
          {leaveType === 'other' && (
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-cyan-800 mb-2">
                  ลาอะไร / ไปทำอะไร <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={otherLeavePurpose}
                  onChange={(e) => setOtherLeavePurpose(e.target.value)}
                  placeholder="เช่น ลาบวช, ลาคลอด, ลารับราชการทหาร"
                  className="block w-full min-w-0 max-w-full px-4 py-3 rounded-xl md-input !text-sm placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-400/50"
                />
              </div>
              <div className="text-xs text-gray-600 space-y-1 border-t border-[#D6D4CC] pt-3">
                <p className="font-semibold text-gray-700">รายละเอียดประเภทลาอื่นๆ (อ้างอิงทั่วไป — ตามนโยบายบริษัทฉบับจริง):</p>
                <ul className="list-disc list-inside space-y-0.5 text-gray-400">
                  <li>ลาบวช — โดยทั่วไปได้ไม่เกิน 15 วันทำการ</li>
                  <li>ลาคลอด — สิทธิ์โดยประมาณ 60 วัน (แยกช่วงตามกฎหมาย/สัญญา); ระบุจำนวนวันที่ต้องการในช่วงวันที่ด้านบน</li>
                  <li>ลาอื่นตามกฎหมายแรงงาน — ระบุในช่องนี้และใส่รายละเอียดเพิ่มในช่อง &quot;เหตุผล&quot;</li>
                </ul>
                <p className="text-cyan-800/90 mt-2">
                  ประเภทนี้ไม่หักวันลากิจ/พักร้อนในระบบอัตโนมัติ — แอดมินพิจารณาตามเอกสาร
                </p>
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">เหตุผล (ถ้ามี)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="ระบุเหตุผลการลา..."
              className="block w-full min-w-0 max-w-full px-4 py-3 rounded-xl md-input !text-sm placeholder-gray-500 text-sm focus:outline-none focus:border-yellow-400 resize-none"
            />
          </div>
          {submitError && (
            <p className="text-sm text-red-600">{submitError}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="min-h-[48px] px-6 py-3 rounded-xl font-medium bg-yellow-400 text-black hover:bg-yellow-300 active:bg-yellow-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
          >
            {loading ? 'กำลังส่ง...' : 'ส่งคำขอลา'}
          </button>
          {submitted && !submitError && (
            <p className="text-sm text-emerald-700">ส่งคำขอลาแล้ว บันทึกในระบบเรียบร้อย รอการอนุมัติจากแอดมิน</p>
          )}
        </form>

        <section className="rounded-2xl border border-[#D6D4CC] bg-white p-3 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-3">
            <div>
              <h3 className="font-bold text-gray-800 text-base sm:text-lg">ตารางรายเดือน — ใครลาบ้าง</h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                การลาที่อนุมัติแล้ว · กดชื่อหรือวันเพื่อดูรายละเอียด
              </p>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 self-stretch sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  const d = new Date(calendarViewDate);
                  d.setMonth(d.getMonth() - 1);
                  d.setDate(1);
                  setCalendarViewDate(d);
                }}
                className="flex-1 sm:flex-none min-h-[40px] px-3 rounded-xl text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 border border-[#D6D4CC] transition-colors"
                aria-label="เดือนก่อน"
              >
                ‹
              </button>
              <span className="flex-1 sm:flex-none text-center text-sm sm:text-base font-semibold text-yellow-800 min-w-[9.5rem] px-2">
                {calendarViewDate.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })}
              </span>
              <button
                type="button"
                onClick={() => {
                  const d = new Date(calendarViewDate);
                  d.setMonth(d.getMonth() + 1);
                  d.setDate(1);
                  setCalendarViewDate(d);
                }}
                className="flex-1 sm:flex-none min-h-[40px] px-3 rounded-xl text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 border border-[#D6D4CC] transition-colors"
                aria-label="เดือนถัดไป"
              >
                ›
              </button>
            </div>
          </div>

          {(() => {
            const year = calendarViewDate.getFullYear();
            const month = calendarViewDate.getMonth() + 1;
            const cells = getVisibleMonthGrid(year, month);
            const weekCount = cells.length / 7;
            return (
              <div
                className="rounded-xl border border-[#D6D4CC] bg-gray-50 overflow-hidden"
                style={{ height: `min(58vh, ${weekCount * 5.1 + 2.1}rem)` }}
              >
                <div className="grid grid-cols-7 border-b border-[#D6D4CC] bg-gray-50">
                  {WEEKDAY_LABELS.map((label, i) => (
                    <div
                      key={label}
                      className={`py-1.5 sm:py-2 text-center text-[11px] sm:text-xs font-semibold ${
                        i === 0 || i === 6 ? 'text-amber-700' : 'text-gray-600'
                      }`}
                    >
                      {label}
                    </div>
                  ))}
                </div>
                <div
                  className="grid grid-cols-7 h-[calc(100%-2.1rem)]"
                  style={{ gridTemplateRows: `repeat(${weekCount}, minmax(0, 1fr))` }}
                >
                  {cells.map(({ date, isCurrentMonth }) => {
                    const dayKey = toDateKey(date);
                    const dow = date.getDay();
                    const isWeekendCell = dow === 0 || dow === 6;
                    // เสาร์–อาทิตย์ไม่ใช่วันทำงาน — ไม่แสดงว่าใครลา
                    const dayLeaves = isWeekendCell
                      ? []
                      : approvedLeaves.filter((row) => leaveOverlapsDay(row, dayKey));
                    const isToday = dayKey === toDateKey(new Date());
                    const preview = dayLeaves.slice(0, 2);
                    const extra = dayLeaves.length - preview.length;
                    const openDay = () => {
                      if (dayLeaves.length === 0) return;
                      if (dayLeaves.length === 1) {
                        setSelectedDayLeaves(null);
                        setSelectedDayKey(null);
                        setSelectedLeave(dayLeaves[0]);
                        return;
                      }
                      setSelectedLeave(null);
                      setSelectedDayKey(dayKey);
                      setSelectedDayLeaves(dayLeaves);
                    };
                    return (
                      <div
                        key={dayKey}
                        role={dayLeaves.length > 0 ? 'button' : undefined}
                        tabIndex={dayLeaves.length > 0 ? 0 : undefined}
                        onClick={dayLeaves.length > 0 ? openDay : undefined}
                        onKeyDown={
                          dayLeaves.length > 0
                            ? (e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  openDay();
                                }
                              }
                            : undefined
                        }
                        className={`min-h-0 border-r border-b border-[#D6D4CC] p-0.5 sm:p-1.5 flex flex-col gap-0.5 overflow-hidden transition-colors ${
                          isCurrentMonth ? '' : 'opacity-35'
                        } ${
                          isWeekendCell && isCurrentMonth
                            ? 'bg-amber-50/80'
                            : ''
                        } ${isToday && !isWeekendCell ? 'bg-yellow-400/10 ring-1 ring-inset ring-yellow-400/35' : ''} ${
                          dayLeaves.length > 0 ? 'cursor-pointer hover:bg-gray-100' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-0.5 shrink-0">
                          <span
                            className={`inline-flex w-5 h-5 sm:w-6 sm:h-6 items-center justify-center rounded-full text-[11px] sm:text-xs font-semibold ${
                              isToday && !isWeekendCell
                                ? 'bg-yellow-400 text-black'
                                : isWeekendCell && isCurrentMonth
                                  ? 'text-amber-700'
                                  : isCurrentMonth
                                    ? 'text-gray-900'
                                    : 'text-gray-500'
                            }`}
                          >
                            {date.getDate()}
                          </span>
                          {dayLeaves.length > 0 && (
                            <span className="sm:hidden inline-flex min-w-[1.1rem] h-4 px-1 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                              {dayLeaves.length}
                            </span>
                          )}
                        </div>
                        <ul className="hidden sm:flex flex-col gap-0.5 min-h-0 overflow-hidden flex-1">
                          {preview.map((row) => (
                            <li
                              key={row.id}
                              role="button"
                              tabIndex={0}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDayLeaves(null);
                                setSelectedDayKey(null);
                                setSelectedLeave(row);
                              }}
                              onKeyDown={(e) => {
                                if (e.key !== 'Enter') return;
                                e.stopPropagation();
                                setSelectedDayLeaves(null);
                                setSelectedDayKey(null);
                                setSelectedLeave(row);
                              }}
                              className="truncate rounded px-1 py-0.5 text-[10px] leading-tight bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                              title={`${row.user_display_name || row.user_email} — ${leaveTypeLabelForRow(row)}`}
                            >
                              {shortLeaveName(row)}
                            </li>
                          ))}
                          {extra > 0 && (
                            <li className="text-[10px] text-gray-600 px-1 leading-tight">+{extra}</li>
                          )}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </section>

        <section className="rounded-2xl border border-[#D6D4CC] bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setMyLeaveListOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 text-left hover:bg-white transition"
          >
            <span className="font-bold text-gray-700">รายการลาของตัวเอง</span>
            <svg className={`w-5 h-5 text-gray-400 shrink-0 transition-transform ${myLeaveListOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {myLeaveListOpen && (
          <div className="px-4 sm:px-6 pb-4 sm:pb-6 border-t border-[#D6D4CC]">
          <p className="text-sm text-gray-500 mb-4 mt-3">รายการขอลาที่ยังไม่ยกเลิก สามารถยกเลิกได้เฉพาะคำขอที่รออนุมัติ</p>
          {cancelError && (
            <div className="text-sm mb-3 space-y-2">
              <p className="text-red-600">{cancelError}</p>
              <p className="text-gray-500">ให้เปิด Supabase → SQL Editor แล้วรันไฟล์ <code className="bg-gray-100 px-1 rounded">backend/supabase/fix_leave_cancel_policy.sql</code> หรือรันคำสั่งด้านล่าง (รวมแก้ constraint ให้รองรับสถานะ ยกเลิกแล้ว):</p>
              <pre className="text-xs bg-gray-100 p-3 rounded-lg overflow-x-auto text-gray-700 whitespace-pre">
{`-- แก้ constraint ให้มี 'cancelled' และ 'cancel_requested'
alter table public.leave_requests drop constraint if exists leave_requests_status_check;
alter table public.leave_requests add constraint leave_requests_status_check
  check (status in ('pending', 'approved', 'rejected', 'cancelled', 'cancel_requested'));

-- RLS ให้ผู้ใช้ยกเลิกคำขอของตัวเองได้
drop policy if exists "Allow update own leave_requests cancel" on public.leave_requests;
create policy "Allow update own leave_requests cancel"
  on public.leave_requests for update
  using (auth.uid() = user_id and status in ('pending','approved'))
  with check (auth.uid() = user_id and status in ('cancelled','cancel_requested'));`}
              </pre>
            </div>
          )}
          {myLeaveListLoading ? (
            <div className="min-h-[80px] rounded-xl bg-white border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-sm">
              กำลังโหลด...
            </div>
          ) : (() => {
            const myList = myLeaveList.filter((r) => r.status !== 'cancelled');
            const myTotal = myList.length;
            return myTotal === 0 ? (
              <div className="min-h-[80px] rounded-xl bg-white border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-sm">
                ยังไม่มีรายการลา (ที่ยังไม่ยกเลิก)
              </div>
            ) : (
            <>
            <p className="sm:hidden text-xs text-gray-500 mb-2">เลื่อนซ้าย-ขวาเพื่อดูตาราง</p>
            {myTotal > 10 && (
              <p className="text-xs text-gray-500 mb-2">แสดง {myTotal} รายการ · เลื่อนดูเพิ่มได้ (สูงสุด 10 แถวต่อครั้ง)</p>
            )}
            <div className="rounded-xl border border-[#D6D4CC] overflow-auto mx-0 max-h-[calc(2.75rem+10*3.25rem)]">
              <table className="w-full text-left text-sm min-w-[460px]">
                <thead className="sticky top-0 z-10">
                  <tr className="border-b border-[#D6D4CC] bg-zinc-900">
                    <th className="px-3 py-2 font-semibold text-gray-700">ประเภท</th>
                    <th className="px-3 py-2 font-semibold text-gray-700">วันเริ่ม</th>
                    <th className="px-3 py-2 font-semibold text-gray-700">วันสิ้นสุด</th>
                    <th className="px-3 py-2 font-semibold text-gray-700">จำนวน (เต็มวัน/ครึ่งวัน)</th>
                    <th className="px-3 py-2 font-semibold text-gray-700">สถานะ</th>
                    <th className="px-3 py-2 font-semibold text-gray-700 text-right">ดำเนินการ</th>
                  </tr>
                </thead>
                <tbody>
                  {myList.map((row) => (
                    <tr key={row.id} className="border-b border-gray-100 hover:bg-white">
                      <td className="px-3 py-2 text-gray-700">{leaveTypeLabelForRow(row)}</td>
                      <td className="px-3 py-2 text-gray-700">{formatThaiDate(row.start_date)}</td>
                      <td className="px-3 py-2 text-gray-700">{formatThaiDate(row.end_date)}</td>
                      <td className="px-3 py-2 text-gray-400 text-xs">
                        {formatLeaveSlotLabel(row.start_date, row.end_date, row.start_time, row.end_time)}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={
                            row.status === 'approved'
                              ? 'text-emerald-700'
                              : row.status === 'rejected'
                                ? 'text-red-600'
                                : row.status === 'cancelled'
                                  ? 'text-gray-500'
                                  : row.status === 'cancel_requested'
                                    ? 'text-amber-700'
                                    : 'text-amber-700'
                          }
                        >
                          {row.status === 'approved'
                            ? 'อนุมัติ'
                            : row.status === 'rejected'
                              ? 'ไม่อนุมัติ'
                              : row.status === 'cancelled'
                                ? 'ยกเลิกแล้ว'
                                : row.status === 'cancel_requested'
                                  ? 'ขอยกเลิก (รออนุมัติ)'
                                  : 'รอตรวจ'}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        {(row.status === 'pending' || row.status === 'approved' || row.status === 'cancel_requested') &&
                          !isSyntheticForcedWfhRow(row) && (
                          <button
                            type="button"
                            onClick={() => handleCancelRequest(row)}
                            disabled={cancellingId === row.id || row.status === 'cancel_requested'}
                            className="min-h-[40px] min-w-[72px] px-3 py-2 rounded-lg text-xs font-medium bg-red-500/20 text-red-600 hover:bg-red-500/30 border border-red-500/30 disabled:opacity-50 touch-manipulation"
                          >
                            {cancellingId === row.id
                              ? 'กำลังดำเนินการ...'
                              : row.status === 'approved'
                                ? 'ขอยกเลิก'
                                : row.status === 'cancel_requested'
                                  ? 'รออนุมัติ'
                                  : 'ยกเลิก'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
            );
          })()}
          </div>
          )}
        </section>

        {user?.email != null && ADMIN_LEAVE_MANAGER_EMAILS.includes(user.email) && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 sm:p-6">
            <Link
              to="/admin/leave/manage"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-medium bg-amber-500/20 text-amber-700 hover:bg-amber-500/30 border border-amber-500/30 transition-colors"
            >
              จัดการคำขอลา (อนุมัติ/ไม่อนุมัติ)
            </Link>
            <p className="text-xs text-gray-500 mt-2">เห็นได้เฉพาะผู้จัดการลา (pink, koy, tonji@minddojo.me)</p>
          </div>
        )}

        <section className="rounded-2xl border border-[#D6D4CC] bg-white p-4 sm:p-6">
          <h3 className="font-bold text-gray-700 mb-2">รายการลาที่รออนุมัติ</h3>
          <p className="text-sm text-gray-500 mb-4">
            คำขอลาที่ยังไม่ได้รับการอนุมัติ
          </p>
          {leaveListLoading ? (
            <div className="min-h-[120px] rounded-xl bg-white border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-sm py-8">
              กำลังโหลด...
            </div>
          ) : leaveListError ? (
            <div className="min-h-[120px] rounded-xl bg-red-50 border border-red-500/20 flex flex-col items-center justify-center text-red-600 text-sm py-8 px-4">
              <span className="font-medium mb-1">โหลดรายการลาไม่สำเร็จ</span>
              <span className="text-red-600/80 text-xs text-center">{leaveListError}</span>
              {(leaveListError.includes('approved_by_email') || leaveListError.includes('does not exist')) ? (
                <div className="mt-4 p-3 rounded-lg bg-gray-100 text-left w-full max-w-md">
                  <p className="text-amber-900 text-xs font-medium mb-2">แก้ไข: ไปที่ Supabase → SQL Editor แล้วรัน:</p>
                  <code className="block text-xs text-gray-700 whitespace-pre overflow-x-auto">
{`alter table public.leave_requests add column if not exists approved_by_email text;
alter table public.leave_requests add column if not exists approved_at timestamptz;`}
                  </code>
                </div>
              ) : (
                <span className="text-gray-500 text-xs mt-2">กรุณาเข้าสู่ระบบใหม่อีกครั้ง</span>
              )}
            </div>
          ) : !leaveList.length ? (
            <div className="min-h-[120px] rounded-xl bg-white border border-[#D6D4CC] flex flex-col items-center justify-center text-gray-500 text-sm py-8 px-4">
              <span className="text-amber-700/80 mb-1">ยังไม่มีคำขอลาในระบบ</span>
              <span className="text-gray-500 text-xs">เมื่อมีคำขอลาที่รอตรวจ จะแสดงในตารางด้านล่าง</span>
            </div>
          ) : leaveList.filter((r) => r.status === 'pending').length === 0 ? (
            <div className="min-h-[120px] rounded-xl bg-white border border-[#D6D4CC] flex flex-col items-center justify-center text-gray-400 text-sm py-8 px-4">
              <span>ไม่มีคำขอลาที่รออนุมัติ</span>
              <span className="text-gray-500 text-xs mt-1">ขณะนี้ไม่มีคำขอที่รอการตรวจสอบ</span>
            </div>
          ) : (
            <>
            <p className="sm:hidden text-xs text-gray-500 mb-2">เลื่อนซ้าย-ขวาเพื่อดูตาราง</p>
            <div className="rounded-xl border border-[#D6D4CC] overflow-x-auto mx-0">
              <table className="w-full text-left text-sm min-w-[480px]">
                <thead>
                  <tr className="border-b border-[#D6D4CC] bg-white">
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">ผู้ลา</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">ประเภท</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">วันเริ่ม</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">วันสิ้นสุด</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">สถานะ</th>
                  </tr>
                </thead>
                <tbody>
                  {leaveList.filter((r) => r.status === 'pending').map((row) => (
                    <tr key={row.id} className="border-b border-gray-100 hover:bg-white">
                      <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">
                        {row.user_display_name || row.user_email}
                      </td>
                      <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">
                        {leaveTypeLabelForRow(row)}
                      </td>
                      <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">{formatThaiDate(row.start_date)}</td>
                      <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">{formatThaiDate(row.end_date)}</td>
                      <td className="px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">
                        <span className="text-amber-700">รอตรวจ</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </section>

        <section className="rounded-2xl border border-[#D6D4CC] bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setApprovedListOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 text-left hover:bg-white transition"
          >
            <span className="font-bold text-gray-700">รายการลาที่อนุมัติแล้วของทุกคน</span>
            <svg className={`w-5 h-5 text-gray-400 shrink-0 transition-transform ${approvedListOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {approvedListOpen && (
          <div className="px-4 sm:px-6 pb-4 sm:pb-6 border-t border-[#D6D4CC]">
          <p className="text-sm text-gray-500 mb-4 mt-3">
            แสดงคำขอลาที่อนุมัติแล้ว ตอนยื่นคำขอลาตอนเวลาเท่าไร และเมลผู้อนุมัติ
          </p>
          {approvedLoading ? (
            <div className="min-h-[100px] rounded-xl bg-white border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-sm">
              กำลังโหลด...
            </div>
          ) : approvedError ? (
            <div className="min-h-[100px] rounded-xl bg-red-50 border border-red-500/20 flex items-center justify-center text-red-600 text-sm p-4 text-center">
              {approvedError}
            </div>
          ) : (() => {
            const apprTotal = approvedTotal;
            const apprTotalPages = Math.max(1, Math.ceil(apprTotal / APPROVED_ROWS_PER_PAGE));
            const apprPage = Math.min(approvedPage, apprTotalPages);
            const pageItems = buildCompactPageItems(apprTotalPages, apprPage);
            return apprTotal === 0 ? (
              <div className="min-h-[100px] rounded-xl bg-white border border-[#D6D4CC] flex items-center justify-center text-gray-500 text-sm">
                ยังไม่มีรายการที่อนุมัติแล้ว
              </div>
            ) : (
            <>
            <p className="sm:hidden text-xs text-gray-500 mb-2">เลื่อนซ้าย-ขวาเพื่อดูตาราง</p>
            <div className="rounded-xl border border-[#D6D4CC] overflow-x-auto mx-0">
              <table className="w-full text-left text-sm min-w-[720px]">
                <thead>
                  <tr className="border-b border-[#D6D4CC] bg-white">
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">ผู้ลา</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">ประเภท</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">วันเริ่ม</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">วันสิ้นสุด</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">ช่วงลา (เต็มวัน/ครึ่งวัน)</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">ยื่นคำขอลาตอน</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">อนุมัติโดย</th>
                    <th className="px-3 sm:px-4 py-2 sm:py-3 font-semibold text-gray-700">วันที่อนุมัติ</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedRows.map((row) => (
                      <tr key={row.id} className="border-b border-gray-100 hover:bg-white">
                        <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">
                          {row.user_display_name || row.user_email}
                        </td>
                        <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">
                          {leaveTypeLabelForRow(row)}
                        </td>
                        <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">{formatThaiDate(row.start_date)}</td>
                        <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-700 text-xs sm:text-sm">{formatThaiDate(row.end_date)}</td>
                        <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-400 text-xs sm:text-sm">
                          {formatLeaveSlotLabel(row.start_date, row.end_date, row.start_time, row.end_time) || '—'}
                        </td>
                        <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-400 text-xs sm:text-sm">
                          {formatSubmittedAt(row.created_at)}
                        </td>
                        <td className="px-3 sm:px-4 py-2 sm:py-3 text-emerald-700 text-xs sm:text-sm">
                          {row.approved_by_email || '—'}
                        </td>
                        <td className="px-3 sm:px-4 py-2 sm:py-3 text-gray-400 text-xs sm:text-sm">
                          {formatDateTime24(row.approved_at)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {apprTotalPages > 1 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#D6D4CC] pt-3">
                <span className="text-xs text-gray-500">แถว {(apprPage - 1) * APPROVED_ROWS_PER_PAGE + 1}–{Math.min(apprPage * APPROVED_ROWS_PER_PAGE, apprTotal)} จาก {apprTotal} · หน้าแรก = ข้อมูลล่าสุด</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" onClick={() => setApprovedPage((p) => Math.max(1, p - 1))} disabled={apprPage <= 1}
                    className="px-2 py-1 rounded text-sm bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed">← ก่อนหน้า</button>
                  {pageItems.map((item, idx) =>
                    item === '...' ? (
                      <span key={`approved-ellipsis-${idx}`} className="px-2 py-1 text-sm text-gray-500">...</span>
                    ) : (
                      <button key={item} type="button" onClick={() => setApprovedPage(item)}
                        className={`px-2 py-1 rounded text-sm min-w-[1.75rem] ${apprPage === item ? 'bg-yellow-400/20 text-yellow-700' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'}`}>
                        {item}
                      </button>
                    )
                  )}
                  <button type="button" onClick={() => setApprovedPage((p) => Math.min(apprTotalPages, p + 1))} disabled={apprPage >= apprTotalPages}
                    className="px-2 py-1 rounded text-sm bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed">ถัดไป →</button>
                </div>
              </div>
            )}
            </>
            );
          })()}
          </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#D6D4CC] bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setCancelListOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-3 px-3 sm:px-4 py-3 sm:py-3.5 text-left hover:bg-white transition"
          >
            <span className="font-bold text-gray-700">รายการลาที่ขอยกเลิก</span>
            <svg className={`w-5 h-5 text-gray-400 shrink-0 transition-transform ${cancelListOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {cancelListOpen && (
          <div className="px-3 sm:px-4 pb-3 sm:pb-4 border-t border-[#D6D4CC]">
          <p className="text-xs text-gray-500 mb-3 mt-3">แสดงรายการขอยกเลิก (รออนุมัติ/ยกเลิกแล้ว) ของทุกคน</p>
          {(() => {
            const cancelTotal = cancelAuditsTotal;
            const cancelTotalPages = Math.max(1, Math.ceil(cancelTotal / CANCEL_ROWS_PER_PAGE));
            const cancelPage = Math.min(cancelAuditsPage, cancelTotalPages);
            const pageItems = buildCompactPageItems(cancelTotalPages, cancelPage);
            return (
              <>
          <div className="rounded-xl border border-[#D6D4CC] overflow-x-auto mx-0">
            {cancelAuditsLoading ? (
              <div className="min-h-[70px] flex items-center justify-center text-gray-500 text-xs p-4">
                กำลังโหลด...
              </div>
            ) : (
              <table className="w-full text-left text-xs min-w-[880px]">
                  <thead>
                    <tr className="border-b border-[#D6D4CC] bg-white">
                      <th className="px-2 py-1.5 sm:px-2 sm:py-2 font-semibold text-gray-700">ประเภท</th>
                      <th className="px-2 py-1.5 sm:px-2 sm:py-2 font-semibold text-gray-700">วันเริ่ม</th>
                      <th className="px-2 py-1.5 sm:px-2 sm:py-2 font-semibold text-gray-700">วันสิ้นสุด</th>
                      <th className="px-2 py-1.5 sm:px-2 sm:py-2 font-semibold text-gray-700">ช่วงเวลา</th>
                      <th className="px-2 py-1.5 sm:px-2 sm:py-2 font-semibold text-gray-700">เหตุผลที่ขอยกเลิก</th>
                      <th className="px-2 py-1.5 sm:px-2 sm:py-2 font-semibold text-gray-700">สถานะ</th>
                      <th className="px-2 py-1.5 sm:px-2 sm:py-2 font-semibold text-gray-700">ผู้อนุมัติยกเลิก</th>
                      <th className="px-2 py-1.5 sm:px-2 sm:py-2 font-semibold text-gray-700">วันที่อนุมัติ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cancelAudits.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-2 py-3 text-center text-gray-500">
                          ยังไม่มีรายการขอยกเลิก
                        </td>
                      </tr>
                    ) : (
                      cancelAudits.map((row) => {
                        const statusText =
                          row.status === 'cancel_requested'
                            ? 'ขอยกเลิก (รออนุมัติ)'
                            : row.status === 'cancelled'
                              ? 'ยกเลิกแล้ว'
                              : 'ไม่อนุมัติยกเลิก';
                        const statusClass =
                          row.status === 'cancel_requested' ? 'text-amber-700' : 'text-gray-400';
                        return (
                          <tr key={row.id} className="border-b border-gray-100 hover:bg-white">
                            <td className="px-2 py-1.5 sm:px-2 sm:py-2 text-gray-700">
                              {resolveLeaveTypeLabel(row.leave_type)}
                            </td>
                            <td className="px-2 py-1.5 sm:px-2 sm:py-2 text-gray-700">
                              {formatThaiDate(row.start_date)}
                            </td>
                            <td className="px-2 py-1.5 sm:px-2 sm:py-2 text-gray-700">
                              {formatThaiDate(row.end_date)}
                            </td>
                            <td className="px-2 py-1.5 sm:px-2 sm:py-2 text-gray-400">
                              {formatLeaveSlotLabel(row.start_date, row.end_date, row.start_time, row.end_time) || '—'}
                            </td>
                            <td
                              className="px-2 py-1.5 sm:px-2 sm:py-2 text-gray-400 max-w-[180px] truncate"
                              title={row.cancel_reason || ''}
                            >
                              {row.cancel_reason || '—'}
                            </td>
                            <td className={`px-2 py-1.5 sm:px-2 sm:py-2 ${statusClass}`}>
                              {statusText}
                            </td>
                            <td className="px-2 py-1.5 sm:px-2 sm:py-2 text-emerald-700">
                              {row.decided_by_email || '—'}
                            </td>
                            <td className="px-2 py-1.5 sm:px-2 sm:py-2 text-gray-400">
                              {row.decided_at ? formatDateTime24(row.decided_at) : '—'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
            )}
          </div>
          {!cancelAuditsLoading && cancelTotalPages > 1 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#D6D4CC] pt-3">
              <span className="text-xs text-gray-500">แถว {(cancelPage - 1) * CANCEL_ROWS_PER_PAGE + 1}–{Math.min(cancelPage * CANCEL_ROWS_PER_PAGE, cancelTotal)} จาก {cancelTotal} · หน้าแรก = ข้อมูลล่าสุด</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" onClick={() => setCancelAuditsPage((p) => Math.max(1, p - 1))} disabled={cancelPage <= 1}
                  className="px-2 py-1 rounded text-sm bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed">← ก่อนหน้า</button>
                {pageItems.map((item, idx) =>
                  item === '...' ? (
                    <span key={`cancel-ellipsis-${idx}`} className="px-2 py-1 text-sm text-gray-500">...</span>
                  ) : (
                    <button key={item} type="button" onClick={() => setCancelAuditsPage(item)}
                      className={`px-2 py-1 rounded text-sm min-w-[1.75rem] ${cancelPage === item ? 'bg-yellow-400/20 text-yellow-700' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'}`}>
                      {item}
                    </button>
                  )
                )}
                <button type="button" onClick={() => setCancelAuditsPage((p) => Math.min(cancelTotalPages, p + 1))} disabled={cancelPage >= cancelTotalPages}
                  className="px-2 py-1 rounded text-sm bg-gray-100 text-gray-900 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed">ถัดไป →</button>
              </div>
            </div>
          )}
              </>
            );
          })()}
          </div>
          )}
        </section>
      </main>

      {/* ป๊อปอัปยินดีด้วย — ครบสิทธิ์วันลาตามอายุงาน (ครั้งเดียวต่อขั้น) */}
      {entitlementMilestonePopup && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
          style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
          onClick={dismissEntitlementMilestonePopup}
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-entitlement-milestone-title"
        >
          <div
            className="rounded-t-2xl sm:rounded-2xl border border-amber-200 bg-white shadow-xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="leave-entitlement-milestone-title" className="text-lg font-bold text-amber-800">
              ยินดีด้วย!
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              คุณทำงานครบ{' '}
              <span className="font-semibold text-gray-900">{entitlementMilestonePopup.minYears} ปี</span>{' '}
              ตามสิทธิได้รับวันลาเพิ่มเป็น{' '}
              <span className="font-semibold text-amber-800">
                {entitlementMilestonePopup.personalVacationDays} วัน/ปี
              </span>
              {entitlementMilestonePopup.previousDays > 0 ? (
                <span className="text-gray-500">
                  {' '}
                  (จากเดิม {entitlementMilestonePopup.previousDays} วัน)
                </span>
              ) : null}
            </p>
            {(entitlementMilestonePopup.daysAdded ?? 0) > 0 ? (
              <p className="text-sm text-emerald-800 font-medium">
                ระบบปรับวันลาคงเหลือให้แล้ว +{entitlementMilestonePopup.daysAdded} วัน
              </p>
            ) : null}
            <p className="text-xs text-gray-500">
              สิทธิ์ลากิจ / ลาพักร้อน · {entitlementMilestonePopup.label}
            </p>
            <button
              type="button"
              onClick={dismissEntitlementMilestonePopup}
              className="w-full py-2.5 rounded-xl bg-amber-600 text-white font-medium hover:bg-amber-700 transition-colors"
            >
              รับทราบ
            </button>
          </div>
        </div>
      )}

      {/* ป๊อปอัปรายละเอียดการลารายวัน (เมื่อคนลามากกว่า 5 คน) */}
      {selectedDayLeaves && selectedDayKey && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => {
            setSelectedDayLeaves(null);
            setSelectedDayKey(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-day-detail-title"
        >
          <div
            className="rounded-t-2xl sm:rounded-2xl border border-gray-200 bg-white shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 id="leave-day-detail-title" className="text-lg font-bold text-yellow-700">
                รายละเอียดการลารายวัน
              </h3>
              <button
                type="button"
                onClick={() => {
                  setSelectedDayLeaves(null);
                  setSelectedDayKey(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200 border border-[#D6D4CC]"
              >
                ปิด
              </button>
            </div>

            <p className="text-sm text-gray-700">
              วันที่ {formatThaiDate(selectedDayKey)}
              <span className="text-gray-500"> · ทั้งหมด {selectedDayLeaves.length} รายการ</span>
            </p>

            <div className="rounded-xl border border-[#D6D4CC] overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-white border-b border-[#D6D4CC]">
                    <th className="px-3 py-2 text-left text-gray-700 font-semibold">ผู้ลา</th>
                    <th className="px-3 py-2 text-left text-gray-700 font-semibold">ประเภท</th>
                    <th className="px-3 py-2 text-left text-gray-700 font-semibold">ช่วงเวลา</th>
                    <th className="px-3 py-2 text-left text-gray-700 font-semibold">เหตุผล (ถ้ามี)</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDayLeaves.map((row) => {
                    const typeLabel = leaveTypeLabelForRow(row);
                    const timeRange = formatLeaveSlotLabel(row.start_date, row.end_date, row.start_time, row.end_time);
                    const reasonText = stripWfhSwapTag(row.reason) || '—';
                    return (
                      <tr key={row.id} className="border-b border-gray-100 last:border-b-0 hover:bg-white">
                        <td className="px-3 py-2 text-gray-700">{row.user_display_name || row.user_email}</td>
                        <td className="px-3 py-2 text-gray-700">{typeLabel}</td>
                        <td className="px-3 py-2 text-gray-700">{timeRange || '—'}</td>
                        <td className="px-3 py-2 text-gray-400 max-w-[260px] truncate" title={reasonText}>
                          {reasonText}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ป๊อปอัปรายละเอียดการลา */}
      {selectedLeave && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
          style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
          onClick={() => setSelectedLeave(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-detail-title"
        >
          <div
            className="rounded-t-2xl sm:rounded-2xl border border-gray-200 bg-white shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="leave-detail-title" className="text-lg font-bold text-yellow-700">
              รายละเอียดการลา
            </h3>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-gray-500">ชื่อ-นามสกุล</dt>
                <dd className="text-gray-900 font-medium">{selectedLeave.user_display_name || selectedLeave.user_email}</dd>
              </div>
              <div>
                <dt className="text-gray-500">อีเมล</dt>
                <dd className="text-gray-700">{selectedLeave.user_email}</dd>
              </div>
              <div>
                <dt className="text-gray-500">ประเภทการลา</dt>
                <dd className="text-gray-700">
                  {leaveTypeLabelForRow(selectedLeave)}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">วันที่เริ่ม</dt>
                <dd className="text-gray-700">{formatThaiDate(selectedLeave.start_date)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">วันที่สิ้นสุด</dt>
                <dd className="text-gray-700">{formatThaiDate(selectedLeave.end_date)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">ช่วงลา (เต็มวัน / ครึ่งวัน)</dt>
                <dd className="text-gray-700">
                  {formatLeaveSlotLabel(
                    selectedLeave.start_date,
                    selectedLeave.end_date,
                    selectedLeave.start_time,
                    selectedLeave.end_time,
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">ยื่นคำขอลาตอน</dt>
                <dd className="text-gray-700">{formatSubmittedAt(selectedLeave.created_at)}</dd>
              </div>
              {selectedLeave.reason && (
                <div>
                  <dt className="text-gray-500">เหตุผล</dt>
                  <dd className="text-gray-700 whitespace-pre-wrap">{stripWfhSwapTag(selectedLeave.reason)}</dd>
                </div>
              )}
                <div>
                <dt className="text-gray-500">สถานะ</dt>
                <dd>
                  <span
                    className={
                      selectedLeave.status === 'approved'
                        ? 'text-emerald-700'
                        : selectedLeave.status === 'rejected'
                          ? 'text-red-600'
                          : selectedLeave.status === 'cancelled'
                            ? 'text-gray-500'
                            : selectedLeave.status === 'cancel_requested'
                              ? 'text-amber-700'
                              : 'text-amber-700'
                    }
                  >
                    {selectedLeave.status === 'approved'
                      ? 'อนุมัติ'
                      : selectedLeave.status === 'rejected'
                        ? 'ไม่อนุมัติ'
                        : selectedLeave.status === 'cancelled'
                          ? 'ยกเลิกแล้ว'
                          : selectedLeave.status === 'cancel_requested'
                            ? 'ขอยกเลิก (รออนุมัติ)'
                          : 'รอตรวจ'}
                  </span>
                </dd>
              </div>
              {selectedLeave.status === 'approved' && (selectedLeave.approved_by_email || selectedLeave.approved_at) && (
                <>
                  {selectedLeave.approved_by_email && (
                    <div>
                      <dt className="text-gray-500">อนุมัติโดย</dt>
                      <dd className="text-emerald-700">{selectedLeave.approved_by_email}</dd>
                    </div>
                  )}
                  {selectedLeave.approved_at && (
                    <div>
                      <dt className="text-gray-500">วันที่อนุมัติ</dt>
                      <dd className="text-gray-700">{formatDateTime24(selectedLeave.approved_at)}</dd>
                    </div>
                  )}
                </>
              )}
            </dl>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLeave(null)}
                className="min-h-[44px] min-w-[80px] px-4 py-3 rounded-xl font-medium bg-gray-100 text-gray-900 hover:bg-gray-200 border border-gray-200 transition-colors touch-manipulation"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLeavePage;
