import { IUserRepository } from '../../domain/repositories/IUserRepository';
import bcrypt from 'bcrypt';

export class DeactivateAccountUseCase {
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

    // Deactivate account
    await this.userRepository.deactivateAccount(userId);
  }
}
