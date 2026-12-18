import { ClipboardList, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { AddTaskButton } from '../../components/AddTaskButton.jsx';
import { ConfirmDialog } from '../../components/Modal.jsx';
import { ProjectFormModal } from '../../components/ProjectFormModal.jsx';
import { EmptyState, ErrorState, LoadingList } from '../../components/StateViews.jsx';
import { TaskForm } from '../../components/TaskForm.jsx';
import { TaskTree } from '../../components/TaskTree.jsx';
import { useProjectMutations } from '../../hooks/useProjects.js';
import { useProjectTasks, useTaskMutations } from '../../hooks/useTasks.js';

export function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const query = useProjectTasks(id);
  const { create } = useTaskMutations();
  const { update, remove } = useProjectMutations();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const project = query.data?.project;

  async function handleDelete() {
    await remove.mutateAsync(id);
    navigate('/today');
  }

  if (query.isLoading) return <LoadingList rows={5} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />;

  return (
    <section>
      <div className="flex items-center gap-3">
        <span className="size-3 rounded-full" style={{ backgroundColor: project.color }} />
        <h1 className="flex-1 truncate text-2xl font-bold">{project.name}</h1>
        <button type="button" aria-label="Sửa project" className="rounded p-1.5 text-ink-600 hover:bg-neutral-100" onClick={() => setEditing(true)}>
          <Pencil className="size-4" />
        </button>
        <button type="button" aria-label="Xóa project" className="rounded p-1.5 text-ink-600 hover:bg-neutral-100" onClick={() => setDeleting(true)}>
          <Trash2 className="size-4" />
        </button>
      </div>

      <div className="mt-6">
        {query.data.tasks.length === 0 && !adding && <EmptyState icon={ClipboardList} title="Project chưa có task" hint="Thêm task đầu tiên. Mỗi task có thể có task con đến 3 tầng." />}
        <TaskTree tasks={query.data.tasks} />
        {adding ? (
          <div className="mt-2">
            <TaskForm onSubmit={(values) => create.mutateAsync({ ...values, projectId: id })} onCancel={() => setAdding(false)} />
          </div>
        ) : (
          <AddTaskButton onClick={() => setAdding(true)} />
        )}
      </div>

      {editing && <ProjectFormModal project={project} onSubmit={(values) => update.mutateAsync({ id, ...values })} onClose={() => setEditing(false)} />}
      {deleting && (
        <ConfirmDialog
          title="Xóa project?"
          message={`Project "${project.name}" và toàn bộ task bên trong sẽ bị xóa vĩnh viễn.`}
          pending={remove.isPending}
          onConfirm={handleDelete}
          onClose={() => setDeleting(false)}
        />
      )}
    </section>
  );
}
