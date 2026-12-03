import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext.jsx';
import { Logo } from './Logo.jsx';

export function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="flex items-center gap-2 px-1">
      <Logo />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{user?.name}</p>
        <p className="truncate text-xs text-ink-400">{user?.email}</p>
      </div>
      <button type="button" aria-label="Đăng xuất" title="Đăng xuất" className="rounded p-1.5 text-ink-600 hover:bg-neutral-200/60" onClick={handleLogout}>
        <LogOut className="size-4" />
      </button>
    </div>
  );
}
