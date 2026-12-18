import axios from 'axios';

import { tokenStore } from './tokenStore.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const SKIP_REFRESH = ['/auth/login', '/auth/refresh', '/auth/register'];

export const http = axios.create({ baseURL: API_URL });

// Mọi request gắn token và múi giờ trình duyệt (BE dùng để tính "hôm nay").
http.interceptors.request.use((config) => {
  const token = tokenStore.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers['X-Timezone'] = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return config;
});

// Nhiều request cùng gặp 401 thì chỉ gọi refresh một lần, các request khác chờ chung.
let refreshing = null;

async function refreshTokens() {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) throw new Error('NO_REFRESH_TOKEN');
  const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
  tokenStore.set(data.data);
  return data.data.accessToken;
}

function kickToLogin(reason) {
  tokenStore.clear();
  if (!window.location.pathname.startsWith('/login')) window.location.assign(`/login${reason ? `?reason=${reason}` : ''}`);
}

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const code = response?.data?.error?.code;

    if (code === 'ACCOUNT_LOCKED' && tokenStore.getAccess()) kickToLogin('locked');

    const canRefresh = response?.status === 401 && !config._retried && !SKIP_REFRESH.some((path) => config.url?.startsWith(path));
    if (!canRefresh) throw error;

    try {
      refreshing = refreshing || refreshTokens();
      const accessToken = await refreshing;
      config._retried = true;
      config.headers.Authorization = `Bearer ${accessToken}`;
      return http(config);
    } catch {
      kickToLogin('expired');
      throw error;
    } finally {
      refreshing = null;
    }
  },
);

// Lấy thông báo lỗi tiếng Việt từ response BE (hoặc lỗi mạng).
export function errorMessage(error, fallback = 'Có lỗi xảy ra, vui lòng thử lại') {
  if (!error?.response) return error?.message === 'Network Error' ? 'Không kết nối được máy chủ' : fallback;
  return error.response.data?.error?.message || fallback;
}

export function errorCode(error) {
  return error?.response?.data?.error?.code;
}
