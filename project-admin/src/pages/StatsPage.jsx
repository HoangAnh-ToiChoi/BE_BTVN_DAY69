import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, ListTodo, Lock, UserPlus, Users } from 'lucide-react';

import { ErrorState, LoadingList } from '../components/StateViews.jsx';
import { adminApi } from '../services/api.js';

const PRIORITY_COLORS = { 1: 'var(--color-p1)', 2: 'var(--color-p2)', 3: 'var(--color-p3)', 4: 'var(--color-p4)' };

export function StatsPage() {
  const stats = useQuery({ queryKey: ['stats'], queryFn: adminApi.stats });

  if (stats.isLoading) return <LoadingList rows={4} />;
  if (stats.isError) return <ErrorState error={stats.error} onRetry={stats.refetch} />;

  const { users, tasks, byPriority, topUsers } = stats.data;
  const maxPriority = Math.max(1, ...byPriority.map((row) => row.count));
  const donePercent = tasks.total ? Math.round((tasks.completed / tasks.total) * 100) : 0;

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">Thống kê</h1>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <StatCard icon={Users} label="Người dùng" value={users.total} />
        <StatCard icon={UserPlus} label="Mới trong 7 ngày" value={users.newLast7Days} />
        <StatCard icon={Lock} label="Đang bị khóa" value={users.locked} />
        <StatCard icon={ListTodo} label="Tổng task" value={tasks.total} />
        <StatCard icon={CheckCircle2} label={`Đã xong (${donePercent}%)`} value={tasks.completed} />
        <StatCard icon={AlertTriangle} label="Quá hạn" value={tasks.overdue} tone="text-p1" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
          <h2 className="font-semibold">Task theo mức ưu tiên</h2>
          <div className="mt-4 space-y-3" role="list" aria-label="Biểu đồ task theo mức ưu tiên">
            {byPriority.map((row) => (
              <div key={row.priority} role="listitem" className="flex items-center gap-3 text-sm">
                <span className="w-7 font-medium">P{row.priority}</span>
                <div className="h-6 flex-1 rounded bg-neutral-100">
                  <div className="h-6 rounded" style={{ width: `${(row.count / maxPriority) * 100}%`, backgroundColor: PRIORITY_COLORS[row.priority] }} />
                </div>
                <span className="w-8 text-right tabular-nums">{row.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
          <h2 className="font-semibold">Top người dùng nhiều task</h2>
          {topUsers.length === 0 ? (
            <p className="mt-4 text-sm text-ink-400">Chưa có task nào.</p>
          ) : (
            <ol className="mt-3 divide-y divide-line">
              {topUsers.map((user, index) => (
                <li key={user.id} className="flex items-center gap-3 py-2 text-sm">
                  <span className="w-5 text-ink-400">{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{user.name}</span>
                    <span className="block truncate text-xs text-ink-600">{user.email}</span>
                  </span>
                  <span className="tabular-nums">{user.taskCount} task</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

function StatCard({ icon: Icon, label, value, tone = 'text-ink-900' }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      <Icon className="size-4 text-ink-400" />
      <p className={`mt-2 text-2xl font-bold tabular-nums ${tone}`}>{value}</p>
      <p className="text-xs text-ink-600">{label}</p>
    </div>
  );
}
