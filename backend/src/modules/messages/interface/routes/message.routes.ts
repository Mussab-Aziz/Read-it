import { Router } from 'express';
import { MessageController } from '../controllers/MessageController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();

// Apply auth middleware to all message routes
router.use(authenticateToken);

// Get all conversations for current user
router.get('/conversations', MessageController.getConversations);

// Get suggested users (past conversation participants)
router.get('/users/suggested', MessageController.getSuggestedUsers);

// Search users to start a chat with
router.get('/users/search', MessageController.searchUsersToChat);

// Get or create conversation with a specific user
router.post('/conversations/user/:userId', MessageController.getConversationId);

// Get messages in a conversation
router.get('/conversations/:conversationId/messages', MessageController.getMessages);

// Send message in a conversation
router.post('/conversations/:conversationId/messages', MessageController.sendMessage);

export default router;
