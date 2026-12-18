import { X } from 'lucide-react';
import { useEffect } from 'react';

// Hộp thoại đơn giản: bấm nền hoặc Esc để đóng.
export function Modal({ title, onClose, children, width = 'max-w-md' }) {
  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh]" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`w-full ${width} rounded-xl bg-white shadow-2xl`} onMouseDown={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="font-semibold">{title}</h2>
          <button type="button" aria-label="Đóng" className="rounded p-1 text-ink-600 hover:bg-neutral-100" onClick={onClose}>
            <X className="size-4" />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Xóa', pending, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-ink-600">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btnGhost" onClick={onClose}>
          Hủy
        </button>
        <button type="button" className="btnPrimary" disabled={pending} onClick={onConfirm}>
          {pending ? 'Đang xóa…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
