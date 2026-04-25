// Co-Reading Session Entity
export interface CoReadingSession {
  session_id: string;
  session_name: string;
  book_id: string;
  creator_id: string;
  status: 'active' | 'paused' | 'completed';
  current_chapter: number;
  total_participants: number;
  created_at: Date;
  updated_at: Date;
  completed_at: Date | null;
}

// Session with Book and Creator details
export interface CoReadingSessionWithDetails extends CoReadingSession {
  book_title: string;
  book_author_name: string;
  book_cover_image_url?: string;
  creator_name: string;
  creator_profile_image_url?: string;
}

// Participant Entity
export interface CoReadingParticipant {
  participant_id: string;
  session_id: string;
  user_id: string;
  current_chapter: number;
  current_page: number;
  is_online: boolean;
  joined_at: Date;
  last_active_at: Date;
  left_at: Date | null;
}

// Participant with User details
export interface CoReadingParticipantWithUser extends CoReadingParticipant {
  user_name: string;
  user_profile_image_url?: string;
}

// Progress History Entity
export interface CoReadingProgress {
  progress_id: string;
  session_id: string;
  user_id: string;
  chapter_number: number;
  page_number: number;
  reading_time_seconds: number;
  created_at: Date;
}

// Note Entity
export interface CoReadingNote {
  note_id: string;
  session_id: string;
  user_id: string;
  chapter_number: number;
  page_number: number;
  note_text: string;
  note_type: 'note' | 'highlight' | 'question';
  is_shared: boolean;
  created_at: Date;
  updated_at: Date;
}

// Note with User details
export interface CoReadingNoteWithUser extends CoReadingNote {
  user_name: string;
  user_profile_image_url?: string;
}

// DTOs for Creating/Updating
export interface CreateSessionDTO {
  session_name: string;
  book_id: string;
  creator_id: string;
  participant_ids: string[];
}

export interface UpdateSessionStatusDTO {
  session_id: string;
  status: 'active' | 'paused' | 'completed';
}

export interface UpdateParticipantLocationDTO {
  session_id: string;
  user_id: string;
  current_chapter: number;
  current_page: number;
}

export interface CreateNoteDTO {
  session_id: string;
  user_id: string;
  chapter_number: number;
  page_number: number;
  note_text: string;
  note_type: 'note' | 'highlight' | 'question';
  is_shared: boolean;
}

// Co-Reading Invitation Entity
export interface CoReadingInvitation {
  invitation_id: string;
  session_id: string;
  inviter_id: string;
  invitee_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: Date;
  updated_at: Date;
}

export interface CoReadingInvitationWithDetails extends CoReadingInvitation {
  session_name: string;
  book_id: string;
  book_title: string;
  book_author_name: string;
  book_cover_image_url?: string;
  inviter_name: string;
  inviter_profile_image_url?: string;
}

// WebSocket Event Types
export interface SessionEvent {
  type: 'participant_joined' | 'participant_left' | 'location_updated' | 'note_added' | 'status_changed';
  session_id: string;
  data: any;
}
