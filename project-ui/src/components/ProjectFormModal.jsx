import { Check } from 'lucide-react';
import { useState } from 'react';

import { errorMessage } from '../services/http.js';
import { PROJECT_COLORS } from '../utils/task.js';
import { Modal } from './Modal.jsx';

// Tạo hoặc sửa project: tên + chọn một màu trong bảng màu.
export function ProjectFormModal({ project, onSubmit, onClose }) {
  const [name, setName] = useState(project?.name ?? '');
  const [color, setColor] = useState(project?.color ?? PROJECT_COLORS[0]);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      await onSubmit({ name: name.trim(), color });
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <Modal title={project ? 'Sửa project' : 'Thêm project'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium">
          Tên
          <input autoFocus className="input mt-1" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="vd: Học tập" />
        </label>
        <div>
          <p className="text-sm font-medium">Màu</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PROJECT_COLORS.map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`Màu ${value}`}
                aria-pressed={color === value}
                onClick={() => setColor(value)}
                className="flex size-7 items-center justify-center rounded-full ring-offset-2 transition hover:scale-110"
                style={{ backgroundColor: value, boxShadow: color === value ? `0 0 0 2px white, 0 0 0 4px ${value}` : undefined }}
              >
                {color === value && <Check className="size-4 text-white" strokeWidth={3} />}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="text-sm text-p1">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btnGhost" onClick={onClose}>Hủy</button>
          <button type="submit" className="btnPrimary" disabled={pending || !name.trim()}>
            {pending ? 'Đang lưu…' : project ? 'Lưu' : 'Thêm'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
