import { useTaskActions } from '../hooks/useTaskActions.js';
import { ConfirmDialog } from './Modal.jsx';
import { TaskForm } from './TaskForm.jsx';
import { TaskItem } from './TaskItem.jsx';

// Danh sách phẳng cho Today / Upcoming / Overdue / Search: tick, sửa tại chỗ, xóa có xác nhận.
export function TaskList({ tasks, showProject = true }) {
  const actions = useTaskActions();

  return (
    <div>
      {tasks.map((task) =>
        actions.editingId === task.id ? (
          <div key={task.id} className="py-2">
            <TaskForm initial={task} submitLabel="Lưu" onSubmit={(values) => actions.saveEdit(task, values)} onCancel={actions.cancelEdit} />
          </div>
        ) : (
          <TaskItem
            key={task.id}
            task={task}
            showProject={showProject}
            togglePending={actions.togglePendingId === task.id}
            onToggle={actions.toggle}
            onEdit={actions.startEdit}
            onDelete={actions.askDelete}
          />
        ),
      )}

      {actions.deleting && (
        <ConfirmDialog
          title="Xóa task?"
          message={actions.deleteMessage(actions.deleting)}
          pending={actions.deletePending}
          onConfirm={actions.confirmDelete}
          onClose={actions.cancelDelete}
        />
      )}
    </div>
  );
}
