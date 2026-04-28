import * as crypto from 'crypto';
import * as fs from 'fs/promises';
import Fuse from 'fuse.js';
import { IBookRepository } from '../../domain/repositories/IBookRepository';
import { ValidationError } from '../../../../shared/utils/AppError';

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  type?: 'content_hash' | 'fuzzy_metadata';
  existingBook?: {
    book_id: string;
    title: string;
    author_name: string;
  };
  similarity?: number;
  conflictWithOtherBook?: boolean; // True if uploaded to different book
}

export class DuplicateDetectionService {
  private readonly SIMILARITY_THRESHOLD = 0.85; // 85% similarity considered duplicate

  constructor(private bookRepository: IBookRepository) {}

  /**
   * Calculate SHA-256 hash of a file
   */
  async calculateFileHash(filePath: string): Promise<string> {
    const fileContent = await fs.readFile(filePath);
    return crypto.createHash('sha256').update(fileContent).digest('hex');
  }

  /**
   * Normalize title for comparison
   * Removes special characters, extra spaces, converts to lowercase
   */
  private normalizeTitle(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, ' ') // Collapse multiple spaces
      .replace(/\b(the|a|an)\b/g, '') // Remove common articles
      .trim();
  }

  /**
   * Check for duplicate books using multiple strategies
   * @param title - Book title
   * @param author_name - Author name
   * @param filePath - Path to manuscript file (optional, for content hash)
   * @returns DuplicateCheckResult with findings
   */
  async checkForDuplicates(
    title: string,
    author_name: string,
    filePath?: string
  ): Promise<DuplicateCheckResult> {
    // Strategy 1: Content Hash Match (Perfect Duplicate Detection)
    if (filePath) {
      const contentHashResult = await this.checkContentHashDuplicate(filePath);
      if (contentHashResult.isDuplicate) {
        return contentHashResult;
      }
    }

    // Strategy 2: Fuzzy Metadata Matching (Catch variant titles)
    const fuzzyResult = await this.checkFuzzyMetadataDuplicate(title, author_name);
    if (fuzzyResult.isDuplicate) {
      return fuzzyResult;
    }

    return { isDuplicate: false };
  }

  /**
   * Check for content hash duplicates
   * Perfect detection for exact same file uploaded multiple times
   */
  private async checkContentHashDuplicate(filePath: string): Promise<DuplicateCheckResult> {
    try {
      const contentHash = await this.calculateFileHash(filePath);
      const existingBook = await this.bookRepository.findByContentHash(contentHash);

      if (existingBook) {
        return {
          isDuplicate: true,
          type: 'content_hash',
          existingBook: {
            book_id: existingBook.book_id,
            title: existingBook.title,
            author_name: existingBook.author_name,
          },
        };
      }

      return { isDuplicate: false };
    } catch (error) {
      console.error('Error calculating content hash:', error);
      // Don't block upload if hash calculation fails
      return { isDuplicate: false };
    }
  }

  /**
   * Check for fuzzy metadata duplicates
   * Catches variant titles (e.g., "Deep Work" vs "Deep Work: Rules for Focused Success")
   */
  private async checkFuzzyMetadataDuplicate(
    title: string,
    author_name: string
  ): Promise<DuplicateCheckResult> {
    try {
      const normalizedTitle = this.normalizeTitle(title);
      const normalizedAuthor = author_name.toLowerCase().trim();

      // Find books with similar author names
      const existingBooks = await this.bookRepository.findByAuthorApproximate(normalizedAuthor);

      if (!existingBooks || existingBooks.length === 0) {
        return { isDuplicate: false };
      }

      // Set up Fuse.js for title matching
      const fuse = new Fuse(existingBooks, {
        keys: ['title'],
        threshold: 1 - this.SIMILARITY_THRESHOLD, // Convert threshold (Fuse uses inverse scoring)
        ignoreLocation: true,
        minMatchCharLength: 3,
      });

      // Search for matching titles
      const results = fuse.search(normalizedTitle);

      if (results.length > 0) {
        const topResult = results[0];
        const similarity = Number(((1 - (topResult.score || 0)) * 100).toFixed(2));

        return {
          isDuplicate: true,
          type: 'fuzzy_metadata',
          existingBook: {
            book_id: topResult.item.book_id,
            title: topResult.item.title,
            author_name: topResult.item.author_name,
          },
          similarity,
        };
      }

      return { isDuplicate: false };
    } catch (error) {
      console.error('Error checking fuzzy metadata duplicates:', error);
      // Don't block upload if fuzzy check fails
      return { isDuplicate: false };
    }
  }

  /**
   * Get hash for storage in database
   */
  async getContentHashForStorage(filePath: string): Promise<string> {
    return this.calculateFileHash(filePath);
  }

  /**
   * Check if manuscript is duplicate during upload to specific book
   * This checks globally across ALL books in the system
   */
  async checkManuscriptUploadDuplicate(
    filePath: string,
    bookId: string
  ): Promise<DuplicateCheckResult> {
    try {
      const contentHash = await this.calculateFileHash(filePath);
      console.log(`📋 [DUPLICATE CHECK] Checking manuscript for book: ${bookId}`);
      console.log(`📋 [DUPLICATE CHECK] Content hash: ${contentHash.substring(0, 16)}...`);

      // Find if this exact content exists in any OTHER book
      const existingBook = await this.bookRepository.findByContentHashExcluding(contentHash, bookId);
      
      if (existingBook) {
        console.log(`⚠️ [DUPLICATE DETECTED] Existing book: "${existingBook.title}" (ID: ${existingBook.book_id})`);
        return {
          isDuplicate: true,
          type: 'content_hash',
          conflictWithOtherBook: true,
          existingBook: {
            book_id: existingBook.book_id,
            title: existingBook.title,
            author_name: existingBook.author_name,
          },
        };
      }

      console.log(`✅ [DUPLICATE CHECK] Manuscript is unique - no conflicts found`);
      return { isDuplicate: false };
    } catch (error) {
      console.error('❌ [DUPLICATE CHECK ERROR]', error);
      return { isDuplicate: false };
    }
  }

  /**
   * Format error message for duplicate
   */
  formatDuplicateError(result: DuplicateCheckResult): string {
    if (!result.isDuplicate || !result.existingBook) {
      return '';
    }

    const baseMessage = `This manuscript has already been uploaded`;
    const existingInfo = ` as "${result.existingBook.title}" by ${result.existingBook.author_name}`;

    if (result.type === 'content_hash') {
      if (result.conflictWithOtherBook) {
        return (
          `${baseMessage}${existingInfo}. ` +
          `To protect copyright, the same manuscript cannot be uploaded to multiple books. ` +
          `Please either: (1) Share this existing book entry, or (2) If this is a different edition with significant changes, please create a new manuscript file.`
        );
      }
      return (
        `${baseMessage} (exact file match). ` +
        `Please check the existing entry${existingInfo}. ` +
        `Uploading the same copyrighted content multiple times violates copyright protections.`
      );
    }

    if (result.type === 'fuzzy_metadata') {
      return (
        `${baseMessage} with ${result.similarity}% title similarity${existingInfo}. ` +
        `If this is a different edition, please add edition information to the title. ` +
        `Otherwise, please share the existing entry.`
      );
    }

    return baseMessage;
  }
}
