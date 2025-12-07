import bcrypt from 'bcrypt';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { ValidationError, UnauthorizedError } from '../../../../shared/utils/AppError';

export interface ChangePasswordDTO {
  userId: string;
  newPassword: string;
  confirmPassword: string;
}

export class ChangePasswordUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(data: ChangePasswordDTO): Promise<{ message: string }> {
    // Validate input
    this.validateInput(data);

    // Check if passwords match
    if (data.newPassword !== data.confirmPassword) {
      throw new ValidationError('Passwords do not match');
    }

    // Find user
    const user = await this.userRepository.findById(data.userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(data.newPassword, 10);

    // Update password
    await this.userRepository.updatePassword(data.userId, hashedPassword);

    return { message: 'Password changed successfully' };
  }

  private validateInput(data: ChangePasswordDTO): void {
    if (!data.newPassword || data.newPassword.length < 6) {
      throw new ValidationError('Password must be at least 6 characters');
    }

    if (!data.confirmPassword) {
      throw new ValidationError('Confirm password is required');
    }
  }
}
