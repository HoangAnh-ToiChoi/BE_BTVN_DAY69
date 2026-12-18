import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { CalendarCheck } from 'lucide-react';
import { useState } from 'react';

import { AddTaskButton } from '../../components/AddTaskButton.jsx';
import { EmptyState, ErrorState, LoadingList } from '../../components/StateViews.jsx';
import { TaskForm } from '../../components/TaskForm.jsx';
import { TaskList } from '../../components/TaskList.jsx';
import { useProjects } from '../../hooks/useProjects.js';
import { useTaskMutations, useTaskView } from '../../hooks/useTasks.js';
import { todayInput } from '../../utils/task.js';

export function TodayPage() {
  const today = useTaskView('today');
  const projects = useProjects();
  const { create } = useTaskMutations();
  const [adding, setAdding] = useState(false);
  const openCount = today.data?.filter((task) => !task.isCompleted).length ?? 0;

  return (
    <section>
      <h1 className="text-2xl font-bold">Hôm nay</h1>
      <p className="mt-1 text-sm text-ink-600">
        {format(new Date(), "EEEE, d 'tháng' M", { locale: vi })} · {openCount} task cần làm
      </p>

      <div className="mt-6">
        {today.isLoading && <LoadingList />}
        {today.isError && <ErrorState error={today.error} onRetry={today.refetch} />}
        {today.data?.length === 0 && !adding && <EmptyState icon={CalendarCheck} title="Hôm nay rảnh rang!" hint="Không có task nào hết hạn hôm nay. Thêm task để bắt đầu." />}
        {today.data && <TaskList tasks={today.data} />}

        {adding ? (
          projects.data?.length ? (
            <div className="mt-2">
              <TaskForm projects={projects.data} defaultDate={todayInput()} onSubmit={(values) => create.mutateAsync(values)} onCancel={() => setAdding(false)} />
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-600">Tạo một project ở thanh bên trước, rồi thêm task.</p>
          )
        ) : (
          <AddTaskButton onClick={() => setAdding(true)} />
        )}
      </div>
    </section>
  );
}
