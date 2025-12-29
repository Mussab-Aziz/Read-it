import { UserRepository } from '../../infrastructure/repositories/UserRepository';
import { AppError } from '../../../../shared/utils/AppError';

export interface SwitchRoleDTO {
  userId: string;
  newRole: 'reader' | 'author';
  penName?: string;
}

export class SwitchRoleUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(data: SwitchRoleDTO): Promise<{ message: string; user: any }> {
    const { userId, newRole, penName } = data;

    // Validate role
    if (!['reader', 'author'].includes(newRole)) {
      throw new AppError(400, 'Invalid role. Must be either "reader" or "author"');
    }

    // Get current user
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    // Check if already in that role
    if (user.role === newRole) {
      throw new AppError(400, `You are already in ${newRole} mode`);
    }

    // If switching to author, pen_name is required
    if (newRole === 'author') {
      const finalPenName = penName || user.pen_name;
      
      if (!finalPenName || finalPenName.trim() === '') {
        throw new AppError(400, 'Pen name is required to switch to author mode');
      }

      // Check if pen name is already taken by another user
      if (penName && penName !== user.pen_name) {
        const existingUser = await this.userRepository.findByPenName(penName);
        if (existingUser && existingUser.user_id !== userId) {
          throw new AppError(400, 'This pen name is already taken');
        }
      }

      // Update role and pen_name
      await this.userRepository.updateRoleAndPenName(userId, newRole, finalPenName);

      const updatedUser = await this.userRepository.findById(userId);
      const { password_hash, ...userWithoutPassword } = updatedUser!;

      return {
        message: `Successfully switched to ${newRole} mode`,
        user: userWithoutPassword,
      };
    }

    // Switching to reader - just update role
    await this.userRepository.updateRole(userId, newRole);

    const updatedUser = await this.userRepository.findById(userId);
    const { password_hash, ...userWithoutPassword } = updatedUser!;

    return {
      message: `Successfully switched to ${newRole} mode`,
      user: userWithoutPassword,
    };
  }
}
