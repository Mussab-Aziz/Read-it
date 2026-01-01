import { Router } from 'express';
import { authenticateToken } from '../../../../shared/middleware/auth';
import { LibraryController } from '../controllers/LibraryController';

const router = Router();
const libraryController = new LibraryController();

// Library routes
router.get('/', authenticateToken, libraryController.getUserLibrary);
router.get('/access/:bookId', authenticateToken, libraryController.getBookAccess);
router.post('/add-free', authenticateToken, libraryController.addFreeBookToLibrary);
router.delete('/:bookId', authenticateToken, libraryController.deleteFromLibrary);

export default router;
