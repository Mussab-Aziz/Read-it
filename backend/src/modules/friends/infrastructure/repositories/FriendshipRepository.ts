import pool from '../../../../shared/database/config';
import { IFriendshipRepository } from '../../domain/repositories/IFriendshipRepository';
import { Friendship, FriendWithUser, UserSearchResult } from '../../domain/entities/Friendship';

export class FriendshipRepository implements IFriendshipRepository {
  async sendRequest(requesterId: string, addresseeId: string): Promise<Friendship> {
    const result = await pool.query(
      `INSERT INTO friendships (requester_id, addressee_id, status)
       VALUES ($1, $2, 'pending')
       ON CONFLICT (requester_id, addressee_id) DO UPDATE SET status = 'pending', updated_at = NOW()
       RETURNING *`,
      [requesterId, addresseeId]
    );
    return result.rows[0];
  }

  async acceptRequest(friendshipId: string, userId: string): Promise<void> {
    await pool.query(
      `UPDATE friendships SET status = 'accepted', updated_at = NOW()
       WHERE friendship_id = $1 AND addressee_id = $2 AND status = 'pending'`,
      [friendshipId, userId]
    );
  }

  async rejectRequest(friendshipId: string, userId: string): Promise<void> {
    await pool.query(
      `UPDATE friendships SET status = 'rejected', updated_at = NOW()
       WHERE friendship_id = $1 AND addressee_id = $2 AND status = 'pending'`,
      [friendshipId, userId]
    );
  }

  async removeFriend(friendshipId: string, userId: string): Promise<void> {
    await pool.query(
      `DELETE FROM friendships
       WHERE friendship_id = $1 AND (requester_id = $2 OR addressee_id = $2)`,
      [friendshipId, userId]
    );
  }

  async getFriends(userId: string): Promise<FriendWithUser[]> {
    const result = await pool.query(
      `SELECT
         f.friendship_id,
         f.status,
         CASE WHEN f.requester_id = $1 THEN TRUE ELSE FALSE END AS is_requester,
         CASE WHEN f.requester_id = $1 THEN f.addressee_id ELSE f.requester_id END AS user_id,
         CASE WHEN f.requester_id = $1 THEN u2.name ELSE u1.name END AS name,
         CASE WHEN f.requester_id = $1 THEN u2.profile_image_url ELSE u1.profile_image_url END AS profile_image_url
       FROM friendships f
       JOIN users u1 ON u1.user_id = f.requester_id
       JOIN users u2 ON u2.user_id = f.addressee_id
       WHERE (f.requester_id = $1 OR f.addressee_id = $1) AND f.status = 'accepted'
       ORDER BY name ASC`,
      [userId]
    );
    return result.rows;
  }

  async getPendingRequests(userId: string): Promise<FriendWithUser[]> {
    const result = await pool.query(
      `SELECT
         f.friendship_id,
         f.status,
         FALSE AS is_requester,
         f.requester_id AS user_id,
         u.name,
         u.profile_image_url
       FROM friendships f
       JOIN users u ON u.user_id = f.requester_id
       WHERE f.addressee_id = $1 AND f.status = 'pending'
       ORDER BY f.created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  async getSentRequests(userId: string): Promise<FriendWithUser[]> {
    const result = await pool.query(
      `SELECT
         f.friendship_id,
         f.status,
         TRUE AS is_requester,
         f.addressee_id AS user_id,
         u.name,
         u.profile_image_url
       FROM friendships f
       JOIN users u ON u.user_id = f.addressee_id
       WHERE f.requester_id = $1 AND f.status = 'pending'
       ORDER BY f.created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  async searchUsers(query: string, currentUserId: string): Promise<UserSearchResult[]> {
    const result = await pool.query(
      `SELECT
         u.user_id,
         u.name,
         u.profile_image_url,
         f.status AS friendship_status,
         f.friendship_id,
         CASE WHEN f.requester_id = $2 THEN TRUE WHEN f.requester_id IS NOT NULL THEN FALSE ELSE NULL END AS is_requester
       FROM users u
       LEFT JOIN friendships f ON (
         (f.requester_id = $2 AND f.addressee_id = u.user_id)
         OR (f.addressee_id = $2 AND f.requester_id = u.user_id)
       )
       WHERE u.user_id != $2
         AND u.is_active = TRUE
         AND u.name ILIKE $1
       ORDER BY u.name ASC
       LIMIT 20`,
      [`%${query}%`, currentUserId]
    );
    return result.rows;
  }

  async getFriendshipStatus(userId1: string, userId2: string): Promise<Friendship | null> {
    const result = await pool.query(
      `SELECT * FROM friendships
       WHERE (requester_id = $1 AND addressee_id = $2)
          OR (requester_id = $2 AND addressee_id = $1)
       LIMIT 1`,
      [userId1, userId2]
    );
    return result.rows[0] || null;
  }
}
