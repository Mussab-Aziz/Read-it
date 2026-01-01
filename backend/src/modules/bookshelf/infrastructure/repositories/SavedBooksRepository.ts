import { Pool } from 'pg';
import pool from '../../../../shared/database/config';

export interface SavedBook {
  saved_book_id: string;
  user_id: string;
  book_id: string;
  saved_at: string;
  title?: string;
  author_name?: string;
  cover_image_url?: string;
  pricing_type?: string;
  selling_price?: number;
}

export class SavedBooksRepository {
  constructor(private db: Pool = pool) {}

  async getSavedBooks(userId: string): Promise<SavedBook[]> {
    const query = `
      SELECT 
        sb.saved_book_id,
        sb.user_id,
        sb.book_id,
        sb.saved_at,
        b.title,
        b.author_name,
        b.cover_image_url,
        b.pricing_type,
        b.selling_price
      FROM saved_books sb
      JOIN books b ON sb.book_id = b.book_id
      WHERE sb.user_id = $1
      ORDER BY sb.saved_at DESC
    `;

    const result = await this.db.query(query, [userId]);
    return result.rows;
  }

  async saveBook(userId: string, bookId: string): Promise<SavedBook> {
    // Check if already saved
    const checkQuery = 'SELECT * FROM saved_books WHERE user_id = $1 AND book_id = $2';
    const checkResult = await this.db.query(checkQuery, [userId, bookId]);

    if (checkResult.rows.length > 0) {
      return checkResult.rows[0];
    }

    // Save the book
    const insertQuery = `
      INSERT INTO saved_books (user_id, book_id)
      VALUES ($1, $2)
      RETURNING *
    `;

    const result = await this.db.query(insertQuery, [userId, bookId]);
    return result.rows[0];
  }

  async unsaveBook(userId: string, bookId: string): Promise<void> {
    const query = 'DELETE FROM saved_books WHERE user_id = $1 AND book_id = $2';
    await this.db.query(query, [userId, bookId]);
  }

  async isBookSaved(userId: string, bookId: string): Promise<boolean> {
    const query = 'SELECT 1 FROM saved_books WHERE user_id = $1 AND book_id = $2';
    const result = await this.db.query(query, [userId, bookId]);
    return result.rows.length > 0;
  }

  async clearSavedBooks(userId: string): Promise<void> {
    const query = 'DELETE FROM saved_books WHERE user_id = $1';
    await this.db.query(query, [userId]);
  }
}
