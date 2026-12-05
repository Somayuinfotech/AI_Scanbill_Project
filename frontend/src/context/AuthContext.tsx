import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/auth.service.js';
import { tokenStorage } from '../services/tokenStorage.js';
import { UNAUTHORIZED_EVENT } from '../lib/apiClient.js';
import { queryClient } from '../lib/queryClient.js';
import { AuthSession, LoginCredentials, UpdateProfilePayload, User } from '../types/auth.types.js';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  /** True while an existing token is being verified on first load. */
  isBootstrapping: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(() => Boolean(tokenStorage.get()));

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    queryClient.clear();
    setUser(null);
  }, []);

  const applySession = useCallback((session: AuthSession) => {
    tokenStorage.set(session.token);
    setUser(session.user);
    return session.user;
  }, []);

  // Restore session from a stored token.
  useEffect(() => {
    if (!tokenStorage.get()) return;
    let cancelled = false;
    authService
      .me()
      .then((me) => !cancelled && setUser(me))
      .catch(() => !cancelled && clearSession())
      .finally(() => !cancelled && setIsBootstrapping(false));
    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  // Any 401 from the API means the token is no longer valid.
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, clearSession);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, clearSession);
  }, [clearSession]);

  const login = useCallback(
    async (credentials: LoginCredentials) => applySession(await authService.login(credentials)),
    [applySession]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Logging out locally is what matters; ignore server errors.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateProfile = useCallback(async (payload: UpdateProfilePayload) => {
    const updated = await authService.updateProfile(payload);
    setUser(updated);
    return updated;
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), isBootstrapping, login, logout, updateProfile }),
    [user, isBootstrapping, login, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
