import React, { createContext, useContext, useState, useEffect } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

// Reads the expiry out of the JWT so an expired login is dropped instead of showing a broken "logged in" UI.
function tokenIsLive() {
  try {
    const token = localStorage.getItem('ffo_token');
    if (!token) return false;
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return !payload.exp || payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function loadStoredUser() {
  try {
    const stored = localStorage.getItem('ffo_user');
    if (stored && tokenIsLive()) return JSON.parse(stored);
  } catch { /* corrupted storage: fall through and clear it */ }
  localStorage.removeItem('ffo_token');
  localStorage.removeItem('ffo_user');
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('ffo_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ffo_user');
    }
  }, [user]);

  const persistSession = (authResponse) => {
    localStorage.setItem('ffo_token', authResponse.token);
    const userData = {
      userId: authResponse.userId,
      name: authResponse.name,
      email: authResponse.email,
      role: authResponse.role,
    };
    setUser(userData);
    return userData;
  };

  const loginCustomer = async (credentials) => {
    setLoading(true);
    try {
      const res = await authService.login(credentials);
      return persistSession(res);
    } finally {
      setLoading(false);
    }
  };

  const registerCustomer = async (data) => {
    setLoading(true);
    try {
      const res = await authService.registerCustomer(data);
      return persistSession(res);
    } finally {
      setLoading(false);
    }
  };

  const registerFarmer = async (data) => {
    setLoading(true);
    try {
      const res = await authService.registerFarmer(data);
      return persistSession(res);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('ffo_token');
    localStorage.removeItem('ffo_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginCustomer, registerCustomer, registerFarmer, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
