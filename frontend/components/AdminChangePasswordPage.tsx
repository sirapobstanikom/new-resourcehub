import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { setAdminAuthenticated, setAdminAuthenticatedEmail } from '../lib/auth';

function normalizeAdminEmail(input: string): string {
  const t = input.trim().toLowerCase();
  if (!t) return t;
  if (t.includes('@')) return t;
  return `${t}@minddojo.me`;
}

const AdminChangePasswordPage: React.FC = () => {
  const { user } = useAuth();
  const [email, setEmail] = useState(() => user?.email ?? '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const cleanEmail = normalizeAdminEmail(email);
    if (!cleanEmail) {
      setMessage({ type: 'error', text: 'กรุณากรอกอีเมลหรือ username' });
      return;
    }
    if (!oldPassword) {
      setMessage({ type: 'error', text: 'กรุณากรอกรหัสผ่านเดิม' });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'รหัสผ่านใหม่กับยืนยันรหัสผ่านไม่ตรงกัน' });
      return;
    }
    if (oldPassword === newPassword) {
      setMessage({ type: 'error', text: 'รหัสผ่านใหม่ต้องต่างจากรหัสผ่านเดิม' });
      return;
    }
    if (!isSupabaseConfigured) {
      setMessage({ type: 'error', text: 'ยังไม่ได้ตั้งค่า Supabase' });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-change-password', {
        body: {
          email: cleanEmail,
          old_password: oldPassword,
          new_password: newPassword,
        },
      });

      if (error) {
        // fallback: เปลี่ยนผ่าน Auth โดยตรงถ้ายังไม่ได้ deploy function
        const missingFn = /not found|failed to send|FunctionsHttpError|404/i.test(
          error.message || '',
        );
        if (!missingFn) {
          setMessage({ type: 'error', text: error.message || 'เปลี่ยนรหัสผ่านไม่สำเร็จ' });
          return;
        }

        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: oldPassword,
        });
        if (signInErr) {
          setMessage({ type: 'error', text: 'อีเมลหรือรหัสผ่านเดิมไม่ถูกต้อง' });
          return;
        }
        const { error: updErr } = await supabase.auth.updateUser({ password: newPassword });
        if (updErr) {
          setMessage({ type: 'error', text: updErr.message || 'อัปเดตรหัสผ่านไม่สำเร็จ' });
          return;
        }
        setAdminAuthenticated();
        setAdminAuthenticatedEmail(cleanEmail);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setMessage({
          type: 'success',
          text: 'เปลี่ยนรหัสผ่านสำเร็จ — ใช้รหัสใหม่เข้าสู่ระบบได้ทันที',
        });
        return;
      }

      const payload = data as { ok?: boolean; error?: string; message?: string } | null;
      if (!payload?.ok) {
        setMessage({
          type: 'error',
          text: payload?.error || 'เปลี่ยนรหัสผ่านไม่สำเร็จ',
        });
        return;
      }

      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessage({
        type: 'success',
        text: payload.message || 'เปลี่ยนรหัสผ่านสำเร็จ — ใช้รหัสใหม่เข้าสู่ระบบได้ทันที',
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'เกิดข้อผิดพลาด กรุณาลองใหม่',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="md-page items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="md-card rounded-[32px] p-10 shadow-md">
          <div className="flex flex-col items-center mb-8">
            <BrandLogo className="mb-5 text-[34px]" tone="dark" />
            <h1 className="text-2xl font-semibold tracking-tight text-center text-gray-900">
              เปลี่ยนรหัสผ่าน <span className="text-[#9A7200]">Admin</span>
            </h1>
            <p className="mt-2 text-sm text-gray-600 text-center">
              กรอกอีเมล รหัสเดิม และรหัสใหม่ — ระบบจะอัปเดตใน Authentication
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cp-email" className="block text-sm font-medium text-gray-600 mb-2">
                User / อีเมล
              </label>
              <input
                id="cp-email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@minddojo.me"
                required
                autoComplete="username"
                className="w-full px-4 py-3 rounded-xl md-input"
              />
              <p className="mt-1 text-xs text-gray-500">
                พิมพ์เต็ม เช่น pink@minddojo.me หรือแค่ชื่อก่อน @ ก็ได้
              </p>
            </div>

            <div>
              <label htmlFor="cp-old" className="block text-sm font-medium text-gray-600 mb-2">
                รหัสผ่านเดิม
              </label>
              <input
                id="cp-old"
                type={showPasswords ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 rounded-xl md-input"
              />
            </div>

            <div>
              <label htmlFor="cp-new" className="block text-sm font-medium text-gray-600 mb-2">
                รหัสผ่านใหม่
              </label>
              <input
                id="cp-new"
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                required
                minLength={6}
                autoComplete="new-password"
                className="w-full px-4 py-3 rounded-xl md-input"
              />
            </div>

            <div>
              <label htmlFor="cp-confirm" className="block text-sm font-medium text-gray-600 mb-2">
                ยืนยันรหัสผ่านใหม่
              </label>
              <input
                id="cp-confirm"
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                autoComplete="new-password"
                className="w-full px-4 py-3 rounded-xl md-input"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="text-xs font-semibold text-gray-600 hover:text-gray-900"
            >
              {showPasswords ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
            </button>

            {message && (
              <div
                className={`p-3 rounded-xl text-sm ${
                  message.type === 'success'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {message.text}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="md-btn-primary w-full !rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'กำลังเปลี่ยนรหัสผ่าน...' : 'เปลี่ยนรหัสผ่าน'}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-6 space-x-3">
            <Link to="/admin/login" className="font-medium text-gray-700 hover:underline">
              เข้าสู่ระบบ Admin
            </Link>
            <span>·</span>
            <Link to="/admin" className="font-medium text-gray-700 hover:underline">
              หน้า Admin
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminChangePasswordPage;
