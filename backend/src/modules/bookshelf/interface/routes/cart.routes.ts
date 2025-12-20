import { Router } from 'express';
import { authenticateToken } from '../../../../shared/middleware/auth';
import { CartController } from '../controllers/CartController';

const router = Router();
const cartController = new CartController();

// All cart routes require authentication
router.post('/', authenticateToken, cartController.addToCart);
router.get('/', authenticateToken, cartController.getCartItems);
router.delete('/:bookId', authenticateToken, cartController.removeFromCart);
router.delete('/', authenticateToken, cartController.clearCart);

export default router;
