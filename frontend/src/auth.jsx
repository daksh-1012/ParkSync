import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, apiError, unwrap } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('parksync_user') || 'null'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('parksync_token')));

  const clearSession = () => { localStorage.removeItem('parksync_token'); localStorage.removeItem('parksync_user'); setUser(null); };
  useEffect(() => {
    const restore = async () => {
      if (!localStorage.getItem('parksync_token')) return setLoading(false);
      try { const result = unwrap(await api.get('/auth/me')); setUser(result.user); localStorage.setItem('parksync_user', JSON.stringify(result.user)); }
      catch { clearSession(); }
      finally { setLoading(false); }
    };
    restore();
    const expired = () => clearSession();
    window.addEventListener('parksync:session-expired', expired);
    return () => window.removeEventListener('parksync:session-expired', expired);
  }, []);

  const value = useMemo(() => ({
    user, loading,
    async login(credentials) { const result = unwrap(await api.post('/auth/login', credentials)); localStorage.setItem('parksync_token', result.token); localStorage.setItem('parksync_user', JSON.stringify(result.user)); setUser(result.user); return result.user; },
    async register(values) { const result = unwrap(await api.post('/auth/register', values)); localStorage.setItem('parksync_token', result.token); localStorage.setItem('parksync_user', JSON.stringify(result.user)); setUser(result.user); return result.user; },
    logout() { clearSession(); }
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export { apiError };

