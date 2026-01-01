import { IBookRepository } from '../../domain/repositories/IBookRepository';
import { CreateBookDTO, Book } from '../../domain/entities/Book';
import { ValidationError } from '../../../../shared/utils/AppError';

export class CreateBookUseCase {
  constructor(private bookRepository: IBookRepository) {}

  async execute(bookData: CreateBookDTO): Promise<Book> {
    // Auto-populate author_name if not provided (for reader uploads)
    if (!bookData.author_name || bookData.author_name.trim().length === 0) {
      bookData.author_name = 'Unknown Author';
    }

    // Auto-populate empty arrays for categories and tags if not provided
    if (!bookData.categories) {
      bookData.categories = [];
    }
    if (!bookData.tags) {
      bookData.tags = [];
    }

    // Validate required fields
    this.validateInput(bookData);

    // Create book record
    const book = await this.bookRepository.create(bookData);

    return book;
  }

  private validateInput(bookData: CreateBookDTO): void {
    if (!bookData.title || bookData.title.trim().length === 0) {
      throw new ValidationError('Book title is required');
    }

    if (!bookData.pricing_type || !['free', 'paid'].includes(bookData.pricing_type)) {
      throw new ValidationError('Pricing type must be either "free" or "paid"');
    }

    if (bookData.pricing_type === 'paid') {
      if (!bookData.selling_price || bookData.selling_price <= 0) {
        throw new ValidationError('Selling price must be greater than 0 for paid books');
      }
    }

    if (bookData.pages && bookData.pages < 0) {
      throw new ValidationError('Pages cannot be negative');
    }
  }
}
