/**
 * สิทธิวันลาตามอายุงาน (MindDoJo)
 * ใช้แสดงรายละเอียดในหน้าแอดมิน — ค่าคงเหลือจริงเก็บที่ admin_users.*_remaining
 */

export type LeaveEntitlementTier = {
  /** อายุงานขั้นต่ำ (ปีเต็ม) */
  minYears: number;
  /** ป้ายกำกับช่วงอายุงาน */
  label: string;
  /** ลากิจ / ลาพักร้อน รวม (วัน/ปี) */
  personalVacationDays: number;
  note?: string;
};

/** อายุงานครบ → ได้ลากิจ/พักร้อนกี่วันต่อปี */
export const PERSONAL_VACATION_BY_TENURE: LeaveEntitlementTier[] = [
  {
    minYears: 0,
    label: 'น้อยกว่า 1 ปี',
    personalVacationDays: 6,
  },
  {
    minYears: 1,
    label: '1 ปี ถึงไม่เกิน 3 ปี',
    personalVacationDays: 9,
  },
  {
    minYears: 3,
    label: '3 ปี ถึงไม่เกิน 6 ปี',
    personalVacationDays: 10,
  },
  {
    minYears: 6,
    label: '6 ปี ถึงไม่เกิน 10 ปี',
    personalVacationDays: 11,
  },
  {
    minYears: 10,
    label: '10 ปี ถึงไม่เกิน 15 ปี',
    personalVacationDays: 12,
  },
  {
    minYears: 15,
    label: '15 ปีขึ้นไป',
    personalVacationDays: 13,
  },
];

/** สิทธิประเภทอื่น (คงที่ต่อปี / ต่อเดือน) */
export const FIXED_LEAVE_ENTITLEMENT = {
  sickDaysPerYear: 30,
  unpaidNote: 'ตามพิจารณา / ไม่มีโควต้าคงที่ในระบบ (ติดตามยอดคงเหลือถ้ามีการตั้งค่า)',
  wfhDaysPerMonth: 1,
} as const;

/** CEO — ลากิจ/พักร้อนไม่จำกัดโควตา */
export const UNLIMITED_LEAVE_EMAILS = ['gee@minddojo.me', 'pink@minddojo.me'] as const;

export function isUnlimitedLeaveEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return (UNLIMITED_LEAVE_EMAILS as readonly string[]).includes(email.trim().toLowerCase());
}

/** วันที่ตามปฏิทิน Asia/Bangkok เป็น YYYY-MM-DD */
export function toBangkokDateKey(d: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  if (!y || !m || !day) return d.toISOString().slice(0, 10);
  return `${y}-${m}-${day}`;
}

/** บวกปีบนวันที่ ISO (YYYY-MM-DD) แบบปฏิทิน — ไม่ใช้ 365.25 */
export function addCalendarYearsToIsoDate(isoDate: string, years: number): string {
  const [y0, m0, d0] = String(isoDate).slice(0, 10).split('-').map((x) => Number(x));
  if (!y0 || !m0 || !d0) return String(isoDate).slice(0, 10);
  const y = y0 + years;
  const daysInMonth = new Date(Date.UTC(y, m0, 0)).getUTCDate();
  const d = Math.min(d0, daysInMonth);
  return `${y}-${String(m0).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** วันครบรอบปีปฏิทินจากวันเริ่มงาน (+N ปี) — คืน Date ที่ noon UTC ของวันนั้น */
export function tenureAnniversaryDate(hireDateIso: string, years: number): Date | null {
  const key = String(hireDateIso).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || years < 0) return null;
  const annKey = addCalendarYearsToIsoDate(key, years);
  const anniversary = new Date(`${annKey}T12:00:00Z`);
  if (Number.isNaN(anniversary.getTime())) return null;
  return anniversary;
}

/**
 * ปีเต็มที่ครบจริงแล้ว — ขยับก็ต่อเมื่อถึงวันครบรอบ (hire_date + N ปี) เท่านั้น
 * ตัวอย่าง: เริ่ม 02/01/2567 (2024-01-02) → ครบ 3 ปี วันที่ 2027-01-02 เท่านั้น
 */
export function completedYearsOfService(
  hireDateIso: string | null | undefined,
  asOf = new Date(),
): number | null {
  if (!hireDateIso) return null;
  const hireKey = String(hireDateIso).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hireKey)) return null;
  const asOfKey = toBangkokDateKey(asOf);
  if (asOfKey < hireKey) return 0;

  let years = 0;
  while (years < 80) {
    const annKey = addCalendarYearsToIsoDate(hireKey, years + 1);
    if (asOfKey < annKey) break;
    years += 1;
  }
  return years;
}

/**
 * อายุงานเป็นปี (ทศนิยม 1 ตำแหน่ง) สำหรับแสดงผล
 * ใช้ floor ไม่ใช่ round — กันปัดขึ้นเป็น 3.0 ก่อนวันครบรอบ 3 ปี
 * สิทธิ์วันลายึด completedYearsOfService เท่านั้น
 */
export function yearsOfService(hireDateIso: string | null | undefined, asOf = new Date()): number | null {
  const completed = completedYearsOfService(hireDateIso, asOf);
  if (completed == null || !hireDateIso) return null;
  const hireKey = String(hireDateIso).slice(0, 10);
  const prevKey = completed <= 0 ? hireKey : addCalendarYearsToIsoDate(hireKey, completed);
  const nextKey = addCalendarYearsToIsoDate(hireKey, completed + 1);
  const asOfKey = toBangkokDateKey(asOf);
  const asOfMs = new Date(`${asOfKey}T12:00:00Z`).getTime();
  const prevMs = new Date(`${prevKey}T12:00:00Z`).getTime();
  const nextMs = new Date(`${nextKey}T12:00:00Z`).getTime();
  if (asOfMs <= prevMs) return completed;
  if (nextMs <= prevMs) return completed;
  const frac = Math.min(1, Math.max(0, (asOfMs - prevMs) / (nextMs - prevMs)));
  // อย่างมาก completed.9 — ไม่ปัดขึ้นเป็นปีถัดไปก่อนวันครบ
  return Math.floor((completed + frac) * 10) / 10;
}

/** หาสิทธิลากิจ/พักร้อนตามอายุงานเต็มปีที่ครบแล้ว */
export function entitlementForTenureYears(completedYears: number): LeaveEntitlementTier {
  let matched = PERSONAL_VACATION_BY_TENURE[0];
  for (const tier of PERSONAL_VACATION_BY_TENURE) {
    if (completedYears >= tier.minYears) matched = tier;
  }
  return matched;
}

/** จำนวนวันสิทธิ์ลากิจ/พักร้อนจากปีอายุงานเต็มที่ครบแล้ว */
export function entitledPersonalVacationDaysFromYears(yearsExact: number): number {
  return entitlementForTenureYears(Math.floor(Math.max(0, yearsExact))).personalVacationDays;
}

/** จำนวนวันสิทธิ์จากวันเริ่มงาน — ขยับเฉพาะเมื่อครบวันครบรอบแล้ว */
export function entitledPersonalVacationDays(
  hireDateIso: string | null | undefined,
  asOf = new Date(),
): number | null {
  const completed = completedYearsOfService(hireDateIso, asOf);
  if (completed == null) return null;
  return entitlementForTenureYears(completed).personalVacationDays;
}

export function formatEntitlementForHireDate(hireDateIso: string | null | undefined, asOf = new Date()): string {
  const days = entitledPersonalVacationDays(hireDateIso, asOf);
  const completed = completedYearsOfService(hireDateIso, asOf);
  if (days == null || completed == null) return 'ยังไม่มีวันเริ่มงาน — ยังไม่กำหนดสิทธิ์ตามอายุงาน';
  const tier = entitlementForTenureYears(completed);
  return `${days} วัน/ปี · ${tier.label}`;
}

/**
 * คำนวณสิทธิ์ตามอายุงานจากวันลาทั้งหมดของคนนั้น (ลากิจ/พักร้อนคงเหลือในระบบ)
 * จับคู่กับ tier ที่จำนวนวันใกล้เคียงที่สุด
 */
export function entitlementFromTotalLeaveDays(totalLeaveDays: number): LeaveEntitlementTier {
  const days = Math.max(0, Number(totalLeaveDays) || 0);
  const uniqueTiers = [...PERSONAL_VACATION_BY_TENURE]
    .sort((a, b) => a.personalVacationDays - b.personalVacationDays)
    .filter((t, i, arr) => i === 0 || t.personalVacationDays !== arr[i - 1].personalVacationDays);

  let best = uniqueTiers[0];
  let bestDiff = Math.abs(best.personalVacationDays - days);
  for (const tier of uniqueTiers) {
    const diff = Math.abs(tier.personalVacationDays - days);
    if (diff < bestDiff || (diff === bestDiff && tier.personalVacationDays <= days)) {
      best = tier;
      bestDiff = diff;
    }
  }
  // ถ้าวันลามากกว่าทุก tier → ใช้ tier สูงสุด
  const maxTier = uniqueTiers[uniqueTiers.length - 1];
  if (days >= maxTier.personalVacationDays) return maxTier;
  return best;
}

export function formatEntitlementFromLeaveDays(totalLeaveDays: number): string {
  const days = Math.max(0, Number(totalLeaveDays) || 0);
  const tier = entitlementFromTotalLeaveDays(days);
  const dayLabel = Number.isInteger(days) ? String(days) : days.toFixed(1);
  return `${dayLabel} วัน · เทียบเท่า${tier.label}`;
}

export function formatYearsOfServiceLabel(yearsExact: number | null): string {
  if (yearsExact == null) return 'ยังไม่มีวันเริ่มงานในระบบ';
  if (yearsExact < 1) {
    const months = Math.max(0, Math.floor(yearsExact * 12));
    return months <= 0 ? 'เพิ่งเริ่มงาน' : `ประมาณ ${months} เดือน`;
  }
  const whole = Math.floor(yearsExact);
  // ใช้ floor ของเศษเดือน — ไม่ปัดขึ้นจนดูเหมือนครบปีถัดไป
  const months = Math.floor((yearsExact - whole) * 12);
  if (months <= 0) return `${whole} ปี`;
  return `${whole} ปี ${months} เดือน`;
}

/** ป้ายอายุงานจากวันเริ่มงาน — อิงวันครบรอบจริง */
export function formatYearsOfServiceFromHire(
  hireDateIso: string | null | undefined,
  asOf = new Date(),
): string {
  const completed = completedYearsOfService(hireDateIso, asOf);
  if (completed == null || !hireDateIso) return 'ยังไม่มีวันเริ่มงานในระบบ';
  const hireKey = String(hireDateIso).slice(0, 10);
  const prevKey = completed <= 0 ? hireKey : addCalendarYearsToIsoDate(hireKey, completed);
  const asOfKey = toBangkokDateKey(asOf);
  const prev = new Date(`${prevKey}T12:00:00Z`);
  const asOfNoon = new Date(`${asOfKey}T12:00:00Z`);
  const monthDiff =
    (asOfNoon.getUTCFullYear() - prev.getUTCFullYear()) * 12 +
    (asOfNoon.getUTCMonth() - prev.getUTCMonth());
  const months = Math.max(0, Math.min(11, monthDiff));

  if (completed <= 0) {
    if (months <= 0) return 'เพิ่งเริ่มงาน';
    return `ประมาณ ${months} เดือน`;
  }
  if (months <= 0) return `${completed} ปี`;
  return `${completed} ปี ${months} เดือน`;
}

/** ข้อมูล milestone เมื่อครบเกณฑ์สิทธิ์วันลาขั้นถัดไป */
export type LeaveEntitlementMilestone = {
  minYears: number;
  personalVacationDays: number;
  previousDays: number;
  label: string;
  /** จำนวนวันที่ต้องบวกเข้า leave_days_remaining (ถ้ามี) */
  daysAdded?: number;
};

/** จำนวนวันลาที่ต้องเพิ่มเมื่อขยับจากขั้นที่เคย ack แล้ว → ขั้นปัจจุบัน */
export function leaveEntitlementMilestoneDelta(
  milestone: LeaveEntitlementMilestone,
  ackedMinYears: number | null,
): number {
  const fromDays =
    ackedMinYears == null
      ? milestone.previousDays
      : entitlementForTenureYears(ackedMinYears).personalVacationDays;
  return Math.max(0, Math.round((milestone.personalVacationDays - fromDays) * 10) / 10);
}

function leaveMilestoneAckStorageKey(email: string): string {
  return `leave_entitlement_milestone_ack:${email.trim().toLowerCase()}`;
}

/** อ่าน minYears ของสิทธิ์ที่เคย acknowledge แล้ว (null = ยังไม่เคย) */
export function getAckedLeaveEntitlementMinYears(email: string | null | undefined): number | null {
  if (!email) return null;
  try {
    const raw = localStorage.getItem(leaveMilestoneAckStorageKey(email));
    if (raw == null || raw === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

/** บันทึกว่าเคยเห็นป๊อปอัปสิทธิ์ขั้นนี้แล้ว */
export function ackLeaveEntitlementMinYears(email: string | null | undefined, minYears: number): void {
  if (!email) return;
  try {
    const prev = getAckedLeaveEntitlementMinYears(email);
    const next = prev == null ? minYears : Math.max(prev, minYears);
    localStorage.setItem(leaveMilestoneAckStorageKey(email), String(next));
  } catch {
    /* ignore quota / private mode */
  }
}

function milestoneAnniversaryUtc(hireDateIso: string, minYears: number): Date | null {
  return tenureAnniversaryDate(hireDateIso, minYears);
}

/** สิทธิ์ขั้นปัจจุบันถ้าครบวันครบรอบเกณฑ์แล้ว (ไม่รวมขั้นเริ่มต้น 0 ปี) */
export function getCurrentLeaveEntitlementMilestone(
  hireDateIso: string | null | undefined,
  asOf = new Date(),
): LeaveEntitlementMilestone | null {
  const completed = completedYearsOfService(hireDateIso, asOf);
  if (completed == null) return null;
  const tier = entitlementForTenureYears(completed);
  if (tier.minYears <= 0) return null;
  const prev = [...PERSONAL_VACATION_BY_TENURE]
    .filter((t) => t.minYears < tier.minYears)
    .sort((a, b) => a.minYears - b.minYears)
    .pop();
  return {
    minYears: tier.minYears,
    personalVacationDays: tier.personalVacationDays,
    previousDays: prev?.personalVacationDays ?? 0,
    label: tier.label,
  };
}

/**
 * ป๊อปอัปยินดีด้วยเมื่อครบสิทธิ์ — แสดงครั้งเดียวต่อขั้น
 * - ถ้ายังไม่เคยเข้าหน้านี้: baseline เงียบเมื่อครบมานานแล้ว (>60 วัน) เพื่อไม่รบกวนคนเก่า
 * - ถ้าเคยเข้าแล้วและเพิ่งขยับขั้น: แสดงทันที
 */
export function shouldShowLeaveEntitlementMilestone(
  email: string | null | undefined,
  hireDateIso: string | null | undefined,
  asOf = new Date(),
): LeaveEntitlementMilestone | null {
  if (!email || isUnlimitedLeaveEmail(email)) return null;
  const milestone = getCurrentLeaveEntitlementMilestone(hireDateIso, asOf);
  if (!milestone || !hireDateIso) return null;

  const acked = getAckedLeaveEntitlementMinYears(email);
  if (acked != null && milestone.minYears <= acked) return null;

  const anniversary = milestoneAnniversaryUtc(hireDateIso, milestone.minYears);
  if (!anniversary || asOf.getTime() < anniversary.getTime()) return null;

  if (acked == null) {
    const daysSince =
      (asOf.getTime() - anniversary.getTime()) / (24 * 60 * 60 * 1000);
    // คนที่ครบมานานแล้ว: จำเงียบ ไม่เด้งย้อนหลังตอน deploy
    if (daysSince > 60) {
      ackLeaveEntitlementMinYears(email, milestone.minYears);
      return null;
    }
  }

  return milestone;
}
