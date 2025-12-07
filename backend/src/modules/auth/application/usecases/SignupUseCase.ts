import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { CreateUserDTO, AuthResponse, UserResponse } from '../../domain/entities/User';
import { ValidationError, ConflictError } from '../../../../shared/utils/AppError';

export class SignupUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(userData: CreateUserDTO): Promise<AuthResponse> {
    // Validate input
    this.validateInput(userData);

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    // Check if phone already exists (if provided)
    if (userData.phone) {
      const existingPhone = await this.userRepository.findByPhone(userData.phone);
      if (existingPhone) {
        throw new ConflictError('Phone number already registered');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Create user
    const user = await this.userRepository.create({
      ...userData,
      password: hashedPassword,
    });

    // Generate JWT token
    const token = this.generateToken(user.user_id, user.role);

    // Return user and token
    return {
      user: this.mapToUserResponse(user),
      token,
    };
  }

  private validateInput(userData: CreateUserDTO): void {
    if (!userData.name || userData.name.trim().length === 0) {
      throw new ValidationError('Name is required');
    }

    if (!userData.email || !this.isValidEmail(userData.email)) {
      throw new ValidationError('Valid email is required');
    }

    if (!userData.password || userData.password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters');
    }

    if (!userData.role || !['reader', 'author'].includes(userData.role)) {
      throw new ValidationError('Valid role is required (reader or author)');
    }

    // Validate author-specific fields
    if (userData.role === 'author' && !userData.pen_name) {
      throw new ValidationError('Pen name is required for authors');
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private generateToken(userId: string, role: string): string {
    return jwt.sign(
      { userId, role },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  }

  private mapToUserResponse(user: any): UserResponse {
    return {
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      pen_name: user.pen_name,
      role: user.role,
      is_active: user.is_active,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };
  }
}
