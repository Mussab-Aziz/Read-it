import { Router } from 'express';
import { SummaryController } from '../controllers/SummaryController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();
const summaryController = new SummaryController();

// All summary routes require authentication
router.use(authenticateToken);

// Search
router.get('/search', summaryController.searchSummaries);

// Feed
router.get('/feed', summaryController.getFeed);

// Author's books for book selector dropdown
router.get('/my-books', summaryController.getAuthorBooks);

// CRUD
router.post('/create', summaryController.createSummary);
router.get('/my-summaries', summaryController.getMySummaries);
router.get('/:summaryId', summaryController.getSummaryById);
router.delete('/:summaryId', summaryController.deleteSummary);

// Pages
router.post('/:summaryId/pages', summaryController.addPages);

// Book-specific
router.get('/book/:bookId', summaryController.getSummariesByBook);

// Bridge: check if user owns the parent book
router.get('/book/:bookId/ownership', summaryController.checkBookOwnership);

export default router;
