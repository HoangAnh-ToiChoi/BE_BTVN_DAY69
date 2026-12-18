import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { authApi } from '../../services/api.js';
import { errorMessage } from '../../services/http.js';
import { AuthLayout } from './AuthLayout.jsx';

// Mở từ link trong email: gọi xác thực đúng một lần (StrictMode chạy effect 2 lần, token chỉ dùng được 1 lần).
export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const called = useRef(false);
  const [state, setState] = useState({ status: 'loading', message: '' });

  useEffect(() => {
    if (called.current) return;
    called.current = true;
    authApi
      .verifyEmail(token)
      .then(() => setState({ status: 'success', message: 'Email đã được xác thực. Bạn có thể đăng nhập.' }))
      .catch((err) => setState({ status: 'error', message: errorMessage(err) }));
  }, [token]);

  const icons = {
    loading: <Loader2 className="mx-auto size-12 animate-spin text-ink-400" />,
    success: <CheckCircle2 className="mx-auto size-12 text-green-700" strokeWidth={1.5} />,
    error: <XCircle className="mx-auto size-12 text-p1" strokeWidth={1.5} />,
  };

  return (
    <AuthLayout title="Xác thực email">
      <div className="text-center">
        {icons[state.status]}
        <p className="mt-3 text-sm text-ink-600">{state.status === 'loading' ? 'Đang xác thực…' : state.message}</p>
        {state.status !== 'loading' && (
          <Link to="/login" className="btnPrimary mt-5 w-full py-2">Đến trang đăng nhập</Link>
        )}
      </div>
    </AuthLayout>
  );
}
