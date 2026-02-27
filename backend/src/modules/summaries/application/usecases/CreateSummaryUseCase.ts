import { ISummaryRepository } from '../../domain/repositories/ISummaryRepository';
import { Summary, CreateSummaryDTO } from '../../domain/entities/Summary';
import { ValidationError, NotFoundError } from '../../../../shared/utils/AppError';
import pool from '../../../../shared/database/config';

export class CreateSummaryUseCase {
  constructor(private summaryRepository: ISummaryRepository) {}

  async execute(summaryData: CreateSummaryDTO): Promise<Summary> {
    this.validateInput(summaryData);

    // If a book_id is provided, verify the book exists and is published
    if (summaryData.book_id) {
      const bookResult = await pool.query(
        'SELECT book_id, title FROM books WHERE book_id = $1 AND is_published = true',
        [summaryData.book_id]
      );

      if (bookResult.rows.length === 0) {
        throw new NotFoundError('Book not found or not published');
      }
    }

    const summary = await this.summaryRepository.create(summaryData);
    return summary;
  }

  private validateInput(summaryData: CreateSummaryDTO): void {
    if (!summaryData.book_id && !summaryData.custom_book_title) {
      throw new ValidationError('Either a book selection or a custom book title is required');
    }

    if (summaryData.custom_book_title && summaryData.custom_book_title.trim().length === 0) {
      throw new ValidationError('Custom book title cannot be empty');
    }

    if (summaryData.custom_book_title && summaryData.custom_book_title.length > 255) {
      throw new ValidationError('Custom book title must be 255 characters or less');
    }

    if (!summaryData.pages || summaryData.pages.length === 0) {
      throw new ValidationError('At least one page is required');
    }

    for (const page of summaryData.pages) {
      if (!page.title || page.title.trim().length === 0) {
        throw new ValidationError('Page title is required');
      }

      if (!page.content || page.content.trim().length === 0) {
        throw new ValidationError('Page content is required');
      }

      if (page.page_number < 1) {
        throw new ValidationError('Page number must be at least 1');
      }
    }

    // Check for duplicate page numbers
    const pageNumbers = summaryData.pages.map(p => p.page_number);
    const uniquePageNumbers = new Set(pageNumbers);
    if (uniquePageNumbers.size !== pageNumbers.length) {
      throw new ValidationError('Duplicate page numbers are not allowed');
    }
  }
}
