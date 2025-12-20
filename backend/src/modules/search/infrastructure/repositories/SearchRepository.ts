import { Pool } from 'pg';
import { ISearchRepository } from '../../domain/repositories/ISearchRepository';
import { Book, SearchFilters, SearchResult } from '../../domain/entities/SearchResult';
import pool from '../../../../shared/database/config';

export class SearchRepository implements ISearchRepository {
  constructor(private db: Pool = pool) {}

  async searchBooks(filters: SearchFilters): Promise<SearchResult> {
    const {
      query = '',
      pricing_type,
      categories = [],
      tags = [],
      min_price,
      max_price,
      language,
      sort_by = 'created_at',
      sort_order = 'desc',
      limit = 20,
      offset = 0,
    } = filters;

    // Build WHERE clauses
    const whereClauses: string[] = ['b.is_published = TRUE'];
    const values: any[] = [];
    let paramCount = 1;

    // Text search (title, author_name, description)
    if (query) {
      whereClauses.push(`(
        LOWER(b.title) LIKE LOWER($${paramCount}) OR 
        LOWER(b.author_name) LIKE LOWER($${paramCount}) OR 
        LOWER(b.description) LIKE LOWER($${paramCount})
      )`);
      values.push(`%${query}%`);
      paramCount++;
    }

    // Pricing type filter
    if (pricing_type) {
      whereClauses.push(`b.pricing_type = $${paramCount}`);
      values.push(pricing_type);
      paramCount++;
    }

    // Price range filter
    if (min_price !== undefined) {
      whereClauses.push(`b.selling_price >= $${paramCount}`);
      values.push(min_price);
      paramCount++;
    }

    if (max_price !== undefined) {
      whereClauses.push(`b.selling_price <= $${paramCount}`);
      values.push(max_price);
      paramCount++;
    }

    // Language filter
    if (language) {
      whereClauses.push(`LOWER(b.language) = LOWER($${paramCount})`);
      values.push(language);
      paramCount++;
    }

    // Categories filter
    if (categories.length > 0) {
      whereClauses.push(`b.book_id IN (
        SELECT book_id FROM book_categories 
        WHERE category_name = ANY($${paramCount})
      )`);
      values.push(categories);
      paramCount++;
    }

    // Tags filter
    if (tags.length > 0) {
      whereClauses.push(`b.book_id IN (
        SELECT book_id FROM book_tags 
        WHERE tag_name = ANY($${paramCount})
      )`);
      values.push(tags);
      paramCount++;
    }

    const whereClause = whereClauses.length > 0 
      ? `WHERE ${whereClauses.join(' AND ')}` 
      : '';

    // Sort validation
    const validSortColumns = ['title', 'author_name', 'created_at', 'selling_price'];
    const sortColumn = validSortColumns.includes(sort_by) ? sort_by : 'created_at';
    const sortDirection = sort_order === 'asc' ? 'ASC' : 'DESC';

    // Get total count
    const countQuery = `
      SELECT COUNT(DISTINCT b.book_id) as total
      FROM books b
      ${whereClause}
    `;
    const countResult = await this.db.query(countQuery, values);
    const total = parseInt(countResult.rows[0].total);

    // Get paginated results with categories and tags
    const dataQuery = `
      SELECT 
        b.*,
        COALESCE(
          json_agg(DISTINCT bc.category_name) FILTER (WHERE bc.category_name IS NOT NULL),
          '[]'
        ) as categories,
        COALESCE(
          json_agg(DISTINCT bt.tag_name) FILTER (WHERE bt.tag_name IS NOT NULL),
          '[]'
        ) as tags
      FROM books b
      LEFT JOIN book_categories bc ON b.book_id = bc.book_id
      LEFT JOIN book_tags bt ON b.book_id = bt.book_id
      ${whereClause}
      GROUP BY b.book_id
      ORDER BY b.${sortColumn} ${sortDirection}
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;

    const dataResult = await this.db.query(dataQuery, [...values, limit, offset]);

    const page = Math.floor(offset / limit) + 1;
    const has_more = offset + limit < total;

    return {
      books: dataResult.rows,
      total,
      page,
      limit,
      has_more,
    };
  }

  async getBookById(bookId: string): Promise<Book | null> {
    const query = `
      SELECT 
        b.*,
        COALESCE(
          json_agg(DISTINCT bc.category_name) FILTER (WHERE bc.category_name IS NOT NULL),
          '[]'
        ) as categories,
        COALESCE(
          json_agg(DISTINCT bt.tag_name) FILTER (WHERE bt.tag_name IS NOT NULL),
          '[]'
        ) as tags
      FROM books b
      LEFT JOIN book_categories bc ON b.book_id = bc.book_id
      LEFT JOIN book_tags bt ON b.book_id = bt.book_id
      WHERE b.book_id = $1 AND b.is_published = TRUE
      GROUP BY b.book_id
    `;

    const result = await this.db.query(query, [bookId]);
    return result.rows[0] || null;
  }

  async getPopularBooks(limit: number): Promise<Book[]> {
    const query = `
      SELECT 
        b.*,
        COALESCE(
          json_agg(DISTINCT bc.category_name) FILTER (WHERE bc.category_name IS NOT NULL),
          '[]'
        ) as categories,
        COALESCE(
          json_agg(DISTINCT bt.tag_name) FILTER (WHERE bt.tag_name IS NOT NULL),
          '[]'
        ) as tags
      FROM books b
      LEFT JOIN book_categories bc ON b.book_id = bc.book_id
      LEFT JOIN book_tags bt ON b.book_id = bt.book_id
      WHERE b.is_published = TRUE
      GROUP BY b.book_id
      ORDER BY b.created_at DESC
      LIMIT $1
    `;

    const result = await this.db.query(query, [limit]);
    return result.rows;
  }

  async getBooksByCategory(category: string, limit: number): Promise<Book[]> {
    const query = `
      SELECT 
        b.*,
        COALESCE(
          json_agg(DISTINCT bc.category_name) FILTER (WHERE bc.category_name IS NOT NULL),
          '[]'
        ) as categories,
        COALESCE(
          json_agg(DISTINCT bt.tag_name) FILTER (WHERE bt.tag_name IS NOT NULL),
          '[]'
        ) as tags
      FROM books b
      LEFT JOIN book_categories bc ON b.book_id = bc.book_id
      LEFT JOIN book_tags bt ON b.book_id = bt.book_id
      WHERE b.is_published = TRUE 
        AND b.book_id IN (
          SELECT book_id FROM book_categories WHERE category_name = $1
        )
      GROUP BY b.book_id
      ORDER BY b.created_at DESC
      LIMIT $2
    `;

    const result = await this.db.query(query, [category, limit]);
    return result.rows;
  }

  async getAllCategories(): Promise<string[]> {
    const query = `
      SELECT DISTINCT category_name 
      FROM book_categories 
      ORDER BY category_name ASC
    `;

    const result = await this.db.query(query);
    return result.rows.map(row => row.category_name);
  }

  async getAllTags(): Promise<string[]> {
    const query = `
      SELECT DISTINCT tag_name 
      FROM book_tags 
      ORDER BY tag_name ASC
    `;

    const result = await this.db.query(query);
    return result.rows.map(row => row.tag_name);
  }
}
