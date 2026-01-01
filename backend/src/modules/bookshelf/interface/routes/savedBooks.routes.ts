import express from 'express';
import { authenticateToken } from '../../../../shared/middleware/auth';
import { SavedBooksController } from '../controllers/SavedBooksController';

const router = express.Router();
const savedBooksController = new SavedBooksController();

// Get all saved books for user
router.get('/', authenticateToken, savedBooksController.getSavedBooks);

// Save a book
router.post('/', authenticateToken, savedBooksController.saveBook);

// Remove a saved book
router.delete('/:bookId', authenticateToken, savedBooksController.unsaveBook);

// Check if book is saved
router.get('/check/:bookId', authenticateToken, savedBooksController.checkIfSaved);

export default router;
