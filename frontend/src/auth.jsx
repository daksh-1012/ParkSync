import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, apiError, unwrap } from './api.js';
import { createRealtimeSocket } from './realtime.js';

const AuthContext = createContext(null);
const readStoredUser = () => { try { return JSON.parse(localStorage.getItem('parksync_user') || 'null'); } catch { localStorage.removeItem('parksync_user'); localStorage.removeItem('parksync_token'); return null; } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('parksync_token')));
  const socketRef = useRef(null);
  const [realtime, setRealtime] = useState(null);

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

  useEffect(() => {
    socketRef.current?.disconnect();
    socketRef.current = null;
    setRealtime(null);
    const token = localStorage.getItem('parksync_token');
    if (!user || !token) return undefined;
    const socket = createRealtimeSocket(token);
    socketRef.current = socket;
    setRealtime(socket);
    socket.connect();
    return () => { socket.disconnect(); if (socketRef.current === socket) socketRef.current = null; };
  }, [user]);

  const value = useMemo(() => ({
    user, loading,
    async login(credentials) { const result = unwrap(await api.post('/auth/login', credentials)); localStorage.setItem('parksync_token', result.token); localStorage.setItem('parksync_user', JSON.stringify(result.user)); setUser(result.user); return result.user; },
    async register(values) { const result = unwrap(await api.post('/auth/register', values)); localStorage.setItem('parksync_token', result.token); localStorage.setItem('parksync_user', JSON.stringify(result.user)); setUser(result.user); return result.user; },
    logout() { clearSession(); },
    realtime
  }), [user, loading, realtime]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export { apiError };

