import { Request, Response, NextFunction } from 'express';
import { CreateCommunityUseCase } from '../../application/usecases/CreateCommunityUseCase';
import { CreatePostUseCase } from '../../application/usecases/CreatePostUseCase';
import { CommunityRepository } from '../../infrastructure/repositories/CommunityRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { ValidationError, NotFoundError } from '../../../../shared/utils/AppError';
import pool from '../../../../shared/database/config';
import { NotificationService } from '../../../notifications/application/services/NotificationService';

export class CommunityController {
  private createCommunityUseCase: CreateCommunityUseCase;
  private createPostUseCase: CreatePostUseCase;
  private communityRepository: CommunityRepository;
  private notificationService: NotificationService;

  constructor() {
    this.communityRepository = new CommunityRepository();
    this.createCommunityUseCase = new CreateCommunityUseCase(this.communityRepository);
    this.createPostUseCase = new CreatePostUseCase(this.communityRepository);
    this.notificationService = new NotificationService();
  }

  // ─── Create Community ────────────────────────────────────────────────

  createCommunity = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const { book_id, name, description, is_private, approval_required } = req.body;

      const community = await this.createCommunityUseCase.execute({
        book_id,
        owner_id: userId,
        name,
        description,
        is_private,
        approval_required,
      });

      const communityWithDetails = await this.communityRepository.findByIdWithDetails(community.community_id);

      res.status(201).json({
        status: 'success',
        data: { community: communityWithDetails },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Get Community By ID ─────────────────────────────────────────────

  getCommunityById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;

      const community = await this.communityRepository.findByIdWithDetails(communityId);
      if (!community) {
        return res.status(404).json({ status: 'error', message: 'Community not found' });
      }

      // Check if requesting user is a member
      const userId = req.user?.userId;
      let membership = null;
      if (userId) {
        membership = await this.communityRepository.getMember(communityId, userId);
      }

      res.status(200).json({
        status: 'success',
        data: {
          community,
          is_member: !!membership,
          member_role: membership?.role || null,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Get Communities By Book ──────────────────────────────────────────

  getCommunitiesByBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;

      const communities = await this.communityRepository.findByBookId(bookId);

      res.status(200).json({
        status: 'success',
        data: { communities },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Discover Communities ─────────────────────────────────────────────

  discoverCommunities = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const communities = await this.communityRepository.getDiscoverCommunities(userId, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { communities, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── My Communities ───────────────────────────────────────────────────

  getMyCommunities = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const communities = await this.communityRepository.getUserCommunities(userId);

      res.status(200).json({
        status: 'success',
        data: { communities },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Moderating Communities ───────────────────────────────────────────

  getModeratingCommunities = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const communities = await this.communityRepository.getModeratingCommunities(userId);

      res.status(200).json({
        status: 'success',
        data: { communities },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Delete Community ─────────────────────────────────────────────────

  deleteCommunity = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const community = await this.communityRepository.findById(communityId);
      if (!community) {
        return res.status(404).json({ status: 'error', message: 'Community not found' });
      }
      if (community.owner_id !== userId) {
        return res.status(403).json({ status: 'error', message: 'Only the owner can delete a community' });
      }

      await this.communityRepository.delete(communityId);

      res.status(200).json({
        status: 'success',
        message: 'Community deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Join Community ───────────────────────────────────────────────────

  joinCommunity = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const community = await this.communityRepository.findById(communityId);
      if (!community) {
        return res.status(404).json({ status: 'error', message: 'Community not found' });
      }

      // Check if already a member
      const existing = await this.communityRepository.getMember(communityId, userId);
      if (existing) {
        return res.status(409).json({ status: 'error', message: 'Already a member of this community' });
      }

      const member = await this.communityRepository.addMember(communityId, userId);

      // Notify community owner (non-critical)
      if (community.owner_id !== userId) {
        try {
          const joinerResult = await pool.query('SELECT name FROM users WHERE user_id = $1', [userId]);
          const joinerName = joinerResult.rows[0]?.name || 'Someone';
          await this.notificationService.createCommunityJoinNotification(
            community.owner_id,
            joinerName,
            community.name,
            userId
          );
        } catch (_) { /* non-critical */ }
      }

      res.status(201).json({
        status: 'success',
        data: { member },
        message: 'Joined community successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Leave Community ──────────────────────────────────────────────────

  leaveCommunity = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const member = await this.communityRepository.getMember(communityId, userId);
      if (!member) {
        return res.status(404).json({ status: 'error', message: 'Not a member of this community' });
      }

      if (member.role === 'owner') {
        return res.status(400).json({ status: 'error', message: 'Owner cannot leave. Transfer ownership or delete the community.' });
      }

      await this.communityRepository.removeMember(communityId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Left community successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Get Members ──────────────────────────────────────────────────────

  getMembers = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const members = await this.communityRepository.getMembers(communityId, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { members, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Toggle Star ──────────────────────────────────────────────────────

  toggleStar = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const member = await this.communityRepository.getMember(communityId, userId);
      if (!member) {
        return res.status(404).json({ status: 'error', message: 'Not a member of this community' });
      }

      const isStarred = await this.communityRepository.toggleStar(communityId, userId);

      res.status(200).json({
        status: 'success',
        data: { is_starred: isStarred },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Update Member Role ─────────────────────────────────────────────

  updateMemberRole = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId, userId } = req.params;
      const { role } = req.body;
      const requesterId = req.user?.userId;

      if (!requesterId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      // Only owner can assign roles
      const requester = await this.communityRepository.getMember(communityId, requesterId);
      if (!requester || requester.role !== 'owner') {
        return res.status(403).json({ status: 'error', message: 'Only community owner can assign roles' });
      }

      // Cannot change owner's role
      const targetMember = await this.communityRepository.getMember(communityId, userId);
      if (!targetMember) {
        return res.status(404).json({ status: 'error', message: 'Member not found' });
      }

      if (targetMember.role === 'owner') {
        return res.status(400).json({ status: 'error', message: 'Cannot change owner\'s role' });
      }

      // Validate role
      if (!['member', 'moderator'].includes(role)) {
        return res.status(400).json({ status: 'error', message: 'Invalid role' });
      }

      const updatedMember = await this.communityRepository.updateMemberRole(communityId, userId, role);

      res.status(200).json({
        status: 'success',
        data: { member: updatedMember },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Create Post ──────────────────────────────────────────────────────

  createPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const { communityId } = req.params;
      const { title, body } = req.body;

      const post = await this.createPostUseCase.execute({
        community_id: communityId,
        user_id: userId,
        title,
        body,
      });

      const postWithDetails = await this.communityRepository.findPostByIdWithDetails(post.post_id, userId);

      res.status(201).json({
        status: 'success',
        data: { post: postWithDetails },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Get Community Posts ──────────────────────────────────────────────

  getCommunityPosts = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const sort = (req.query.sort as string) === 'new' ? 'new' as const : 'trending' as const;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const posts = await this.communityRepository.getCommunityPosts(communityId, userId, sort, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { posts, sort, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Get Single Post ──────────────────────────────────────────────────

  getPostById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { postId } = req.params;
      const userId = req.user?.userId;

      const post = await this.communityRepository.findPostByIdWithDetails(postId, userId);
      if (!post) {
        return res.status(404).json({ status: 'error', message: 'Post not found' });
      }

      res.status(200).json({
        status: 'success',
        data: { post },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Delete Post ──────────────────────────────────────────────────────

  deletePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { postId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const post = await this.communityRepository.findPostById(postId);
      if (!post) {
        return res.status(404).json({ status: 'error', message: 'Post not found' });
      }

      // Allow post author or community owner/moderator to delete
      if (post.user_id !== userId) {
        const member = await this.communityRepository.getMember(post.community_id, userId);
        if (!member || (member.role !== 'owner' && member.role !== 'moderator')) {
          return res.status(403).json({ status: 'error', message: 'Not authorized to delete this post' });
        }
      }

      await this.communityRepository.deletePost(postId);

      res.status(200).json({
        status: 'success',
        message: 'Post deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Like / Unlike Post ───────────────────────────────────────────────

  likePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { postId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const post = await this.communityRepository.findPostById(postId);
      if (!post) {
        return res.status(404).json({ status: 'error', message: 'Post not found' });
      }

      await this.communityRepository.addPostLike(postId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Post liked',
      });
    } catch (error) {
      next(error);
    }
  };

  unlikePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { postId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      await this.communityRepository.removePostLike(postId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Post unliked',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Post Comments ────────────────────────────────────────────────────

  addComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { postId } = req.params;
      const userId = req.user?.userId;
      const { comment_text, parent_comment_id } = req.body;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      if (!comment_text || comment_text.trim().length === 0) {
        throw new ValidationError('Comment text is required');
      }

      if (comment_text.length > 2000) {
        throw new ValidationError('Comment must be 2000 characters or less');
      }

      const post = await this.communityRepository.findPostById(postId);
      if (!post) {
        return res.status(404).json({ status: 'error', message: 'Post not found' });
      }

      // Validate parent comment exists if replying
      if (parent_comment_id) {
        const parentComment = await this.communityRepository.getPostCommentById(parent_comment_id);
        if (!parentComment) {
          return res.status(404).json({ status: 'error', message: 'Parent comment not found' });
        }
      }

      const comment = await this.communityRepository.addPostComment(postId, userId, comment_text, parent_comment_id || null);

      res.status(201).json({
        status: 'success',
        data: { comment },
      });
    } catch (error) {
      next(error);
    }
  };

  getComments = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { postId } = req.params;
      const userId = req.user?.userId;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const comments = await this.communityRepository.getPostComments(postId, userId || '', limit, offset);

      res.status(200).json({
        status: 'success',
        data: { comments, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  getCommentReplies = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { commentId } = req.params;
      const userId = req.user?.userId;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const replies = await this.communityRepository.getCommentReplies(commentId, userId || '', limit, offset);

      res.status(200).json({
        status: 'success',
        data: { replies, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  likeComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { commentId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const comment = await this.communityRepository.getPostCommentById(commentId);
      if (!comment) {
        return res.status(404).json({ status: 'error', message: 'Comment not found' });
      }

      await this.communityRepository.addCommentLike(commentId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Comment liked',
      });
    } catch (error) {
      next(error);
    }
  };

  unlikeComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { commentId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      await this.communityRepository.removeCommentLike(commentId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Comment unliked',
      });
    } catch (error) {
      next(error);
    }
  };

  deleteComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { commentId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const comment = await this.communityRepository.getPostCommentById(commentId);
      if (!comment) {
        return res.status(404).json({ status: 'error', message: 'Comment not found' });
      }

      // Allow comment author or community owner/moderator to delete
      if (comment.user_id !== userId) {
        const post = await this.communityRepository.findPostById(comment.post_id);
        if (post) {
          const member = await this.communityRepository.getMember(post.community_id, userId);
          if (!member || (member.role !== 'owner' && member.role !== 'moderator')) {
            return res.status(403).json({ status: 'error', message: 'Not authorized to delete this comment' });
          }
        } else {
          return res.status(403).json({ status: 'error', message: 'Not authorized to delete this comment' });
        }
      }

      await this.communityRepository.deletePostComment(commentId);

      res.status(200).json({
        status: 'success',
        message: 'Comment deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Available Books (for community setup) ────────────────────────────

  getAvailableBooks = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const search = (req.query.search as string) || '';

      let query: string;
      let values: any[];

      if (search.trim()) {
        query = `
          SELECT b.book_id, b.title, b.author_name, b.cover_image_url, b.manuscript_url
          FROM books b
          WHERE b.is_published = true
            AND NOT EXISTS (SELECT 1 FROM communities c WHERE c.book_id = b.book_id AND c.is_active = true)
            AND (LOWER(b.title) LIKE $1 OR LOWER(b.author_name) LIKE $1)
          ORDER BY b.title ASC
          LIMIT 50
        `;
        values = [`%${search.trim().toLowerCase()}%`];
      } else {
        query = `
          SELECT b.book_id, b.title, b.author_name, b.cover_image_url, b.manuscript_url
          FROM books b
          WHERE b.is_published = true
            AND NOT EXISTS (SELECT 1 FROM communities c WHERE c.book_id = b.book_id AND c.is_active = true)
          ORDER BY b.title ASC
          LIMIT 50
        `;
        values = [];
      }

      const result = await pool.query(query, values);

      res.status(200).json({
        status: 'success',
        data: { books: result.rows },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Threads ──────────────────────────────────────────────────────────

  getThreads = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;

      const community = await this.communityRepository.findById(communityId);
      if (!community) {
        return res.status(404).json({ status: 'error', message: 'Community not found' });
      }

      const threads = await this.communityRepository.getThreadsByCommunity(communityId);

      res.status(200).json({
        status: 'success',
        data: { threads },
      });
    } catch (error) {
      next(error);
    }
  };

  createThread = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const { communityId } = req.params;
      const { title, description } = req.body;

      if (!title || title.trim().length === 0) {
        throw new ValidationError('Thread title is required');
      }

      const community = await this.communityRepository.findById(communityId);
      if (!community) {
        return res.status(404).json({ status: 'error', message: 'Community not found' });
      }

      // Verify membership
      const member = await this.communityRepository.getMember(communityId, userId);
      if (!member) {
        return res.status(403).json({ status: 'error', message: 'You must be a member to create threads' });
      }

      const thread = await this.communityRepository.createThread({
        community_id: communityId,
        title,
        description,
        is_chapter_thread: false,
        created_by: userId,
      });

      res.status(201).json({
        status: 'success',
        data: { thread },
      });
    } catch (error) {
      next(error);
    }
  };

  getThreadPosts = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { threadId } = req.params;
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const thread = await this.communityRepository.findThreadById(threadId);
      if (!thread) {
        return res.status(404).json({ status: 'error', message: 'Thread not found' });
      }

      const sort = (req.query.sort as string) === 'new' ? 'new' as const : 'trending' as const;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const posts = await this.communityRepository.getThreadPosts(threadId, userId, sort, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { thread, posts, sort, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  createThreadPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const { threadId } = req.params;
      const { title, body } = req.body;

      const thread = await this.communityRepository.findThreadById(threadId);
      if (!thread) {
        return res.status(404).json({ status: 'error', message: 'Thread not found' });
      }

      // Verify membership in the community
      const member = await this.communityRepository.getMember(thread.community_id, userId);
      if (!member) {
        return res.status(403).json({ status: 'error', message: 'You must be a member to post' });
      }

      const post = await this.createPostUseCase.execute({
        community_id: thread.community_id,
        thread_id: thread.thread_id,
        user_id: userId,
        title,
        body,
      });

      const postWithDetails = await this.communityRepository.findPostByIdWithDetails(post.post_id, userId);

      res.status(201).json({
        status: 'success',
        data: { post: postWithDetails },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteThread = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { threadId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const thread = await this.communityRepository.findThreadById(threadId);
      if (!thread) {
        return res.status(404).json({ status: 'error', message: 'Thread not found' });
      }

      // Only thread creator or community owner/moderator can delete
      if (thread.created_by !== userId) {
        const member = await this.communityRepository.getMember(thread.community_id, userId);
        if (!member || (member.role !== 'owner' && member.role !== 'moderator')) {
          return res.status(403).json({ status: 'error', message: 'Not authorized to delete this thread' });
        }
      }

      await this.communityRepository.deleteThread(threadId);

      res.status(200).json({
        status: 'success',
        message: 'Thread deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Update Community ─────────────────────────────────────────────────

  updateCommunity = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const community = await this.communityRepository.findById(communityId);
      if (!community) {
        return res.status(404).json({ status: 'error', message: 'Community not found' });
      }

      // Check if user is owner or moderator
      const member = await this.communityRepository.getMember(communityId, userId);
      if (!member || (member.role !== 'owner' && member.role !== 'moderator')) {
        return res.status(403).json({ status: 'error', message: 'Only community owner or moderators can edit settings' });
      }

      // Community name is derived from book name and cannot be changed
      const { description, is_private, approval_required } = req.body;
      const updated = await this.communityRepository.updateCommunity(communityId, {
        name: community.name,
        description,
        is_private,
        approval_required,
      });

      res.status(200).json({
        status: 'success',
        data: { community: updated },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Report Post ──────────────────────────────────────────────────────

  reportPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { postId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      const post = await this.communityRepository.findPostById(postId);
      if (!post) {
        return res.status(404).json({ status: 'error', message: 'Post not found' });
      }

      const { reason, description } = req.body;
      if (!reason) {
        return res.status(400).json({ status: 'error', message: 'Reason is required' });
      }

      const report = await this.communityRepository.reportPost(postId, post.community_id, userId, reason, description);

      res.status(201).json({
        status: 'success',
        data: { report },
      });
    } catch (error: any) {
      if (error.code === '23505') {
        return res.status(409).json({ status: 'error', message: 'You have already reported this post' });
      }
      next(error);
    }
  };

  getReportedPosts = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { communityId } = req.params;
      const userId = req.user?.userId;
      const status = (req.query.status as string) || 'pending';

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      // Only owner/moderator can view reports
      const member = await this.communityRepository.getMember(communityId, userId);
      if (!member || (member.role !== 'owner' && member.role !== 'moderator')) {
        return res.status(403).json({ status: 'error', message: 'Not authorized to view reports' });
      }

      const reports = await this.communityRepository.getReportedPosts(communityId, status);

      res.status(200).json({
        status: 'success',
        data: { reports },
      });
    } catch (error) {
      next(error);
    }
  };

  updateReportStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { reportId } = req.params;
      const userId = req.user?.userId;
      const { status, communityId } = req.body;

      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'User not authenticated' });
      }

      if (!status || !communityId) {
        return res.status(400).json({ status: 'error', message: 'Status and communityId are required' });
      }

      const member = await this.communityRepository.getMember(communityId, userId);
      if (!member || (member.role !== 'owner' && member.role !== 'moderator')) {
        return res.status(403).json({ status: 'error', message: 'Not authorized to review reports' });
      }

      await this.communityRepository.updateReportStatus(reportId, status, userId);

      res.status(200).json({
        status: 'success',
        message: 'Report status updated',
      });
    } catch (error) {
      next(error);
    }
  };
}
