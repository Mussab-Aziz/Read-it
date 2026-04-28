import { Request, Response, NextFunction } from 'express';
import * as crypto from 'crypto';
import * as fs from 'fs/promises';
import { CreateBookUseCase } from '../../application/usecases/CreateBookUseCase';
import { BookRepository } from '../../infrastructure/repositories/BookRepository';
import { SummaryRepository } from '../../../summaries/infrastructure/repositories/SummaryRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { NotificationService } from '../../../notifications/application/services/NotificationService';
import { DuplicateDetectionService } from '../../application/services/DuplicateDetectionService';
import { extractChapters, getChapterContent, getEpubMetadata } from '../../../../shared/services/epubParser';
import { ValidationError } from '../../../../shared/utils/AppError';

export class BookController {
  private createBookUseCase: CreateBookUseCase;
  private bookRepository: BookRepository;
  private summaryRepository: SummaryRepository;
  private notificationService: NotificationService;
  private duplicateDetectionService: DuplicateDetectionService;

  constructor() {
    this.bookRepository = new BookRepository();
    this.summaryRepository = new SummaryRepository();
    this.createBookUseCase = new CreateBookUseCase(this.bookRepository);
    this.notificationService = new NotificationService();
    this.duplicateDetectionService = new DuplicateDetectionService(this.bookRepository);
  }

  createBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const bookData = {
        author_id: userId,
        ...req.body,
        // Set default pricing_type as 'free' for reader uploads if not provided
        pricing_type: req.body.pricing_type || (req.body.is_reader_upload ? 'free' : 'paid'),
      };

      const book = await this.createBookUseCase.execute(bookData);

      // Create notification for book upload
      await this.notificationService.createBookUploadedNotification(
        userId,
        book.title,
        book.book_id
      );

      res.status(201).json({
        status: 'success',
        data: { book },
      });
    } catch (error) {
      next(error);
    }
  };

  uploadCover = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      
      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          message: 'No file uploaded',
        });
      }

      // Generate URL for the uploaded file
      const coverImageUrl = `/uploads/covers/${req.file.filename}`;
      
      await this.bookRepository.updateCoverImage(bookId, coverImageUrl);

      res.status(200).json({
        status: 'success',
        data: { coverImageUrl },
      });
    } catch (error) {
      next(error);
    }
  };

  uploadManuscript = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      console.log(`\n📤 [MANUSCRIPT UPLOAD] Starting upload for book: ${bookId}`);
      
      if (!req.file) {
        console.log(`❌ [MANUSCRIPT UPLOAD] No file provided`);
        return res.status(400).json({
          status: 'error',
          message: 'No file uploaded',
        });
      }

      console.log(`📤 [MANUSCRIPT UPLOAD] File received: ${req.file.filename} (${req.file.size} bytes)`);

      // Fetch book details to get title and author for duplicate checking
      const book = await this.bookRepository.findById(bookId);
      if (!book) {
        console.log(`❌ [MANUSCRIPT UPLOAD] Book not found: ${bookId}`);
        return res.status(404).json({
          status: 'error',
          message: 'Book not found',
        });
      }

      console.log(`📤 [MANUSCRIPT UPLOAD] Book found: "${book.title}" by ${book.author_name}`);

      // Calculate content hash for duplicate detection
      const contentHash = await this.duplicateDetectionService.getContentHashForStorage(req.file.path);
      console.log(`📤 [MANUSCRIPT UPLOAD] Content hash calculated: ${contentHash.substring(0, 16)}...`);

      // Check for manuscript duplicates globally across ALL books
      // This catches: uploading same file to multiple books with different titles
      console.log(`📤 [MANUSCRIPT UPLOAD] Checking for duplicate manuscripts...`);
      const manuscriptDuplicateResult = await this.duplicateDetectionService.checkManuscriptUploadDuplicate(
        req.file.path,
        bookId
      );

      if (manuscriptDuplicateResult.isDuplicate) {
        console.log(`❌ [MANUSCRIPT UPLOAD] DUPLICATE DETECTED - Rejecting upload`);
        // Delete the uploaded file since it's a duplicate
        try {
          await fs.unlink(req.file.path);
        } catch (err) {
          console.error('Error deleting duplicate file:', err);
        }

        const errorMessage = this.duplicateDetectionService.formatDuplicateError(manuscriptDuplicateResult);
        return res.status(409).json({
          status: 'error',
          message: errorMessage,
          conflictingBookId: manuscriptDuplicateResult.existingBook?.book_id,
          type: 'manuscript_already_uploaded',
        });
      }

      // Generate URL for the uploaded file
      const manuscriptUrl = `/uploads/manuscripts/${req.file.filename}`;
      
      // Update manuscript URL and content hash
      console.log(`📤 [MANUSCRIPT UPLOAD] Saving to database...`);
      await this.bookRepository.updateManuscript(bookId, manuscriptUrl);
      await this.bookRepository.updateContentHash(bookId, contentHash);
      console.log(`✅ [MANUSCRIPT UPLOAD] Upload successful!`);

      res.status(200).json({
        status: 'success',
        data: { 
          manuscriptUrl,
          contentHash,
        },
      });
    } catch (error) {
      console.log(`❌ [MANUSCRIPT UPLOAD] Error:`, error);
      // Clean up uploaded file on error
      if (req.file) {
        try {
          await fs.unlink(req.file.path);
        } catch (err) {
          console.error('Error cleaning up file:', err);
        }
      }
      next(error);
    }
  };

  getAuthorBooks = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const books = await this.bookRepository.findByAuthorId(userId);

      res.status(200).json({
        status: 'success',
        data: { books },
      });
    } catch (error) {
      next(error);
    }
  };

  getReaderUploads = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const books = await this.bookRepository.findReaderUploads(userId);

      res.status(200).json({
        status: 'success',
        data: { books },
      });
    } catch (error) {
      next(error);
    }
  };

  getBookById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const book = await this.bookRepository.findById(bookId);

      if (!book) {
        return res.status(404).json({
          status: 'error',
          message: 'Book not found',
        });
      }

      // Fetch available summaries for this book
      let summaries = [];
      try {
        summaries = await this.summaryRepository.findByBookId(bookId, 10, 0);
      } catch (error) {
        // If summaries fail to load, continue without them
        console.warn('Failed to load summaries for book:', error);
      }

      res.status(200).json({
        status: 'success',
        data: { book, summaries },
      });
    } catch (error) {
      next(error);
    }
  };

  updateBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const userId = req.user?.userId;
      
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      // Verify the book belongs to the user
      const existingBook = await this.bookRepository.findById(bookId);
      if (!existingBook) {
        return res.status(404).json({
          status: 'error',
          message: 'Book not found',
        });
      }

      if (existingBook.author_id !== userId) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to edit this book',
        });
      }

      const book = await this.bookRepository.update(bookId, req.body);

      // Create notification for book edit
      await this.notificationService.createBookEditedNotification(
        userId,
        book.title,
        book.book_id
      );

      res.status(200).json({
        status: 'success',
        data: { book },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      // Check if book exists and belongs to the user
      const book = await this.bookRepository.findById(bookId);
      if (!book) {
        return res.status(404).json({
          status: 'error',
          message: 'Book not found',
        });
      }

      if (book.author_id !== userId) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to delete this book',
        });
      }

      await this.bookRepository.deleteBook(bookId);

      res.status(200).json({
        status: 'success',
        message: 'Book deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  getPublishedBooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const books = await this.bookRepository.findAllPublished(limit);

      res.status(200).json({
        status: 'success',
        data: { books },
      });
    } catch (error) {
      next(error);
    }
  };

  getAuthorInfo = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { authorId } = req.params;

      if (!authorId) {
        return res.status(400).json({
          status: 'error',
          message: 'Author ID is required',
        });
      }

      // Get author user name and published books count
      const authorInfo = await this.bookRepository.getAuthorInfoWithUserDetails(authorId);

      if (!authorInfo) {
        return res.status(404).json({
          status: 'error',
          message: 'Author not found',
        });
      }

      res.status(200).json({
        status: 'success',
        data: {
          userName: authorInfo.userName,
          publishedBooksCount: authorInfo.publishedBooksCount,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getBookOfTheDay = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const book = await this.bookRepository.findBookOfTheDay();

      if (!book) {
        return res.status(404).json({
          status: 'error',
          message: 'No book found',
        });
      }

      res.status(200).json({
        status: 'success',
        data: { book },
      });
    } catch (error) {
      next(error);
    }
  };

  getBookChapters = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      // Check if user has access to this book
      const book = await this.bookRepository.findById(bookId);
      if (!book) {
        return res.status(404).json({
          status: 'error',
          message: 'Book not found',
        });
      }

      // Verify user owns the book or it's a free book
      const hasAccess = await this.bookRepository.getUserBookAccess(userId, bookId);
      if (!hasAccess && book.pricing_type === 'paid') {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have access to this book',
        });
      }

      try {
        const chapters = await extractChapters(book.manuscript_url);
        res.status(200).json({
          status: 'success',
          data: {
            bookId,
            title: book.title,
            totalChapters: chapters.length,
            chapters,
          },
        });
      } catch (epubError) {
        res.status(400).json({
          status: 'error',
          message: 'Failed to parse EPUB file. This book may not be in a supported format.',
        });
      }
    } catch (error) {
      next(error);
    }
  };

  getChapterContent = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const { chapterNumber } = req.query;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      if (!chapterNumber || isNaN(parseInt(chapterNumber as string))) {
        return res.status(400).json({
          status: 'error',
          message: 'Valid chapter number is required',
        });
      }

      // Check if user has access to this book
      const book = await this.bookRepository.findById(bookId);
      if (!book) {
        return res.status(404).json({
          status: 'error',
          message: 'Book not found',
        });
      }

      // Verify user owns the book or it's a free book
      const hasAccess = await this.bookRepository.getUserBookAccess(userId, bookId);
      if (!hasAccess && book.pricing_type === 'paid') {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have access to this book',
        });
      }

      try {
        const chapterNum = parseInt(chapterNumber as string);
        const content = await getChapterContent(book.manuscript_url, chapterNum);
        res.status(200).json({
          status: 'success',
          data: content,
        });
      } catch (epubError) {
        res.status(400).json({
          status: 'error',
          message: `Failed to retrieve chapter ${chapterNumber}. The chapter may not exist.`,
        });
      }
    } catch (error) {
      next(error);
    }
  };

  getBookMetadata = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const book = await this.bookRepository.findById(bookId);
      if (!book) {
        return res.status(404).json({
          status: 'error',
          message: 'Book not found',
        });
      }

      // Verify user owns the book or it's a free book
      const hasAccess = await this.bookRepository.getUserBookAccess(userId, bookId);
      if (!hasAccess && book.pricing_type === 'paid') {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have access to this book',
        });
      }

      try {
        const metadata = await getEpubMetadata(book.manuscript_url);
        res.status(200).json({
          status: 'success',
          data: metadata,
        });
      } catch (epubError) {
        res.status(400).json({
          status: 'error',
          message: 'Failed to read book metadata',
        });
      }
    } catch (error) {
      next(error);
    }
  };
}
