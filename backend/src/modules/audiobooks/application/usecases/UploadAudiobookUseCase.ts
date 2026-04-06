import { IAudiobookRepository } from '../../domain/repositories/IAudiobookRepository';
import { CreateAudiobookDTO, Audiobook } from '../../domain/entities/Audiobook';
import { ValidationError } from '../../../../shared/utils/AppError';

export class UploadAudiobookUseCase {
  constructor(private audiobookRepository: IAudiobookRepository) {}

  async execute(bookData: CreateAudiobookDTO): Promise<Audiobook> {
    // Validate required fields
    this.validateInput(bookData);

    // Create audiobook record
    const audiobook = await this.audiobookRepository.create(bookData);

    return audiobook;
  }

  private validateInput(bookData: CreateAudiobookDTO): void {
    if (!bookData.book_id || bookData.book_id.trim().length === 0) {
      throw new ValidationError('Book ID is required');
    }

    if (!bookData.title || bookData.title.trim().length === 0) {
      throw new ValidationError('Audiobook title is required');
    }

    if (!bookData.file_url || bookData.file_url.trim().length === 0) {
      throw new ValidationError('File URL is required');
    }

    if (!bookData.file_format || bookData.file_format.trim().length === 0) {
      throw new ValidationError('File format is required');
    }

    if (bookData.duration_milliseconds <= 0) {
      throw new ValidationError('Duration must be greater than 0');
    }

    if (!bookData.pricing_type || !['free', 'paid'].includes(bookData.pricing_type)) {
      throw new ValidationError('Pricing type must be either "free" or "paid"');
    }

    if (bookData.pricing_type === 'paid' && !bookData.selling_price) {
      throw new ValidationError('Selling price is required for paid audiobooks');
    }

    if (bookData.pricing_type === 'paid' && bookData.selling_price! <= 0) {
      throw new ValidationError('Selling price must be greater than 0 for paid audiobooks');
    }
  }
}
