import { Router } from 'express';
import { BookController } from '../controllers/BookController';
import { authenticateToken } from '../../../../shared/middleware/auth';
import { uploadCover, uploadManuscript } from '../../../../shared/middleware/upload';

const router = Router();
const bookController = new BookController();

// Protected routes - require authentication
router.post('/create', authenticateToken, bookController.createBook);
router.post('/:bookId/upload-cover', authenticateToken, uploadCover, bookController.uploadCover);
router.post('/:bookId/upload-manuscript', authenticateToken, uploadManuscript, bookController.uploadManuscript);
router.get('/my-books', authenticateToken, bookController.getAuthorBooks);

export default router;
