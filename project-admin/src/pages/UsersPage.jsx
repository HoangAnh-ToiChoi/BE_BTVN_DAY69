import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, UserX } from 'lucide-react';
import { useState } from 'react';

import { ConfirmDialog } from '../components/Modal.jsx';
import { EmptyState, ErrorState, LoadingList } from '../components/StateViews.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { adminApi } from '../services/api.js';
import { errorMessage } from '../services/http.js';
import { UsersTable } from './UsersTable.jsx';

const PAGE_SIZE = 10;

export function UsersPage() {
  const { user: me } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const [target, setTarget] = useState(null);
  const [error, setError] = useState('');

  const users = useQuery({ queryKey: ['users', page, q], queryFn: () => adminApi.users({ page, pageSize: PAGE_SIZE, q: q || undefined }), placeholderData: keepPreviousData });
  const lock = useMutation({
    mutationFn: ({ id, isLocked }) => adminApi.setLocked(id, isLocked),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    setQ(input.trim());
  }

  async function confirmLock() {
    setError('');
    try {
      await lock.mutateAsync({ id: target.id, isLocked: !target.isLocked });
    } catch (err) {
      setError(errorMessage(err));
    }
    setTarget(null);
  }

  const data = users.data;

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Người dùng {data && <span className="text-base font-normal text-ink-600">({data.total})</span>}</h1>
        <form onSubmit={handleSearch} className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 size-4 text-ink-400" />
          <input aria-label="Tìm theo email" className="input pl-8" placeholder="Tìm theo email…" value={input} onChange={(e) => setInput(e.target.value)} />
        </form>
      </div>

      {error && <div className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-p1">{error}</div>}

      <div className="mt-4">
        {users.isLoading && <LoadingList rows={5} />}
        {users.isError && <ErrorState error={users.error} onRetry={users.refetch} />}
        {data?.items.length === 0 && <EmptyState icon={UserX} title="Không có người dùng phù hợp" />}
        {data?.items.length > 0 && <UsersTable users={data.items} meId={me.id} onToggleLock={setTarget} />}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-end gap-2 text-sm">
          <button type="button" className="btnGhost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Trước</button>
          <span className="tabular-nums">Trang {data.page} / {data.totalPages}</span>
          <button type="button" className="btnGhost" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Sau</button>
        </div>
      )}

      {target && (
        <ConfirmDialog
          title={target.isLocked ? 'Mở khóa tài khoản?' : 'Khóa tài khoản?'}
          message={target.isLocked ? `${target.email} sẽ đăng nhập lại được.` : `${target.email} sẽ bị đăng xuất ngay và không đăng nhập được nữa.`}
          confirmLabel={target.isLocked ? 'Mở khóa' : 'Khóa'}
          pending={lock.isPending}
          onConfirm={confirmLock}
          onClose={() => setTarget(null)}
        />
      )}
    </section>
  );
}
