import {
  CoReadingSession,
  CoReadingSessionWithDetails,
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
import { CoReadingRepository } from '../../infrastructure/repositories/CoReadingRepository';
import { NotificationService } from '../../../notifications/application/services/NotificationService';
import pool from '../../../../shared/database/config';

export class CoReadingService {
  private repository: ICoReadingRepository;
  private notificationService: NotificationService;

  constructor() {
    this.repository = new CoReadingRepository();
    this.notificationService = new NotificationService();
  }

  async createSession(data: CreateSessionDTO): Promise<CoReadingSession> {
    // Validate that creator is not in participant list
    if (data.participant_ids.includes(data.creator_id)) {
      throw new Error('Creator is automatically added as a participant');
    }

    // Validate unique participants
    const uniqueParticipants = new Set(data.participant_ids);
    if (uniqueParticipants.size !== data.participant_ids.length) {
      throw new Error('Duplicate participants found');
    }

    // Create session with only the creator as participant; others get invitations
    const inviteeIds = [...data.participant_ids];
    const session = await this.repository.createSession({ ...data, participant_ids: [] });

    // Send invitations to all requested participants
    if (inviteeIds.length > 0) {
      await this.repository.createInvitations(session.session_id, data.creator_id, inviteeIds);

      // Notify each invitee
      try {
        const creatorResult = await pool.query('SELECT name FROM users WHERE user_id = $1', [data.creator_id]);
        const creatorName = creatorResult.rows[0]?.name || 'Someone';
        await Promise.all(
          inviteeIds.map(inviteeId =>
            this.notificationService.createCoReadingInvitationNotification(
              inviteeId,
              creatorName,
              data.session_name,
              data.creator_id
            )
          )
        );
      } catch (_) { /* non-critical */ }
    }

    return session;
  }

  async getSessionById(session_id: string, user_id: string): Promise<CoReadingSessionWithDetails> {
    const session = await this.repository.getSessionById(session_id);
    
    if (!session) {
      throw new Error('Session not found');
    }

    // Verify user is a participant
    const participants = await this.repository.getSessionParticipants(session_id);
    const isParticipant = participants.some(p => p.user_id === user_id);
    
    if (!isParticipant) {
      throw new Error('User is not a participant in this session');
    }

    return session;
  }

  async getUserActiveSessions(user_id: string): Promise<CoReadingSessionWithDetails[]> {
    return await this.repository.getUserActiveSessions(user_id);
  }

  async getUserCompletedSessions(user_id: string): Promise<CoReadingSessionWithDetails[]> {
    return await this.repository.getUserCompletedSessions(user_id);
  }

  async updateSessionStatus(data: UpdateSessionStatusDTO, user_id: string): Promise<void> {
    const session = await this.repository.getSessionById(data.session_id);
    
    if (!session) {
      throw new Error('Session not found');
    }

    // Only creator can update session status
    if (session.creator_id !== user_id) {
      throw new Error('Only the session creator can update session status');
    }

    // Validate status transitions
    const validTransitions: Record<string, string[]> = {
      'active': ['paused', 'completed'],
      'paused': ['active', 'completed'],
      'completed': [], // Can't transition from completed
    };

    const allowedStatuses = validTransitions[session.status];
    if (!allowedStatuses.includes(data.status)) {
      throw new Error(`Cannot transition from ${session.status} to ${data.status}`);
    }

    await this.repository.updateSessionStatus(data);
  }

  async deleteSession(session_id: string, user_id: string): Promise<void> {
    const session = await this.repository.getSessionById(session_id);
    
    if (!session) {
      throw new Error('Session not found');
    }

    // Only creator can delete session
    if (session.creator_id !== user_id) {
      throw new Error('Only the session creator can delete the session');
    }

    await this.repository.deleteSession(session_id);
  }

  async addParticipants(session_id: string, user_ids: string[], requester_id: string): Promise<void> {
    const session = await this.repository.getSessionById(session_id);
    
    if (!session) {
      throw new Error('Session not found');
    }

    // Only creator can add participants
    if (session.creator_id !== requester_id) {
      throw new Error('Only the session creator can add participants');
    }

    // Cannot add participants to completed sessions
    if (session.status === 'completed') {
      throw new Error('Cannot add participants to completed sessions');
    }

    await this.repository.addParticipants(session_id, user_ids);
  }

  async leaveSession(session_id: string, user_id: string): Promise<void> {
    const session = await this.repository.getSessionById(session_id);
    
    if (!session) {
      throw new Error('Session not found');
    }

    // Creator cannot leave their own session
    if (session.creator_id === user_id) {
      throw new Error('Session creator cannot leave. Delete the session instead.');
    }

    await this.repository.removeParticipant(session_id, user_id);
  }

  async getSessionParticipants(session_id: string, user_id: string): Promise<CoReadingParticipantWithUser[]> {
    // Verify user is a participant
    const participants = await this.repository.getSessionParticipants(session_id);
    const isParticipant = participants.some(p => p.user_id === user_id);
    
    if (!isParticipant) {
      throw new Error('User is not a participant in this session');
    }

    return participants;
  }

  async updateParticipantLocation(data: UpdateParticipantLocationDTO): Promise<void> {
    // Verify user is a participant
    const participants = await this.repository.getSessionParticipants(data.session_id);
    const isParticipant = participants.some(p => p.user_id === data.user_id);
    
    if (!isParticipant) {
      throw new Error('User is not a participant in this session');
    }

    await this.repository.updateParticipantLocation(data);
  }

  async updateParticipantOnlineStatus(
    session_id: string, 
    user_id: string, 
    is_online: boolean
  ): Promise<void> {
    await this.repository.updateParticipantOnlineStatus(session_id, user_id, is_online);
  }

  async recordProgress(data: Partial<CoReadingProgress> & {
    session_id: string;
    user_id: string;
    chapter_number: number;
    page_number: number;
    reading_time_seconds: number;
  }): Promise<void> {
    // Verify user is a participant
    const participants = await this.repository.getSessionParticipants(data.session_id);
    const isParticipant = participants.some(p => p.user_id === data.user_id);
    
    if (!isParticipant) {
      throw new Error('User is not a participant in this session');
    }

    await this.repository.recordProgress(data as CoReadingProgress);
  }

  async getUserProgressInSession(session_id: string, user_id: string): Promise<CoReadingProgress[]> {
    return await this.repository.getUserProgressInSession(session_id, user_id);
  }

  async createNote(data: CreateNoteDTO): Promise<CoReadingNote> {
    // Verify user is a participant
    const participants = await this.repository.getSessionParticipants(data.session_id);
    const isParticipant = participants.some(p => p.user_id === data.user_id);
    
    if (!isParticipant) {
      throw new Error('User is not a participant in this session');
    }

    return await this.repository.createNote(data);
  }

  async getSessionNotes(
    session_id: string, 
    user_id: string, 
    chapter_number?: number
  ): Promise<CoReadingNoteWithUser[]> {
    // Verify user is a participant
    const participants = await this.repository.getSessionParticipants(session_id);
    const isParticipant = participants.some(p => p.user_id === user_id);
    
    if (!isParticipant) {
      throw new Error('User is not a participant in this session');
    }

    return await this.repository.getSessionNotes(session_id, chapter_number);
  }

  async deleteNote(note_id: string, user_id: string): Promise<void> {
    await this.repository.deleteNote(note_id, user_id);
  }

  async getPendingInvitations(user_id: string): Promise<CoReadingInvitationWithDetails[]> {
    return await this.repository.getPendingInvitationsForUser(user_id);
  }

  async acceptInvitation(invitation_id: string, user_id: string): Promise<string> {
    const invitation = await this.repository.getInvitationById(invitation_id);
    if (!invitation) throw new Error('Invitation not found');
    if (invitation.invitee_id !== user_id) throw new Error('Not authorized to accept this invitation');
    if (invitation.status !== 'pending') throw new Error('Invitation is no longer pending');

    await this.repository.addParticipants(invitation.session_id, [user_id]);
    await this.repository.updateInvitationStatus(invitation_id, 'accepted');
    return invitation.session_id;
  }

  async declineInvitation(invitation_id: string, user_id: string): Promise<void> {
    const invitation = await this.repository.getInvitationById(invitation_id);
    if (!invitation) throw new Error('Invitation not found');
    if (invitation.invitee_id !== user_id) throw new Error('Not authorized to decline this invitation');
    if (invitation.status !== 'pending') throw new Error('Invitation is no longer pending');

    await this.repository.updateInvitationStatus(invitation_id, 'declined');
  }
}
