import { Menu } from 'lucide-react';
import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext.jsx';
import { Sidebar } from './Sidebar.jsx';

// Khung sau đăng nhập: sidebar cố định ở màn rộng, trượt ra ở màn hẹp.
export function AppLayout() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);

  if (loading) return <div className="flex h-full items-center justify-center text-sm text-ink-400">Đang tải…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex h-full">
      <div className="hidden border-r border-line md:block">
        <Sidebar />
      </div>

      {open && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="h-full shadow-xl">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
          <button type="button" aria-label="Đóng menu" className="flex-1 bg-black/30" onClick={() => setOpen(false)} />
        </div>
      )}

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="sticky top-0 z-10 flex items-center bg-white/90 px-3 py-2 backdrop-blur md:hidden">
          <button type="button" aria-label="Mở menu" className="rounded p-1.5 hover:bg-neutral-100" onClick={() => setOpen(true)}>
            <Menu className="size-5" />
          </button>
        </div>
        <div className="mx-auto max-w-3xl px-4 pb-16 pt-4 sm:px-8 md:pt-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
