import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('medikart_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback((u: User) => {
    localStorage.setItem('medikart_user', JSON.stringify(u));
    localStorage.setItem('medikart_token', u.token);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('medikart_user');
    localStorage.removeItem('medikart_token');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
