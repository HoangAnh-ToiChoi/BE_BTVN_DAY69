import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { authApi } from '../services/api.js';
import { NotAdminError } from '../services/notAdminError.js';
import { tokenStore } from '../services/tokenStore.js';

const AuthContext = createContext(null);

// Chỉ tài khoản ADMIN được vào trang quản trị; đăng nhập đúng mật khẩu nhưng là USER thì đăng xuất ngay.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(tokenStore.getAccess()));

  useEffect(() => {
    if (!tokenStore.getAccess()) return;
    authApi
      .me()
      .then((data) => {
        if (data.user.role !== 'ADMIN') throw new NotAdminError();
        tokenStore.setUser(data.user);
        setUser(data.user);
      })
      .catch((error) => {
        if (error.response || error instanceof NotAdminError) tokenStore.clear();
        else setUser(tokenStore.getUser());
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    if (data.user.role !== 'ADMIN') {
      await authApi.logout(data.refreshToken).catch(() => undefined);
      throw new NotAdminError('Tài khoản này không có quyền quản trị');
    }
    tokenStore.set(data);
    tokenStore.setUser(data.user);
    setUser(data.user);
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
