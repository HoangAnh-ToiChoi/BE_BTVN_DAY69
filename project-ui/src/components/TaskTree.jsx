import { useTaskActions } from '../hooks/useTaskActions.js';
import { MAX_DEPTH } from '../utils/task.js';
import { ConfirmDialog } from './Modal.jsx';
import { TaskForm } from './TaskForm.jsx';
import { TaskItem } from './TaskItem.jsx';

// Cây task của một project: gốc → con → cháu, mỗi tầng thụt vào; tầng 3 không còn nút "thêm con".
export function TaskTree({ tasks }) {
  const actions = useTaskActions();

  return (
    <div>
      {tasks.map((task) => (
        <TaskNode key={task.id} task={task} actions={actions} />
      ))}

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

function TaskNode({ task, actions }) {
  const canAddChild = task.depth < MAX_DEPTH;

  return (
    <div>
      {actions.editingId === task.id ? (
        <div className="py-2">
          <TaskForm initial={task} submitLabel="Lưu" onSubmit={(values) => actions.saveEdit(task, values)} onCancel={actions.cancelEdit} />
        </div>
      ) : (
        <TaskItem
          task={task}
          togglePending={actions.togglePendingId === task.id}
          onToggle={actions.toggle}
          onEdit={actions.startEdit}
          onDelete={actions.askDelete}
          onAddSubtask={canAddChild ? actions.startAddChild : undefined}
        />
      )}

      {(task.children.length > 0 || actions.addingChildTo === task.id) && (
        <div className="pl-6 sm:pl-8">
          {task.children.map((child) => (
            <TaskNode key={child.id} task={child} actions={actions} />
          ))}
          {actions.addingChildTo === task.id && (
            <div className="py-2">
              <TaskForm submitLabel="Thêm task con" onSubmit={(values) => actions.addChild(task, values)} onCancel={actions.cancelAddChild} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
