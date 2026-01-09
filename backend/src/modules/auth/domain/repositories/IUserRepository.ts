import { User, CreateUserDTO } from '../entities/User';

export interface IUserRepository {
  create(userData: CreateUserDTO): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findById(userId: string): Promise<User | null>;
  findByPhone(phone: string): Promise<User | null>;
  updatePassword(userId: string, hashedPassword: string): Promise<void>;
  addUserGenres(userId: string, genreIds: number[]): Promise<void>;
  getUserGenres(userId: string): Promise<number[]>;
  savePasswordResetToken(userId: string, token: string, expiry: Date): Promise<void>;
  findByPasswordResetToken(token: string): Promise<User | null>;
  clearPasswordResetToken(userId: string): Promise<void>;
  deactivateAccount(userId: string): Promise<void>;
  deleteAccount(userId: string): Promise<void>;
  reactivateAccount(userId: string): Promise<void>;
  updateProfile(userId: string, updates: { name?: string; phone?: string; pen_name?: string }): Promise<User>;
  updateProfileImage(userId: string, imageUrl: string): Promise<void>;
  
  // Social auth methods
  createSocialUser(userData: {
    name: string;
    email: string;
    phone?: string;
    pen_name?: string;
    role: 'reader' | 'author';
    auth_provider: 'google' | 'facebook';
    provider_user_id: string;
    profile_image_url_provider?: string;
  }): Promise<User>;
  findByProviderUserId(provider: string, providerUserId: string): Promise<User | null>;
}
