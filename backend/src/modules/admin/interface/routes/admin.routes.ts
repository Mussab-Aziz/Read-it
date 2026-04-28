import { Router } from 'express';
import { AdminController } from '../controllers/AdminController';
import { authenticateAdmin } from '../../../../shared/middleware/adminAuth';
import { uploadDisputeAttachment } from '../../../../shared/middleware/upload';

const router = Router();
const admin = new AdminController();

// ─── Public ──────────────────────────────────────────────────────────────────
router.post('/login', admin.login);

// ─── Protected (admin JWT required for all routes below) ─────────────────────
router.use(authenticateAdmin);

// Dashboard
router.get('/dashboard/stats', admin.getDashboardStats);

// Users
router.get('/users', admin.getUsers);
router.get('/users/:userId', admin.getUserById);
router.patch('/users/:userId/status', admin.toggleUserStatus);
router.delete('/users/:userId', admin.deleteUser);

// Books
router.get('/books', admin.getBooks);
router.patch('/books/:bookId/publish', admin.toggleBookPublish);
router.delete('/books/:bookId', admin.deleteBook);

// Orders
router.get('/orders', admin.getOrders);

// Shorts
router.get('/shorts', admin.getShorts);
router.patch('/shorts/:shortId/status', admin.toggleShortStatus);

// Summaries
router.get('/summaries', admin.getSummaries);

// Communities
router.get('/communities', admin.getCommunities);

// Reports
router.get('/reports', admin.getReports);
router.patch('/reports/:reportId/status', admin.updateReportStatus);

// Book Disputes
router.get('/book-disputes', admin.getBookDisputes);
router.get('/book-disputes/:disputeId', admin.getBookDisputeById);
router.post('/book-disputes/:disputeId/messages', uploadDisputeAttachment, admin.replyToBookDispute);
router.patch('/book-disputes/:disputeId/status', admin.updateBookDisputeStatus);
router.delete('/book-disputes/:disputeId/book', admin.deleteDisputedBook);

export default router;
