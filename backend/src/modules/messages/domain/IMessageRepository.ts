import { Message, ConversationDetails } from "./Message";

export interface IMessageRepository {
  /**
   * Find a conversation between two users, or create one if it doesn't exist
   */
  getOrCreateConversation(user1Id: string, user2Id: string): Promise<string>;
  
  /**
   * Get all conversations for a specific user, with latest message and unread count
   */
  getUserConversations(userId: string): Promise<ConversationDetails[]>;
  
  /**
   * Get messages for a specific conversation
   */
  getMessages(conversationId: string, limit?: number, offset?: number): Promise<Message[]>;
  
  /**
   * Send a new message
   */
  sendMessage(conversationId: string, senderId: string, content: string): Promise<Message>;

  /**
   * Mark all messages in a conversation as read for a specific user
   */
  markAsRead(conversationId: string, userId: string): Promise<void>;
  
  /**
   * Search for users to start a conversation with
   */
  searchUsers(searchQuery: string, currentUserId: string): Promise<Array<{user_id: string, name: string, profile_image_url: string}>>;

  /**
   * Get suggested users (past conversation participants)
   */
  getSuggestedUsers(userId: string): Promise<Array<{user_id: string, name: string, profile_image_url: string}>>;

  /**
   * Get incoming message requests for a user
   */
  getMessageRequests(userId: string): Promise<Array<{
    request_id: string;
    conversation_id: string;
    sender_id: string;
    sender_name: string;
    sender_avatar: string;
    first_message: string;
    created_at: string;
  }>>;

  /**
   * Accept a message request
   */
  acceptMessageRequest(requestId: string): Promise<void>;

  /**
   * Reject a message request
   */
  rejectMessageRequest(requestId: string): Promise<void>;
}
