import { Router } from 'express';
import { NotificationController } from '../controllers/NotificationController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();
const notificationController = new NotificationController();

// Protected routes - require authentication
router.get('/', authenticateToken, notificationController.getNotifications);
router.get('/unread', authenticateToken, notificationController.getUnreadNotifications);
router.get('/unread-count', authenticateToken, notificationController.getUnreadCount);
router.put('/:notificationId/read', authenticateToken, notificationController.markAsRead);
router.put('/mark-all-read', authenticateToken, notificationController.markAllAsRead);

export default router;
