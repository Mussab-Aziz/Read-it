import { IGenreRepository } from '../../domain/repositories/IGenreRepository';
import { Genre } from '../../domain/repositories/IGenreRepository';

export class GetGenresUseCase {
  constructor(private genreRepository: IGenreRepository) {}

  async execute(): Promise<Genre[]> {
    return await this.genreRepository.findAll();
  }
}
