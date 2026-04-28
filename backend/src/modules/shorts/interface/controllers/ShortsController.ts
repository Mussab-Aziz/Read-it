import { Request, Response, NextFunction } from 'express';
import { CreateShortUseCase } from '../../application/usecases/CreateShortUseCase';
import { ShortsRepository } from '../../infrastructure/repositories/ShortsRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { ValidationError } from '../../../../shared/utils/AppError';

export class ShortsController {
  private createShortUseCase: CreateShortUseCase;
  private shortsRepository: ShortsRepository;

  constructor() {
    this.shortsRepository = new ShortsRepository();
    this.createShortUseCase = new CreateShortUseCase(this.shortsRepository);
  }

  // ─── Create Short ────────────────────────────────────────────────────

  createShort = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const { book_id, custom_book_title, quote_text, tags } = req.body;

      const short = await this.createShortUseCase.execute({
        user_id: userId,
        book_id: book_id || undefined,
        custom_book_title: custom_book_title || undefined,
        quote_text,
        tags,
      });

      // Fetch with full details to return
      const shortWithDetails = await this.shortsRepository.findByIdWithDetails(short.short_id, userId);

      res.status(201).json({
        status: 'success',
        data: { short: shortWithDetails },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Get Single Short ────────────────────────────────────────────────

  getShortById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { shortId } = req.params;
      const userId = req.user?.userId;

      const short = await this.shortsRepository.findByIdWithDetails(shortId, userId);
      if (!short) {
        return res.status(404).json({ status: 'error', message: 'Short not found' });
      }

      res.status(200).json({
        status: 'success',
        data: { short },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Get User's Shorts ───────────────────────────────────────────────

  getMyShorts = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const shorts = await this.shortsRepository.findByUserId(userId);

      res.status(200).json({
        status: 'success',
        data: { shorts },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Update Short ────────────────────────────────────────────────────

  updateShort = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { shortId } = req.params;
      const userId = req.user?.userId;
      const { quote_text, custom_book_title } = req.body;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const short = await this.shortsRepository.findById(shortId);
      if (!short) {
        return res.status(404).json({ status: 'error', message: 'Short not found' });
      }
      if (short.user_id !== userId) {
        return res.status(403).json({ status: 'error', message: 'You can only edit your own shorts' });
      }

      const updatedShort = await this.shortsRepository.update(shortId, {
        quote_text: quote_text || short.quote_text,
        custom_book_title: custom_book_title || short.custom_book_title,
      });

      // Fetch with full details to return
      const shortWithDetails = await this.shortsRepository.findByIdWithDetails(updatedShort.short_id, userId);

      res.status(200).json({
        status: 'success',
        data: { short: shortWithDetails },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Delete Short ────────────────────────────────────────────────────

  deleteShort = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { shortId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const short = await this.shortsRepository.findById(shortId);
      if (!short) {
        return res.status(404).json({ status: 'error', message: 'Short not found' });
      }
      if (short.user_id !== userId) {
        return res.status(403).json({ status: 'error', message: 'You can only delete your own shorts' });
      }

      await this.shortsRepository.delete(shortId);

      res.status(200).json({
        status: 'success',
        message: 'Short deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Feed ────────────────────────────────────────────────────────────

  getFeed = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      const userRole = req.user?.role;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const limit = parseInt(req.query.limit as string) || 10;
      const offset = parseInt(req.query.offset as string) || 0;

      console.log(`📱 Shorts Feed requested by user=${userId} role=${userRole} limit=${limit} offset=${offset}`);

      const shorts = await this.shortsRepository.getRankedFeed(userId, limit, offset);

      console.log(`📱 Shorts Feed returning ${shorts.length} shorts for user=${userId}`);

      res.status(200).json({
        status: 'success',
        data: { shorts, limit, offset },
      });
    } catch (error) {
      console.error('❌ Shorts Feed error:', error);
      next(error);
    }
  };

  // ─── Like / Unlike ───────────────────────────────────────────────────

  likeShort = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { shortId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const short = await this.shortsRepository.findById(shortId);
      if (!short) {
        return res.status(404).json({ status: 'error', message: 'Short not found' });
      }

      await this.shortsRepository.addLike(shortId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Short liked',
      });
    } catch (error) {
      next(error);
    }
  };

  unlikeShort = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { shortId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      await this.shortsRepository.removeLike(shortId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Short unliked',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Comments ────────────────────────────────────────────────────────

  addComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { shortId } = req.params;
      const userId = req.user?.userId;
      const { comment_text } = req.body;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      if (!comment_text || comment_text.trim().length === 0) {
        throw new ValidationError('Comment text is required');
      }

      if (comment_text.length > 500) {
        throw new ValidationError('Comment must be 500 characters or less');
      }

      const short = await this.shortsRepository.findById(shortId);
      if (!short) {
        return res.status(404).json({ status: 'error', message: 'Short not found' });
      }

      const comment = await this.shortsRepository.addComment(shortId, userId, comment_text.trim());

      res.status(201).json({
        status: 'success',
        data: { comment },
      });
    } catch (error) {
      next(error);
    }
  };

  getComments = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { shortId } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const comments = await this.shortsRepository.getComments(shortId, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { comments, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { commentId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const comment = await this.shortsRepository.getCommentById(commentId);
      if (!comment) {
        return res.status(404).json({ status: 'error', message: 'Comment not found' });
      }
      if (comment.user_id !== userId) {
        return res.status(403).json({ status: 'error', message: 'You can only delete your own comments' });
      }

      await this.shortsRepository.deleteComment(commentId);

      res.status(200).json({
        status: 'success',
        message: 'Comment deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Share ───────────────────────────────────────────────────────────

  shareShort = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { shortId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const short = await this.shortsRepository.findById(shortId);
      if (!short) {
        return res.status(404).json({ status: 'error', message: 'Short not found' });
      }

      await this.shortsRepository.recordShare(shortId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Share recorded',
      });
    } catch (error) {
      next(error);
    }
  };
}
