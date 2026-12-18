import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';

import { useAuth } from '../../contexts/AuthContext.jsx';
import { authApi } from '../../services/api.js';
import { errorCode, errorMessage } from '../../services/http.js';
import { AuthLayout, Field, Notice } from './AuthLayout.jsx';

const REASONS = { locked: 'Tài khoản của bạn đã bị khóa.', expired: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.' };

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(REASONS[params.get('reason')] ?? '');
  const [unverified, setUnverified] = useState(false);
  const [info, setInfo] = useState('');
  const [pending, setPending] = useState(false);

  if (user) return <Navigate to="/today" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setError('');
    setInfo('');
    try {
      await login(form);
      navigate('/today');
    } catch (err) {
      setUnverified(errorCode(err) === 'EMAIL_NOT_VERIFIED');
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    await authApi.resendVerification(form.email).catch(() => undefined);
    setInfo('Đã gửi lại email xác thực. Kiểm tra hộp thư (cả mục Spam).');
  }

  return (
    <AuthLayout title="Đăng nhập" subtitle="Chào mừng trở lại 👋" footer={<>Chưa có tài khoản? <Link to="/register" className="font-medium text-brand-600 hover:underline">Đăng ký</Link></>}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Notice>
            {error}
            {unverified && (
              <button type="button" className="ml-1 font-medium underline" onClick={resend}>Gửi lại email</button>
            )}
          </Notice>
        )}
        {info && <Notice tone="success">{info}</Notice>}
        <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Field label="Mật khẩu" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <div className="text-right text-sm">
          <Link to="/forgotPassword" className="text-ink-600 hover:underline">Quên mật khẩu?</Link>
        </div>
        <button type="submit" className="btnPrimary w-full py-2" disabled={pending}>{pending ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
      </form>
    </AuthLayout>
  );
}
