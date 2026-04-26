import { Pool } from 'pg';
import { ICommunityRepository } from '../../domain/repositories/ICommunityRepository';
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
} from '../../domain/entities/Community';
import pool from '../../../../shared/database/config';

export class CommunityRepository implements ICommunityRepository {
  private db: Pool;

  constructor() {
    this.db = pool;
  }

  // ─── Community CRUD ──────────────────────────────────────────────────

  async create(data: CreateCommunityDTO): Promise<Community> {
    const query = `
      INSERT INTO communities (book_id, owner_id, name, description, is_private, approval_required)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      data.book_id,
      data.owner_id,
      data.name.trim(),
      data.description?.trim() || null,
      data.is_private ?? false,
      data.approval_required ?? false,
    ];
    const result = await this.db.query(query, values);
    return result.rows[0];
  }

  async findById(communityId: string): Promise<Community | null> {
    const query = 'SELECT * FROM communities WHERE community_id = $1 AND is_active = true';
    const result = await this.db.query(query, [communityId]);
    return result.rows[0] || null;
  }

  async findByIdWithDetails(communityId: string): Promise<CommunityWithDetails | null> {
    const query = `
      SELECT 
        c.*,
        b.title AS book_title,
        b.author_name AS book_author_name,
        b.cover_image_url AS book_cover_image_url,
        u.name AS owner_name,
        u.pen_name AS owner_pen_name
      FROM communities c
      JOIN books b ON c.book_id = b.book_id
      JOIN users u ON c.owner_id = u.user_id
      WHERE c.community_id = $1 AND c.is_active = true
    `;
    const result = await this.db.query(query, [communityId]);
    return result.rows[0] || null;
  }

  async findByBookId(bookId: string): Promise<CommunityWithDetails[]> {
    // ✅ Memory leak fix: Added LIMIT 10 (safety measure, typically only 1 community per book)
    const query = `
      SELECT 
        c.*,
        b.title AS book_title,
        b.author_name AS book_author_name,
        b.cover_image_url AS book_cover_image_url,
        u.name AS owner_name,
        u.pen_name AS owner_pen_name
      FROM communities c
      JOIN books b ON c.book_id = b.book_id
      JOIN users u ON c.owner_id = u.user_id
      WHERE c.book_id = $1 AND c.is_active = true
      ORDER BY c.member_count DESC
      LIMIT 10
    `;
    const result = await this.db.query(query, [bookId]);
    return result.rows;
  }

  async findActiveByBookId(bookId: string): Promise<Community | null> {
    const query = 'SELECT * FROM communities WHERE book_id = $1 AND is_active = true LIMIT 1';
    const result = await this.db.query(query, [bookId]);
    return result.rows[0] || null;
  }

  async delete(communityId: string): Promise<void> {
    await this.db.query(
      'UPDATE communities SET is_active = false, updated_at = NOW() WHERE community_id = $1',
      [communityId]
    );
  }

  // ─── Discovery & Listings ────────────────────────────────────────────

  async getDiscoverCommunities(userId: string, limit: number, offset: number): Promise<CommunityWithDetails[]> {
    const query = `
      SELECT 
        c.*,
        b.title AS book_title,
        b.author_name AS book_author_name,
        b.cover_image_url AS book_cover_image_url,
        u.name AS owner_name,
        u.pen_name AS owner_pen_name
      FROM communities c
      JOIN books b ON c.book_id = b.book_id
      JOIN users u ON c.owner_id = u.user_id
      WHERE c.is_active = true AND c.is_private = false
        AND NOT EXISTS (
          SELECT 1 FROM community_members cm
          WHERE cm.community_id = c.community_id AND cm.user_id = $3
        )
      ORDER BY RANDOM()
      LIMIT $1 OFFSET $2
    `;
    const result = await this.db.query(query, [limit, offset, userId]);
    return result.rows;
  }

  async getUserCommunities(userId: string): Promise<CommunityWithDetails[]> {
    const query = `
      SELECT 
        c.*,
        b.title AS book_title,
        b.author_name AS book_author_name,
        b.cover_image_url AS book_cover_image_url,
        u.name AS owner_name,
        u.pen_name AS owner_pen_name,
        cm.is_starred
      FROM communities c
      JOIN books b ON c.book_id = b.book_id
      JOIN users u ON c.owner_id = u.user_id
      JOIN community_members cm ON cm.community_id = c.community_id AND cm.user_id = $1
      WHERE c.is_active = true
      ORDER BY cm.is_starred DESC, cm.joined_at DESC
    `;
    const result = await this.db.query(query, [userId]);
    return result.rows;
  }

  async getModeratingCommunities(userId: string): Promise<CommunityWithDetails[]> {
    const query = `
      SELECT 
        c.*,
        b.title AS book_title,
        b.author_name AS book_author_name,
        b.cover_image_url AS book_cover_image_url,
        u.name AS owner_name,
        u.pen_name AS owner_pen_name,
        cm.is_starred
      FROM communities c
      JOIN books b ON c.book_id = b.book_id
      JOIN users u ON c.owner_id = u.user_id
      JOIN community_members cm ON cm.community_id = c.community_id AND cm.user_id = $1
      WHERE c.is_active = true AND cm.role IN ('owner', 'moderator')
      ORDER BY cm.is_starred DESC, cm.joined_at DESC
    `;
    const result = await this.db.query(query, [userId]);
    return result.rows;
  }

  // ─── Membership ──────────────────────────────────────────────────────

  async addMember(communityId: string, userId: string, role: string = 'member'): Promise<CommunityMember> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      const memberResult = await client.query(
        `INSERT INTO community_members (community_id, user_id, role)
         VALUES ($1, $2, $3)
         ON CONFLICT (community_id, user_id) DO NOTHING
         RETURNING *`,
        [communityId, userId, role]
      );

      if (memberResult.rows.length > 0) {
        await client.query(
          'UPDATE communities SET member_count = member_count + 1, updated_at = NOW() WHERE community_id = $1',
          [communityId]
        );
      }

      await client.query('COMMIT');
      return memberResult.rows[0] || await this.getMember(communityId, userId) as CommunityMember;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async removeMember(communityId: string, userId: string): Promise<void> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      const deleteResult = await client.query(
        'DELETE FROM community_members WHERE community_id = $1 AND user_id = $2 RETURNING *',
        [communityId, userId]
      );

      if (deleteResult.rows.length > 0) {
        await client.query(
          'UPDATE communities SET member_count = GREATEST(member_count - 1, 0), updated_at = NOW() WHERE community_id = $1',
          [communityId]
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getMember(communityId: string, userId: string): Promise<CommunityMember | null> {
    const query = 'SELECT * FROM community_members WHERE community_id = $1 AND user_id = $2';
    const result = await this.db.query(query, [communityId, userId]);
    return result.rows[0] || null;
  }

  async getMembers(communityId: string, limit: number, offset: number): Promise<CommunityMemberWithUser[]> {
    const query = `
      SELECT 
        cm.*,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url
      FROM community_members cm
      JOIN users u ON cm.user_id = u.user_id
      WHERE cm.community_id = $1
      ORDER BY 
        CASE cm.role WHEN 'owner' THEN 1 WHEN 'moderator' THEN 2 ELSE 3 END,
        cm.joined_at ASC
      LIMIT $2 OFFSET $3
    `;
    const result = await this.db.query(query, [communityId, limit, offset]);
    return result.rows;
  }

  async toggleStar(communityId: string, userId: string): Promise<boolean> {
    const query = `
      UPDATE community_members 
      SET is_starred = NOT is_starred 
      WHERE community_id = $1 AND user_id = $2
      RETURNING is_starred
    `;
    const result = await this.db.query(query, [communityId, userId]);
    return result.rows[0]?.is_starred ?? false;
  }

  async updateMemberRole(communityId: string, userId: string, role: 'member' | 'moderator'): Promise<CommunityMember> {
    const query = `
      UPDATE community_members 
      SET role = $3
      WHERE community_id = $1 AND user_id = $2
      RETURNING *
    `;
    const result = await this.db.query(query, [communityId, userId, role]);
    if (result.rows.length === 0) {
      throw new Error('Member not found');
    }
    return result.rows[0];
  }

  // ─── Posts ───────────────────────────────────────────────────────────

  async createPost(data: CreatePostDTO): Promise<CommunityPost> {
    const query = `
      INSERT INTO community_posts (community_id, thread_id, user_id, title, body)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [data.community_id, data.thread_id || null, data.user_id, data.title.trim(), data.body.trim()];
    const result = await this.db.query(query, values);

    // Increment thread post_count if thread_id is provided
    if (data.thread_id) {
      await this.db.query(
        'UPDATE community_threads SET post_count = post_count + 1, updated_at = NOW() WHERE thread_id = $1',
        [data.thread_id]
      );
    }

    return result.rows[0];
  }

  async findPostById(postId: string): Promise<CommunityPost | null> {
    const query = 'SELECT * FROM community_posts WHERE post_id = $1 AND is_active = true';
    const result = await this.db.query(query, [postId]);
    return result.rows[0] || null;
  }

  async findPostByIdWithDetails(postId: string, currentUserId?: string): Promise<CommunityPostWithDetails | null> {
    const query = `
      SELECT 
        p.*,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url
        ${currentUserId ? `, EXISTS(SELECT 1 FROM community_post_likes cpl WHERE cpl.post_id = p.post_id AND cpl.user_id = $2) AS is_liked_by_user` : ''}
      FROM community_posts p
      JOIN users u ON p.user_id = u.user_id
      WHERE p.post_id = $1 AND p.is_active = true
    `;
    const values = currentUserId ? [postId, currentUserId] : [postId];
    const result = await this.db.query(query, values);
    return result.rows[0] || null;
  }

  async getCommunityPosts(
    communityId: string,
    currentUserId: string,
    sort: 'trending' | 'new',
    limit: number,
    offset: number
  ): Promise<CommunityPostWithDetails[]> {
    const orderBy = sort === 'trending'
      ? 'ORDER BY (p.likes_count + p.comments_count * 2) DESC, p.created_at DESC'
      : 'ORDER BY p.created_at DESC';

    const query = `
      SELECT 
        p.*,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url,
        EXISTS(SELECT 1 FROM community_post_likes cpl WHERE cpl.post_id = p.post_id AND cpl.user_id = $2) AS is_liked_by_user
      FROM community_posts p
      JOIN users u ON p.user_id = u.user_id
      WHERE p.community_id = $1 AND p.is_active = true
      ${orderBy}
      LIMIT $3 OFFSET $4
    `;
    const result = await this.db.query(query, [communityId, currentUserId, limit, offset]);
    return result.rows;
  }

  async getThreadPosts(
    threadId: string,
    currentUserId: string,
    sort: 'trending' | 'new',
    limit: number,
    offset: number
  ): Promise<CommunityPostWithDetails[]> {
    const orderBy = sort === 'trending'
      ? 'ORDER BY (p.likes_count + p.comments_count * 2) DESC, p.created_at DESC'
      : 'ORDER BY p.created_at DESC';

    const query = `
      SELECT 
        p.*,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url,
        EXISTS(SELECT 1 FROM community_post_likes cpl WHERE cpl.post_id = p.post_id AND cpl.user_id = $2) AS is_liked_by_user
      FROM community_posts p
      JOIN users u ON p.user_id = u.user_id
      WHERE p.thread_id = $1 AND p.is_active = true
      ${orderBy}
      LIMIT $3 OFFSET $4
    `;
    const result = await this.db.query(query, [threadId, currentUserId, limit, offset]);
    return result.rows;
  }

  async deletePost(postId: string): Promise<void> {
    const post = await this.db.query('SELECT thread_id FROM community_posts WHERE post_id = $1', [postId]);
    await this.db.query(
      'UPDATE community_posts SET is_active = false, updated_at = NOW() WHERE post_id = $1',
      [postId]
    );
    if (post.rows[0]?.thread_id) {
      await this.db.query(
        'UPDATE community_threads SET post_count = GREATEST(post_count - 1, 0) WHERE thread_id = $1',
        [post.rows[0].thread_id]
      );
    }
  }

  // ─── Post Likes ──────────────────────────────────────────────────────

  async addPostLike(postId: string, userId: string): Promise<void> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      const result = await client.query(
        `INSERT INTO community_post_likes (post_id, user_id)
         VALUES ($1, $2)
         ON CONFLICT (post_id, user_id) DO NOTHING
         RETURNING *`,
        [postId, userId]
      );

      if (result.rows.length > 0) {
        await client.query(
          'UPDATE community_posts SET likes_count = likes_count + 1 WHERE post_id = $1',
          [postId]
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async removePostLike(postId: string, userId: string): Promise<void> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      const result = await client.query(
        'DELETE FROM community_post_likes WHERE post_id = $1 AND user_id = $2 RETURNING *',
        [postId, userId]
      );

      if (result.rows.length > 0) {
        await client.query(
          'UPDATE community_posts SET likes_count = GREATEST(likes_count - 1, 0) WHERE post_id = $1',
          [postId]
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // ─── Post Comments ───────────────────────────────────────────────────

  async addPostComment(postId: string, userId: string, commentText: string, parentCommentId?: string): Promise<PostComment> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      const result = await client.query(
        `INSERT INTO community_post_comments (post_id, user_id, comment_text, parent_comment_id)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [postId, userId, commentText.trim(), parentCommentId || null]
      );

      await client.query(
        'UPDATE community_posts SET comments_count = comments_count + 1 WHERE post_id = $1',
        [postId]
      );

      // If this is a reply, increment parent's replies_count
      if (parentCommentId) {
        await client.query(
          'UPDATE community_post_comments SET replies_count = replies_count + 1 WHERE comment_id = $1',
          [parentCommentId]
        );
      }

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getPostComments(postId: string, currentUserId: string, limit: number, offset: number): Promise<PostCommentWithUser[]> {
    const query = `
      SELECT 
        c.*,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url,
        EXISTS(
          SELECT 1 FROM community_comment_likes cl
          WHERE cl.comment_id = c.comment_id AND cl.user_id = $4
        ) AS is_liked_by_user
      FROM community_post_comments c
      JOIN users u ON c.user_id = u.user_id
      WHERE c.post_id = $1 AND c.parent_comment_id IS NULL
      ORDER BY c.likes_count DESC, c.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const result = await this.db.query(query, [postId, limit, offset, currentUserId]);
    return result.rows;
  }

  async getCommentReplies(commentId: string, currentUserId: string, limit: number, offset: number): Promise<PostCommentWithUser[]> {
    const query = `
      SELECT 
        c.*,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url,
        EXISTS(
          SELECT 1 FROM community_comment_likes cl
          WHERE cl.comment_id = c.comment_id AND cl.user_id = $4
        ) AS is_liked_by_user
      FROM community_post_comments c
      JOIN users u ON c.user_id = u.user_id
      WHERE c.parent_comment_id = $1
      ORDER BY c.created_at ASC
      LIMIT $2 OFFSET $3
    `;
    const result = await this.db.query(query, [commentId, limit, offset, currentUserId]);
    return result.rows;
  }

  async deletePostComment(commentId: string): Promise<void> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      const result = await client.query(
        'DELETE FROM community_post_comments WHERE comment_id = $1 RETURNING post_id',
        [commentId]
      );

      if (result.rows.length > 0) {
        await client.query(
          'UPDATE community_posts SET comments_count = GREATEST(comments_count - 1, 0) WHERE post_id = $1',
          [result.rows[0].post_id]
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getPostCommentById(commentId: string): Promise<PostComment | null> {
    const query = 'SELECT * FROM community_post_comments WHERE comment_id = $1';
    const result = await this.db.query(query, [commentId]);
    return result.rows[0] || null;
  }

  async addCommentLike(commentId: string, userId: string): Promise<void> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        'INSERT INTO community_comment_likes (comment_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [commentId, userId]
      );
      await client.query(
        'UPDATE community_post_comments SET likes_count = (SELECT COUNT(*) FROM community_comment_likes WHERE comment_id = $1) WHERE comment_id = $1',
        [commentId]
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async removeCommentLike(commentId: string, userId: string): Promise<void> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        'DELETE FROM community_comment_likes WHERE comment_id = $1 AND user_id = $2',
        [commentId, userId]
      );
      await client.query(
        'UPDATE community_post_comments SET likes_count = (SELECT COUNT(*) FROM community_comment_likes WHERE comment_id = $1) WHERE comment_id = $1',
        [commentId]
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // ─── Threads ─────────────────────────────────────────────────────────

  async createThread(data: CreateThreadDTO): Promise<CommunityThread> {
    const query = `
      INSERT INTO community_threads (community_id, title, description, chapter_number, is_chapter_thread, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      data.community_id,
      data.title.trim(),
      data.description?.trim() || null,
      data.chapter_number ?? null,
      data.is_chapter_thread ?? false,
      data.created_by,
    ];
    const result = await this.db.query(query, values);
    return result.rows[0];
  }

  async getThreadsByCommunity(communityId: string): Promise<CommunityThreadWithDetails[]> {
    const query = `
      SELECT 
        t.*,
        u.name AS creator_name,
        u.pen_name AS creator_pen_name,
        (SELECT MAX(p.created_at) FROM community_posts p WHERE p.thread_id = t.thread_id AND p.is_active = true) AS latest_post_at
      FROM community_threads t
      JOIN users u ON t.created_by = u.user_id
      WHERE t.community_id = $1 AND t.is_active = true
      ORDER BY t.is_chapter_thread DESC, t.chapter_number ASC NULLS LAST, t.created_at DESC
    `;
    const result = await this.db.query(query, [communityId]);
    return result.rows;
  }

  async findThreadById(threadId: string): Promise<CommunityThread | null> {
    const query = 'SELECT * FROM community_threads WHERE thread_id = $1 AND is_active = true';
    const result = await this.db.query(query, [threadId]);
    return result.rows[0] || null;
  }

  async deleteThread(threadId: string): Promise<void> {
    await this.db.query(
      'UPDATE community_threads SET is_active = false, updated_at = NOW() WHERE thread_id = $1',
      [threadId]
    );
  }

  // ─── Community Update ─────────────────────────────────────────────────

  async updateCommunity(communityId: string, data: UpdateCommunityDTO): Promise<Community> {
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${idx++}`);
      values.push(data.name);
    }
    if (data.description !== undefined) {
      fields.push(`description = $${idx++}`);
      values.push(data.description);
    }
    if (data.is_private !== undefined) {
      fields.push(`is_private = $${idx++}`);
      values.push(data.is_private);
    }
    if (data.approval_required !== undefined) {
      fields.push(`approval_required = $${idx++}`);
      values.push(data.approval_required);
    }

    if (fields.length === 0) {
      const current = await this.findById(communityId);
      return current!;
    }

    fields.push(`updated_at = NOW()`);
    values.push(communityId);

    const query = `UPDATE communities SET ${fields.join(', ')} WHERE community_id = $${idx} RETURNING *`;
    const result = await this.db.query(query, values);
    return result.rows[0];
  }

  // ─── Post Reports ─────────────────────────────────────────────────────

  async reportPost(postId: string, communityId: string, reportedBy: string, reason: string, description?: string): Promise<PostReport> {
    const query = `
      INSERT INTO community_post_reports (post_id, community_id, reported_by, reason, description)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const result = await this.db.query(query, [postId, communityId, reportedBy, reason, description || null]);
    return result.rows[0];
  }

  async getReportedPosts(communityId: string, status: string = 'pending'): Promise<PostReportWithDetails[]> {
    const query = `
      SELECT r.*,
             ru.name AS reporter_name, ru.pen_name AS reporter_pen_name,
             p.title AS post_title, p.body AS post_body,
             pu.name AS post_author_name, pu.pen_name AS post_author_pen_name
      FROM community_post_reports r
      JOIN users ru ON ru.user_id = r.reported_by
      JOIN community_posts p ON p.post_id = r.post_id
      JOIN users pu ON pu.user_id = p.user_id
      WHERE r.community_id = $1 AND r.status = $2
      ORDER BY r.created_at DESC
    `;
    const result = await this.db.query(query, [communityId, status]);
    return result.rows;
  }

  async updateReportStatus(reportId: string, status: string, reviewedBy: string): Promise<void> {
    await this.db.query(
      'UPDATE community_post_reports SET status = $1, reviewed_by = $2, updated_at = NOW() WHERE report_id = $3',
      [status, reviewedBy, reportId]
    );
  }
}
