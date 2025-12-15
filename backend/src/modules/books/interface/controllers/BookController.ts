import { Request, Response, NextFunction } from 'express';
import { CreateBookUseCase } from '../../application/usecases/CreateBookUseCase';
import { BookRepository } from '../../infrastructure/repositories/BookRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';

export class BookController {
  private createBookUseCase: CreateBookUseCase;
  private bookRepository: BookRepository;

  constructor() {
    this.bookRepository = new BookRepository();
    this.createBookUseCase = new CreateBookUseCase(this.bookRepository);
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
      };

      const book = await this.createBookUseCase.execute(bookData);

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
}
