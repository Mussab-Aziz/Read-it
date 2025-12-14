export interface Genre {
  genre_id: number;
  name: string;
}

export interface IGenreRepository {
  findAll(): Promise<Genre[]>;
  findById(genreId: number): Promise<Genre | null>;
  findByName(name: string): Promise<Genre | null>;
}
