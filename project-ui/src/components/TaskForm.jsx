import { Calendar, Clock, Flag, X } from 'lucide-react';
import { useState } from 'react';

import { errorMessage } from '../services/http.js';
import { fromDueInput, PRIORITIES, priorityOf, toDueInput } from '../utils/task.js';

// Form tạo/sửa task dùng chung. `projects` có thì hiện ô chọn project (dùng ở Today).
export function TaskForm({ initial, defaultDate = '', projects, defaultProjectId, submitLabel = 'Thêm task', onSubmit, onCancel }) {
  const due = initial ? toDueInput(initial) : { date: defaultDate, time: '' };
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [date, setDate] = useState(due.date);
  const [time, setTime] = useState(due.time);
  const [priority, setPriority] = useState(initial?.priority ?? 4);
  const [projectId, setProjectId] = useState(defaultProjectId ?? projects?.[0]?.id ?? '');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setPending(true);
    setError('');
    try {
      await onSubmit({ title: title.trim(), description: description.trim() || null, priority, due: fromDueInput({ date, time }), projectId });
      if (!initial) {
        setTitle('');
        setDescription('');
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-neutral-300 bg-white p-3 shadow-sm">
      <input autoFocus className="w-full text-sm font-medium outline-none placeholder:text-ink-400" placeholder="Tên task, vd: Nộp báo cáo" maxLength={255} value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className="mt-1 w-full resize-none text-xs text-ink-600 outline-none placeholder:text-ink-400" rows={2} placeholder="Mô tả" maxLength={5000} value={description ?? ''} onChange={(e) => setDescription(e.target.value)} />

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <label className="flex items-center gap-1 rounded border border-line px-2 py-1">
          <Calendar className="size-3.5 text-green-700" />
          <input type="date" aria-label="Ngày hết hạn" className="outline-none" value={date} onChange={(e) => setDate(e.target.value)} />
          {date && (
            <button type="button" aria-label="Bỏ ngày" onClick={() => { setDate(''); setTime(''); }}>
              <X className="size-3 text-ink-400" />
            </button>
          )}
        </label>
        <label className={`flex items-center gap-1 rounded border border-line px-2 py-1 ${date ? '' : 'opacity-40'}`}>
          <Clock className="size-3.5 text-ink-600" />
          <input type="time" aria-label="Giờ (tùy chọn)" disabled={!date} className="outline-none" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <label className="flex items-center gap-1 rounded border border-line px-2 py-1">
          <Flag className="size-3.5" style={{ color: priorityOf(priority).color }} fill={priority < 4 ? priorityOf(priority).color : 'none'} />
          <select aria-label="Mức ưu tiên" className="bg-transparent outline-none" value={priority} onChange={(e) => setPriority(Number(e.target.value))}>
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>{p.name}</option>
            ))}
          </select>
        </label>
        {projects && (
          <select aria-label="Project" className="rounded border border-line bg-transparent px-2 py-1 outline-none" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>#{project.name}</option>
            ))}
          </select>
        )}
      </div>

      {error && <p className="mt-2 text-xs text-p1">{error}</p>}
      <div className="mt-3 flex justify-end gap-2 border-t border-line pt-3">
        <button type="button" className="btnGhost" onClick={onCancel}>Hủy</button>
        <button type="submit" className="btnPrimary" disabled={pending || !title.trim() || (projects && !projectId)}>
          {pending ? 'Đang lưu…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
