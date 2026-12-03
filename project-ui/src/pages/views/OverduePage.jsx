import { PartyPopper } from 'lucide-react';

import { EmptyState, ErrorState, LoadingList } from '../../components/StateViews.jsx';
import { TaskList } from '../../components/TaskList.jsx';
import { useTaskView } from '../../hooks/useTasks.js';

export function OverduePage() {
  const overdue = useTaskView('overdue');

  return (
    <section>
      <h1 className="text-2xl font-bold">Quá hạn</h1>
      <p className="mt-1 text-sm text-ink-600">Task chưa hoàn thành đã qua deadline, cũ nhất lên đầu</p>

      <div className="mt-6">
        {overdue.isLoading && <LoadingList />}
        {overdue.isError && <ErrorState error={overdue.error} onRetry={overdue.refetch} />}
        {overdue.data?.length === 0 && <EmptyState icon={PartyPopper} title="Không có task quá hạn" hint="Bạn đang theo kịp mọi deadline." />}
        {overdue.data?.length > 0 && <TaskList tasks={overdue.data} />}
      </div>
    </section>
  );
}
