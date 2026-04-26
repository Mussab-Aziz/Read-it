import { IShortsRepository } from '../../domain/repositories/IShortsRepository';
import { Short, CreateShortDTO } from '../../domain/entities/Short';
import { ValidationError, NotFoundError } from '../../../../shared/utils/AppError';
import pool from '../../../../shared/database/config';

export class CreateShortUseCase {
  constructor(private shortsRepository: IShortsRepository) {}

  async execute(shortData: CreateShortDTO): Promise<Short> {
    this.validateInput(shortData);

    // Verify the book exists and is published (only if book_id is provided)
    if (shortData.book_id) {
      const bookResult = await pool.query(
        'SELECT book_id, title FROM books WHERE book_id = $1 AND is_published = true',
        [shortData.book_id]
      );
      if (bookResult.rows.length === 0) {
        throw new NotFoundError('Book not found or not published');
      }
    }

    // Clean and validate tags
    if (shortData.tags) {
      shortData.tags = shortData.tags
        .map(tag => tag.replace(/^#/, '').trim().toLowerCase())
        .filter(tag => tag.length > 0)
        .slice(0, 5); // Max 5 tags
    }

    const short = await this.shortsRepository.create(shortData);
    return short;
  }

  private validateInput(shortData: CreateShortDTO): void {
    if (!shortData.quote_text || shortData.quote_text.trim().length === 0) {
      throw new ValidationError('Quote text is required');
    }

    if (shortData.quote_text.length > 500) {
      throw new ValidationError('Quote text must be 500 characters or less');
    }

    if (!shortData.book_id && !shortData.custom_book_title) {
      throw new ValidationError('Either a book selection or a custom book title is required');
    }

    if (shortData.custom_book_title && shortData.custom_book_title.trim().length === 0) {
      throw new ValidationError('Custom book title cannot be empty');
    }

    if (shortData.custom_book_title && shortData.custom_book_title.length > 255) {
      throw new ValidationError('Custom book title must be 255 characters or less');
    }

    if (shortData.tags && shortData.tags.length > 5) {
      throw new ValidationError('Maximum 5 tags allowed per short');
    }

    if (shortData.tags) {
      for (const tag of shortData.tags) {
        const cleanTag = tag.replace(/^#/, '').trim();
        if (cleanTag.length > 50) {
          throw new ValidationError('Each tag must be 50 characters or less');
        }
      }
    }
  }
}
