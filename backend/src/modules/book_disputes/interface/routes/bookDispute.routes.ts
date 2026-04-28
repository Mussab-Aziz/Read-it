import { Router } from 'express';
import { BookDisputeController } from '../controllers/BookDisputeController';
import { authenticateToken } from '../../../../shared/middleware/auth';
import { uploadDisputeAttachment } from '../../../../shared/middleware/upload';

const router = Router();
const controller = new BookDisputeController();

// All routes require authentication
router.use(authenticateToken);

router.post('/', controller.createDispute);
router.get('/my', controller.getMyDisputes);
router.get('/:disputeId', controller.getDisputeById);
router.post('/:disputeId/messages', uploadDisputeAttachment, controller.sendMessage);

export default router;
