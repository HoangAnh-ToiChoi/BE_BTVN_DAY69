import { http } from './http.js';

async function unwrap(request) {
  const { data } = await request;
  return data.data;
}

export const authApi = {
  login: (body) => unwrap(http.post('/auth/login', body)),
  logout: (refreshToken) => unwrap(http.post('/auth/logout', { refreshToken })),
  me: () => unwrap(http.get('/auth/me')),
};

export const adminApi = {
  users: (params) => unwrap(http.get('/admin/users', { params })),
  setLocked: (id, isLocked) => unwrap(http.patch(`/admin/users/${id}/lock`, { isLocked })),
  stats: () => unwrap(http.get('/admin/stats')),
};
