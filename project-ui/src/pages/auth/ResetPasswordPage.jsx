import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { authApi } from '../../services/api.js';
import { errorMessage } from '../../services/http.js';
import { AuthLayout, Field, Notice } from './AuthLayout.jsx';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (password !== confirm) {
      setResult({ tone: 'error', text: 'Mật khẩu nhập lại không khớp' });
      return;
    }
    setPending(true);
    try {
      const data = await authApi.resetPassword({ token, password });
      setResult({ tone: 'success', text: data.message, done: true });
    } catch (err) {
      setResult({ tone: 'error', text: errorMessage(err) });
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout title="Đặt mật khẩu mới" footer={<Link to="/login" className="font-medium text-brand-600 hover:underline">← Quay lại đăng nhập</Link>}>
      {result?.done ? (
        <div className="space-y-4">
          <Notice tone="success">{result.text}</Notice>
          <Link to="/login" className="btnPrimary w-full py-2">Đăng nhập</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {result && <Notice tone={result.tone}>{result.text}</Notice>}
          <Field label="Mật khẩu mới (tối thiểu 8 ký tự)" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field label="Nhập lại mật khẩu" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <button type="submit" className="btnPrimary w-full py-2" disabled={pending || !token}>{pending ? 'Đang lưu…' : 'Đổi mật khẩu'}</button>
        </form>
      )}
    </AuthLayout>
  );
}
