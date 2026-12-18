import { AlertTriangle, CalendarDays, CalendarRange, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

import { useProjectMutations, useProjects } from '../hooks/useProjects.js';
import { useTaskView } from '../hooks/useTasks.js';
import { ProjectFormModal } from './ProjectFormModal.jsx';
import { UserMenu } from './UserMenu.jsx';

const navClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition ${isActive ? 'bg-brand-100 text-brand-700' : 'hover:bg-neutral-200/60'}`;

export function Sidebar({ onNavigate }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);
  const projects = useProjects();
  const { create } = useProjectMutations();
  const todayOpen = useTaskView('today').data?.filter((task) => !task.isCompleted).length;
  const overdueCount = useTaskView('overdue').data?.length;

  function handleSearch(event) {
    event.preventDefault();
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
    onNavigate?.();
  }

  return (
    <aside className="flex h-full w-72 flex-col bg-sidebar px-3 py-3">
      <UserMenu />

      <form onSubmit={handleSearch} className="relative mt-3">
        <Search className="absolute left-2.5 top-2.5 size-4 text-ink-400" />
        <input aria-label="Tìm task" className="input pl-8" placeholder="Tìm task…" maxLength={100} value={q} onChange={(e) => setQ(e.target.value)} />
      </form>

      <nav className="mt-3 space-y-0.5" onClick={onNavigate}>
        <NavLink to="/today" className={navClass}>
          <CalendarDays className="size-[18px] text-green-700" /> <span className="flex-1">Hôm nay</span>
          <Count value={todayOpen} />
        </NavLink>
        <NavLink to="/upcoming" className={navClass}>
          <CalendarRange className="size-[18px] text-p3" /> <span className="flex-1">Sắp tới</span>
        </NavLink>
        <NavLink to="/overdue" className={navClass}>
          <AlertTriangle className="size-[18px] text-p1" /> <span className="flex-1">Quá hạn</span>
          <Count value={overdueCount} />
        </NavLink>
      </nav>

      <div className="mt-5 flex items-center justify-between px-2">
        <p className="text-sm font-semibold text-ink-600">Projects</p>
        <button type="button" aria-label="Thêm project" className="rounded p-1 text-ink-600 hover:bg-neutral-200/60" onClick={() => setCreating(true)}>
          <Plus className="size-4" />
        </button>
      </div>

      <nav className="mt-1 flex-1 space-y-0.5 overflow-y-auto" onClick={onNavigate}>
        {projects.isLoading && <div className="skeleton mx-2 h-6" />}
        {projects.isError && (
          <button type="button" className="px-2 text-xs text-p1 underline" onClick={() => projects.refetch()}>
            Lỗi tải project — thử lại
          </button>
        )}
        {projects.data?.length === 0 && <p className="px-2 text-xs text-ink-400">Chưa có project. Bấm + để tạo.</p>}
        {projects.data?.map((project) => (
          <NavLink key={project.id} to={`/projects/${project.id}`} className={navClass}>
            <span className="ml-1 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
            <span className="flex-1 truncate">{project.name}</span>
            <Count value={project.openTaskCount} />
          </NavLink>
        ))}
      </nav>

      {creating && <ProjectFormModal onSubmit={(values) => create.mutateAsync(values)} onClose={() => setCreating(false)} />}
    </aside>
  );
}

function Count({ value }) {
  if (!value) return null;
  return <span className="text-xs text-ink-400">{value}</span>;
}
