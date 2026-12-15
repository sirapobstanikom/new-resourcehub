/**
 * Sync hire_date + leave_days_remaining from tenure rules.
 * Usage: node scripts/sync-leave-entitlement.mjs
 * Needs VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY) in .env
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  const path = resolve(process.cwd(), '.env');
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2];
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val.trim();
  }
}

loadEnv();

const url = (process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error('Missing Supabase URL/key in .env');
  process.exit(1);
}

const supabase = createClient(url, key);

/** @type {{ email: string; aliases?: string[]; hireDate: string }[]} */
const PEOPLE = [
  { email: 'koy@minddojo.me', hireDate: '2013-11-13' },
  { email: 'tonji@minddojo.me', hireDate: '2016-01-04' },
  { email: 'namking@minddojo.me', aliases: ['namkhing@minddojo.me'], hireDate: '2016-06-16' },
  { email: 'amm@minddojo.me', hireDate: '2016-10-10' },
  { email: 'ping@minddojo.me', hireDate: '2019-11-01' },
  { email: 'film@minddojo.me', aliases: ['film@minddjo.me'], hireDate: '2021-02-01' },
  { email: 'nahm@minddojo.me', hireDate: '2022-09-15' },
  { email: 'bung@minddojo.me', aliases: ['bung@minddjo.me'], hireDate: '2022-09-26' },
  { email: 'robert@minddojo.me', aliases: ['robert@minddjo.me'], hireDate: '2023-03-07' },
  { email: 'mos@minddojo.me', hireDate: '2023-05-15' },
  { email: 'phet@minddojo.me', hireDate: '2024-01-02' },
  { email: 'pipo@minddojo.me', hireDate: '2024-03-06' },
  { email: 'sarawut@minddojo.me', hireDate: '2025-03-25' },
  { email: 'poom@minddojo.me', hireDate: '2025-08-01' },
  { email: 'prim@minddojo.me', aliases: ['prim@minddojho.me'], hireDate: '2026-03-02' },
];

/** ปีเต็มที่ครบจริง — ขยับสิทธิ์เฉพาะวันครบรอบปฏิทิน (hire + N ปี) */
function completedYearsOfService(hireDateIso, asOf = new Date()) {
  const hire = new Date(`${hireDateIso}T12:00:00Z`);
  const asOfKey = asOf.toISOString().slice(0, 10);
  const hireKey = hireDateIso.slice(0, 10);
  if (asOfKey < hireKey) return 0;
  let years = 0;
  while (years < 80) {
    const ann = new Date(hire);
    const day = hire.getUTCDate();
    ann.setUTCFullYear(hire.getUTCFullYear() + years + 1);
    if (ann.getUTCDate() !== day) ann.setUTCDate(0);
    const annKey = ann.toISOString().slice(0, 10);
    if (asOfKey < annKey) break;
    years += 1;
  }
  return years;
}

function entitledDaysFromCompletedYears(completedYears) {
  if (completedYears < 1) return 6;
  if (completedYears < 3) return 9;
  if (completedYears < 6) return 10;
  if (completedYears < 10) return 11;
  if (completedYears < 15) return 12;
  return 13;
}

function countWeekdays(startIso, endIso) {
  const start = new Date(`${startIso}T12:00:00Z`).getTime();
  const end = new Date(`${endIso}T12:00:00Z`).getTime();
  const oneDay = 24 * 60 * 60 * 1000;
  let count = 0;
  for (let t = start; t <= end; t += oneDay) {
    const day = new Date(t).getUTCDay();
    if (day !== 0 && day !== 6) count += 1;
  }
  return count;
}

function hoursBetween(startTime, endTime) {
  if (!startTime || !endTime) return 0;
  const parse = (t) => {
    const [h, m] = String(t).trim().split(':');
    return (Number(h) || 0) + (Number(m) || 0) / 60;
  };
  const s = parse(startTime);
  const e = parse(endTime);
  return e > s ? e - s : 0;
}

function leaveHours(startDate, endDate, startTime, endTime) {
  if (startDate !== endDate) return countWeekdays(startDate, endDate) * 8;
  if (!startTime?.trim() || !endTime?.trim()) return 8;
  const h = hoursBetween(startTime, endTime);
  if (h >= 7.5) return 8;
  return 4;
}

const PERSONAL = new Set(['personal_vacation', 'personal', 'vacation']);
const year = new Date().getFullYear();
const yearStart = `${year}-01-01`;
const yearEnd = `${year}-12-31`;

async function findUser(emails) {
  for (const em of emails) {
    const { data, error } = await supabase
      .from('admin_users')
      .select('email, leave_days_remaining, hire_date')
      .ilike('email', em)
      .maybeSingle();
    if (!error && data) return data;
  }
  return null;
}

async function main() {
  // ensure column exists via noop update path — if missing, SQL file must be run first
  const { data: leaveRows, error: leaveErr } = await supabase
    .from('leave_requests')
    .select('id, user_email, leave_type, start_date, end_date, start_time, end_time, status')
    .eq('status', 'approved')
    .limit(5000);

  if (leaveErr) {
    console.warn('Warn leave_requests:', leaveErr.message);
  }

  const usedByEmail = new Map();
  const seen = new Set();
  for (const r of leaveRows || []) {
    if (!PERSONAL.has(r.leave_type)) continue;
    const start = String(r.start_date || '').slice(0, 10);
    const end = String(r.end_date || '').slice(0, 10);
    if (!start || !end) continue;
    if (end < yearStart || start > yearEnd) continue;
    const key = r.id ? `id:${r.id}` : `${r.user_email}|${r.leave_type}|${start}|${end}|${r.start_time}|${r.end_time}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const email = String(r.user_email || '').trim().toLowerCase();
    if (!email) continue;
    const h = leaveHours(start, end, r.start_time, r.end_time);
    usedByEmail.set(email, (usedByEmail.get(email) || 0) + h);
  }

  console.log('email | hire | years | entitled | used | old_remaining | new_remaining');
  for (const person of PEOPLE) {
    const emails = [person.email, ...(person.aliases || [])];
    const row = await findUser(emails);
    if (!row) {
      console.log(`${person.email} | NOT FOUND in admin_users`);
      continue;
    }
    const years = completedYearsOfService(person.hireDate);
    const entitled = entitledDaysFromCompletedYears(years);
    const usedDays = Math.round(((usedByEmail.get(String(row.email).toLowerCase()) || 0) / 8) * 10) / 10;
    const newRemaining = Math.max(0, Math.round((entitled - usedDays) * 10) / 10);
    const oldRemaining = Number(row.leave_days_remaining ?? 0);

    const { error: upErr } = await supabase
      .from('admin_users')
      .update({ hire_date: person.hireDate, leave_days_remaining: newRemaining })
      .ilike('email', row.email);

    console.log(
      `${row.email} | ${person.hireDate} | ${years.toFixed(1)} | ${entitled} | ${usedDays} | ${oldRemaining} → ${newRemaining}${
        upErr ? ` | ERROR: ${upErr.message}` : ' | OK'
      }`,
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
