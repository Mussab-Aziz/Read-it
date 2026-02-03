import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';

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

export interface SocialAuthData {
  provider: 'google';
  idToken: string;
  role: 'reader' | 'author';
  penName?: string;
}

export interface IncompleteProfileResponse {
  status: 'INCOMPLETE_PROFILE';
  data: {
    tempUserId: string;
    missingFields: string[];
    userData: {
      name?: string;
      email?: string;
      profileImage?: string;
    };
  };
}

export interface CompleteProfileData {
  tempUserId: string;
  phone?: string;
  name?: string;
  penName?: string;
}

export interface Genre {
  genre_id: number;
  name: string;
}

// Auth Service Class
class AuthService {
  // Unified JSON response handler
  private async parseJson(response: Response): Promise<any> {
    let data: any = null;
    try {
      data = await response.json();
    } catch (e) {
      // Non-JSON response; keep data null
    }
    if (!response.ok) {
      const message = (data && (data.message || data.error)) || `HTTP error! status: ${response.status}`;
      throw new Error(message);
    }
    return data;
  }
  // Expose API_ENDPOINTS for use in other components
  public API_ENDPOINTS = API_ENDPOINTS;

  // Store token in AsyncStorage
  async storeToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem('token', token);
    } catch (error) {
      console.error('Error storing token:', error);
      throw error;
    }
  }

  // Get token from AsyncStorage
  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('token');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  // Remove token from AsyncStorage
  async removeToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.error('Error removing token:', error);
    }
  }

  // Store user data
  async storeUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error storing user:', error);
    }
  }

  // Get user data
  async getUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem('user');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  // Signup
  async signup(userData: SignupData): Promise<AuthResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.SIGNUP, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      const data = await this.parseJson(response);
      if (data.status === 'success') {
        await this.storeToken(data.data.token);
        await this.storeUser(data.data.user);
      }
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Login
  async login(credentials: LoginData): Promise<AuthResponse> {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      const data = await this.parseJson(response);
      if (data.status === 'success') {
        await this.storeToken(data.data.token);
        await this.storeUser(data.data.user);
        return data;
      } else {
        // Throw error with the message from backend
        throw new Error(data.message || 'Login failed');
      }
    } catch (error) {
      throw error;
    }
  }

  // Logout
  async logout(): Promise<void> {
    await this.removeToken();
  }

  // Get all genres
  async getGenres(): Promise<Genre[]> {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.GENRES, {
        method: 'GET',
        // No need to send Content-Type for GET
      });
      const data = await this.parseJson(response);
      if (data.status === 'success') {
        return data.data.genres;
      }
      return [];
    } catch (error) {
      console.error('Get genres error:', error);
      throw error;
    }
  }

  // Save genre preferences
  async saveGenrePreferences(genreIds: number[]): Promise<any> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(API_ENDPOINTS.AUTH.GENRE_PREFERENCES, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ genreIds }),
      });
      const data = await this.parseJson(response);
      return data;
    } catch (error) {
      console.error('Save genre preferences error:', error);
      throw error;
    }
  }

  // Get user's genre preferences
  async getUserGenrePreferences(): Promise<number[]> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(API_ENDPOINTS.AUTH.GENRE_PREFERENCES, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await this.parseJson(response);
      if (data.status === 'success' && data.data && data.data.genres) {
        return data.data.genres.map((g: any) => g.genre_id || g);
      }
      return [];
    } catch (error) {
      console.error('Get user genre preferences error:', error);
      return [];
    }
  }

  // Change password
  async changePassword(newPassword: string, confirmPassword: string): Promise<any> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword, confirmPassword }),
      });
      const data = await this.parseJson(response);
      return data;
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  }

  // Switch role
  async switchRole(newRole: 'reader' | 'author', penName?: string): Promise<any> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(API_ENDPOINTS.AUTH.SWITCH_ROLE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ newRole, penName }),
      });
      const data = await this.parseJson(response);
      return data;
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  }

  // Forgot password - sends reset link to email
  async forgotPassword(email: string): Promise<any> {
    try {
      // Increase timeout for email sending (30 seconds)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Forgot password error:', error);
      if (error.name === 'AbortError') {
        throw new Error('Request timeout. Please check your connection and try again.');
      }
      throw error;
    }
  }

  // Reset password using token
  async resetPassword(token: string, newPassword: string, confirmPassword: string): Promise<any> {
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });
      const data = await this.parseJson(response);
      return data;
    } catch (error: any) {
      console.error('Reset password error:', error);
      throw error;
    }
  }

  // Get user profile - always fetches fresh data from server
  async getProfile(): Promise<User | null> {
    try {
      const token = await this.getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(API_ENDPOINTS.AUTH.PROFILE, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await this.parseJson(response);
      if (data.status === 'success' && data.data && data.data.user) {
        // Always update stored user with fresh data
        await this.storeUser(data.data.user);
        return data.data.user;
      }
      return null;
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return token !== null;
  }

  // Social Authentication (Google)
  async socialAuth(authData: SocialAuthData): Promise<AuthResponse | IncompleteProfileResponse> {
    try {
      const response = await fetch(`${API_ENDPOINTS.AUTH.BASE}/social/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(authData),
      });

      const data = await this.parseJson(response);

      // Check if profile is incomplete
      if (data.status === 'INCOMPLETE_PROFILE') {
        return data as IncompleteProfileResponse;
      }

      // Complete profile - store token and user
      if (data.status === 'SUCCESS' && data.data) {
        await this.storeToken(data.data.token);
        await this.storeUser(data.data.user);
        return {
          status: 'success',
          data: data.data,
        };
      }

      throw new Error('Unexpected response from server');
    } catch (error) {
      console.error('Social auth error:', error);
      throw error;
    }
  }

  // Complete Profile after social auth
  async completeProfile(profileData: CompleteProfileData): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_ENDPOINTS.AUTH.BASE}/social/complete-profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      const data = await this.parseJson(response);

      if (data.status === 'SUCCESS' && data.data) {
        await this.storeToken(data.data.token);
        await this.storeUser(data.data.user);
        return {
          status: 'success',
          data: data.data,
        };
      }

      throw new Error('Failed to complete profile');
    } catch (error) {
      console.error('Complete profile error:', error);
      throw error;
    }
  }
}

export default new AuthService();
