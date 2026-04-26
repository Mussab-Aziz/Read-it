import {
  Community,
  CommunityWithDetails,
  CommunityMember,
  CommunityMemberWithUser,
  CommunityPost,
  CommunityPostWithDetails,
  PostComment,
  PostCommentWithUser,
  CreateCommunityDTO,
  CreatePostDTO,
  CommunityThread,
  CommunityThreadWithDetails,
  CreateThreadDTO,
  PostReport,
  PostReportWithDetails,
  UpdateCommunityDTO,
} from '../entities/Community';

export interface ICommunityRepository {
  // Community CRUD
  create(data: CreateCommunityDTO): Promise<Community>;
  findById(communityId: string): Promise<Community | null>;
  findByIdWithDetails(communityId: string): Promise<CommunityWithDetails | null>;
  findByBookId(bookId: string): Promise<CommunityWithDetails[]>;
  findActiveByBookId(bookId: string): Promise<Community | null>;
  delete(communityId: string): Promise<void>;

  // Discovery & Listings
  getDiscoverCommunities(userId: string, limit: number, offset: number): Promise<CommunityWithDetails[]>;
  getUserCommunities(userId: string): Promise<CommunityWithDetails[]>;
  getModeratingCommunities(userId: string): Promise<CommunityWithDetails[]>;

  // Membership
  addMember(communityId: string, userId: string, role?: string): Promise<CommunityMember>;
  removeMember(communityId: string, userId: string): Promise<void>;
  getMember(communityId: string, userId: string): Promise<CommunityMember | null>;
  getMembers(communityId: string, limit: number, offset: number): Promise<CommunityMemberWithUser[]>;
  toggleStar(communityId: string, userId: string): Promise<boolean>;
  updateMemberRole(communityId: string, userId: string, role: 'member' | 'moderator'): Promise<CommunityMember>;

  // Threads
  createThread(data: CreateThreadDTO): Promise<CommunityThread>;
  getThreadsByCommunity(communityId: string): Promise<CommunityThreadWithDetails[]>;
  findThreadById(threadId: string): Promise<CommunityThread | null>;
  deleteThread(threadId: string): Promise<void>;

  // Posts
  createPost(data: CreatePostDTO): Promise<CommunityPost>;
  findPostById(postId: string): Promise<CommunityPost | null>;
  findPostByIdWithDetails(postId: string, currentUserId?: string): Promise<CommunityPostWithDetails | null>;
  getCommunityPosts(communityId: string, currentUserId: string, sort: 'trending' | 'new', limit: number, offset: number): Promise<CommunityPostWithDetails[]>;
  getThreadPosts(threadId: string, currentUserId: string, sort: 'trending' | 'new', limit: number, offset: number): Promise<CommunityPostWithDetails[]>;
  deletePost(postId: string): Promise<void>;

  // Post Likes
  addPostLike(postId: string, userId: string): Promise<void>;
  removePostLike(postId: string, userId: string): Promise<void>;

  // Post Comments
  addPostComment(postId: string, userId: string, commentText: string, parentCommentId?: string): Promise<PostComment>;
  getPostComments(postId: string, currentUserId: string, limit: number, offset: number): Promise<PostCommentWithUser[]>;
  getCommentReplies(commentId: string, currentUserId: string, limit: number, offset: number): Promise<PostCommentWithUser[]>;
  deletePostComment(commentId: string): Promise<void>;
  getPostCommentById(commentId: string): Promise<PostComment | null>;

  // Comment Likes
  addCommentLike(commentId: string, userId: string): Promise<void>;
  removeCommentLike(commentId: string, userId: string): Promise<void>;

  // Community Update
  updateCommunity(communityId: string, data: UpdateCommunityDTO): Promise<Community>;

  // Post Reports
  reportPost(postId: string, communityId: string, reportedBy: string, reason: string, description?: string): Promise<PostReport>;
  getReportedPosts(communityId: string, status?: string): Promise<PostReportWithDetails[]>;
  updateReportStatus(reportId: string, status: string, reviewedBy: string): Promise<void>;
}
