import { Pool } from 'pg';
import { Genre, IGenreRepository } from '../../domain/repositories/IGenreRepository';
import pool from '../../../../shared/database/config';

export class GenreRepository implements IGenreRepository {
  constructor(private db: Pool = pool) {}

  async findAll(): Promise<Genre[]> {
    // ✅ Memory leak fix: Added LIMIT to prevent loading unbounded results
    const query = 'SELECT * FROM genres ORDER BY name LIMIT 1000';
    const result = await this.db.query<Genre>(query);
    return result.rows;
  }

  async findById(genreId: number): Promise<Genre | null> {
    const query = 'SELECT * FROM genres WHERE genre_id = $1';
    const result = await this.db.query<Genre>(query, [genreId]);
    return result.rows[0] || null;
  }

  async findByName(name: string): Promise<Genre | null> {
    const query = 'SELECT * FROM genres WHERE LOWER(name) = LOWER($1)';
    const result = await this.db.query<Genre>(query, [name]);
    return result.rows[0] || null;
  }
}
