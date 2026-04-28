import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { BookDisputeRepository } from '../../infrastructure/repositories/BookDisputeRepository';
import { NotFoundError, ForbiddenError, ValidationError } from '../../../../shared/utils/AppError';

const VALID_REASONS = [
  'copyright_infringement',
  'unauthorized_upload',
  'impersonation',
  'counterfeit_content',
  'other',
];

export class BookDisputeController {
  private repo: BookDisputeRepository;

  constructor() {
    this.repo = new BookDisputeRepository();
  }

  // POST /api/book-disputes
  createDispute = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const reporterId = req.user?.userId;
      if (!reporterId) return res.status(401).json({ status: 'error', message: 'Unauthenticated' });

      const { book_id, reason, description } = req.body;

      if (!book_id || typeof book_id !== 'string') {
        throw new ValidationError('book_id is required');
      }
      if (!reason || !VALID_REASONS.includes(reason)) {
        throw new ValidationError(`reason must be one of: ${VALID_REASONS.join(', ')}`);
      }
      if (!description || typeof description !== 'string' || description.trim().length < 10) {
        throw new ValidationError('description must be at least 10 characters');
      }

      const dispute = await this.repo.createDispute({
        book_id,
        reporter_id: reporterId,
        reason,
        description: description.trim(),
      });

      res.status(201).json({ status: 'success', data: { dispute } });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/book-disputes/my
  getMyDisputes = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const reporterId = req.user?.userId;
      if (!reporterId) return res.status(401).json({ status: 'error', message: 'Unauthenticated' });

      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 10));

      const result = await this.repo.getDisputesByReporter(reporterId, page, limit);
      res.status(200).json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/book-disputes/:disputeId
  getDisputeById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const reporterId = req.user?.userId;
      if (!reporterId) return res.status(401).json({ status: 'error', message: 'Unauthenticated' });

      const { disputeId } = req.params;
      const dispute = await this.repo.getDisputeById(disputeId);
      if (!dispute) throw new NotFoundError('Dispute not found');

      const isOwner = await this.repo.isReporterOwner(disputeId, reporterId);
      if (!isOwner) throw new ForbiddenError('Access denied');

      const messages = await this.repo.getMessages(disputeId);
      res.status(200).json({ status: 'success', data: { dispute, messages } });
    } catch (error) {
      next(error);
    }
  };

  // POST /api/book-disputes/:disputeId/messages
  sendMessage = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const reporterId = req.user?.userId;
      if (!reporterId) return res.status(401).json({ status: 'error', message: 'Unauthenticated' });

      const { disputeId } = req.params;
      const { message } = req.body;
      const hasAttachment = !!(req as any).file;

      if (!hasAttachment && (!message || typeof message !== 'string' || message.trim().length === 0)) {
        throw new ValidationError('message is required');
      }

      const dispute = await this.repo.getDisputeById(disputeId);
      if (!dispute) throw new NotFoundError('Dispute not found');

      const isOwner = await this.repo.isReporterOwner(disputeId, reporterId);
      if (!isOwner) throw new ForbiddenError('Access denied');

      if (dispute.status === 'resolved' || dispute.status === 'dismissed') {
        throw new ValidationError('Cannot send messages to a closed dispute');
      }

      // Handle optional file attachment
      let attachmentUrl: string | null = null;
      let attachmentName: string | null = null;
      if ((req as any).file) {
        attachmentUrl = `/uploads/dispute_attachments/${(req as any).file.filename}`;
        attachmentName = (req as any).file.originalname;
      }

      const msg = await this.repo.addMessage({
        dispute_id: disputeId,
        sender_type: 'user',
        sender_id: reporterId,
        message: (message || '').trim(),
        attachment_url: attachmentUrl,
        attachment_name: attachmentName,
      });

      res.status(201).json({ status: 'success', data: { message: msg } });
    } catch (error) {
      next(error);
    }
  };
}
