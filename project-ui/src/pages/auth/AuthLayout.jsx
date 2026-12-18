import { Link } from 'react-router-dom';

import { Logo } from '../../components/Logo.jsx';

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-full items-center justify-center bg-brand-50 px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-6 flex justify-center">
          <Logo withText />
        </Link>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h1 className="text-xl font-bold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-ink-600">{subtitle}</p>}
          <div className="mt-5">{children}</div>
        </div>
        {footer && <p className="mt-4 text-center text-sm text-ink-600">{footer}</p>}
      </div>
    </div>
  );
}

export function Field({ label, ...props }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input className="input mt-1" {...props} />
    </label>
  );
}

export function Notice({ tone = 'error', children }) {
  const style = tone === 'error' ? 'bg-red-50 text-p1' : 'bg-green-50 text-green-800';
  return <div className={`rounded-md px-3 py-2 text-sm ${style}`}>{children}</div>;
}
