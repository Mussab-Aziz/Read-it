import { Router } from 'express';
import { ShortsController } from '../controllers/ShortsController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();
const shortsController = new ShortsController();

// All shorts routes require authentication
router.use(authenticateToken);

// Feed (ranked)
router.get('/feed', shortsController.getFeed);

// CRUD
router.post('/create', shortsController.createShort);
router.get('/my-shorts', shortsController.getMyShorts);
router.get('/:shortId', shortsController.getShortById);
router.patch('/:shortId', shortsController.updateShort);
router.delete('/:shortId', shortsController.deleteShort);

// Likes
router.post('/:shortId/like', shortsController.likeShort);
router.delete('/:shortId/like', shortsController.unlikeShort);

// Comments
router.get('/:shortId/comments', shortsController.getComments);
router.post('/:shortId/comments', shortsController.addComment);
router.delete('/comments/:commentId', shortsController.deleteComment);

// Shares
router.post('/:shortId/share', shortsController.shareShort);

export default router;
