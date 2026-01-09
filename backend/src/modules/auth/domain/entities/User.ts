export interface User {
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  pen_name?: string;
  password_hash?: string;
  role: 'reader' | 'author';
  is_active: boolean;
  auth_provider: 'local' | 'google' | 'facebook';
  provider_user_id?: string;
  profile_image_url?: string;
  profile_image_url_provider?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserDTO {
  name: string;
  email: string;
  phone?: string;
  pen_name?: string;
  password: string;
  role: 'reader' | 'author';
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface UserResponse {
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  pen_name?: string;
  role: 'reader' | 'author';
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface AuthResponse {
  user: UserResponse;
  token: string;
}

export interface SocialAuthDTO {
  provider: 'google' | 'facebook';
  idToken: string;
  role: 'reader' | 'author';
  penName?: string;
}

export interface SocialUserData {
  provider: 'google' | 'facebook';
  providerUserId: string;
  email?: string;
  name?: string;
  profileImage?: string;
  phone?: string;
}

export interface IncompleteProfileResponse {
  status: 'INCOMPLETE_PROFILE';
  tempUserId: string;
  missingFields: string[];
  userData: {
    name?: string;
    email?: string;
    profileImage?: string;
  };
}

export interface CompleteProfileDTO {
  tempUserId: string;
  phone?: string;
  name?: string;
  penName?: string;
}
