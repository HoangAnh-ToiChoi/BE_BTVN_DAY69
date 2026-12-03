import { useState } from 'react';
import { Link } from 'react-router-dom';

import { authApi } from '../../services/api.js';
import { errorMessage } from '../../services/http.js';
import { AuthLayout, Field, Notice } from './AuthLayout.jsx';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    try {
      const data = await authApi.forgotPassword(email);
      setResult({ tone: 'success', text: data.message });
    } catch (err) {
      setResult({ tone: 'error', text: errorMessage(err) });
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout title="Quên mật khẩu" subtitle="Nhập email, chúng tôi sẽ gửi liên kết đặt lại mật khẩu (hiệu lực 30 phút)." footer={<Link to="/login" className="font-medium text-brand-600 hover:underline">← Quay lại đăng nhập</Link>}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {result && <Notice tone={result.tone}>{result.text}</Notice>}
        <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit" className="btnPrimary w-full py-2" disabled={pending}>{pending ? 'Đang gửi…' : 'Gửi liên kết'}</button>
      </form>
    </AuthLayout>
  );
}
