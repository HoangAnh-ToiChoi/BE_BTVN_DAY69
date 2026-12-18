import { SearchX } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import { EmptyState, ErrorState, LoadingList } from '../../components/StateViews.jsx';
import { TaskList } from '../../components/TaskList.jsx';
import { useTaskSearch } from '../../hooks/useTasks.js';

export function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const search = useTaskSearch(q);

  return (
    <section>
      <h1 className="text-2xl font-bold">Tìm kiếm</h1>
      <p className="mt-1 text-sm text-ink-600">Kết quả cho "{q}" trong mọi project{search.data ? ` · ${search.data.length} task` : ''}</p>

      <div className="mt-6">
        {!q.trim() && <EmptyState icon={SearchX} title="Nhập từ khóa ở ô tìm kiếm" />}
        {search.isLoading && <LoadingList />}
        {search.isError && <ErrorState error={search.error} onRetry={search.refetch} />}
        {search.data?.length === 0 && <EmptyState icon={SearchX} title="Không tìm thấy task nào" hint="Thử từ khóa ngắn hơn." />}
        {search.data?.length > 0 && <TaskList tasks={search.data} />}
      </div>
    </section>
  );
}
