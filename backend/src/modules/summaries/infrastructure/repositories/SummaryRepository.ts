import { Pool } from 'pg';
import { ISummaryRepository } from '../../domain/repositories/ISummaryRepository';
import { Summary, SummaryPage, SummaryWithPages, CreateSummaryDTO, BookOwnershipResult, AuthorBookOption } from '../../domain/entities/Summary';
import pool from '../../../../shared/database/config';

export class SummaryRepository implements ISummaryRepository {
  private db: Pool;

  constructor() {
    this.db = pool;
  }

  async create(summaryData: CreateSummaryDTO): Promise<Summary> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      const summaryQuery = `
        INSERT INTO summaries (user_id, book_id, custom_book_title)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      const summaryResult = await client.query(summaryQuery, [
        summaryData.user_id,
        summaryData.book_id || null,
        summaryData.custom_book_title || null,
      ]);
      const summary = summaryResult.rows[0];

      if (summaryData.pages && summaryData.pages.length > 0) {
        for (const page of summaryData.pages) {
          const pageQuery = `
            INSERT INTO summary_pages (summary_id, page_number, title, content)
            VALUES ($1, $2, $3, $4)
          `;
          await client.query(pageQuery, [summary.summary_id, page.page_number, page.title, page.content]);
        }
      }

      await client.query('COMMIT');
      return summary;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async addPages(summaryId: string, pages: { page_number: number; title: string; content: string }[]): Promise<SummaryPage[]> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      const insertedPages: SummaryPage[] = [];
      for (const page of pages) {
        const query = `
          INSERT INTO summary_pages (summary_id, page_number, title, content)
          VALUES ($1, $2, $3, $4)
          RETURNING *
        `;
        const result = await client.query(query, [summaryId, page.page_number, page.title, page.content]);
        insertedPages.push(result.rows[0]);
      }

      await client.query('COMMIT');
      return insertedPages;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findById(summaryId: string): Promise<Summary | null> {
    const query = 'SELECT * FROM summaries WHERE summary_id = $1';
    const result = await this.db.query(query, [summaryId]);
    return result.rows[0] || null;
  }

  async findByIdWithPages(summaryId: string): Promise<SummaryWithPages | null> {
    const summaryQuery = `
      SELECT 
        s.*,
        COALESCE(b.title, s.custom_book_title) AS book_title,
        b.cover_image_url AS book_cover_image_url,
        COALESCE(b.author_name, u.pen_name, u.name) AS author_name,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url
      FROM summaries s
      LEFT JOIN books b ON s.book_id = b.book_id
      JOIN users u ON s.user_id = u.user_id
      WHERE s.summary_id = $1 AND s.is_active = true
    `;
    const summaryResult = await this.db.query(summaryQuery, [summaryId]);

    if (!summaryResult.rows[0]) return null;

    const pagesQuery = `
      SELECT * FROM summary_pages
      WHERE summary_id = $1
      ORDER BY page_number ASC
    `;
    const pagesResult = await this.db.query(pagesQuery, [summaryId]);

    return {
      ...summaryResult.rows[0],
      pages: pagesResult.rows,
    };
  }

  async findByBookId(bookId: string, limit: number = 10, offset: number = 0): Promise<SummaryWithPages[]> {
    const summariesQuery = `
      SELECT 
        s.*,
        COALESCE(b.title, s.custom_book_title) AS book_title,
        b.cover_image_url AS book_cover_image_url,
        COALESCE(b.author_name, u.pen_name, u.name) AS author_name,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url
      FROM summaries s
      LEFT JOIN books b ON s.book_id = b.book_id
      JOIN users u ON s.user_id = u.user_id
      WHERE s.book_id = $1 AND s.is_active = true
      ORDER BY s.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const summariesResult = await this.db.query(summariesQuery, [bookId, limit, offset]);

    const summaries: SummaryWithPages[] = [];
    for (const row of summariesResult.rows) {
      const pagesQuery = `
        SELECT * FROM summary_pages
        WHERE summary_id = $1
        ORDER BY page_number ASC
      `;
      const pagesResult = await this.db.query(pagesQuery, [row.summary_id]);
      summaries.push({
        ...row,
        pages: pagesResult.rows,
      });
    }

    return summaries;
  }

  async findByUserId(userId: string): Promise<SummaryWithPages[]> {
    // ✅ Memory leak fix: Added LIMIT 100 to prevent loading unbounded summaries
    const summariesQuery = `
      SELECT 
        s.*,
        COALESCE(b.title, s.custom_book_title) AS book_title,
        b.cover_image_url AS book_cover_image_url,
        COALESCE(b.author_name, u.pen_name, u.name) AS author_name,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url
      FROM summaries s
      LEFT JOIN books b ON s.book_id = b.book_id
      JOIN users u ON s.user_id = u.user_id
      WHERE s.user_id = $1 AND s.is_active = true
      ORDER BY s.created_at DESC
      LIMIT 100
    `;
    const summariesResult = await this.db.query(summariesQuery, [userId]);

    const summaries: SummaryWithPages[] = [];
    for (const row of summariesResult.rows) {
      // ✅ Memory leak fix: Added LIMIT 500 to prevent loading too many pages per summary
      const pagesQuery = `
        SELECT * FROM summary_pages
        WHERE summary_id = $1
        ORDER BY page_number ASC
        LIMIT 500
      `;
      const pagesResult = await this.db.query(pagesQuery, [row.summary_id]);
      summaries.push({
        ...row,
        pages: pagesResult.rows,
      });
    }

    return summaries;
  }

  async delete(summaryId: string): Promise<void> {
    const query = 'UPDATE summaries SET is_active = false, updated_at = NOW() WHERE summary_id = $1';
    await this.db.query(query, [summaryId]);
  }

  async checkBookOwnership(bookId: string, userId: string): Promise<BookOwnershipResult> {
    const query = `
      SELECT 
        b.book_id,
        b.title AS book_title,
        b.pricing_type,
        CASE 
          WHEN b.pricing_type = 'free' THEN true
          WHEN EXISTS(SELECT 1 FROM user_library ul WHERE ul.book_id = b.book_id AND ul.user_id = $2) THEN true
          ELSE false
        END AS is_owned
      FROM books b
      WHERE b.book_id = $1 AND b.is_published = true
    `;
    const result = await this.db.query(query, [bookId, userId]);
    return result.rows[0] || null;
  }

  async getFeed(limit: number = 10, offset: number = 0): Promise<SummaryWithPages[]> {
    const summariesQuery = `
      SELECT 
        s.*,
        COALESCE(b.title, s.custom_book_title) AS book_title,
        b.cover_image_url AS book_cover_image_url,
        COALESCE(b.author_name, u.pen_name, u.name) AS author_name,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url
      FROM summaries s
      LEFT JOIN books b ON s.book_id = b.book_id
      JOIN users u ON s.user_id = u.user_id
      WHERE s.is_active = true
      ORDER BY s.created_at DESC
      LIMIT $1 OFFSET $2
    `;
    const summariesResult = await this.db.query(summariesQuery, [limit, offset]);

    const summaries: SummaryWithPages[] = [];
    for (const row of summariesResult.rows) {
      const pagesQuery = `
        SELECT * FROM summary_pages
        WHERE summary_id = $1
        ORDER BY page_number ASC
      `;
      const pagesResult = await this.db.query(pagesQuery, [row.summary_id]);
      summaries.push({
        ...row,
        pages: pagesResult.rows,
      });
    }

    return summaries;
  }

  async getAuthorBooks(userId: string): Promise<AuthorBookOption[]> {
    const query = `
      SELECT book_id, title, author_name, cover_image_url
      FROM books
      WHERE author_id = $1 AND is_published = true
      ORDER BY created_at DESC
    `;
    const result = await this.db.query(query, [userId]);
    return result.rows;
  }

  async searchSummaries(query: string, limit: number = 10, offset: number = 0): Promise<SummaryWithPages[]> {
    const searchTerm = `%${query}%`;
    const summariesQuery = `
      SELECT 
        s.*,
        COALESCE(b.title, s.custom_book_title) AS book_title,
        b.cover_image_url AS book_cover_image_url,
        COALESCE(b.author_name, u.pen_name, u.name) AS author_name,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url
      FROM summaries s
      LEFT JOIN books b ON s.book_id = b.book_id
      JOIN users u ON s.user_id = u.user_id
      WHERE s.is_active = true AND (
        LOWER(COALESCE(b.title, s.custom_book_title)) LIKE LOWER($1) OR
        LOWER(COALESCE(u.pen_name, u.name)) LIKE LOWER($1)
      )
      ORDER BY s.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const summariesResult = await this.db.query(summariesQuery, [searchTerm, limit, offset]);

    const summaries: SummaryWithPages[] = [];
    for (const row of summariesResult.rows) {
      const pagesQuery = `
        SELECT * FROM summary_pages
        WHERE summary_id = $1
        ORDER BY page_number ASC
      `;
      const pagesResult = await this.db.query(pagesQuery, [row.summary_id]);
      summaries.push({
        ...row,
        pages: pagesResult.rows,
      });
    }

    return summaries;
  }
}
