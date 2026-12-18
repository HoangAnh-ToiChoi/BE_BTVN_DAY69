import { Plus } from 'lucide-react';

export function AddTaskButton({ onClick, label = 'Thêm task' }) {
  return (
    <button type="button" onClick={onClick} className="group mt-2 flex w-full items-center gap-2 py-2 text-sm text-ink-600 hover:text-brand-600">
      <span className="flex size-[18px] items-center justify-center rounded-full text-brand-500 group-hover:bg-brand-500 group-hover:text-white">
        <Plus className="size-4" />
      </span>
      {label}
    </button>
  );
}
