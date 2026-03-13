export interface Message {
  message_id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: Date;
}

export interface Conversation {
  conversation_id: string;
  created_at: Date;
  updated_at: Date;
}

export interface ConversationParticipant {
  conversation_id: string;
  user_id: string;
  joined_at: Date;
}

export interface ConversationDetails {
  conversation_id: string;
  participant_id: string;
  participant_name: string;
  participant_avatar?: string;
  last_message?: string;
  last_message_time?: Date;
  unread_count: number;
}
