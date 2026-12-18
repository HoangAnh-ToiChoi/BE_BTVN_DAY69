import { AlertCircle, RotateCw } from 'lucide-react';

import { errorMessage } from '../services/http.js';

// 3 trạng thái dùng chung cho mọi màn hình danh sách: đang tải, rỗng, lỗi.

export function LoadingList({ rows = 4 }) {
  return (
    <div className="space-y-3 py-2" aria-label="Đang tải">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-start gap-3 border-b border-line pb-3">
          <div className="skeleton size-5 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-3 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, hint }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      {Icon && <Icon className="mb-3 size-12 text-neutral-300" strokeWidth={1.5} />}
      <p className="font-medium">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-sm text-ink-600">{hint}</p>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      <AlertCircle className="mb-3 size-10 text-p1" strokeWidth={1.5} />
      <p className="font-medium">Không tải được dữ liệu</p>
      <p className="mt-1 text-sm text-ink-600">{errorMessage(error)}</p>
      <button type="button" className="btnGhost mt-4" onClick={onRetry}>
        <RotateCw className="size-4" /> Thử lại
      </button>
    </div>
  );
}
