import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { IGenreRepository } from '../../domain/repositories/IGenreRepository';
import { ValidationError, NotFoundError } from '../../../../shared/utils/AppError';

export interface SaveGenrePreferencesDTO {
  userId: string;
  genreIds: number[];
}

export class SaveGenrePreferencesUseCase {
  constructor(
    private userRepository: IUserRepository,
    private genreRepository: IGenreRepository
  ) {}

  async execute(data: SaveGenrePreferencesDTO): Promise<{ message: string }> {
    // Validate input
    if (!data.genreIds || data.genreIds.length === 0) {
      throw new ValidationError('At least one genre must be selected');
    }

    // Check if user exists
    const user = await this.userRepository.findById(data.userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Validate that all genre IDs exist
    const allGenres = await this.genreRepository.findAll();
    const validGenreIds = allGenres.map(g => g.genre_id);
    
    const invalidGenres = data.genreIds.filter(
      id => !validGenreIds.includes(id)
    );

    if (invalidGenres.length > 0) {
      throw new ValidationError(
        `Invalid genre IDs: ${invalidGenres.join(', ')}`
      );
    }

    // Save genre preferences
    await this.userRepository.addUserGenres(data.userId, data.genreIds);

    return { message: 'Genre preferences saved successfully' };
  }
}
