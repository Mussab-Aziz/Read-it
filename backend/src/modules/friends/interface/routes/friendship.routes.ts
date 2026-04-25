import { Router } from 'express';
import { FriendshipController } from '../controllers/FriendshipController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();
const controller = new FriendshipController();

router.use(authenticateToken);

router.get('/', controller.getFriends);
router.get('/requests', controller.getPendingRequests);
router.get('/sent', controller.getSentRequests);
router.get('/search', controller.searchUsers);
router.post('/request/:userId', controller.sendRequest);
router.put('/request/:friendshipId/accept', controller.acceptRequest);
router.put('/request/:friendshipId/reject', controller.rejectRequest);
router.delete('/:friendshipId', controller.removeFriend);

export default router;
