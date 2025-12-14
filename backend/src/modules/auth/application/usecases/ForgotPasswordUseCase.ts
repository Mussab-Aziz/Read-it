import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { AppError } from '../../../../shared/utils/AppError';
import { sendPasswordResetEmail } from '../../../../shared/utils/emailService';
import crypto from 'crypto';

interface ForgotPasswordInput {
  email: string;
}

export class ForgotPasswordUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(input: ForgotPasswordInput): Promise<{ message: string }> {
    const { email } = input;

    // Find user by email
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      // Don't reveal if email exists for security
      return {
        message: 'If an account exists with this email, you will receive a password reset link.',
      };
    }

    // Generate 6-digit reset code (valid for 1 hour)
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    console.log('🔑 Generated 6-digit reset code:', resetToken);

    // Save token to user
    await this.userRepository.savePasswordResetToken(user.user_id, resetToken, resetTokenExpiry);

    // Send password reset email
    try {
      await sendPasswordResetEmail({
        to: email,
        resetToken,
      });
      console.log(`✅ Password reset email sent successfully to: ${email}`);
    } catch (error) {
      console.error('❌ Failed to send password reset email:', error);
      // Don't throw error - still return success message for security
      // User won't receive email but we don't reveal that
    }

    return {
      message: 'If an account exists with this email, you will receive a password reset link.',
    };
  }
}
