/**
 * Auth Feature - API Layer
 * All authentication-related API calls.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, STORAGE_KEYS } from '../../../constants/config';

const API_BASE_URL = API_CONFIG.BASE_URL;

// Types
export interface SignupData {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: 'reader' | 'author';
  pen_name?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface User {
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  pen_name?: string;
  profile_image_url?: string;
  role: 'reader' | 'author';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  status: string;
  data: {
    user: User;
    token: string;
  };
}

export interface Genre {
  genre_id: number;
  name: string;
}

// API Endpoints
export const AUTH_ENDPOINTS = {
  SIGNUP: `${API_BASE_URL}/auth/signup`,
  LOGIN: `${API_BASE_URL}/auth/login`,
  CHANGE_PASSWORD: `${API_BASE_URL}/auth/change-password`,
  FORGOT_PASSWORD: `${API_BASE_URL}/auth/forgot-password`,
  RESET_PASSWORD: `${API_BASE_URL}/auth/reset-password`,
  PROFILE: `${API_BASE_URL}/auth/profile`,
  UPDATE_PROFILE: `${API_BASE_URL}/auth/profile`,
  UPLOAD_PROFILE_IMAGE: `${API_BASE_URL}/auth/profile-image`,
  GENRES: `${API_BASE_URL}/auth/genres`,
  GENRE_PREFERENCES: `${API_BASE_URL}/auth/genre-preferences`,
  DEACTIVATE_ACCOUNT: `${API_BASE_URL}/auth/deactivate-account`,
  DELETE_ACCOUNT: `${API_BASE_URL}/auth/delete-account`,
  REACTIVATE_ACCOUNT: `${API_BASE_URL}/auth/reactivate-account`,
};

/**
 * Parse JSON response and handle errors
 */
const parseJson = async (response: Response): Promise<any> => {
  let data: any = null;
  try {
    data = await response.json();
  } catch (e) {
    // Non-JSON response
  }
  if (!response.ok) {
    const message = (data && (data.message || data.error)) || `HTTP error! status: ${response.status}`;
    throw new Error(message);
  }
  return data;
};

/**
 * Store authentication token
 */
export const storeToken = async (token: string): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
};

/**
 * Get stored token
 */
export const getToken = async (): Promise<string | null> => {
  return AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
};

/**
 * Remove token and user data
 */
export const removeToken = async (): Promise<void> => {
  await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER]);
};

/**
 * Store user data
 */
export const storeUser = async (user: User): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
};

/**
 * Get stored user data
 */
export const getStoredUser = async (): Promise<User | null> => {
  const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER);
  return userData ? JSON.parse(userData) : null;
};

/**
 * Sign up a new user
 */
export const signup = async (userData: SignupData): Promise<AuthResponse> => {
  const response = await fetch(AUTH_ENDPOINTS.SIGNUP, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  const data = await parseJson(response);
  if (data.status === 'success') {
    await storeToken(data.data.token);
    await storeUser(data.data.user);
  }
  return data;
};

/**
 * Log in an existing user
 */
export const login = async (credentials: LoginData): Promise<AuthResponse> => {
  const response = await fetch(AUTH_ENDPOINTS.LOGIN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  const data = await parseJson(response);
  if (data.status === 'success') {
    await storeToken(data.data.token);
    await storeUser(data.data.user);
  } else {
    throw new Error(data.message || 'Login failed');
  }
  return data;
};

/**
 * Log out user
 */
export const logout = async (): Promise<void> => {
  await removeToken();
};

/**
 * Get user profile from server
 */
export const getProfile = async (): Promise<User | null> => {
  const token = await getToken();
  if (!token) return null;

  const response = await fetch(AUTH_ENDPOINTS.PROFILE, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  const data = await parseJson(response);
  if (data.status === 'success') {
    await storeUser(data.data.user);
    return data.data.user;
  }
  return null;
};

/**
 * Get all available genres
 */
export const getGenres = async (): Promise<Genre[]> => {
  const response = await fetch(AUTH_ENDPOINTS.GENRES);
  const data = await parseJson(response);
  return data.status === 'success' ? data.data.genres : [];
};

/**
 * Save user's genre preferences
 */
export const saveGenrePreferences = async (genreIds: number[]): Promise<any> => {
  const token = await getToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch(AUTH_ENDPOINTS.GENRE_PREFERENCES, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ genreIds }),
  });
  return parseJson(response);
};

/**
 * Request password reset
 */
export const forgotPassword = async (email: string): Promise<any> => {
  const response = await fetch(AUTH_ENDPOINTS.FORGOT_PASSWORD, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  return parseJson(response);
};

/**
 * Reset password with token
 */
export const resetPassword = async (token: string, newPassword: string): Promise<any> => {
  const response = await fetch(AUTH_ENDPOINTS.RESET_PASSWORD, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, newPassword }),
  });
  return parseJson(response);
};

/**
 * Reactivate deactivated account
 */
export const reactivateAccount = async (email: string, password: string): Promise<any> => {
  const response = await fetch(AUTH_ENDPOINTS.REACTIVATE_ACCOUNT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJson(response);
};

/**
 * Deactivate account
 */
export const deactivateAccount = async (password: string): Promise<any> => {
  const token = await getToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch(AUTH_ENDPOINTS.DEACTIVATE_ACCOUNT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ password }),
  });
  return parseJson(response);
};

/**
 * Permanently delete account
 */
export const deleteAccount = async (password: string): Promise<any> => {
  const token = await getToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch(AUTH_ENDPOINTS.DELETE_ACCOUNT, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ password }),
  });
  return parseJson(response);
};
