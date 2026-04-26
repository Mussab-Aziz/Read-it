import { Request, Response, NextFunction } from 'express';
import { CreateSummaryUseCase } from '../../application/usecases/CreateSummaryUseCase';
import { SummaryRepository } from '../../infrastructure/repositories/SummaryRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { ValidationError } from '../../../../shared/utils/AppError';

export class SummaryController {
  private createSummaryUseCase: CreateSummaryUseCase;
  private summaryRepository: SummaryRepository;

  constructor() {
    this.summaryRepository = new SummaryRepository();
    this.createSummaryUseCase = new CreateSummaryUseCase(this.summaryRepository);
  }

  createSummary = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const { book_id, custom_book_title, pages } = req.body;

      const summary = await this.createSummaryUseCase.execute({
        user_id: userId,
        book_id: book_id || undefined,
        custom_book_title: custom_book_title || undefined,
        pages,
      });

      const summaryWithPages = await this.summaryRepository.findByIdWithPages(summary.summary_id);

      res.status(201).json({
        status: 'success',
        data: { summary: summaryWithPages },
      });
    } catch (error) {
      next(error);
    }
  };

  getSummaryById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { summaryId } = req.params;

      const summary = await this.summaryRepository.findByIdWithPages(summaryId);
      if (!summary) {
        return res.status(404).json({ status: 'error', message: 'Summary not found' });
      }

      res.status(200).json({
        status: 'success',
        data: { summary },
      });
    } catch (error) {
      next(error);
    }
  };

  getSummariesByBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;

      const summaries = await this.summaryRepository.findByBookId(bookId, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { summaries, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  getMySummaries = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const summaries = await this.summaryRepository.findByUserId(userId);

      res.status(200).json({
        status: 'success',
        data: { summaries },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteSummary = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { summaryId } = req.params;
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const summary = await this.summaryRepository.findById(summaryId);
      if (!summary) {
        return res.status(404).json({ status: 'error', message: 'Summary not found' });
      }

      if (summary.user_id !== userId) {
        return res.status(403).json({ status: 'error', message: 'You can only delete your own summaries' });
      }

      await this.summaryRepository.delete(summaryId);

      res.status(200).json({
        status: 'success',
        message: 'Summary deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  addPages = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { summaryId } = req.params;
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const summary = await this.summaryRepository.findById(summaryId);
      if (!summary) {
        return res.status(404).json({ status: 'error', message: 'Summary not found' });
      }

      if (summary.user_id !== userId) {
        return res.status(403).json({ status: 'error', message: 'You can only add pages to your own summaries' });
      }

      const { pages } = req.body;
      if (!pages || !Array.isArray(pages) || pages.length === 0) {
        throw new ValidationError('At least one page is required');
      }

      for (const page of pages) {
        if (!page.title || page.title.trim().length === 0) {
          throw new ValidationError('Page title is required');
        }
        if (!page.content || page.content.trim().length === 0) {
          throw new ValidationError('Page content is required');
        }
      }

      const insertedPages = await this.summaryRepository.addPages(summaryId, pages);

      res.status(201).json({
        status: 'success',
        data: { pages: insertedPages },
      });
    } catch (error) {
      next(error);
    }
  };

  checkBookOwnership = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const ownership = await this.summaryRepository.checkBookOwnership(bookId, userId);
      if (!ownership) {
        return res.status(404).json({ status: 'error', message: 'Book not found' });
      }

      res.status(200).json({
        status: 'success',
        data: { ownership },
      });
    } catch (error) {
      next(error);
    }
  };

  getFeed = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;

      const summaries = await this.summaryRepository.getFeed(limit, offset);

      res.status(200).json({
        status: 'success',
        data: { summaries, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  getAuthorBooks = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const books = await this.summaryRepository.getAuthorBooks(userId);

      res.status(200).json({
        status: 'success',
        data: { books },
      });
    } catch (error) {
      next(error);
    }
  };

  searchSummaries = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const searchQuery = req.query.q as string;
      if (!searchQuery || searchQuery.trim().length === 0) {
        return res.status(400).json({ status: 'error', message: 'Search query is required' });
      }

      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;

      const summaries = await this.summaryRepository.searchSummaries(searchQuery, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { summaries, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };
}
