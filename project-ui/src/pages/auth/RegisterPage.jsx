import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { authApi } from '../../services/api.js';
import { errorMessage } from '../../services/http.js';
import { AuthLayout, Field, Notice } from './AuthLayout.jsx';

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      const data = await authApi.register(form);
      setSentTo(data.user.email);
    } catch (err) {
      const details = err.response?.data?.error?.details;
      setError(details?.map((d) => d.message).join('. ') || errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  if (sentTo) {
    return (
      <AuthLayout title="Kiểm tra email của bạn">
        <div className="text-center">
          <MailCheck className="mx-auto size-12 text-green-700" strokeWidth={1.5} />
          <p className="mt-3 text-sm text-ink-600">
            Chúng tôi đã gửi liên kết xác thực tới <b>{sentTo}</b>. Bấm vào liên kết trong 24 giờ để kích hoạt tài khoản.
          </p>
          <Link to="/login" className="btnPrimary mt-5 w-full py-2">Về trang đăng nhập</Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Tạo tài khoản" subtitle="Sắp xếp công việc của bạn trong vài phút" footer={<>Đã có tài khoản? <Link to="/login" className="font-medium text-brand-600 hover:underline">Đăng nhập</Link></>}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Notice>{error}</Notice>}
        <Field label="Tên" autoComplete="name" required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Field label="Mật khẩu (tối thiểu 8 ký tự)" type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit" className="btnPrimary w-full py-2" disabled={pending}>{pending ? 'Đang tạo…' : 'Đăng ký'}</button>
      </form>
    </AuthLayout>
  );
}
