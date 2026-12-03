import { useState } from 'react';

import { countDescendants } from '../utils/task.js';
import { useTaskMutations } from './useTasks.js';

// Gom trạng thái thao tác trên danh sách task: đang sửa task nào, đang thêm con cho task nào, đang hỏi xóa task nào.
export function useTaskActions() {
  const mutations = useTaskMutations();
  const [editingId, setEditingId] = useState(null);
  const [addingChildTo, setAddingChildTo] = useState(null);
  const [deleting, setDeleting] = useState(null);

  function toggle(task) {
    mutations.complete.mutate({ id: task.id, isCompleted: !task.isCompleted });
  }

  async function saveEdit(task, values) {
    const { title, description, priority, due } = values;
    await mutations.update.mutateAsync({ id: task.id, title, description, priority, due });
    setEditingId(null);
  }

  async function addChild(parent, values) {
    const { title, description, priority, due } = values;
    await mutations.create.mutateAsync({ parentId: parent.id, title, description, priority, ...(due ? { due } : {}) });
  }

  async function confirmDelete() {
    await mutations.remove.mutateAsync(deleting.id);
    setDeleting(null);
  }

  // Câu hỏi xác nhận nói rõ số task con/cháu sẽ mất theo (cascade).
  function deleteMessage(task) {
    const descendants = countDescendants(task);
    const extra = descendants > 0 ? ` kèm ${descendants} task con` : '';
    return `Task "${task.title}"${extra} sẽ bị xóa vĩnh viễn.`;
  }

  return {
    editingId,
    addingChildTo,
    deleting,
    togglePendingId: mutations.complete.isPending ? mutations.complete.variables?.id : null,
    deletePending: mutations.remove.isPending,
    startEdit: (task) => setEditingId(task.id),
    cancelEdit: () => setEditingId(null),
    startAddChild: (task) => setAddingChildTo(task.id),
    cancelAddChild: () => setAddingChildTo(null),
    askDelete: setDeleting,
    cancelDelete: () => setDeleting(null),
    toggle,
    saveEdit,
    addChild,
    confirmDelete,
    deleteMessage,
  };
}
