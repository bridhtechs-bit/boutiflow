import React, { createContext, useContext, useState, useEffect } from 'react';
import * as Sentry from '@sentry/react';
import { storage } from '../../services/storage/localStorage.js';
import { authApi } from '../../services/api/authApi.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(storage.getUser());
  const [shop, setShop] = useState(storage.getShop());
  const [token, setToken] = useState(storage.getToken());
  const [isLoading, setIsLoading] = useState(true);

  // Sync / Verify session on load
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = storage.getToken();
      if (!savedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const data = await authApi.getMe();
        setUser(data.user);
        setShop(data.shop);
        Sentry.setUser(data.user?._id ? { id: data.user._id } : null);
        storage.setUser(data.user);
        storage.setShop(data.shop);
      } catch (err) {
        console.warn('Session expired or invalid, clearing auth...');
        storage.clearAuth();
        setUser(null);
        setShop(null);
        setToken(null);
        Sentry.setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    storage.setToken(data.token);
    storage.setUser(data.user);
    storage.setShop(data.shop);

    setToken(data.token);
    setUser(data.user);
    setShop(data.shop);
    Sentry.setUser(data.user?._id ? { id: data.user._id } : null);
    return data;
  };

  const register = async (userData) => {
    const data = await authApi.register(userData);
    storage.setToken(data.token);
    storage.setUser(data.user);
    storage.setShop(null);

    setToken(data.token);
    setUser(data.user);
    setShop(null);
    Sentry.setUser(data.user?._id ? { id: data.user._id } : null);
    return data;
  };

  const logout = () => {
    storage.clearAuth();
    setToken(null);
    setUser(null);
    setShop(null);
    Sentry.setUser(null);
  };

  const updateShopState = (updatedShop) => {
    setShop(updatedShop);
    storage.setShop(updatedShop);
  };

  const value = {
    user,
    shop,
    token,
    isAuthenticated: !!token && !!user,
    hasShop: !!shop,
    isLoading,
    login,
    register,
    logout,
    updateShopState
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
