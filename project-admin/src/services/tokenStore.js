// Lưu cặp token ở localStorage để F5 vẫn còn đăng nhập.
const ACCESS_KEY = 'taskoAdmin.accessToken';
const REFRESH_KEY = 'taskoAdmin.refreshToken';
const USER_KEY = 'taskoAdmin.user';

export const tokenStore = {
  // User lưu kèm để API tạm mất kết nối vẫn vào được app (màn hình hiện lỗi + thử lại thay vì bị đăng xuất)
  getUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  },
  setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  getAccess() {
    return localStorage.getItem(ACCESS_KEY);
  },
  getRefresh() {
    return localStorage.getItem(REFRESH_KEY);
  },
  set({ accessToken, refreshToken }) {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  },
};
