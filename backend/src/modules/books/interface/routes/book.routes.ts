import { Router } from 'express';
import { BookController } from '../controllers/BookController';
import { authenticateToken } from '../../../../shared/middleware/auth';
import { uploadCover, uploadManuscript } from '../../../../shared/middleware/upload';

const router = Router();
const bookController = new BookController();

// Public routes - no authentication required
router.get('/published', bookController.getPublishedBooks);
router.get('/book-of-the-day', bookController.getBookOfTheDay);
router.get('/author/:authorId/info', bookController.getAuthorInfo);

// Protected routes - require authentication
router.post('/create', authenticateToken, bookController.createBook);
router.get('/my-books', authenticateToken, bookController.getAuthorBooks);
router.get('/my-reader-uploads', authenticateToken, bookController.getReaderUploads);
// More specific routes MUST come before generic /:bookId routes
router.get('/:bookId/chapters/content', authenticateToken, bookController.getChapterContent);
router.get('/:bookId/chapters', authenticateToken, bookController.getBookChapters);
router.get('/:bookId/metadata', authenticateToken, bookController.getBookMetadata);
router.get('/:bookId', authenticateToken, bookController.getBookById);
router.put('/:bookId', authenticateToken, bookController.updateBook);
router.delete('/:bookId', authenticateToken, bookController.deleteBook);
router.post('/:bookId/upload-cover', authenticateToken, uploadCover, bookController.uploadCover);
router.post('/:bookId/upload-manuscript', authenticateToken, uploadManuscript, bookController.uploadManuscript);

export default router;
