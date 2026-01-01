import { Request, Response, NextFunction } from 'express';
import { SavedBooksRepository } from '../../infrastructure/repositories/SavedBooksRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';

export class SavedBooksController {
  private savedBooksRepository: SavedBooksRepository;

  constructor() {
    this.savedBooksRepository = new SavedBooksRepository();
  }

  getSavedBooks = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const savedBooks = await this.savedBooksRepository.getSavedBooks(userId);

      res.status(200).json({
        status: 'success',
        data: {
          books: savedBooks,
          count: savedBooks.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  saveBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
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

      const savedBook = await this.savedBooksRepository.saveBook(userId, book_id);

      res.status(201).json({
        status: 'success',
        message: 'Book saved successfully',
        data: savedBook,
      });
    } catch (error) {
      next(error);
    }
  };

  unsaveBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { bookId } = req.params;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      await this.savedBooksRepository.unsaveBook(userId, bookId);

      res.status(200).json({
        status: 'success',
        message: 'Book removed from saved',
      });
    } catch (error) {
      next(error);
    }
  };

  checkIfSaved = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const { bookId } = req.params;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const isSaved = await this.savedBooksRepository.isBookSaved(userId, bookId);

      res.status(200).json({
        status: 'success',
        data: { isSaved },
      });
    } catch (error) {
      next(error);
    }
  };
}
