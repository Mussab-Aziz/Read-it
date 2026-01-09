import jwt from 'jsonwebtoken';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import {
  SocialAuthDTO,
  SocialUserData,
  AuthResponse,
  IncompleteProfileResponse,
  UserResponse,
} from '../../domain/entities/User';
import { ValidationError, UnauthorizedError } from '../../../../shared/utils/AppError';
import { OAuth2Client } from 'google-auth-library';
import axios from 'axios';

export class SocialAuthUseCase {
  private googleClient: OAuth2Client;

  constructor(private userRepository: IUserRepository) {
    this.googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }

  async execute(
    authData: SocialAuthDTO
  ): Promise<AuthResponse | IncompleteProfileResponse> {
    // Validate input
    this.validateInput(authData);

    // Verify token and get user data from provider
    const socialUserData = await this.verifyProviderToken(
      authData.provider,
      authData.idToken
    );

    // Check if user already exists
    const existingUser = await this.findExistingUser(socialUserData);

    if (existingUser) {
      // User exists - log them in
      const token = this.generateToken(existingUser.user_id, existingUser.role);
      return {
        user: this.mapToUserResponse(existingUser),
        token,
      };
    }

    // New user - check if we have all required data
    const missingFields = this.checkMissingFields(socialUserData, authData);

    if (missingFields.length > 0) {
      // Store temporary session and return incomplete profile status
      const tempUserId = this.generateTempUserId(socialUserData, authData.role, authData.penName);
      
      return {
        status: 'INCOMPLETE_PROFILE',
        tempUserId,
        missingFields,
        userData: {
          name: socialUserData.name,
          email: socialUserData.email,
          profileImage: socialUserData.profileImage,
        },
      };
    }

    // All data available - create user
    const newUser = await this.createSocialUser(socialUserData, authData);
    const token = this.generateToken(newUser.user_id, newUser.role);

    return {
      user: this.mapToUserResponse(newUser),
      token,
    };
  }

  private validateInput(authData: SocialAuthDTO): void {
    if (!authData.provider || !['google', 'facebook'].includes(authData.provider)) {
      throw new ValidationError('Invalid provider');
    }

    if (!authData.idToken) {
      throw new ValidationError('ID token is required');
    }

    if (!authData.role || !['reader', 'author'].includes(authData.role)) {
      throw new ValidationError('Valid role is required');
    }

    if (authData.role === 'author' && !authData.penName) {
      throw new ValidationError('Pen name is required for authors');
    }
  }

  private async verifyProviderToken(
    provider: 'google' | 'facebook',
    idToken: string
  ): Promise<SocialUserData> {
    if (provider === 'google') {
      return await this.verifyGoogleToken(idToken);
    } else {
      return await this.verifyFacebookToken(idToken);
    }
  }

  private async verifyGoogleToken(idToken: string): Promise<SocialUserData> {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.sub) {
        throw new UnauthorizedError('Invalid Google token');
      }

      return {
        provider: 'google',
        providerUserId: payload.sub,
        email: payload.email,
        name: payload.name,
        profileImage: payload.picture,
      };
    } catch (error) {
      console.error('Google token verification error:', error);
      throw new UnauthorizedError('Failed to verify Google token');
    }
  }

  private async verifyFacebookToken(accessToken: string): Promise<SocialUserData> {
    try {
      // Verify token with Facebook
      const response = await axios.get(
        `https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${accessToken}`
      );

      if (!response.data || !response.data.id) {
        throw new UnauthorizedError('Invalid Facebook token');
      }

      return {
        provider: 'facebook',
        providerUserId: response.data.id,
        email: response.data.email,
        name: response.data.name,
        profileImage: response.data.picture?.data?.url,
      };
    } catch (error) {
      console.error('Facebook token verification error:', error);
      throw new UnauthorizedError('Failed to verify Facebook token');
    }
  }

  private async findExistingUser(
    socialUserData: SocialUserData
  ): Promise<any | null> {
    // First try to find by provider + provider user ID
    const userByProvider = await this.userRepository.findByProviderUserId(
      socialUserData.provider,
      socialUserData.providerUserId
    );

    if (userByProvider) {
      return userByProvider;
    }

    // If email is available, check if account exists with that email
    if (socialUserData.email) {
      const userByEmail = await this.userRepository.findByEmail(socialUserData.email);
      
      // If user exists with same email but different provider, link accounts
      if (userByEmail && userByEmail.auth_provider === 'local') {
        // Optionally: Link social account to existing local account
        // For now, return the existing user
        return userByEmail;
      }
    }

    return null;
  }

  private checkMissingFields(
    socialUserData: SocialUserData,
    authData: SocialAuthDTO
  ): string[] {
    const missing: string[] = [];

    if (!socialUserData.name) {
      missing.push('name');
    }

    if (!socialUserData.email) {
      missing.push('email');
    }

    // Phone is often missing from social providers
    if (!socialUserData.phone) {
      missing.push('phone');
    }

    return missing;
  }

  private generateTempUserId(socialUserData: SocialUserData, role: string, penName?: string): string {
    // Create a temporary session identifier
    const payload = {
      provider: socialUserData.provider,
      providerUserId: socialUserData.providerUserId,
      email: socialUserData.email,
      name: socialUserData.name,
      profileImage: socialUserData.profileImage,
      role,
      penName,
      temp: true,
    };

    return jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '15m' } // Temp session expires in 15 minutes
    );
  }

  private async createSocialUser(
    socialUserData: SocialUserData,
    authData: SocialAuthDTO
  ): Promise<any> {
    const user = await this.userRepository.createSocialUser({
      name: socialUserData.name!,
      email: socialUserData.email!,
      phone: socialUserData.phone,
      pen_name: authData.penName,
      role: authData.role,
      auth_provider: socialUserData.provider,
      provider_user_id: socialUserData.providerUserId,
      profile_image_url_provider: socialUserData.profileImage,
    });

    return user;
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
