import { Pool } from 'pg';
import { IBookRepository } from '../../domain/repositories/IBookRepository';
import { Book, CreateBookDTO } from '../../domain/entities/Book';
import pool from '../../../../shared/database/config';

export class BookRepository implements IBookRepository {
  private db: Pool;

  constructor() {
    this.db = pool;
  }

  async create(bookData: CreateBookDTO): Promise<Book> {
    const platformFee = bookData.pricing_type === 'paid' && bookData.selling_price 
      ? bookData.selling_price * 0.2 
      : 0;

    const query = `
      INSERT INTO books (
        author_id, title, author_name, description, pages, 
        publisher, language, pricing_type, selling_price, platform_fee, is_reader_upload, is_published, content_hash
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;

    const values = [
      bookData.author_id,
      bookData.title,
      bookData.author_name || 'Unknown Author',
      bookData.description || null,
      bookData.pages || null,
      bookData.publisher || null,
      bookData.language || null,
      bookData.pricing_type,
      bookData.selling_price || 0,
      platformFee,
      bookData.is_reader_upload || false,
      true, // Set is_published to true by default
      bookData.content_hash || null,
    ];

    const result = await this.db.query(query, values);
    const book = result.rows[0];

    // Add categories
    if (bookData.categories && bookData.categories.length > 0) {
      await this.addCategories(book.book_id, bookData.categories);
    }

    // Add tags
    if (bookData.tags && bookData.tags.length > 0) {
      await this.addTags(book.book_id, bookData.tags);
    }

    return book;
  }

  async findById(bookId: string): Promise<Book | null> {
    const query = 'SELECT * FROM books WHERE book_id = $1';
    const result = await this.db.query(query, [bookId]);
    return result.rows[0] || null;
  }

  async findByAuthorId(authorId: string): Promise<Book[]> {
    const query = 'SELECT * FROM books WHERE author_id = $1 ORDER BY created_at DESC';
    const result = await this.db.query(query, [authorId]);
    return result.rows;
  }

  async findReaderUploads(userId: string): Promise<Book[]> {
    const query = 'SELECT * FROM books WHERE author_id = $1 AND is_reader_upload = true ORDER BY created_at DESC';
    const result = await this.db.query(query, [userId]);
    return result.rows;
  }

  async update(bookId: string, bookData: Partial<CreateBookDTO>): Promise<Book> {
    const platformFee = bookData.pricing_type === 'paid' && bookData.selling_price 
      ? bookData.selling_price * 0.2 
      : 0;

    const query = `
      UPDATE books 
      SET 
        title = COALESCE($1, title),
        author_name = COALESCE($2, author_name),
        description = COALESCE($3, description),
        pages = COALESCE($4, pages),
        publisher = COALESCE($5, publisher),
        language = COALESCE($6, language),
        pricing_type = COALESCE($7, pricing_type),
        selling_price = COALESCE($8, selling_price),
        platform_fee = $9,
        updated_at = NOW()
      WHERE book_id = $10
      RETURNING *
    `;

    const values = [
      bookData.title,
      bookData.author_name,
      bookData.description,
      bookData.pages,
      bookData.publisher,
      bookData.language,
      bookData.pricing_type,
      bookData.selling_price || 0,
      platformFee,
      bookId,
    ];

    const result = await this.db.query(query, values);
    const book = result.rows[0];

    // Update categories if provided
    if (bookData.categories) {
      // Remove existing categories
      await this.db.query('DELETE FROM book_categories WHERE book_id = $1', [bookId]);
      // Add new categories
      if (bookData.categories.length > 0) {
        await this.addCategories(bookId, bookData.categories);
      }
    }

    // Update tags if provided
    if (bookData.tags) {
      // Remove existing tags
      await this.db.query('DELETE FROM book_tags WHERE book_id = $1', [bookId]);
      // Add new tags
      if (bookData.tags.length > 0) {
        await this.addTags(bookId, bookData.tags);
      }
    }

    return book;
  }

  async updateCoverImage(bookId: string, coverImageUrl: string): Promise<void> {
    const query = `
      UPDATE books 
      SET cover_image_url = $1, updated_at = NOW() 
      WHERE book_id = $2
    `;
    await this.db.query(query, [coverImageUrl, bookId]);
  }

  async updateManuscript(bookId: string, manuscriptUrl: string): Promise<void> {
    const query = `
      UPDATE books 
      SET manuscript_url = $1, updated_at = NOW() 
      WHERE book_id = $2
    `;
    await this.db.query(query, [manuscriptUrl, bookId]);
  }

  async addCategories(bookId: string, categories: string[]): Promise<void> {
    const query = `
      INSERT INTO book_categories (book_id, category_name)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING
    `;

    for (const category of categories) {
      await this.db.query(query, [bookId, category]);
    }
  }

  async addTags(bookId: string, tags: string[]): Promise<void> {
    const query = `
      INSERT INTO book_tags (book_id, tag_name)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING
    `;

    for (const tag of tags) {
      await this.db.query(query, [bookId, tag]);
    }
  }

  async findAllPublished(limit?: number): Promise<Book[]> {
    let query = 'SELECT * FROM books WHERE is_published = true ORDER BY created_at DESC';
    
    if (limit) {
      query += ` LIMIT ${limit}`;
    }
    
    const result = await this.db.query(query);
    return result.rows;
  }

  async findBookOfTheDay(): Promise<Book | null> {
    const query = `
      SELECT * FROM books 
      WHERE is_published = true 
      ORDER BY RANDOM() 
      LIMIT 1
    `;
    const result = await this.db.query(query);
    return result.rows[0] || null;
  }

  async deleteBook(bookId: string): Promise<void> {
    const query = `
      DELETE FROM books
      WHERE book_id = $1
    `;
    await this.db.query(query, [bookId]);
  }

  async getUserBookAccess(userId: string, bookId: string): Promise<boolean> {
    // Check if book is free or if user has purchased/acquired it
    const query = `
      SELECT 1 FROM books b
      LEFT JOIN user_library ul ON b.book_id = ul.book_id AND ul.user_id = $1
      WHERE b.book_id = $2
      AND (b.pricing_type = 'free' OR ul.library_id IS NOT NULL)
      LIMIT 1
    `;
    const result = await this.db.query(query, [userId, bookId]);
    return result.rows.length > 0;
  }

  async findPublishedByAuthorId(authorId: string): Promise<Book[]> {
    const query = 'SELECT * FROM books WHERE author_id = $1 AND is_published = true ORDER BY created_at DESC';
    const result = await this.db.query(query, [authorId]);
    return result.rows;
  }

  async getAuthorPublishedBooksCount(authorId: string): Promise<number> {
    const query = 'SELECT COUNT(*) FROM books WHERE author_id = $1 AND is_published = true';
    const result = await this.db.query(query, [authorId]);
    return parseInt(result.rows[0].count, 10);
  }

  async getAuthorInfoWithUserDetails(authorId: string): Promise<{ userName: string | null; publishedBooksCount: number } | null> {
    const query = `
      SELECT u.name, COUNT(b.book_id) as published_books_count
      FROM users u
      LEFT JOIN books b ON u.user_id = b.author_id AND b.is_published = true
      WHERE u.user_id = $1
      GROUP BY u.user_id, u.name
    `;
    const result = await this.db.query(query, [authorId]);
    
    if (!result.rows[0]) {
      return null;
    }

    return {
      userName: result.rows[0].name,
      publishedBooksCount: parseInt(result.rows[0].published_books_count, 10),
    };
  }

  /**
   * Find book by content hash (perfect duplicate detection)
   */
  async findByContentHash(contentHash: string): Promise<Book | null> {
    const query = 'SELECT * FROM books WHERE content_hash = $1 LIMIT 1';
    const result = await this.db.query(query, [contentHash]);
    return result.rows[0] || null;
  }

  /**
   * Find book by content hash excluding a specific book
   * Useful for detecting if same manuscript was uploaded to different book
   */
  async findByContentHashExcluding(contentHash: string, excludeBookId: string): Promise<Book | null> {
    const query = 'SELECT * FROM books WHERE content_hash = $1 AND book_id != $2 LIMIT 1';
    console.log(`🔍 [DB QUERY] Finding duplicate: hash=${contentHash.substring(0, 16)}... (excluding book ${excludeBookId})`);
    
    const result = await this.db.query(query, [contentHash, excludeBookId]);
    
    console.log(`🔍 [DB QUERY] Result: ${result.rows.length} row(s)`);
    if (result.rows.length > 0) {
      console.log(`🔍 [DB QUERY] Found: "${result.rows[0].title}" (${result.rows[0].book_id})`);
    }
    
    return result.rows[0] || null;
  }

  /**
   * Find books by approximate author name (for fuzzy metadata matching)
   */
  async findByAuthorApproximate(authorName: string): Promise<Book[]> {
    // Use ILIKE for case-insensitive substring matching
    const query = `
      SELECT * FROM books 
      WHERE LOWER(author_name) ILIKE LOWER($1)
      OR LOWER(author_name) LIKE LOWER($2)
      OR SIMILARITY(LOWER(author_name), LOWER($3)) > 0.3
      ORDER BY created_at DESC
    `;
    
    const result = await this.db.query(query, [
      `%${authorName}%`, // Substring match
      `%${authorName.split(' ')[0]}%`, // First name match
      authorName, // Fuzzy match using pg_trgm extension if available
    ]);
    
    return result.rows;
  }

  /**
   * Update book with content hash after file upload
   */
  async updateContentHash(bookId: string, contentHash: string): Promise<void> {
    const query = `
      UPDATE books 
      SET content_hash = $1, updated_at = NOW() 
      WHERE book_id = $2
    `;
    await this.db.query(query, [contentHash, bookId]);
  }
}
