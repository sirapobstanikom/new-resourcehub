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

/** คำนวณอายุงานเป็นปี (ทศนิยม 1 ตำแหน่ง) จากวันเริ่มงาน */
export function yearsOfService(hireDateIso: string | null | undefined, asOf = new Date()): number | null {
  if (!hireDateIso) return null;
  const hire = new Date(`${String(hireDateIso).slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(hire.getTime())) return null;
  const ms = asOf.getTime() - hire.getTime();
  if (ms < 0) return 0;
  return Math.round((ms / (365.25 * 24 * 60 * 60 * 1000)) * 10) / 10;
}

export function completedYearsOfService(hireDateIso: string | null | undefined, asOf = new Date()): number | null {
  const y = yearsOfService(hireDateIso, asOf);
  if (y == null) return null;
  return Math.floor(y);
}

/** หาสิทธิลากิจ/พักร้อนตามอายุงานเต็มปี */
export function entitlementForTenureYears(completedYears: number): LeaveEntitlementTier {
  let matched = PERSONAL_VACATION_BY_TENURE[0];
  for (const tier of PERSONAL_VACATION_BY_TENURE) {
    if (completedYears >= tier.minYears) matched = tier;
  }
  return matched;
}

/** จำนวนวันสิทธิ์ลากิจ/พักร้อนจากปีอายุงาน (ทศนิยมปีได้) */
export function entitledPersonalVacationDaysFromYears(yearsExact: number): number {
  return entitlementForTenureYears(Math.floor(Math.max(0, yearsExact))).personalVacationDays;
}

/** จำนวนวันสิทธิ์จากวันเริ่มงาน — ไม่มี hire_date คืน null */
export function entitledPersonalVacationDays(
  hireDateIso: string | null | undefined,
  asOf = new Date(),
): number | null {
  const y = yearsOfService(hireDateIso, asOf);
  if (y == null) return null;
  return entitledPersonalVacationDaysFromYears(y);
}

export function formatEntitlementForHireDate(hireDateIso: string | null | undefined, asOf = new Date()): string {
  const days = entitledPersonalVacationDays(hireDateIso, asOf);
  const yearsExact = yearsOfService(hireDateIso, asOf);
  if (days == null || yearsExact == null) return 'ยังไม่มีวันเริ่มงาน — ยังไม่กำหนดสิทธิ์ตามอายุงาน';
  const tier = entitlementForTenureYears(Math.floor(yearsExact));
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
  const months = Math.round((yearsExact - whole) * 12);
  if (months <= 0) return `${whole} ปี`;
  return `${whole} ปี ${months} เดือน`;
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
  const hire = new Date(`${String(hireDateIso).slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(hire.getTime())) return null;
  const anniversary = new Date(hire);
  anniversary.setUTCFullYear(hire.getUTCFullYear() + minYears);
  return anniversary;
}

/** สิทธิ์ขั้นปัจจุบันถ้าครบเกณฑ์เพิ่มวันแล้ว (ไม่รวมขั้นเริ่มต้น 0 ปี) */
export function getCurrentLeaveEntitlementMilestone(
  hireDateIso: string | null | undefined,
  asOf = new Date(),
): LeaveEntitlementMilestone | null {
  const y = yearsOfService(hireDateIso, asOf);
  if (y == null) return null;
  const tier = entitlementForTenureYears(Math.floor(y));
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
