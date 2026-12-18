import { Calendar, Check, CornerDownRight, Hash, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

import { dueInfo, priorityOf } from '../utils/task.js';

// Một dòng task: nút tick màu theo priority, tên, mô tả, deadline; hover hiện các nút thao tác.
export function TaskItem({ task, showProject, onToggle, onEdit, onDelete, onAddSubtask, togglePending }) {
  const priority = priorityOf(task.priority);
  const due = dueInfo(task);

  return (
    <div className="group flex items-start gap-3 border-b border-line py-2.5">
      <button
        type="button"
        aria-label={task.isCompleted ? 'Bỏ hoàn thành' : 'Hoàn thành'}
        disabled={togglePending}
        onClick={() => onToggle(task)}
        className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 transition"
        style={{ borderColor: priority.color, backgroundColor: task.isCompleted ? priority.color : `color-mix(in srgb, ${priority.color} 12%, transparent)` }}
      >
        <Check className={`size-3 text-white transition ${task.isCompleted ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'}`} strokeWidth={3} style={task.isCompleted ? undefined : { color: priority.color }} />
      </button>

      <div className="min-w-0 flex-1">
        <p className={`text-sm break-words ${task.isCompleted ? 'text-ink-400 line-through' : ''}`}>{task.title}</p>
        {task.description && <p className="mt-0.5 line-clamp-2 text-xs text-ink-600">{task.description}</p>}
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {due && (
            <span className={`inline-flex items-center gap-1 ${due.tone}`}>
              <Calendar className="size-3" /> {due.label}
            </span>
          )}
          {task.parent && (
            <span className="inline-flex items-center gap-1 text-ink-400">
              <CornerDownRight className="size-3" /> {task.parent.title}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        {onAddSubtask && (
          <IconButton label="Thêm task con" onClick={() => onAddSubtask(task)}>
            <Plus className="size-4" />
          </IconButton>
        )}
        {onEdit && (
          <IconButton label="Sửa" onClick={() => onEdit(task)}>
            <Pencil className="size-4" />
          </IconButton>
        )}
        {onDelete && (
          <IconButton label="Xóa" onClick={() => onDelete(task)}>
            <Trash2 className="size-4" />
          </IconButton>
        )}
      </div>

      {showProject && task.project && (
        <Link to={`/projects/${task.project.id}`} className="hidden shrink-0 items-center gap-1 text-xs text-ink-600 hover:underline sm:flex">
          {task.project.name}
          <Hash className="size-3" style={{ color: task.project.color }} />
        </Link>
      )}
    </div>
  );
}

function IconButton({ label, onClick, children }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="rounded p-1 text-ink-400 hover:bg-neutral-100 hover:text-ink-900">
      {children}
    </button>
  );
}
