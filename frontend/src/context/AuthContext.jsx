import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);
const SESSION_EXPIRES_AT_KEY = 'sessionExpiresAt';

const getSessionTimeoutMs = () => {
  const configuredValue = Number(import.meta.env.VITE_SESSION_TIMEOUT_MINUTES ?? 180);
  return configuredValue * 60 * 60 * 1000;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const timeoutRef = useRef(null);

  const clearSession = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem(SESSION_EXPIRES_AT_KEY);
    setUser(null);
    setShowSessionModal(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const scheduleSessionTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    const token = localStorage.getItem('token');
    const expiresAt = Number(localStorage.getItem(SESSION_EXPIRES_AT_KEY));

    if (!token || !expiresAt) {
      return;
    }

    const timeRemaining = expiresAt - Date.now();

    if (timeRemaining <= 0) {
      clearSession();
      return;
    }

    timeoutRef.current = setTimeout(() => {
      setShowSessionModal(true);
    }, timeRemaining);
  }, [clearSession]);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    const expiresAt = Number(localStorage.getItem(SESSION_EXPIRES_AT_KEY));
    if (expiresAt && expiresAt <= Date.now()) {
      clearSession();
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      if (!expiresAt) {
        localStorage.setItem(SESSION_EXPIRES_AT_KEY, (Date.now() + getSessionTimeoutMs()).toString());
      }
      scheduleSessionTimeout();
    } catch (err) {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession, scheduleSessionTimeout]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (!loading) {
      const token = localStorage.getItem('token');
      if (!token) {
        return;
      }

      const expiresAt = Number(localStorage.getItem(SESSION_EXPIRES_AT_KEY));
      if (!expiresAt) {
        localStorage.setItem(SESSION_EXPIRES_AT_KEY, (Date.now() + getSessionTimeoutMs()).toString());
      }

      scheduleSessionTimeout();
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [loading, scheduleSessionTimeout]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem(SESSION_EXPIRES_AT_KEY, (Date.now() + getSessionTimeoutMs()).toString());
    setUser(data.user);
    setShowSessionModal(false);
    scheduleSessionTimeout();
    return data.user;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem(SESSION_EXPIRES_AT_KEY, (Date.now() + getSessionTimeoutMs()).toString());
    setUser(data.user);
    setShowSessionModal(false);
    scheduleSessionTimeout();
    return data.user;
  };

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const extendSession = useCallback(() => {
    localStorage.setItem(SESSION_EXPIRES_AT_KEY, (Date.now() + getSessionTimeoutMs()).toString());
    setShowSessionModal(false);
    scheduleSessionTimeout();
  }, [scheduleSessionTimeout]);

  const updateUser = (updated) => setUser(updated);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
      {showSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-xl font-semibold text-slate-900">Session timeout</h3>
            <p className="mt-2 text-sm text-slate-600">
              Your session has been active for 2.5 hours. Would you like to stay signed in or log out now?
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={extendSession}
                className="flex-1 rounded-lg bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-700"
              >
                Stay signed in
              </button>
              <button
                type="button"
                onClick={logout}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
