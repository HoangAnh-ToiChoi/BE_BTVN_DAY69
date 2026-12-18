import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { CalendarRange } from 'lucide-react';

import { EmptyState, ErrorState, LoadingList } from '../../components/StateViews.jsx';
import { TaskList } from '../../components/TaskList.jsx';
import { useTaskView } from '../../hooks/useTasks.js';
import { dayLabel } from '../../utils/task.js';

// 7 ngày tới, mỗi ngày một nhóm (BE luôn trả đủ 7 nhóm, ngày trống thì mảng rỗng).
export function UpcomingPage() {
  const upcoming = useTaskView('upcoming');
  const total = upcoming.data?.reduce((sum, group) => sum + group.tasks.length, 0) ?? 0;

  return (
    <section>
      <h1 className="text-2xl font-bold">Sắp tới</h1>
      <p className="mt-1 text-sm text-ink-600">7 ngày kể từ hôm nay · {total} task chưa xong</p>

      <div className="mt-6">
        {upcoming.isLoading && <LoadingList rows={6} />}
        {upcoming.isError && <ErrorState error={upcoming.error} onRetry={upcoming.refetch} />}
        {upcoming.data && total === 0 && <EmptyState icon={CalendarRange} title="7 ngày tới chưa có việc gì" hint="Đặt deadline cho task để chúng xuất hiện ở đây." />}
        {upcoming.data &&
          total > 0 &&
          upcoming.data.map((group) => {
            const date = parseISO(group.date);
            return (
              <div key={group.date} className="mb-6">
                <h2 className="border-b border-line pb-1.5 text-sm font-semibold">
                  {format(date, 'd MMM', { locale: vi })} · <span className="font-normal text-ink-600">{dayLabel(date)}</span>
                </h2>
                {group.tasks.length ? <TaskList tasks={group.tasks} /> : <p className="py-2.5 text-xs text-ink-400">Không có task</p>}
              </div>
            );
          })}
      </div>
    </section>
  );
}
