import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { projectApi } from '../services/api.js';

export const PROJECTS_KEY = ['projects'];

export function useProjects() {
  return useQuery({ queryKey: PROJECTS_KEY, queryFn: projectApi.list });
}

// Tạo / sửa / xóa project; xong thì làm mới sidebar và mọi view task (xóa project kéo theo task).
export function useProjectMutations() {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries();

  const create = useMutation({ mutationFn: projectApi.create, onSuccess });
  const update = useMutation({ mutationFn: ({ id, ...body }) => projectApi.update(id, body), onSuccess });
  const remove = useMutation({ mutationFn: projectApi.remove, onSuccess });

  return { create, update, remove };
}
