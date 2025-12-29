import { UserRepository } from '../../infrastructure/repositories/UserRepository';
import { GenreRepository } from '../../infrastructure/repositories/GenreRepository';

export interface Genre {
  genre_id: number;
  name: string;
}

export class GetGenrePreferencesUseCase {
  constructor(
    private userRepository: UserRepository,
    private genreRepository: GenreRepository
  ) {}

  async execute(userId: string): Promise<Genre[]> {
    // Get the user's genre IDs
    const genreIds = await this.userRepository.getUserGenres(userId);
    
    if (genreIds.length === 0) {
      return [];
    }

    // Get full genre details
    const allGenres = await this.genreRepository.findAll();
    
    // Filter to only the user's genres
    const userGenres = allGenres.filter(genre => genreIds.includes(genre.genre_id));
    
    return userGenres;
  }
}
