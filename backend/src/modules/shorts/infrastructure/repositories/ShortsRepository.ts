import { Pool } from 'pg';
import { IShortsRepository } from '../../domain/repositories/IShortsRepository';
import { Short, ShortWithDetails, CreateShortDTO, ShortComment, ShortCommentWithUser } from '../../domain/entities/Short';
import pool from '../../../../shared/database/config';

/**
 * Ranking Algorithm Constants
 * 
 * The ranking score is computed as:
 *   score = (W_like * likes) + (W_comment * comments) + (W_share * shares) + tagBonus - timePenalty
 * 
 * Where:
 *   W_like    = 1.0   (each like contributes 1 point)
 *   W_comment = 2.0   (comments show deeper engagement)
 *   W_share   = 3.0   (shares are the highest-value interaction)
 *   tagBonus  = 0.5 per matching tag between the viewer's interest tags and the short's tags
 *   timePenalty = age_in_hours / DECAY_HOURS (content decays over time)
 *   DECAY_HOURS = 72  (score loses ~1 point every 72 hours)
 * 
 * See RANKING_ALGORITHM.md for full details.
 */
const WEIGHT_LIKE = 1.0;
const WEIGHT_COMMENT = 2.0;
const WEIGHT_SHARE = 3.0;
const DECAY_HOURS = 72;

export class ShortsRepository implements IShortsRepository {
  private db: Pool;

  constructor() {
    this.db = pool;
  }

  async create(shortData: CreateShortDTO): Promise<Short> {
    const query = `
      INSERT INTO shorts (user_id, book_id, custom_book_title, quote_text)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [
      shortData.user_id,
      shortData.book_id || null,
      shortData.custom_book_title || null,
      shortData.quote_text,
    ];
    const result = await this.db.query(query, values);
    const short = result.rows[0];

    if (shortData.tags && shortData.tags.length > 0) {
      await this.addTags(short.short_id, shortData.tags.slice(0, 5));
    }

    return short;
  }

  async findById(shortId: string): Promise<Short | null> {
    const query = 'SELECT * FROM shorts WHERE short_id = $1';
    const result = await this.db.query(query, [shortId]);
    return result.rows[0] || null;
  }

  async findByIdWithDetails(shortId: string, currentUserId?: string): Promise<ShortWithDetails | null> {
    const query = `
      SELECT 
        s.*,
        COALESCE(b.title, s.custom_book_title) AS book_title,
        b.author_name AS book_author_name,
        b.cover_image_url AS book_cover_image_url,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url,
        COALESCE(
          (SELECT json_agg(st.tag_name) FROM short_tags st WHERE st.short_id = s.short_id),
          '[]'::json
        ) AS tags
        ${currentUserId ? `, EXISTS(SELECT 1 FROM short_likes sl WHERE sl.short_id = s.short_id AND sl.user_id = $2) AS is_liked_by_user` : ''}
      FROM shorts s
      LEFT JOIN books b ON s.book_id = b.book_id
      JOIN users u ON s.user_id = u.user_id
      WHERE s.short_id = $1 AND s.is_active = true
    `;

    const values = currentUserId ? [shortId, currentUserId] : [shortId];
    const result = await this.db.query(query, values);

    if (!result.rows[0]) return null;

    const row = result.rows[0];
    return {
      ...row,
      tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
    };
  }

  async findByUserId(userId: string): Promise<ShortWithDetails[]> {
    const query = `
      SELECT 
        s.*,
        COALESCE(b.title, s.custom_book_title) AS book_title,
        b.author_name AS book_author_name,
        b.cover_image_url AS book_cover_image_url,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url,
        COALESCE(
          (SELECT json_agg(st.tag_name) FROM short_tags st WHERE st.short_id = s.short_id),
          '[]'::json
        ) AS tags
      FROM shorts s
      LEFT JOIN books b ON s.book_id = b.book_id
      JOIN users u ON s.user_id = u.user_id
      WHERE s.user_id = $1 AND s.is_active = true
      ORDER BY s.created_at DESC
    `;
    const result = await this.db.query(query, [userId]);
    return result.rows.map(row => ({
      ...row,
      tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
    }));
  }

  async update(shortId: string, updateData: { quote_text?: string; custom_book_title?: string }): Promise<Short> {
    const updates: string[] = [];
    const values: any[] = [shortId];
    let paramCount = 1;

    if (updateData.quote_text !== undefined) {
      paramCount++;
      updates.push(`quote_text = $${paramCount}`);
      values.push(updateData.quote_text);
    }

    if (updateData.custom_book_title !== undefined) {
      paramCount++;
      updates.push(`custom_book_title = $${paramCount}`);
      values.push(updateData.custom_book_title);
    }

    if (updates.length === 0) {
      // No updates provided, return the existing short
      const result = await this.db.query('SELECT * FROM shorts WHERE short_id = $1', [shortId]);
      return result.rows[0];
    }

    updates.push('updated_at = NOW()');
    const query = `UPDATE shorts SET ${updates.join(', ')} WHERE short_id = $1 RETURNING *`;
    const result = await this.db.query(query, values);
    return result.rows[0];
  }

  async delete(shortId: string): Promise<void> {
    await this.db.query('UPDATE shorts SET is_active = false, updated_at = NOW() WHERE short_id = $1', [shortId]);
  }

  async addTags(shortId: string, tags: string[]): Promise<void> {
    const query = `
      INSERT INTO short_tags (short_id, tag_name)
      VALUES ($1, $2)
      ON CONFLICT DO NOTHING
    `;
    for (const tag of tags.slice(0, 5)) {
      const cleanTag = tag.replace(/^#/, '').trim().toLowerCase();
      if (cleanTag.length > 0) {
        await this.db.query(query, [shortId, cleanTag]);
      }
    }
  }

  async getTagsByShortId(shortId: string): Promise<string[]> {
    const result = await this.db.query(
      'SELECT tag_name FROM short_tags WHERE short_id = $1',
      [shortId]
    );
    return result.rows.map(r => r.tag_name);
  }

  // ─── Likes ───────────────────────────────────────────────────────────

  async addLike(shortId: string, userId: string): Promise<void> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        'INSERT INTO short_likes (short_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [shortId, userId]
      );
      await client.query(
        'UPDATE shorts SET likes_count = (SELECT COUNT(*) FROM short_likes WHERE short_id = $1), updated_at = NOW() WHERE short_id = $1',
        [shortId]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    await this.updateRankingScore(shortId);
  }

  async removeLike(shortId: string, userId: string): Promise<void> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        'DELETE FROM short_likes WHERE short_id = $1 AND user_id = $2',
        [shortId, userId]
      );
      await client.query(
        'UPDATE shorts SET likes_count = (SELECT COUNT(*) FROM short_likes WHERE short_id = $1), updated_at = NOW() WHERE short_id = $1',
        [shortId]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    await this.updateRankingScore(shortId);
  }

  async isLikedByUser(shortId: string, userId: string): Promise<boolean> {
    const result = await this.db.query(
      'SELECT 1 FROM short_likes WHERE short_id = $1 AND user_id = $2',
      [shortId, userId]
    );
    return result.rows.length > 0;
  }

  // ─── Comments ────────────────────────────────────────────────────────

  async addComment(shortId: string, userId: string, commentText: string): Promise<ShortComment> {
    const client = await this.db.connect();
    let comment: ShortComment;
    try {
      await client.query('BEGIN');
      const result = await client.query(
        'INSERT INTO short_comments (short_id, user_id, comment_text) VALUES ($1, $2, $3) RETURNING *',
        [shortId, userId, commentText]
      );
      comment = result.rows[0];
      await client.query(
        'UPDATE shorts SET comments_count = (SELECT COUNT(*) FROM short_comments WHERE short_id = $1), updated_at = NOW() WHERE short_id = $1',
        [shortId]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    await this.updateRankingScore(shortId);
    return comment;
  }

  async deleteComment(commentId: string): Promise<void> {
    const comment = await this.getCommentById(commentId);
    if (!comment) return;

    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM short_comments WHERE comment_id = $1', [commentId]);
      await client.query(
        'UPDATE shorts SET comments_count = (SELECT COUNT(*) FROM short_comments WHERE short_id = $1), updated_at = NOW() WHERE short_id = $1',
        [comment.short_id]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    await this.updateRankingScore(comment.short_id);
  }

  async getComments(shortId: string, limit = 20, offset = 0): Promise<ShortCommentWithUser[]> {
    const query = `
      SELECT 
        sc.*,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url
      FROM short_comments sc
      JOIN users u ON sc.user_id = u.user_id
      WHERE sc.short_id = $1
      ORDER BY sc.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const result = await this.db.query(query, [shortId, limit, offset]);
    return result.rows;
  }

  async getCommentById(commentId: string): Promise<ShortComment | null> {
    const result = await this.db.query(
      'SELECT * FROM short_comments WHERE comment_id = $1',
      [commentId]
    );
    return result.rows[0] || null;
  }

  // ─── Shares ──────────────────────────────────────────────────────────

  async recordShare(shortId: string, userId: string): Promise<void> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        'INSERT INTO short_shares (short_id, user_id) VALUES ($1, $2)',
        [shortId, userId]
      );
      await client.query(
        'UPDATE shorts SET shares_count = (SELECT COUNT(*) FROM short_shares WHERE short_id = $1), updated_at = NOW() WHERE short_id = $1',
        [shortId]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    await this.updateRankingScore(shortId);
  }

  // ─── Ranking ─────────────────────────────────────────────────────────

  /**
   * Updates the ranking score for a single short.
   * 
   * Formula:
   *   score = (W_like * likes) + (W_comment * comments) + (W_share * shares) - (age_hours / DECAY_HOURS)
   * 
   * Tag-based personalization is applied at query time in getRankedFeed.
   */
  async updateRankingScore(shortId: string): Promise<void> {
    const query = `
      UPDATE shorts SET
        ranking_score = (
          ($1::float * likes_count) +
          ($2::float * comments_count) +
          ($3::float * shares_count) -
          (EXTRACT(EPOCH FROM (NOW() - created_at)) / 3600.0 / $4::float)
        ),
        updated_at = NOW()
      WHERE short_id = $5
    `;
    await this.db.query(query, [WEIGHT_LIKE, WEIGHT_COMMENT, WEIGHT_SHARE, DECAY_HOURS, shortId]);
  }

  async recalculateAllRankingScores(): Promise<void> {
    const query = `
      UPDATE shorts SET
        ranking_score = (
          ($1::float * likes_count) +
          ($2::float * comments_count) +
          ($3::float * shares_count) -
          (EXTRACT(EPOCH FROM (NOW() - created_at)) / 3600.0 / $4::float)
        ),
        updated_at = NOW()
      WHERE is_active = true
    `;
    await this.db.query(query, [WEIGHT_LIKE, WEIGHT_COMMENT, WEIGHT_SHARE, DECAY_HOURS]);
  }

  // ─── Feed ────────────────────────────────────────────────────────────

  /**
   * Checks if a user has any interaction history (likes) to determine
   * whether to serve a cold-start (discovery) or personalized feed.
   */
  private async hasInteractionHistory(userId: string): Promise<boolean> {
    const result = await this.db.query(
      'SELECT 1 FROM short_likes WHERE user_id = $1 LIMIT 1',
      [userId]
    );
    return result.rows.length > 0;
  }

  /**
   * Cold-start / Discovery feed for new users with no interaction history.
   * 
   * Shows ALL active shorts in a randomized order with a slight boost for
   * recent and popular content. This lets users discover content organically
   * and start building a preference profile through likes.
   * 
   * Like Instagram's initial feed: random, diverse, discovery-first.
   */
  private async getDiscoveryFeed(currentUserId: string, limit: number, offset: number): Promise<ShortWithDetails[]> {
    console.log(`\x1b[36m[Shorts Feed]\x1b[0m Discovery mode for user=${currentUserId}`);
    const query = `
      SELECT 
        s.*,
        COALESCE(b.title, s.custom_book_title) AS book_title,
        b.author_name AS book_author_name,
        b.cover_image_url AS book_cover_image_url,
        u.name AS user_name,
        u.pen_name AS user_pen_name,
        u.profile_image_url AS user_profile_image_url,
        COALESCE(
          (SELECT json_agg(st.tag_name) FROM short_tags st WHERE st.short_id = s.short_id),
          '[]'::json
        ) AS tags,
        EXISTS(
          SELECT 1 FROM short_likes sl WHERE sl.short_id = s.short_id AND sl.user_id = $1
        ) AS is_liked_by_user,
        -- Discovery score: mild engagement boost + strong randomness
        -- This keeps the feed fresh and unpredictable for new users
        (
          (0.3 * (s.likes_count + s.comments_count * 2 + s.shares_count * 3)) +
          (0.7 * random())
        ) AS final_score
      FROM shorts s
      LEFT JOIN books b ON s.book_id = b.book_id
      JOIN users u ON s.user_id = u.user_id
      WHERE s.is_active = true
      ORDER BY final_score DESC, s.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await this.db.query(query, [currentUserId, limit, offset]);
    console.log(`\x1b[36m[Shorts Feed]\x1b[0m Discovery query returned ${result.rows.length} rows`);
    return result.rows.map(row => ({
      ...row,
      tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
    }));
  }

  /**
   * Personalized feed for users who have interaction history (likes).
   * 
   * Returns shorts ranked by:
   *  1. Base ranking_score (engagement + time decay)
   *  2. Tag affinity bonus: +0.5 per matching tag with viewer's interests
   *  3. Library bonus: +2.0 if the short's book is in the viewer's library
   *  4. 20% discovery mix: random factor injected so users still discover new content
   * 
   * Like Instagram's mature feed: personalized, but with exploration sprinkled in.
   */
  private async getPersonalizedFeed(currentUserId: string, limit: number, offset: number): Promise<ShortWithDetails[]> {
    console.log(`\x1b[35m[Shorts Feed]\x1b[0m Personalized mode for user=${currentUserId}`);
    const query = `
      WITH user_interest_tags AS (
        -- Gather tags from shorts the user has liked
        SELECT DISTINCT st.tag_name
        FROM short_tags st
        WHERE st.short_id IN (
          SELECT sl.short_id FROM short_likes sl WHERE sl.user_id = $1
        )
      ),
      user_library_books AS (
        -- Books the user has in their library (purchased/free/gifted)
        SELECT book_id FROM user_library WHERE user_id = $1
      ),
      scored_shorts AS (
        SELECT 
          s.*,
          COALESCE(b.title, s.custom_book_title) AS book_title,
          b.author_name AS book_author_name,
          b.cover_image_url AS book_cover_image_url,
          u.name AS user_name,
          u.pen_name AS user_pen_name,
          u.profile_image_url AS user_profile_image_url,
          COALESCE(
            (SELECT json_agg(st.tag_name) FROM short_tags st WHERE st.short_id = s.short_id),
            '[]'::json
          ) AS tags,
          EXISTS(
            SELECT 1 FROM short_likes sl WHERE sl.short_id = s.short_id AND sl.user_id = $1
          ) AS is_liked_by_user,
          -- Personalized score: engagement + tag affinity + library bonus + discovery randomness
          (
            -- 60% weight: engagement-based ranking score
            0.6 * s.ranking_score
            -- 20% weight: tag affinity (0.5 per matching tag)  
            + 0.2 * COALESCE(
              (SELECT COUNT(*) * 0.5 
               FROM short_tags st2 
               JOIN user_interest_tags uit ON st2.tag_name = uit.tag_name 
               WHERE st2.short_id = s.short_id),
              0
            )
            -- Library bonus: boost shorts from books the user owns
            + CASE WHEN s.book_id IN (SELECT book_id FROM user_library_books) THEN 2.0 ELSE 0 END
            -- 20% weight: random factor for discovery / serendipity
            + 0.2 * random() * 10
          ) AS final_score
        FROM shorts s
        LEFT JOIN books b ON s.book_id = b.book_id
        JOIN users u ON s.user_id = u.user_id
        WHERE s.is_active = true
      )
      SELECT * FROM scored_shorts
      ORDER BY final_score DESC, created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await this.db.query(query, [currentUserId, limit, offset]);
    console.log(`\x1b[35m[Shorts Feed]\x1b[0m Personalized query returned ${result.rows.length} rows`);
    return result.rows.map(row => ({
      ...row,
      tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
    }));
  }

  /**
   * Main feed entry point. Detects whether the user is a cold-start user
   * or has interaction history, and delegates to the appropriate feed strategy.
   * 
   * - Cold-start (no likes): Random discovery feed → user sees diverse shorts
   * - Warm (has likes): Personalized feed → engagement + tag affinity + library + discovery mix
   */
  async getRankedFeed(currentUserId: string, limit = 10, offset = 0): Promise<ShortWithDetails[]> {
    const hasHistory = await this.hasInteractionHistory(currentUserId);

    if (hasHistory) {
      return this.getPersonalizedFeed(currentUserId, limit, offset);
    }

    return this.getDiscoveryFeed(currentUserId, limit, offset);
  }
}
