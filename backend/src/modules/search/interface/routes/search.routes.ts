import { Router } from 'express';
import { SearchController } from '../controllers/SearchController';

const router = Router();
const searchController = new SearchController();

// Public routes - no authentication required for browsing books
router.get('/books', searchController.searchBooks);
router.get('/books/:bookId', searchController.getBookById);
router.get('/popular', searchController.getPopularBooks);
router.get('/category/:category', searchController.getBooksByCategory);
router.get('/categories', searchController.getAllCategories);
router.get('/tags', searchController.getAllTags);

export default router;
