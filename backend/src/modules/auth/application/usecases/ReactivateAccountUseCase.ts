import { IUserRepository } from '../../domain/repositories/IUserRepository';
import bcrypt from 'bcrypt';

export class ReactivateAccountUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(email: string, password: string): Promise<void> {
    // Find user by email
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('User not found');
    }

    // Check if account is already active
    if (user.is_active) {
      throw new Error('Account is already active');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    // Reactivate account
    await this.userRepository.reactivateAccount(user.user_id);
  }
}
