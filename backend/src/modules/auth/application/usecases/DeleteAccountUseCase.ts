import { IUserRepository } from '../../domain/repositories/IUserRepository';
import bcrypt from 'bcrypt';

export class DeleteAccountUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(userId: string, password: string): Promise<void> {
    // Get user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    // Delete account
    await this.userRepository.deleteAccount(userId);
  }
}
