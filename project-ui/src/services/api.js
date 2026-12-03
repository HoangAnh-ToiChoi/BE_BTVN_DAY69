import { http } from './http.js';

// Mỗi hàm trả thẳng `data` trong { success, data } của BE.
async function unwrap(request) {
  const { data } = await request;
  return data.data;
}

export const authApi = {
  register: (body) => unwrap(http.post('/auth/register', body)),
  verifyEmail: (token) => unwrap(http.post('/auth/verifyEmail', { token })),
  resendVerification: (email) => unwrap(http.post('/auth/resendVerification', { email })),
  login: (body) => unwrap(http.post('/auth/login', body)),
  logout: (refreshToken) => unwrap(http.post('/auth/logout', { refreshToken })),
  me: () => unwrap(http.get('/auth/me')),
  forgotPassword: (email) => unwrap(http.post('/auth/forgotPassword', { email })),
  resetPassword: (body) => unwrap(http.post('/auth/resetPassword', body)),
};

export const projectApi = {
  list: () => unwrap(http.get('/projects')),
  create: (body) => unwrap(http.post('/projects', body)),
  update: (id, body) => unwrap(http.patch(`/projects/${id}`, body)),
  remove: (id) => unwrap(http.delete(`/projects/${id}`)),
  tasks: (id) => unwrap(http.get(`/projects/${id}/tasks`)),
};

export const taskApi = {
  create: (body) => unwrap(http.post('/tasks', body)),
  update: (id, body) => unwrap(http.patch(`/tasks/${id}`, body)),
  complete: (id, isCompleted) => unwrap(http.patch(`/tasks/${id}/complete`, { isCompleted })),
  remove: (id) => unwrap(http.delete(`/tasks/${id}`)),
  today: () => unwrap(http.get('/tasks/today')),
  upcoming: () => unwrap(http.get('/tasks/upcoming')),
  overdue: () => unwrap(http.get('/tasks/overdue')),
  search: (q) => unwrap(http.get('/tasks/search', { params: { q } })),
};
