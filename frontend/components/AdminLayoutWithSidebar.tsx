import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { logoutAdmin, getAdminAuthenticatedEmail } from '../lib/auth';
import { useAuth } from '../contexts/AuthContext';
import {
  EMPLOYEE_DEPT_IDS,
  EMPLOYEE_DEPT_LABELS,
  EMPLOYEES,
  type EmployeeDeptId,
} from '../lib/employeeDirectory';
import { isUnlimitedLeaveEmail } from '../lib/leaveEntitlement';

const ADMIN_LEAVE_MANAGER_EMAILS = ['pink@minddojo.me', 'koy@minddojo.me', 'tonji@minddojo.me'];
const DEPRECATED_ADMIN_EMAIL = 'admin@minddojo.me';

const QUICK_MENU_ITEMS = [
  { to: '/admin/leave', label: '1. ระบบลา' },
  { to: '/admin/course-outings/trainer', label: '2. Dashboard รายการออกหลักสูตร วิทยากร' },
  { to: '/admin/course-outings/support', label: '3. Dashboard รายการออกหลักสูตร ทีมซับพอท' },
] as const;

function formatDayValue(days: number | null | undefined): string {
  const v = Number(days ?? 0);
  if (Number.isNaN(v)) return '0 วัน';
  return `${Number.isInteger(v) ? v : v.toFixed(1)} วัน`;
}

const AdminLayoutWithSidebar: React.FC = () => {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.email?.toLowerCase() === DEPRECATED_ADMIN_EMAIL.toLowerCase()) {
      logoutAdmin();
      signOut().then(() => navigate('/admin/login', { replace: true }));
    }
  }, [user?.email, signOut, navigate]);
  const isLeave = location.pathname === '/admin/leave';
  const isLeaveManage = location.pathname === '/admin/leave/manage';
  const isCourseOutingTrainer = location.pathname === '/admin/course-outings/trainer';
  const isCourseOutingSupport = location.pathname === '/admin/course-outings/support';
  const isQuickMenuActive = isLeave || isCourseOutingTrainer || isCourseOutingSupport;
  const isAdminLeavePage = isLeave;
  const isStickycloud = location.pathname === '/admin/rooms';
  const isMinddojoUsers = location.pathname === '/admin/minddojo-users';
  const isInnoClubSecondVote = location.pathname === '/admin/innoclub-2-vote';
  const isInnoClubDashboard = location.pathname === '/admin/innoclub-dashboard';
  const isTeambuildingDashboard = location.pathname === '/admin/teambuilding-dashboard';
  const isInnovationEvaluatees = location.pathname === '/admin/innovation-evaluatees';
  const isAssessmentLinks = location.pathname === '/admin/assessment-links';
  const isPdfCompress = location.pathname === '/admin/pdf-compress';
  const isChangePassword = location.pathname === '/admin/change-password';
  const isTeamDigitalWorks = location.pathname === '/admin/teamdigital-works';
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const showLeaveManageLink = user?.email != null && ADMIN_LEAVE_MANAGER_EMAILS.includes(user.email);
  type AdminUserRow = {
    username?: string | null;
    full_name: string | null;
    phone: string | null;
    department: string | null;
    leave_days_remaining: number;
    personal_remaining: number;
    sick_remaining: number;
    annual_remaining: number;
    unpaid_remaining: number;
  };
  const [adminUser, setAdminUser] = useState<AdminUserRow | null>(null);
  const [adminUserError, setAdminUserError] = useState<string | null>(null);
  const [adminUserNoRow, setAdminUserNoRow] = useState(false);
  const [adminUserLoaded, setAdminUserLoaded] = useState(false);
  const [wfhUsedThisMonth, setWfhUsedThisMonth] = useState<boolean>(false);
  const [employeesOpen, setEmployeesOpen] = useState(false);
  const [employeeDeptOpen, setEmployeeDeptOpen] = useState<Record<EmployeeDeptId, boolean>>(() => ({
    it: false,
    trainer: false,
    ceo: false,
    sales: false,
    production: false,
    admin: false,
  }));

  const persistedAdminEmail = getAdminAuthenticatedEmail();
  const displayName =
    adminUser?.full_name?.trim() ||
    adminUser?.username?.trim() ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    persistedAdminEmail?.split('@')[0] ||
    persistedAdminEmail ||
    'Admin';

  const defaultAdminUser: AdminUserRow = {
    username: null,
    full_name: null,
    phone: null,
    department: null,
    leave_days_remaining: 10,
    personal_remaining: 15,
    sick_remaining: 30,
    annual_remaining: 6,
    unpaid_remaining: 0,
  };

  const fetchAdminUser = React.useCallback(async () => {
    const log = (msg: string, obj?: unknown) => console.log('[AdminSidebar]', msg, obj ?? '');
    log('fetchAdminUser called', { userEmail: user?.email, isSupabaseConfigured, hasUser: !!user });

    if (!isSupabaseConfigured || !user?.email) {
      log('skip fetch: no supabase or no user email');
      setAdminUserError(null);
      setAdminUser(null);
      setAdminUserNoRow(false);
      setAdminUserLoaded(false);
      return;
    }
    setAdminUserError(null);
    const normalizedEmail = user.email.trim().toLowerCase();
    const { data: sessionData } = await supabase.auth.getSession();
    log('current Supabase session', { hasSession: !!sessionData?.session, email: sessionData?.session?.user?.email });
    log('querying admin_users for email', normalizedEmail);
    const queryAdminUser = async () =>
      await supabase
        .from('admin_users')
        .select('username, full_name, phone, department, leave_days_remaining, personal_remaining, sick_remaining, annual_remaining, unpaid_remaining')
        .ilike('email', normalizedEmail)
        .maybeSingle();
    let { data, error } = await queryAdminUser();
    if (error && /jwt|token|session|auth/i.test(error.message || '')) {
      log('retry after refreshSession due auth-ish error', error.message);
      await supabase.auth.refreshSession();
      const retry = await queryAdminUser();
      data = retry.data;
      error = retry.error;
    }

    log('admin_users response', { rawData: data, rawError: error, errorMessage: error?.message });

    setAdminUserLoaded(true);
    if (error) {
      log('admin_users error', error.message);
      setAdminUserError(error.message);
      setAdminUserNoRow(false);
      setAdminUser({ ...defaultAdminUser });
      return;
    }
    if (data) {
      const d = data as AdminUserRow;
      const payload = {
        full_name: d.full_name ?? null,
        username: d.username ?? null,
        phone: d.phone ?? null,
        department: d.department ?? null,
        leave_days_remaining: d.leave_days_remaining ?? 10,
        personal_remaining: d.personal_remaining ?? 15,
        sick_remaining: d.sick_remaining ?? 30,
        annual_remaining: d.annual_remaining ?? 6,
        unpaid_remaining: d.unpaid_remaining ?? 0,
      };
      log('admin_users OK, setting state', payload);
      setAdminUserNoRow(false);
      setAdminUser(payload);
    } else {
      log('admin_users no row (data null), using defaults');
      setAdminUserError(null);
      setAdminUserNoRow(true);
      setAdminUser({ ...defaultAdminUser });
    }
  }, [user?.email]);

  // ดึงข้อมูล admin_users ตอนโหลดและเมื่อเปลี่ยนหน้าในแอดมิน
  useEffect(() => {
    fetchAdminUser();
  }, [fetchAdminUser, location.pathname]);

  // เมื่อกลับมาเปิดแท็บ (เช่น แก้ใน Supabase แล้วกลับมา) ให้ดึงค่าใหม่
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible' || !user?.id || !isSupabaseConfigured) return;
      fetchAdminUser();
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth() + 1;
      const monthStart = `${y}-${String(m).padStart(2, '0')}-01`;
      const lastDay = new Date(y, m, 0).getDate();
      const monthEnd = `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      supabase
        .from('leave_requests')
        .select('id')
        .eq('user_id', user.id)
        .eq('leave_type', 'wfh')
        .eq('status', 'approved')
        .gte('end_date', monthStart)
        .lte('start_date', monthEnd)
        .then(({ data }) => setWfhUsedThisMonth((data?.length ?? 0) > 0));
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [fetchAdminUser, user?.id]);

  // ปิด drawer เมื่อเปลี่ยน route (มือถือ)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // ล็อก scroll หลังเมื่อเปิด sidebar บนมือถือ
  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [sidebarOpen]);

  // WFH เดือนนี้ใช้แล้วหรือยัง (1 วัน/เดือน)
  useEffect(() => {
    if (!isSupabaseConfigured || !user?.id) return;
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const monthStart = `${y}-${String(m).padStart(2, '0')}-01`;
    const lastDay = new Date(y, m, 0).getDate();
    const monthEnd = `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    supabase
      .from('leave_requests')
      .select('id')
      .eq('user_id', user.id)
      .eq('leave_type', 'wfh')
      .eq('status', 'approved')
      .gte('end_date', monthStart)
      .lte('start_date', monthEnd)
      .then(({ data }) => setWfhUsedThisMonth((data?.length ?? 0) > 0));
  }, [user?.id]);

  const sidebarContent = (
    <>
      <div className="flex flex-col gap-4 pb-6 border-b border-[#D6D4CC]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-yellow-500 bg-yellow-100 text-2xl font-bold text-yellow-800">
          {(adminUser?.full_name?.trim() || displayName).charAt(0).toUpperCase()}
        </div>
        <div className="text-center space-y-1">
          <p className="font-semibold text-gray-900 truncate text-sm" title={displayName}>
            {displayName}
          </p>
          <p className="text-xs text-gray-500">ชื่อ · นามสกุล</p>
        </div>
        <div className="text-sm text-gray-600 space-y-1.5">
          {adminUser?.phone != null && adminUser.phone !== '' && (
            <p><span className="text-gray-500">โทร</span> <span className="text-gray-800">{adminUser.phone}</span></p>
          )}
          {adminUser?.department != null && adminUser.department !== '' && (
            <p><span className="text-gray-500">แผนก</span> <span className="text-gray-800">{adminUser.department}</span></p>
          )}
          <p>
            <span className="text-gray-500">ลากิจ / พักร้อน (รวม)</span>{' '}
            <span className="font-bold text-yellow-800">
              {isUnlimitedLeaveEmail(user?.email)
                ? 'ไม่จำกัด (CEO)'
                : `${adminUser?.leave_days_remaining ?? 10} วัน`}
            </span>
          </p>
          <p>
            <span className="text-gray-500">ลาคงเหลือ (ลาป่วย)</span>{' '}
            <span className="font-bold text-yellow-800">{formatDayValue(adminUser?.sick_remaining ?? 30)}</span>
          </p>
          <p>
            <span className="text-gray-500">ลาคงเหลือ (ลาไม่รับเงิน)</span>{' '}
            <span className="font-bold text-yellow-800">{formatDayValue(adminUser?.unpaid_remaining ?? 0)}</span>
          </p>
          <p>
            <span className="text-gray-500">Work from Home เดือนนี้</span>{' '}
            <span className={`font-bold ${wfhUsedThisMonth ? 'text-amber-800' : 'text-emerald-800'}`}>
              {wfhUsedThisMonth ? 'ใช้แล้ว (ลาอีกได้เดือนถัดไป)' : 'ยังใช้ได้'}
            </span>
          </p>

          <div className="rounded-lg border border-[#D6D4CC] bg-gray-50 overflow-hidden">
            <button
              type="button"
              onClick={() => setEmployeesOpen((o) => !o)}
              className="w-full flex items-center justify-between px-2.5 py-2 text-left hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-gray-800 truncate text-xs">รายชื่อพนักงาน</span>
                <span className="text-[11px] text-gray-500 whitespace-nowrap">({EMPLOYEES.length} คน)</span>
              </div>
              <svg
                className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${employeesOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {employeesOpen && (
              <div className="px-2 pb-2 pt-0 border-t border-[#D6D4CC] max-h-[min(50vh,20rem)] overflow-y-auto">
                <p className="text-[11px] text-gray-500 mt-2 mb-2">อ้างอิงสำหรับยื่นคำขอลา (ชื่อ-เบอร์โทร)</p>
                <div className="space-y-1.5">
                  {EMPLOYEE_DEPT_IDS.map((deptId) => {
                    const deptEmployees = EMPLOYEES.filter((e) => e.dept === deptId);
                    const isOpen = employeeDeptOpen[deptId];
                    return (
                      <div key={deptId} className="rounded-md border border-[#D6D4CC] bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setEmployeeDeptOpen((prev) => ({
                              ...prev,
                              [deptId]: !prev[deptId],
                            }))
                          }
                          className="w-full flex items-center justify-between px-2 py-1.5 text-left hover:bg-gray-100 transition-colors"
                        >
                          <span className="text-[11px] font-bold text-gray-800 truncate">
                            {EMPLOYEE_DEPT_LABELS[deptId]}
                          </span>
                          <span className="text-[10px] text-gray-500">({deptEmployees.length})</span>
                        </button>
                        {isOpen && (
                          <div className="px-1.5 pb-1.5 max-h-36 overflow-y-auto">
                            {deptEmployees.length === 0 ? (
                              <div className="text-[11px] text-gray-500 px-1 py-1">ยังไม่มีข้อมูล</div>
                            ) : (
                              <div className="space-y-1">
                                {deptEmployees.map((e) => (
                                  <div
                                    key={e.name}
                                    className="flex flex-col gap-0.5 rounded bg-gray-50 border border-[#D6D4CC] px-2 py-1"
                                  >
                                    <span className="text-[11px] text-gray-800 font-medium leading-snug">{e.name}</span>
                                    <span className="text-[10px] text-gray-400 font-mono break-all">{e.phone}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
        {adminUserError && (
          <div className="text-xs text-amber-700/90 bg-amber-50 rounded-lg p-2 space-y-1">
            <p>โหลด admin_users ไม่ได้: {adminUserError}</p>
            <p className="text-gray-500 mt-1">ให้เปิด Supabase → SQL Editor แล้วรันไฟล์ `backend/supabase/fix_admin_users_leave_manager_policy.sql`</p>
          </div>
        )}
        {adminUserNoRow && !adminUserError && (
          <div className="text-xs text-amber-700/90 bg-amber-50 rounded-lg p-2 space-y-1">
            <p>ไม่พบแถวใน admin_users สำหรับอีเมลนี้ (แสดงค่าเริ่มต้น)</p>
            <p className="text-gray-500 mt-1">1) รัน Supabase → SQL Editor ไฟล์ `backend/supabase/fix_admin_users_leave_manager_policy.sql`</p>
            <p className="text-gray-500">2) หรือเพิ่มแถวในตาราง admin_users ให้ email ตรงกับที่ล็อกอิน</p>
          </div>
        )}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-gray-500">ข้อมูลจาก admin_users</span>
          {user?.email && (
            <button
              type="button"
              onClick={() => fetchAdminUser()}
              className="text-xs text-yellow-700 hover:text-yellow-700 underline"
            >
              โหลดใหม่
            </button>
          )}
        </div>
      </div>

      <nav className="flex-1 pt-4 space-y-1">
        <details className="group rounded-lg">
          <summary
            className={`list-none cursor-pointer py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors flex items-center justify-between border ${
              isQuickMenuActive
                ? 'bg-[#FFCC00]/30 text-gray-900 font-medium border-[#FFCC00]/50'
                : 'text-gray-800 bg-[#FFCC00]/15 border-[#FFCC00]/30 hover:bg-[#FFCC00]/25 hover:text-gray-900'
            }`}
          >
            <span>ระบบลา MindDojo</span>
            <svg className="w-4 h-4 transition-transform group-open:rotate-180 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="mt-1 ml-2 space-y-1 border-l border-yellow-400/20 pl-2">
            {QUICK_MENU_ITEMS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`block py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#FFCC00]/25 text-gray-900 font-medium'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </details>
        {showLeaveManageLink && (
          <Link
            to="/admin/leave/manage"
            className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
              isLeaveManage
                ? 'bg-[#FFCC00]/25 text-gray-900 font-medium'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            จัดการคำขอลา
          </Link>
        )}
        <Link
          to="/admin"
          className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${!isLeave && !isLeaveManage && !isCourseOutingTrainer && !isCourseOutingSupport && !isStickycloud && !isMinddojoUsers && !isInnoClubSecondVote && !isInnoClubDashboard && !isTeambuildingDashboard && !isInnovationEvaluatees && !isAssessmentLinks && !isPdfCompress && !isChangePassword && !isTeamDigitalWorks ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
          ดูข้อมูล Database
        </Link>
        <Link
          to="/admin/teamdigital-works"
          className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${isTeamDigitalWorks ? 'bg-cyan-100 text-cyan-950 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
          เก็บผลงาน TeamDigital
        </Link>
        <Link
          to="/admin/pdf-compress"
          className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${isPdfCompress ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
          ลดขนาดไฟล์ PDF
        </Link>
        <Link
          to="/admin/change-password"
          className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${isChangePassword ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
          เปลี่ยนรหัสผ่าน
        </Link>
        <Link
          to="/admin/assessment-links"
          className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${isAssessmentLinks ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
          All Link & QR Code Assessment
        </Link>
        <Link
          to="/admin/minddojo-users"
          className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${isMinddojoUsers ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
          อนุมัติผู้ใช้ Assessment
        </Link>
        <Link
          to="/admin/rooms"
          className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${isStickycloud ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
          Workshop Board MindDoJo
        </Link>
        <a
          href="/activity-registration"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors group"
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-yellow-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            ลงทะเบียนกิจกรรม
          </span>
          <svg className="w-3.5 h-3.5 text-gray-500 group-hover:text-yellow-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
        <a
          href="/links"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors group"
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-yellow-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            เก็บลิ้ง
          </span>
          <svg className="w-3.5 h-3.5 text-gray-500 group-hover:text-yellow-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
        <Link
          to="/admin/innoclub-dashboard"
          className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${isInnoClubDashboard ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
          InnoClub Game — กรอกทีม & คะแนน / Satisfaction
        </Link>
        <Link
          to="/admin/teambuilding-dashboard"
          className={`block py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${isTeambuildingDashboard ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
        >
          DASHBOARD TEAMBUILDING
        </Link>
        <a
          href="/evaluation/teambuilding"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors group"
        >
          <span>TEAMBUILDING — จอแสดงผล</span>
          <svg className="w-3.5 h-3.5 text-gray-500 group-hover:text-yellow-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
        <a
          href="/evaluation/innoclub-game"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors group"
        >
          <span>InnoClub Game — หน้าผลลัพธ์ Top 4</span>
          <svg className="w-3.5 h-3.5 text-gray-500 group-hover:text-yellow-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
        <a
          href="/evaluation/innoclub-satisfaction"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors group"
        >
          <span>InnoClub — จอ Satisfaction</span>
          <svg className="w-3.5 h-3.5 text-gray-500 group-hover:text-yellow-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
        <details className="group rounded-lg">
          <summary className="list-none cursor-pointer py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors flex items-center justify-between">
            <span>All Eva</span>
            <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="mt-1 ml-2 space-y-1 border-l border-[#D6D4CC] pl-2">
            <a
              href="/evaluation/innoclub"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              แบบประเมิน InnoClub
            </a>
            <a
              href="/evaluation/innoclub-2"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              แบบประเมิน InnoClub ครั้งที่ 2
            </a>
            <Link
              to="/admin/innoclub-2-vote"
              className={`block py-2 px-3 rounded-lg text-sm font-medium transition-colors ${isInnoClubSecondVote ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
            >
              Admin โหวต InnoClub ครั้งที่ 2
            </Link>
            <a
              href="/evaluation/innovation"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              แบบประเมิน Innovation
            </a>
            <Link
              to="/admin/innovation-evaluatees"
              className={`block py-2 px-3 rounded-lg text-sm font-medium transition-colors ${isInnovationEvaluatees ? 'bg-[#FFCC00]/25 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
            >
              Admin Innovation — รายชื่อผู้ถูกประเมิน
            </Link>
            <a
              href="/evaluation/innovation/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              Dashboard Innovation
            </a>
            <a
              href="/evaluation/eva-editor"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              Eva editor
            </a>
            <a
              href="/evaluation/eva-one-page"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              Eva-สรุป1หน้า
            </a>
          </div>
        </details>
        <details className="group rounded-lg">
          <summary className="list-none cursor-pointer py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors flex items-center justify-between">
            <span>Thai Beverage · Amazing Race</span>
            <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="mt-1 ml-2 space-y-1 border-l border-[#D6D4CC] pl-2">
            <a
              href="/evaluation/form/eva-THAI-BEVERAGE-CAN-LIMITED-EVA"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              แบบประเมินทีม (EVA)
            </a>
            <a
              href="/evaluation/tba-amazing-race/videos"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              อัปโหลดวิดีโอ
            </a>
            <a
              href="/evaluation/tba-amazing-race/videos/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              Dashboard วิดีโอ
            </a>
          </div>
        </details>
        <details className="group rounded-lg">
          <summary className="list-none cursor-pointer py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors flex items-center justify-between">
            <span>Hogwarts Game</span>
            <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="mt-1 ml-2 space-y-1 border-l border-[#D6D4CC] pl-2">
            <a
              href="/evaluation/innoclub-hogwarts"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              Admin Hogwarts
            </a>
            <a
              href="/evaluation/innoclub-hogwarts-guest"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              Guest Hogwarts
            </a>
          </div>
        </details>
        <a
          href="/course-wheel"
          target="_blank"
          rel="noopener noreferrer"
          className="block py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          วงล้อหลักสูตร
        </a>
        <a
          href="/peer-feedback"
          target="_blank"
          rel="noopener noreferrer"
          className="block py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          Peer Feedback — Audience Grid
        </a>
        <a
          href="/elevate-answer-key"
          target="_blank"
          rel="noopener noreferrer"
          className="block py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          ELEVATE · ANSWER KEY
        </a>
        <a
          href="/elevate-pretest-posttest-editor"
          target="_blank"
          rel="noopener noreferrer"
          className="block py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          Pretest-Posttest editor
        </a>
        <a
          href="/round-role"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors group"
        >
          <span>Round Role — บทบาทตามรอบ</span>
          <svg className="w-3.5 h-3.5 text-gray-500 group-hover:text-yellow-700 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
        <details className="group rounded-lg">
          <summary className="list-none cursor-pointer py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors flex items-center justify-between">
            <span>Whale Done Role Play</span>
            <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div className="mt-1 ml-2 space-y-1 border-l border-[#D6D4CC] pl-2">
            <a
              href="/gamification/whale-done-role-play/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              Dashboard — คำตอบที่กรอก
            </a>
            <a
              href="/gamification/whale-done-role-play/v1"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              v1
            </a>
            <a
              href="/gamification/whale-done-role-play/v2"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              v2
            </a>
            <a
              href="/gamification/whale-done-role-play/v3"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              v3 <span className="text-[10px] text-gray-600">(ยังไม่มีข้อมูล)</span>
            </a>
          </div>
        </details>
      </nav>

      <button
        type="button"
        onClick={async () => {
          logoutAdmin();
          await supabase.auth.signOut();
          window.location.href = '/admin/login';
        }}
        className={`mt-auto py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors ${isAdminLeavePage ? 'md:hidden' : ''}`}
      >
        ออกจากระบบ
      </button>
    </>
  );

  return (
    <div className="flex min-h-dvh bg-[#F3F2ED] text-gray-900 selection:bg-yellow-400 selection:text-black">
      {/* Mobile: hamburger (touch-friendly 44px) + overlay */}
      <button
        type="button"
        onClick={() => setSidebarOpen(true)}
        className="md:hidden fixed z-40 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D6D4CC] bg-white text-gray-900 shadow-sm touch-manipulation hover:bg-gray-50 active:bg-gray-100"
        style={{ top: 'max(env(safe-area-inset-top), 0.5rem)', left: 'max(env(safe-area-inset-left), 0.5rem)' }}
        aria-label="เปิดเมนู"
      >
        <svg className="h-6 w-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden
          />
          <aside
            className="fixed bottom-0 left-0 top-0 z-50 flex w-72 max-w-[min(85vw,320px)] flex-col overflow-hidden border-r border-[#D6D4CC] bg-white shadow-xl md:hidden"
            style={{ paddingTop: 'max(env(safe-area-inset-top), 1rem)', paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <div className="mb-2 flex shrink-0 justify-end px-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="-m-2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 active:bg-gray-200"
                aria-label="ปิดเมนู"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pb-6">
              {sidebarContent}
            </div>
          </aside>
        </>
      )}

      {/* Desktop: sidebar คงที่ เลื่อนในแถบเอง — เนื้อหาอยู่ข้าง ๆ ไม่ถูกดันลง */}
      <aside className="hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto border-r border-[#D6D4CC] bg-white px-4 py-6 shadow-sm shadow-black/[0.03] md:flex">
        {sidebarContent}
      </aside>
      <div className="min-h-dvh min-w-0 flex-1 overflow-x-hidden bg-[#F3F2ED] text-gray-900 pt-14 pl-[max(4rem,calc(1rem+env(safe-area-inset-left)))] md:pt-0 md:pl-0">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayoutWithSidebar;
