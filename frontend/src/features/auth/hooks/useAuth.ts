/**
 * useAuth Hook
 * Custom hook for authentication state and actions.
 */

import { useState, useCallback } from 'react';
import * as authApi from '../api/authApi';
import type { SignupData, LoginData, User } from '../api/authApi';

export interface UseAuthReturn {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (credentials: LoginData) => Promise<boolean>;
  signup: (data: SignupData) => Promise<boolean>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (credentials: LoginData): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await authApi.login(credentials);
      if (response.status === 'success') {
        setUser(response.data.user);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.message || 'Login failed');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback(async (data: SignupData): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await authApi.signup(data);
      if (response.status === 'success') {
        setUser(response.data.user);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.message || 'Signup failed');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    await authApi.logout();
    setUser(null);
  }, []);

  const loadUser = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      // Try to get fresh profile from server
      const profile = await authApi.getProfile();
      if (profile) {
        setUser(profile);
      } else {
        // Fallback to stored user
        const storedUser = await authApi.getStoredUser();
        setUser(storedUser);
      }
    } catch (err) {
      // Fallback to stored user on error
      const storedUser = await authApi.getStoredUser();
      setUser(storedUser);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    loadUser,
    clearError,
  };
};

export default useAuth;
