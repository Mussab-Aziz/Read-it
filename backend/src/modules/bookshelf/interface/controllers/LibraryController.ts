import { Request, Response, NextFunction } from 'express';
import { LibraryRepository } from '../../infrastructure/repositories/LibraryRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';

export class LibraryController {
  private libraryRepository: LibraryRepository;

  constructor() {
    this.libraryRepository = new LibraryRepository();
  }

  getUserLibrary = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const books = await this.libraryRepository.getUserLibrary(userId, limit, offset);

      res.status(200).json({
        status: 'success',
        data: {
          books,
          count: books.length,
          limit,
          offset,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  getBookAccess = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { bookId } = req.params;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const access = await this.libraryRepository.getBookAccess(userId, bookId);

      res.status(200).json({
        status: 'success',
        data: access,
      });
    } catch (error) {
      next(error);
    }
  };

  addFreeBookToLibrary = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { book_id } = req.body;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      if (!book_id) {
        return res.status(400).json({
          status: 'error',
          message: 'Book ID is required',
        });
      }

      // Check if book already exists in library
      const hasBook = await this.libraryRepository.hasBook(userId, book_id);
      
      if (hasBook) {
        return res.status(200).json({
          status: 'success',
          message: 'Book already in library',
        });
      }

      const libraryBook = await this.libraryRepository.addToLibrary(userId, book_id, 'free');

      res.status(201).json({
        status: 'success',
        message: 'Book added to library',
        data: libraryBook,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteFromLibrary = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { bookId } = req.params;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      if (!bookId) {
        return res.status(400).json({
          status: 'error',
          message: 'Book ID is required',
        });
      }

      await this.libraryRepository.deleteFromLibrary(userId, bookId);

      res.status(200).json({
        status: 'success',
        message: 'Book deleted from library',
      });
    } catch (error) {
      next(error);
    }
  };
}
