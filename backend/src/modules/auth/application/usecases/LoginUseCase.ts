import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { LoginDTO, AuthResponse, UserResponse } from '../../domain/entities/User';
import { ValidationError, UnauthorizedError } from '../../../../shared/utils/AppError';

export class LoginUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(loginData: LoginDTO): Promise<AuthResponse> {
    // Validate input
    this.validateInput(loginData);

    // Find user by email
    const user = await this.userRepository.findByEmail(loginData.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check if user is active
    if (!user.is_active) {
      throw new UnauthorizedError('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      loginData.password,
      user.password_hash
    );

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Generate JWT token
    const token = this.generateToken(user.user_id, user.role);

    // Return user and token
    return {
      user: this.mapToUserResponse(user),
      token,
    };
  }

  private validateInput(loginData: LoginDTO): void {
    if (!loginData.email || !this.isValidEmail(loginData.email)) {
      throw new ValidationError('Valid email is required');
    }

    if (!loginData.password || loginData.password.length === 0) {
      throw new ValidationError('Password is required');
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
