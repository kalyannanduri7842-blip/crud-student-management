import React, { createContext, useContext, useState } from 'react';
import api, {
  clearAuthSession,
  getStoredToken,
  getStoredUserJson,
  persistAuthSession,
} from '../api/client';
import type { ApiEnvelope, AuthResponse, AuthUserView } from '../types';

interface AuthContextValue {
  user: AuthUserView | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<AuthUserView>;
  logout: () => Promise<void>;
  updateUserDisplayName: (fullName: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readInitialUser(): AuthUserView | null {
  try {
    const token = getStoredToken();
    const raw = getStoredUserJson();
    if (!token || !raw) return null;
    return JSON.parse(raw) as AuthUserView;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUserView | null>(() => readInitialUser());

  const login = async (email: string, password: string, rememberMe: boolean): Promise<AuthUserView> => {
    const res = await api.post<ApiEnvelope<AuthResponse>>('/api/auth/login', {
      email,
      password,
      rememberMe,
    });
    const auth = res.data.data;
    persistAuthSession(auth.accessToken, auth.refreshToken, JSON.stringify(auth.user), rememberMe);
    setUser(auth.user);
    return auth.user;
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // Ignore network errors on stateless logout
    } finally {
      clearAuthSession();
      setUser(null);
    }
  };

  const updateUserDisplayName = (fullName: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, fullName };
      const remember = Boolean(localStorage.getItem('staffora_access_token'));
      const store = remember ? localStorage : sessionStorage;
      store.setItem('staffora_user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, logout, updateUserDisplayName }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
