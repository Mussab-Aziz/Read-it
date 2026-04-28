import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { AdminRepository } from '../../infrastructure/repositories/AdminRepository';
import { BookDisputeRepository } from '../../../book_disputes/infrastructure/repositories/BookDisputeRepository';
import { UnauthorizedError, NotFoundError, ValidationError } from '../../../../shared/utils/AppError';

// ─── Hardcoded Admin Credentials ─────────────────────────────────────────────
// To change credentials, update these constants and redeploy.
const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = 'admin123';

// Constant-time string comparison to prevent timing attacks
function secureCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    // Still run comparison to prevent timing leaks via length
    crypto.timingSafeEqual(Buffer.from(a), Buffer.from(a));
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export class AdminController {
  private repo: AdminRepository;
  private disputeRepo: BookDisputeRepository;

  constructor() {
    this.repo = new AdminRepository();
    this.disputeRepo = new BookDisputeRepository();
  }

  // ─── Auth ──────────────────────────────────────────────────────────────────

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new UnauthorizedError('Email and password are required');
      }

      const emailMatch = secureCompare(email.trim().toLowerCase(), ADMIN_EMAIL);
      const passwordMatch = secureCompare(password, ADMIN_PASSWORD);

      if (!emailMatch || !passwordMatch) {
        throw new UnauthorizedError('Invalid admin credentials');
      }

      const secret = process.env.JWT_SECRET || 'your_jwt_secret';
      const token = jwt.sign({ role: 'admin' }, secret, { expiresIn: '8h' });

      res.status(200).json({
        status: 'success',
        data: { token, expiresIn: '8h' },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Dashboard ─────────────────────────────────────────────────────────────

  getDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await this.repo.getDashboardStats();
      res.status(200).json({ status: 'success', data: stats });
    } catch (error) {
      next(error);
    }
  };

  // ─── Users ─────────────────────────────────────────────────────────────────

  getUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
      const search = (req.query.search as string) || '';
      const role = (req.query.role as string) || 'all';

      const result = await this.repo.getUsers(page, limit, search, role);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  getUserById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = req.params;
      const result = await this.repo.getUserById(userId);
      if (!result) throw new NotFoundError('User not found');
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  toggleUserStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = req.params;
      const { is_active } = req.body;

      if (typeof is_active !== 'boolean') {
        return res.status(400).json({ status: 'error', message: 'is_active (boolean) is required' });
      }

      const user = await this.repo.toggleUserStatus(userId, is_active);
      if (!user) throw new NotFoundError('User not found');

      await this.repo.logAdminAction(
        is_active ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
        'user',
        userId,
        `User ${userId} set to is_active=${is_active}`
      );

      res.status(200).json({ status: 'success', data: user });
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = req.params;
      const deleted = await this.repo.deleteUser(userId);
      if (!deleted) throw new NotFoundError('User not found');

      await this.repo.logAdminAction('DELETE_USER', 'user', userId, `User ${userId} deleted by admin`);

      res.status(200).json({ status: 'success', message: 'User deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  // ─── Books ─────────────────────────────────────────────────────────────────

  getBooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
      const search = (req.query.search as string) || '';
      const pricingType = (req.query.pricing_type as string) || 'all';
      const isPublished = (req.query.is_published as string) || 'all';

      const result = await this.repo.getBooks(page, limit, search, pricingType, isPublished);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  toggleBookPublish = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const { is_published } = req.body;

      if (typeof is_published !== 'boolean') {
        return res.status(400).json({ status: 'error', message: 'is_published (boolean) is required' });
      }

      const book = await this.repo.toggleBookPublish(bookId, is_published);
      if (!book) throw new NotFoundError('Book not found');

      await this.repo.logAdminAction(
        is_published ? 'PUBLISH_BOOK' : 'UNPUBLISH_BOOK',
        'book',
        bookId,
        `Book ${bookId} set to is_published=${is_published}`
      );

      res.status(200).json({ status: 'success', data: book });
    } catch (error) {
      next(error);
    }
  };

  deleteBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;
      const deleted = await this.repo.deleteBook(bookId);
      if (!deleted) throw new NotFoundError('Book not found');

      await this.repo.logAdminAction('DELETE_BOOK', 'book', bookId, `Book ${bookId} deleted by admin`);

      res.status(200).json({ status: 'success', message: 'Book deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  // ─── Orders ────────────────────────────────────────────────────────────────

  getOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
      const status = (req.query.status as string) || 'all';

      const result = await this.repo.getOrders(page, limit, status);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  // ─── Shorts ────────────────────────────────────────────────────────────────

  getShorts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));

      const result = await this.repo.getShorts(page, limit);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  toggleShortStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { shortId } = req.params;
      const { is_active } = req.body;

      if (typeof is_active !== 'boolean') {
        return res.status(400).json({ status: 'error', message: 'is_active (boolean) is required' });
      }

      const short = await this.repo.toggleShortStatus(shortId, is_active);
      if (!short) throw new NotFoundError('Short not found');

      await this.repo.logAdminAction(
        is_active ? 'ACTIVATE_SHORT' : 'DEACTIVATE_SHORT',
        'short',
        shortId,
        `Short ${shortId} set to is_active=${is_active}`
      );

      res.status(200).json({ status: 'success', data: short });
    } catch (error) {
      next(error);
    }
  };

  // ─── Summaries ─────────────────────────────────────────────────────────────

  getSummaries = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));

      const result = await this.repo.getSummaries(page, limit);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  // ─── Communities ───────────────────────────────────────────────────────────

  getCommunities = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));

      const result = await this.repo.getCommunities(page, limit);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  // ─── Reports ───────────────────────────────────────────────────────────────

  getReports = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
      const status = (req.query.status as string) || 'all';

      const result = await this.repo.getReports(page, limit, status);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  updateReportStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { reportId } = req.params;
      const { status } = req.body;

      const allowed = ['pending', 'reviewed', 'dismissed'];
      if (!allowed.includes(status)) {
        return res.status(400).json({ status: 'error', message: `Status must be one of: ${allowed.join(', ')}` });
      }

      const report = await this.repo.updateReportStatus(reportId, status);
      if (!report) throw new NotFoundError('Report not found');

      await this.repo.logAdminAction(
        'UPDATE_REPORT_STATUS',
        'report',
        reportId,
        `Report ${reportId} status changed to ${status}`
      );

      res.status(200).json({ status: 'success', data: report });
    } catch (error) {
      next(error);
    }
  };

  // ─── Book Disputes ─────────────────────────────────────────────────────────

  getBookDisputes = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
      const status = (req.query.status as string) || 'all';

      const result = await this.disputeRepo.getAllDisputes(page, limit, status);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  getBookDisputeById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { disputeId } = req.params;
      const dispute = await this.disputeRepo.getDisputeById(disputeId);
      if (!dispute) throw new NotFoundError('Dispute not found');

      const messages = await this.disputeRepo.getMessages(disputeId);
      res.status(200).json({ status: 'success', data: { dispute, messages } });
    } catch (error) {
      next(error);
    }
  };

  replyToBookDispute = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { disputeId } = req.params;
      const { message } = req.body;
      const hasAttachment = !!(req as any).file;

      if (!hasAttachment && (!message || typeof message !== 'string' || message.trim().length === 0)) {
        throw new ValidationError('message is required');
      }

      const dispute = await this.disputeRepo.getDisputeById(disputeId);
      if (!dispute) throw new NotFoundError('Dispute not found');

      if (dispute.status === 'resolved' || dispute.status === 'dismissed') {
        return res.status(400).json({ status: 'error', message: 'Cannot reply to a closed dispute' });
      }

      // Handle optional file attachment
      let attachmentUrl: string | null = null;
      let attachmentName: string | null = null;
      if ((req as any).file) {
        attachmentUrl = `/uploads/dispute_attachments/${(req as any).file.filename}`;
        attachmentName = (req as any).file.originalname;
      }

      const msg = await this.disputeRepo.addMessage({
        dispute_id: disputeId,
        sender_type: 'admin',
        sender_id: null,
        message: (message || '').trim(),
        attachment_url: attachmentUrl,
        attachment_name: attachmentName,
      });

      await this.repo.logAdminAction(
        'DISPUTE_REPLY',
        'dispute',
        disputeId,
        `Admin replied to dispute ${disputeId}`
      );

      res.status(201).json({ status: 'success', data: { message: msg } });
    } catch (error) {
      next(error);
    }
  };

  updateBookDisputeStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { disputeId } = req.params;
      const { status, admin_note } = req.body;

      const allowed = ['open', 'in_progress', 'resolved', 'dismissed'];
      if (!allowed.includes(status)) {
        return res.status(400).json({ status: 'error', message: `Status must be one of: ${allowed.join(', ')}` });
      }

      const dispute = await this.disputeRepo.updateDisputeStatus(disputeId, status, admin_note);
      if (!dispute) throw new NotFoundError('Dispute not found');

      await this.repo.logAdminAction(
        'UPDATE_DISPUTE_STATUS',
        'dispute',
        disputeId,
        `Dispute ${disputeId} status changed to ${status}`
      );

      res.status(200).json({ status: 'success', data: { dispute } });
    } catch (error) {
      next(error);
    }
  };

  deleteDisputedBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { disputeId } = req.params;

      const dispute = await this.disputeRepo.getDisputeById(disputeId);
      if (!dispute) throw new NotFoundError('Dispute not found');

      const deleted = await this.repo.deleteBook(dispute.book_id);
      if (!deleted) throw new NotFoundError('Book not found or already deleted');

      // Auto-resolve the dispute after deletion
      await this.disputeRepo.updateDisputeStatus(
        disputeId,
        'resolved',
        'Book removed by admin following dispute review'
      );

      await this.repo.logAdminAction(
        'DELETE_DISPUTED_BOOK',
        'book',
        dispute.book_id,
        `Book ${dispute.book_id} deleted via dispute ${disputeId}`
      );

      res.status(200).json({ status: 'success', message: 'Book deleted and dispute resolved' });
    } catch (error) {
      next(error);
    }
  };
}
