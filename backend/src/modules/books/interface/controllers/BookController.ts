import { Request, Response, NextFunction } from 'express';
import { CreateBookUseCase } from '../../application/usecases/CreateBookUseCase';
import { BookRepository } from '../../infrastructure/repositories/BookRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { NotificationService } from '../../../notifications/application/services/NotificationService';

export class BookController {
  private createBookUseCase: CreateBookUseCase;
  private bookRepository: BookRepository;
  private notificationService: NotificationService;

  constructor() {
    this.bookRepository = new BookRepository();
    this.createBookUseCase = new CreateBookUseCase(this.bookRepository);
    this.notificationService = new NotificationService();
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
      
      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          message: 'No file uploaded',
        });
      }

      // Generate URL for the uploaded file
      const manuscriptUrl = `/uploads/manuscripts/${req.file.filename}`;
      
      await this.bookRepository.updateManuscript(bookId, manuscriptUrl);

      res.status(200).json({
        status: 'success',
        data: { manuscriptUrl },
      });
    } catch (error) {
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

      res.status(200).json({
        status: 'success',
        data: { book },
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
}
