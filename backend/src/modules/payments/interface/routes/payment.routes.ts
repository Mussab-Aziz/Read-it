import { Router } from 'express';
import { authenticateToken } from '../../../../shared/middleware/auth';
import { PaymentController } from '../controllers/PaymentController';

const router = Router();
const paymentController = new PaymentController();

// Order routes
router.post('/orders', authenticateToken, paymentController.createOrder);
router.get('/orders', authenticateToken, paymentController.getOrderHistory);
router.get('/orders/:orderId', authenticateToken, paymentController.getOrderById);

// Payment method routes
router.post('/methods', authenticateToken, paymentController.savePaymentMethod);
router.get('/methods', authenticateToken, paymentController.getPaymentMethods);
router.put('/methods/:paymentMethodId/default', authenticateToken, paymentController.setDefaultPaymentMethod);
router.delete('/methods/:paymentMethodId', authenticateToken, paymentController.deletePaymentMethod);

export default router;
