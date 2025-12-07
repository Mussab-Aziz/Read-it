import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { AppError } from '../../../../shared/utils/AppError';
import bcrypt from 'bcrypt';

interface ResetPasswordInput {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export class ResetPasswordUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(input: ResetPasswordInput): Promise<{ message: string }> {
    const { token, newPassword, confirmPassword } = input;

    console.log('🔍 Reset password attempt with token:', token);

    // Validate passwords match
    if (newPassword !== confirmPassword) {
      throw new AppError(400, 'Passwords do not match');
    }

    // Validate password length
    if (newPassword.length < 6) {
      throw new AppError(400, 'Password must be at least 6 characters long');
    }

    // Find user by reset token and check expiry
    const user = await this.userRepository.findByPasswordResetToken(token);
    console.log('🔍 User found by token:', user ? 'YES' : 'NO');
    
    if (!user) {
      throw new AppError(400, 'Invalid or expired reset token');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset token
    await this.userRepository.updatePassword(user.user_id, hashedPassword);
    await this.userRepository.clearPasswordResetToken(user.user_id);

    return {
      message: 'Password reset successfully',
    };
  }
}
