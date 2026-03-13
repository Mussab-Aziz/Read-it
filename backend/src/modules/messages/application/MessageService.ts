import { IMessageRepository } from '../domain/IMessageRepository';
import { MessageRepository } from '../infrastructure/MessageRepository';

export class MessageService {
  private messageRepository: IMessageRepository;

  constructor() {
    this.messageRepository = new MessageRepository();
  }

  async getConversations(userId: string) {
    return await this.messageRepository.getUserConversations(userId);
  }

  async startOrGetConversation(userId1: string, userId2: string) {
    if (userId1 === userId2) {
      throw new Error('Cannot start a conversation with yourself');
    }
    return await this.messageRepository.getOrCreateConversation(userId1, userId2);
  }

  async getMessages(conversationId: string, userId: string, limit?: number, offset?: number) {
    // Mark messages as read when fetching
    await this.messageRepository.markAsRead(conversationId, userId);
    return await this.messageRepository.getMessages(conversationId, limit, offset);
  }

  async sendMessage(conversationId: string, senderId: string, content: string) {
    if (!content || content.trim() === '') {
      throw new Error('Message content cannot be empty');
    }
    return await this.messageRepository.sendMessage(conversationId, senderId, content.trim());
  }
  
  async searchUsersToChat(query: string, currentUserId: string) {
    if (!query || query.trim().length < 2) {
      return [];
    }
    return await this.messageRepository.searchUsers(query.trim(), currentUserId);
  }

  async getSuggestedUsers(userId: string) {
    // Get users they've already chatted with
    return await this.messageRepository.getSuggestedUsers(userId);
  }

  async getMessageRequests(userId: string) {
    return await this.messageRepository.getMessageRequests(userId);
  }

  async acceptMessageRequest(requestId: string) {
    return await this.messageRepository.acceptMessageRequest(requestId);
  }

  async rejectMessageRequest(requestId: string) {
    return await this.messageRepository.rejectMessageRequest(requestId);
  }
}
