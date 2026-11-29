import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  quickLoginAs: (email: string) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('offertrust_token');
    const savedUser = localStorage.getItem('offertrust_user');
    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('offertrust_token');
        localStorage.removeItem('offertrust_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('offertrust_token', newToken);
    localStorage.setItem('offertrust_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('offertrust_token');
    localStorage.removeItem('offertrust_user');
  };

  const quickLoginAs = async (email: string) => {
    try {
      const res = await api.post('/auth/login', {
        email,
        password: 'Password123!',
      });
      if (res.data.success) {
        login(res.data.token, res.data.user);
      }
    } catch (err: any) {
      alert(`Login failed: ${err.response?.data?.error || err.message}`);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, quickLoginAs, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
