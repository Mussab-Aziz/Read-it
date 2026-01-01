import pool from '../../../../shared/database/config';
import { ILibraryRepository } from '../../domain/repositories/ILibraryRepository';
import { LibraryBook, BookAccess } from '../../domain/entities/Library';

export class LibraryRepository implements ILibraryRepository {
  async getUserLibrary(userId: string, limit: number = 50, offset: number = 0): Promise<LibraryBook[]> {
    const result = await pool.query(
      `SELECT 
        ul.*,
        b.title,
        b.author_name,
        b.cover_image_url,
        b.manuscript_url,
        b.description,
        b.pricing_type,
        b.selling_price
       FROM user_library ul
       JOIN books b ON ul.book_id = b.book_id
       WHERE ul.user_id = $1
       ORDER BY ul.acquired_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    return result.rows;
  }

  async hasBook(userId: string, bookId: string): Promise<boolean> {
    const result = await pool.query(
      'SELECT 1 FROM user_library WHERE user_id = $1 AND book_id = $2',
      [userId, bookId]
    );

    return result.rows.length > 0;
  }

  async getBookAccess(userId: string, bookId: string): Promise<BookAccess> {
    const result = await pool.query(
      `SELECT 
        ul.acquisition_type,
        ul.acquired_at,
        b.manuscript_url,
        b.pricing_type
       FROM user_library ul
       JOIN books b ON ul.book_id = b.book_id
       WHERE ul.user_id = $1 AND ul.book_id = $2`,
      [userId, bookId]
    );

    if (result.rows.length > 0) {
      const row = result.rows[0];
      return {
        has_access: true,
        manuscript_url: row.manuscript_url,
        acquisition_type: row.acquisition_type,
        acquired_at: row.acquired_at,
      };
    }

    // Check if book is free
    const freeCheck = await pool.query(
      "SELECT manuscript_url FROM books WHERE book_id = $1 AND pricing_type = 'free'",
      [bookId]
    );

    if (freeCheck.rows.length > 0) {
      return {
        has_access: true,
        manuscript_url: freeCheck.rows[0].manuscript_url,
      };
    }

    return {
      has_access: false,
    };
  }

  async addToLibrary(userId: string, bookId: string, acquisitionType: 'purchase' | 'free' | 'gift'): Promise<LibraryBook> {
    const result = await pool.query(
      `INSERT INTO user_library (user_id, book_id, acquisition_type)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, book_id) DO NOTHING
       RETURNING *`,
      [userId, bookId, acquisitionType]
    );

    return result.rows[0];
  }

  async deleteFromLibrary(userId: string, bookId: string): Promise<void> {
    await pool.query(
      'DELETE FROM user_library WHERE user_id = $1 AND book_id = $2',
      [userId, bookId]
    );
  }
}
