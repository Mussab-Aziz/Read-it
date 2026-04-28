import { Short, ShortWithDetails, CreateShortDTO, ShortComment, ShortCommentWithUser } from '../entities/Short';

export interface IShortsRepository {
  create(shortData: CreateShortDTO): Promise<Short>;
  findById(shortId: string): Promise<Short | null>;
  findByIdWithDetails(shortId: string, currentUserId?: string): Promise<ShortWithDetails | null>;
  findByUserId(userId: string): Promise<ShortWithDetails[]>;
  update(shortId: string, updateData: { quote_text?: string; custom_book_title?: string }): Promise<Short>;
  delete(shortId: string): Promise<void>;
  addTags(shortId: string, tags: string[]): Promise<void>;
  getTagsByShortId(shortId: string): Promise<string[]>;

  // Likes
  addLike(shortId: string, userId: string): Promise<void>;
  removeLike(shortId: string, userId: string): Promise<void>;
  isLikedByUser(shortId: string, userId: string): Promise<boolean>;

  // Comments
  addComment(shortId: string, userId: string, commentText: string): Promise<ShortComment>;
  deleteComment(commentId: string): Promise<void>;
  getComments(shortId: string, limit?: number, offset?: number): Promise<ShortCommentWithUser[]>;
  getCommentById(commentId: string): Promise<ShortComment | null>;

  // Shares
  recordShare(shortId: string, userId: string): Promise<void>;

  // Feed & Ranking
  getRankedFeed(currentUserId: string, limit: number, offset: number): Promise<ShortWithDetails[]>;
  updateRankingScore(shortId: string): Promise<void>;
  recalculateAllRankingScores(): Promise<void>;
}
