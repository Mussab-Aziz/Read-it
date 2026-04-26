import { Router } from 'express';
import { CommunityController } from '../controllers/CommunityController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();
const communityController = new CommunityController();

// All community routes require authentication
router.use(authenticateToken);

// Available books (for community setup page)
router.get('/available-books', communityController.getAvailableBooks);

// Community CRUD & Listings
router.get('/discover', communityController.discoverCommunities);
router.get('/my-communities', communityController.getMyCommunities);
router.get('/moderating', communityController.getModeratingCommunities);
router.post('/create', communityController.createCommunity);
router.get('/book/:bookId', communityController.getCommunitiesByBook);
router.get('/:communityId', communityController.getCommunityById);
router.delete('/:communityId', communityController.deleteCommunity);

// Membership
router.post('/:communityId/join', communityController.joinCommunity);
router.delete('/:communityId/leave', communityController.leaveCommunity);
router.get('/:communityId/members', communityController.getMembers);
router.post('/:communityId/star', communityController.toggleStar);
router.patch('/:communityId/members/:userId/role', communityController.updateMemberRole);

// Threads
router.get('/:communityId/threads', communityController.getThreads);
router.post('/:communityId/threads', communityController.createThread);
router.get('/threads/:threadId/posts', communityController.getThreadPosts);
router.post('/threads/:threadId/posts', communityController.createThreadPost);
router.delete('/threads/:threadId', communityController.deleteThread);

// Posts
router.get('/:communityId/posts', communityController.getCommunityPosts);
router.post('/:communityId/posts', communityController.createPost);
router.get('/posts/:postId', communityController.getPostById);
router.delete('/posts/:postId', communityController.deletePost);

// Post Likes
router.post('/posts/:postId/like', communityController.likePost);
router.delete('/posts/:postId/like', communityController.unlikePost);

// Post Comments
router.get('/posts/:postId/comments', communityController.getComments);
router.post('/posts/:postId/comments', communityController.addComment);
router.get('/comments/:commentId/replies', communityController.getCommentReplies);
router.post('/comments/:commentId/like', communityController.likeComment);
router.delete('/comments/:commentId/like', communityController.unlikeComment);
router.delete('/comments/:commentId', communityController.deleteComment);

// Community Update
router.put('/:communityId', communityController.updateCommunity);

// Post Reports
router.post('/posts/:postId/report', communityController.reportPost);
router.get('/:communityId/reports', communityController.getReportedPosts);
router.patch('/reports/:reportId', communityController.updateReportStatus);

export default router;
