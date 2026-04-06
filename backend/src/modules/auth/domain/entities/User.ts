export interface User {
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  pen_name?: string;
  password_hash?: string;
  role: 'reader' | 'author';
  is_active: boolean;
  auth_provider: 'local';
  profile_image_url?: string;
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
