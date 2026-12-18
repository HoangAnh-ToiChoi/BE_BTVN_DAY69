import { BarChart3, LogOut, ShieldCheck, Users } from 'lucide-react';
import { Navigate, NavLink, Outlet } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext.jsx';

const navClass = ({ isActive }) => `flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition ${isActive ? 'bg-white/15 text-white' : 'text-neutral-300 hover:bg-white/10'}`;

export function AdminLayout() {
  const { user, loading, logout } = useAuth();

  if (loading) return <div className="flex h-full items-center justify-center text-sm text-ink-400">Đang tải…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-full bg-neutral-50">
      <header className="bg-neutral-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2.5">
          <span className="mr-4 flex items-center gap-2 font-semibold text-white">
            <ShieldCheck className="size-5 text-brand-500" /> Tasko Admin
          </span>
          <nav className="flex gap-1">
            <NavLink to="/stats" className={navClass}><BarChart3 className="size-4" /> Thống kê</NavLink>
            <NavLink to="/users" className={navClass}><Users className="size-4" /> Người dùng</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-2 text-sm text-neutral-300">
            <span className="hidden sm:inline">{user.email}</span>
            <button type="button" aria-label="Đăng xuất" title="Đăng xuất" className="rounded p-1.5 hover:bg-white/10" onClick={logout}>
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
