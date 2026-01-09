import jwt from 'jsonwebtoken';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { CompleteProfileDTO, AuthResponse, UserResponse } from '../../domain/entities/User';
import { ValidationError, UnauthorizedError } from '../../../../shared/utils/AppError';

export class CompleteProfileUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(profileData: CompleteProfileDTO): Promise<AuthResponse> {
    // Verify and decode temp user ID
    const tempSession = this.verifyTempSession(profileData.tempUserId);

    // Validate provided data
    this.validateProfileData(profileData, tempSession);

    // Create user with complete profile
    const user = await this.userRepository.createSocialUser({
      name: profileData.name || tempSession.name,
      email: tempSession.email,
      phone: profileData.phone,
      pen_name: profileData.penName || tempSession.penName,
      role: tempSession.role,
      auth_provider: tempSession.provider,
      provider_user_id: tempSession.providerUserId,
      profile_image_url_provider: tempSession.profileImage,
    });

    // Generate JWT token
    const token = this.generateToken(user.user_id, user.role);

    return {
      user: this.mapToUserResponse(user),
      token,
    };
  }

  private verifyTempSession(tempUserId: string): any {
    try {
      const decoded = jwt.verify(
        tempUserId,
        process.env.JWT_SECRET || 'your_jwt_secret'
      ) as any;

      if (!decoded.temp) {
        throw new UnauthorizedError('Invalid temporary session');
      }

      return decoded;
    } catch (error) {
      throw new UnauthorizedError('Temporary session expired or invalid');
    }
  }

  private validateProfileData(profileData: CompleteProfileDTO, tempSession: any): void {
    // Validate phone if provided
    if (profileData.phone && !/^\+?[\d\s\-\(\)]+$/.test(profileData.phone)) {
      throw new ValidationError('Please enter a valid phone number');
    }

    // Validate name if needed and provided
    if (!tempSession.name && !profileData.name) {
      throw new ValidationError('Name is required');
    }

    // Validate pen name for authors
    if (tempSession.role === 'author' && !profileData.penName) {
      throw new ValidationError('Pen name is required for authors');
    }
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
