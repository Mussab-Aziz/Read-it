import { Pool, QueryResult } from 'pg';
import {
  CoReadingSession,
  CoReadingSessionWithDetails,
  CoReadingParticipant,
  CoReadingParticipantWithUser,
  CoReadingProgress,
  CoReadingNote,
  CoReadingNoteWithUser,
  CoReadingInvitation,
  CoReadingInvitationWithDetails,
  CreateSessionDTO,
  UpdateSessionStatusDTO,
  UpdateParticipantLocationDTO,
  CreateNoteDTO,
} from '../../domain/entities/CoReadingSession';
import { ICoReadingRepository } from '../../domain/repositories/ICoReadingRepository';
import pool from '../../../../shared/database/config';

export class CoReadingRepository implements ICoReadingRepository {
  private pool: Pool;

  constructor() {
    this.pool = pool;
  }

  async createSession(data: CreateSessionDTO): Promise<CoReadingSession> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Create session
      const sessionResult = await client.query<CoReadingSession>(
        `INSERT INTO co_reading_sessions (session_name, book_id, creator_id, total_participants)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [data.session_name, data.book_id, data.creator_id, data.participant_ids.length + 1]
      );

      const session = sessionResult.rows[0];

      // Add creator as participant
      await client.query(
        `INSERT INTO co_reading_participants (session_id, user_id, is_online)
         VALUES ($1, $2, true)`,
        [session.session_id, data.creator_id]
      );

      // Add other participants
      if (data.participant_ids.length > 0) {
        const participantValues = data.participant_ids.map((user_id, index) => 
          `($1, $${index + 2}, false)`
        ).join(', ');
        
        await client.query(
          `INSERT INTO co_reading_participants (session_id, user_id, is_online)
           VALUES ${participantValues}`,
          [session.session_id, ...data.participant_ids]
        );
      }

      await client.query('COMMIT');
      return session;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getSessionById(session_id: string): Promise<CoReadingSessionWithDetails | null> {
    const result = await this.pool.query<CoReadingSessionWithDetails>(
      `SELECT 
        s.*,
        b.title as book_title,
        b.author_name as book_author_name,
        b.cover_image_url as book_cover_image_url,
        u.name as creator_name,
        u.profile_image_url as creator_profile_image_url
       FROM co_reading_sessions s
       LEFT JOIN books b ON s.book_id = b.book_id
       JOIN users u ON s.creator_id = u.user_id
       WHERE s.session_id = $1`,
      [session_id]
    );

    return result.rows[0] || null;
  }

  async getUserActiveSessions(user_id: string): Promise<CoReadingSessionWithDetails[]> {
    const result = await this.pool.query<CoReadingSessionWithDetails>(
      `SELECT 
        s.*,
        b.title as book_title,
        b.author_name as book_author_name,
        b.cover_image_url as book_cover_image_url,
        u.name as creator_name,
        u.profile_image_url as creator_profile_image_url
       FROM co_reading_sessions s
       JOIN co_reading_participants p ON s.session_id = p.session_id
       LEFT JOIN books b ON s.book_id = b.book_id
       JOIN users u ON s.creator_id = u.user_id
       WHERE p.user_id = $1 
         AND s.status IN ('active', 'paused')
         AND p.left_at IS NULL
       ORDER BY s.updated_at DESC`,
      [user_id]
    );

    return result.rows;
  }

  async getUserCompletedSessions(user_id: string): Promise<CoReadingSessionWithDetails[]> {
    const result = await this.pool.query<CoReadingSessionWithDetails>(
      `SELECT 
        s.*,
        b.title as book_title,
        b.author_name as book_author_name,
        b.cover_image_url as book_cover_image_url,
        u.name as creator_name,
        u.profile_image_url as creator_profile_image_url
       FROM co_reading_sessions s
       JOIN co_reading_participants p ON s.session_id = p.session_id
       LEFT JOIN books b ON s.book_id = b.book_id
       JOIN users u ON s.creator_id = u.user_id
       WHERE p.user_id = $1 
         AND s.status = 'completed'
       ORDER BY s.completed_at DESC`,
      [user_id]
    );

    return result.rows;
  }

  async updateSessionStatus(data: UpdateSessionStatusDTO): Promise<void> {
    const completed_at = data.status === 'completed' ? new Date() : null;
    
    await this.pool.query(
      `UPDATE co_reading_sessions 
       SET status = $1, 
           updated_at = NOW(),
           completed_at = $2
       WHERE session_id = $3`,
      [data.status, completed_at, data.session_id]
    );
  }

  async deleteSession(session_id: string): Promise<void> {
    await this.pool.query(
      'DELETE FROM co_reading_sessions WHERE session_id = $1',
      [session_id]
    );
  }

  async addParticipants(session_id: string, user_ids: string[]): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const participantValues = user_ids.map((_, index) => 
        `($1, $${index + 2}, false)`
      ).join(', ');
      
      await client.query(
        `INSERT INTO co_reading_participants (session_id, user_id, is_online)
         VALUES ${participantValues}
         ON CONFLICT (session_id, user_id) DO NOTHING`,
        [session_id, ...user_ids]
      );

      // Update total participants count
      await client.query(
        `UPDATE co_reading_sessions 
         SET total_participants = (
           SELECT COUNT(*) FROM co_reading_participants 
           WHERE session_id = $1 AND left_at IS NULL
         )
         WHERE session_id = $1`,
        [session_id]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async removeParticipant(session_id: string, user_id: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      await client.query(
        `UPDATE co_reading_participants 
         SET left_at = NOW(), is_online = false
         WHERE session_id = $1 AND user_id = $2`,
        [session_id, user_id]
      );

      // Update total participants count
      await client.query(
        `UPDATE co_reading_sessions 
         SET total_participants = (
           SELECT COUNT(*) FROM co_reading_participants 
           WHERE session_id = $1 AND left_at IS NULL
         )
         WHERE session_id = $1`,
        [session_id]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getSessionParticipants(session_id: string): Promise<CoReadingParticipantWithUser[]> {
    const result = await this.pool.query<CoReadingParticipantWithUser>(
      `SELECT 
        p.*,
        u.name as user_name,
        u.profile_image_url as user_profile_image_url
       FROM co_reading_participants p
       JOIN users u ON p.user_id = u.user_id
       WHERE p.session_id = $1 
         AND p.left_at IS NULL
       ORDER BY p.joined_at ASC`,
      [session_id]
    );

    return result.rows;
  }

  async updateParticipantLocation(data: UpdateParticipantLocationDTO): Promise<void> {
    await this.pool.query(
      `UPDATE co_reading_participants 
       SET current_chapter = $1, 
           current_page = $2,
           last_active_at = NOW()
       WHERE session_id = $3 AND user_id = $4`,
      [data.current_chapter, data.current_page, data.session_id, data.user_id]
    );
  }

  async updateParticipantOnlineStatus(
    session_id: string, 
    user_id: string, 
    is_online: boolean
  ): Promise<void> {
    await this.pool.query(
      `UPDATE co_reading_participants 
       SET is_online = $1, 
           last_active_at = NOW()
       WHERE session_id = $2 AND user_id = $3`,
      [is_online, session_id, user_id]
    );
  }

  async recordProgress(data: CoReadingProgress): Promise<void> {
    await this.pool.query(
      `INSERT INTO co_reading_progress 
        (session_id, user_id, chapter_number, page_number, reading_time_seconds)
       VALUES ($1, $2, $3, $4, $5)`,
      [data.session_id, data.user_id, data.chapter_number, data.page_number, data.reading_time_seconds]
    );
  }

  async getUserProgressInSession(session_id: string, user_id: string): Promise<CoReadingProgress[]> {
    const result = await this.pool.query<CoReadingProgress>(
      `SELECT * FROM co_reading_progress
       WHERE session_id = $1 AND user_id = $2
       ORDER BY created_at DESC`,
      [session_id, user_id]
    );

    return result.rows;
  }

  async createNote(data: CreateNoteDTO): Promise<CoReadingNote> {
    const result = await this.pool.query<CoReadingNote>(
      `INSERT INTO co_reading_notes 
        (session_id, user_id, chapter_number, page_number, note_text, note_type, is_shared)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        data.session_id,
        data.user_id,
        data.chapter_number,
        data.page_number,
        data.note_text,
        data.note_type,
        data.is_shared,
      ]
    );

    return result.rows[0];
  }

  async getSessionNotes(session_id: string, chapter_number?: number): Promise<CoReadingNoteWithUser[]> {
    let query = `
      SELECT 
        n.*,
        u.name as user_name,
        u.profile_image_url as user_profile_image_url
      FROM co_reading_notes n
      JOIN users u ON n.user_id = u.user_id
      WHERE n.session_id = $1 AND n.is_shared = true
    `;
    
    const params: any[] = [session_id];
    
    if (chapter_number !== undefined) {
      query += ' AND n.chapter_number = $2';
      params.push(chapter_number);
    }
    
    query += ' ORDER BY n.created_at DESC';

    const result = await this.pool.query<CoReadingNoteWithUser>(query, params);
    return result.rows;
  }

  async deleteNote(note_id: string, user_id: string): Promise<void> {
    await this.pool.query(
      'DELETE FROM co_reading_notes WHERE note_id = $1 AND user_id = $2',
      [note_id, user_id]
    );
  }

  async createInvitations(session_id: string, inviter_id: string, invitee_ids: string[]): Promise<void> {
    if (invitee_ids.length === 0) return;
    const values = invitee_ids.map((_, i) => `($1, $2, $${i + 3})`).join(', ');
    await this.pool.query(
      `INSERT INTO co_reading_invitations (session_id, inviter_id, invitee_id)
       VALUES ${values}
       ON CONFLICT (session_id, invitee_id) DO NOTHING`,
      [session_id, inviter_id, ...invitee_ids]
    );
  }

  async getPendingInvitationsForUser(user_id: string): Promise<CoReadingInvitationWithDetails[]> {
    const result = await this.pool.query<CoReadingInvitationWithDetails>(
      `SELECT
        i.*,
        s.session_name,
        s.book_id,
        b.title as book_title,
        b.author_name as book_author_name,
        b.cover_image_url as book_cover_image_url,
        u.name as inviter_name,
        u.profile_image_url as inviter_profile_image_url
       FROM co_reading_invitations i
       JOIN co_reading_sessions s ON i.session_id = s.session_id
       JOIN books b ON s.book_id = b.book_id
       JOIN users u ON i.inviter_id = u.user_id
       WHERE i.invitee_id = $1 AND i.status = 'pending'
       ORDER BY i.created_at DESC`,
      [user_id]
    );
    return result.rows;
  }

  async getInvitationById(invitation_id: string): Promise<CoReadingInvitation | null> {
    const result = await this.pool.query<CoReadingInvitation>(
      'SELECT * FROM co_reading_invitations WHERE invitation_id = $1',
      [invitation_id]
    );
    return result.rows[0] || null;
  }

  async updateInvitationStatus(invitation_id: string, status: 'accepted' | 'declined'): Promise<void> {
    await this.pool.query(
      'UPDATE co_reading_invitations SET status = $1, updated_at = NOW() WHERE invitation_id = $2',
      [status, invitation_id]
    );
  }
}
