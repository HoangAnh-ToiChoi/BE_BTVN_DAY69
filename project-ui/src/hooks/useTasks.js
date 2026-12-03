import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { projectApi, taskApi } from '../services/api.js';

// Một task đổi có thể làm đổi mọi view (Today, Upcoming, Overdue, project, search, số đếm sidebar)
// nên sau mỗi thao tác làm mới toàn bộ query đang có — đơn giản và luôn đúng.
export function useTaskMutations() {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries();

  const create = useMutation({ mutationFn: taskApi.create, onSuccess });
  const update = useMutation({ mutationFn: ({ id, ...body }) => taskApi.update(id, body), onSuccess });
  const complete = useMutation({ mutationFn: ({ id, isCompleted }) => taskApi.complete(id, isCompleted), onSuccess });
  const remove = useMutation({ mutationFn: taskApi.remove, onSuccess });

  return { create, update, complete, remove };
}

export function useProjectTasks(projectId) {
  return useQuery({ queryKey: ['projectTasks', projectId], queryFn: () => projectApi.tasks(projectId), enabled: Boolean(projectId) });
}

export function useTaskView(view) {
  return useQuery({ queryKey: ['view', view], queryFn: taskApi[view] });
}

export function useTaskSearch(q) {
  return useQuery({ queryKey: ['search', q], queryFn: () => taskApi.search(q), enabled: q.trim().length > 0 });
}
