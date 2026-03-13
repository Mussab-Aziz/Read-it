import { IMessageRepository } from '../domain/IMessageRepository';
import { Message, ConversationDetails } from '../domain/Message';
import pool from '../../../shared/database/config';

export class MessageRepository implements IMessageRepository {
  
  async getOrCreateConversation(user1Id: string, user2Id: string): Promise<string> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Check if conversation already exists between these two users
      const findQuery = `
        SELECT c.conversation_id 
        FROM conversations c
        JOIN conversation_participants cp1 ON c.conversation_id = cp1.conversation_id
        JOIN conversation_participants cp2 ON c.conversation_id = cp2.conversation_id
        WHERE cp1.user_id = $1 AND cp2.user_id = $2
      `;
      
      const res = await client.query(findQuery, [user1Id, user2Id]);
      
      if (res.rows.length > 0) {
        await client.query('COMMIT');
        return res.rows[0].conversation_id;
      }
      
      // Create new conversation
      const insertConvQuery = `
        INSERT INTO conversations (created_at, updated_at) 
        VALUES (NOW(), NOW()) RETURNING conversation_id
      `;
      const convRes = await client.query(insertConvQuery);
      const newConversationId = convRes.rows[0].conversation_id;
      
      // Add participants
      const insertParticipantsQuery = `
        INSERT INTO conversation_participants (conversation_id, user_id) 
        VALUES ($1, $2), ($1, $3)
      `;
      await client.query(insertParticipantsQuery, [newConversationId, user1Id, user2Id]);
      
      await client.query('COMMIT');
      return newConversationId;
      
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  async getUserConversations(userId: string): Promise<ConversationDetails[]> {
    const query = `
      SELECT 
        c.conversation_id,
        u.user_id as participant_id,
        u.name as participant_name,
        u.profile_image_url as participant_avatar,
        m.content as last_message,
        m.created_at as last_message_time,
        (
          SELECT COUNT(*) 
          FROM messages unread 
          WHERE unread.conversation_id = c.conversation_id 
          AND unread.sender_id != $1 
          AND unread.is_read = FALSE
        )::int as unread_count
      FROM conversations c
      JOIN conversation_participants cp ON c.conversation_id = cp.conversation_id
      JOIN users u ON cp.user_id = u.user_id
      LEFT JOIN LATERAL (
        SELECT content, created_at
        FROM messages m2
        WHERE m2.conversation_id = c.conversation_id
        ORDER BY m2.created_at DESC
        LIMIT 1
      ) m ON true
      WHERE c.conversation_id IN (
        SELECT conversation_id 
        FROM conversation_participants 
        WHERE user_id = $1
      )
      AND u.user_id != $1
      ORDER BY COALESCE(m.created_at, c.updated_at) DESC
    `;
    
    const res = await pool.query(query, [userId]);
    return res.rows;
  }

  async getMessages(conversationId: string, limit: number = 50, offset: number = 0): Promise<Message[]> {
    const query = `
      SELECT * FROM messages 
      WHERE conversation_id = $1 
      ORDER BY created_at ASC
      LIMIT $2 OFFSET $3
    `;
    const res = await pool.query(query, [conversationId, limit, offset]);
    return res.rows;
  }

  async sendMessage(conversationId: string, senderId: string, content: string): Promise<Message> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Get the recipient (other participant in conversation)
      const participantsQuery = `
        SELECT user_id FROM conversation_participants 
        WHERE conversation_id = $1 AND user_id != $2
      `;
      const participantsRes = await client.query(participantsQuery, [conversationId, senderId]);
      const recipientId = participantsRes.rows[0]?.user_id;

      if (!recipientId) {
        throw new Error('Recipient not found in conversation');
      }

      // Send the message
      const messageQuery = `
        INSERT INTO messages (conversation_id, sender_id, content, is_read, created_at)
        VALUES ($1, $2, $3, FALSE, NOW())
        RETURNING *
      `;
      const msgRes = await client.query(messageQuery, [conversationId, senderId, content]);
      
      // Check if this is the first message from this sender to this recipient
      const messageCountQuery = `
        SELECT COUNT(*) as count FROM messages 
        WHERE conversation_id = $1 AND sender_id = $2
      `;
      const countRes = await client.query(messageCountQuery, [conversationId, senderId]);
      
      // If this is the first message, create a message request for the recipient
      if (countRes.rows[0].count === 1) {
        const requestQuery = `
          INSERT INTO message_requests (conversation_id, sender_id, recipient_id, status)
          VALUES ($1, $2, $3, 'pending')
          ON CONFLICT (conversation_id, recipient_id) DO NOTHING
        `;
        await client.query(requestQuery, [conversationId, senderId, recipientId]);
      }
      
      const updateConvQuery = `
        UPDATE conversations 
        SET updated_at = NOW() 
        WHERE conversation_id = $1
      `;
      await client.query(updateConvQuery, [conversationId]);
      
      await client.query('COMMIT');
      return msgRes.rows[0];
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  async markAsRead(conversationId: string, userId: string): Promise<void> {
    const query = `
      UPDATE messages 
      SET is_read = TRUE 
      WHERE conversation_id = $1 AND sender_id != $2 AND is_read = FALSE
    `;
    await pool.query(query, [conversationId, userId]);
  }

  async searchUsers(searchQuery: string, currentUserId: string): Promise<Array<{user_id: string, name: string, profile_image_url: string}>> {
    const query = `
      SELECT user_id, name, profile_image_url
      FROM users 
      WHERE name ILIKE $1 AND user_id != $2 AND is_active = TRUE
      LIMIT 20
    `;
    const res = await pool.query(query, [`%${searchQuery}%`, currentUserId]);
    return res.rows;
  }

  async getSuggestedUsers(userId: string): Promise<Array<{user_id: string, name: string, profile_image_url: string}>> {
    const query = `
      SELECT DISTINCT u.user_id, u.name, u.profile_image_url
      FROM users u
      WHERE u.user_id != $1
      AND u.is_active = TRUE
      ORDER BY u.name
      LIMIT 50
    `;
    const res = await pool.query(query, [userId]);
    return res.rows;
  }

  async getMessageRequests(userId: string): Promise<Array<{
    request_id: string;
    conversation_id: string;
    sender_id: string;
    sender_name: string;
    sender_avatar: string;
    first_message: string;
    created_at: string;
  }>> {
    const query = `
      SELECT 
        mr.request_id,
        mr.conversation_id,
        mr.sender_id,
        u.name as sender_name,
        u.profile_image_url as sender_avatar,
        m.content as first_message,
        mr.created_at
      FROM message_requests mr
      JOIN users u ON mr.sender_id = u.user_id
      LEFT JOIN LATERAL (
        SELECT content
        FROM messages m2
        WHERE m2.conversation_id = mr.conversation_id
        AND m2.sender_id = mr.sender_id
        ORDER BY m2.created_at ASC
        LIMIT 1
      ) m ON true
      WHERE mr.recipient_id = $1 AND mr.status = 'pending'
      ORDER BY mr.created_at DESC
    `;
    const res = await pool.query(query, [userId]);
    return res.rows;
  }

  async acceptMessageRequest(requestId: string): Promise<void> {
    const query = `
      UPDATE message_requests 
      SET status = 'accepted', updated_at = NOW()
      WHERE request_id = $1
    `;
    await pool.query(query, [requestId]);
  }

  async rejectMessageRequest(requestId: string): Promise<void> {
    const query = `
      UPDATE message_requests 
      SET status = 'rejected', updated_at = NOW()
      WHERE request_id = $1
    `;
    await pool.query(query, [requestId]);
  }
}
