import { ICommunityRepository } from '../../domain/repositories/ICommunityRepository';
import { Community, CreateCommunityDTO } from '../../domain/entities/Community';
import { ValidationError, NotFoundError, ConflictError } from '../../../../shared/utils/AppError';
import { extractChapters } from '../../../../shared/services/epubParser';
import pool from '../../../../shared/database/config';

export class CreateCommunityUseCase {
  constructor(private communityRepository: ICommunityRepository) {}

  async execute(data: CreateCommunityDTO): Promise<Community> {
    this.validateInput(data);

    // Verify the book exists and is published
    const bookResult = await pool.query(
      'SELECT book_id, title, manuscript_url FROM books WHERE book_id = $1 AND is_published = true',
      [data.book_id]
    );
    if (bookResult.rows.length === 0) {
      throw new NotFoundError('Book not found or not published');
    }

    // Check if a community already exists for this book
    const existing = await this.communityRepository.findActiveByBookId(data.book_id);
    if (existing) {
      throw new ConflictError('A community already exists for this book');
    }

    // Create the community
    const community = await this.communityRepository.create(data);

    // Add the creator as owner member
    await this.communityRepository.addMember(community.community_id, data.owner_id, 'owner');

    // Auto-create chapter threads from the epub manuscript
    const book = bookResult.rows[0];
    if (book.manuscript_url) {
      try {
        const chapters = await extractChapters(book.manuscript_url);
        for (const chapter of chapters) {
          await this.communityRepository.createThread({
            community_id: community.community_id,
            title: chapter.title,
            chapter_number: chapter.chapter_number,
            is_chapter_thread: true,
            created_by: data.owner_id,
          });
        }
      } catch (err) {
        // Silently continue if epub parsing fails — community is still created
        console.warn('Could not extract chapters from epub:', err);
      }
    }

    return community;
  }

  private validateInput(data: CreateCommunityDTO): void {
    if (!data.book_id) {
      throw new ValidationError('Book selection is required');
    }

    if (!data.name || data.name.trim().length === 0) {
      throw new ValidationError('Community name is required');
    }

    if (data.name.length > 150) {
      throw new ValidationError('Community name must be 150 characters or less');
    }

    if (data.description && data.description.length > 5000) {
      throw new ValidationError('Description must be 5000 characters or less');
    }
  }
}
