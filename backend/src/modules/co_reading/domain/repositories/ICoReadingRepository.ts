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
} from '../entities/CoReadingSession';

export interface ICoReadingRepository {
  // Session Management
  createSession(data: CreateSessionDTO): Promise<CoReadingSession>;
  getSessionById(session_id: string): Promise<CoReadingSessionWithDetails | null>;
  getUserActiveSessions(user_id: string): Promise<CoReadingSessionWithDetails[]>;
  getUserCompletedSessions(user_id: string): Promise<CoReadingSessionWithDetails[]>;
  updateSessionStatus(data: UpdateSessionStatusDTO): Promise<void>;
  deleteSession(session_id: string): Promise<void>;

  // Participant Management
  addParticipants(session_id: string, user_ids: string[]): Promise<void>;
  removeParticipant(session_id: string, user_id: string): Promise<void>;
  getSessionParticipants(session_id: string): Promise<CoReadingParticipantWithUser[]>;
  updateParticipantLocation(data: UpdateParticipantLocationDTO): Promise<void>;
  updateParticipantOnlineStatus(session_id: string, user_id: string, is_online: boolean): Promise<void>;

  // Progress Tracking
  recordProgress(data: CoReadingProgress): Promise<void>;
  getUserProgressInSession(session_id: string, user_id: string): Promise<CoReadingProgress[]>;

  // Notes Management
  createNote(data: CreateNoteDTO): Promise<CoReadingNote>;
  getSessionNotes(session_id: string, chapter_number?: number): Promise<CoReadingNoteWithUser[]>;
  deleteNote(note_id: string, user_id: string): Promise<void>;

  // Invitations
  createInvitations(session_id: string, inviter_id: string, invitee_ids: string[]): Promise<void>;
  getPendingInvitationsForUser(user_id: string): Promise<CoReadingInvitationWithDetails[]>;
  getInvitationById(invitation_id: string): Promise<CoReadingInvitation | null>;
  updateInvitationStatus(invitation_id: string, status: 'accepted' | 'declined'): Promise<void>;
}
