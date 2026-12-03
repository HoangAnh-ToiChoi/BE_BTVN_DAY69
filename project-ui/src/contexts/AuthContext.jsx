import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { authApi } from '../services/api.js';
import { tokenStore } from '../services/tokenStore.js';

const AuthContext = createContext(null);

// Giữ user đang đăng nhập; lúc mở app có token thì gọi /auth/me để lấy lại user.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(tokenStore.getAccess()));

  useEffect(() => {
    if (!tokenStore.getAccess()) return;
    authApi
      .me()
      .then((data) => {
        tokenStore.setUser(data.user);
        setUser(data.user);
      })
      .catch((error) => {
        // Chỉ đăng xuất khi BE từ chối phiên; mất mạng thì giữ phiên, các trang tự hiện lỗi + nút thử lại
        if (error.response) tokenStore.clear();
        else setUser(tokenStore.getUser());
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    tokenStore.set(data);
    tokenStore.setUser(data.user);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStore.getRefresh();
    if (refreshToken) await authApi.logout(refreshToken).catch(() => undefined);
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải nằm trong AuthProvider');
  return context;
}
