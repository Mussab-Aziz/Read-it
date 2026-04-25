import { FriendshipRepository } from '../../infrastructure/repositories/FriendshipRepository';
import { Friendship, FriendWithUser, UserSearchResult } from '../../domain/entities/Friendship';

export class FriendshipService {
  private repo: FriendshipRepository;

  constructor() {
    this.repo = new FriendshipRepository();
  }

  async sendRequest(requesterId: string, addresseeId: string): Promise<Friendship> {
    if (requesterId === addresseeId) {
      throw new Error('Cannot send a friend request to yourself');
    }
    const existing = await this.repo.getFriendshipStatus(requesterId, addresseeId);
    if (existing && existing.status === 'accepted') {
      throw new Error('Already friends');
    }
    if (existing && existing.status === 'pending' && existing.requester_id === requesterId) {
      throw new Error('Friend request already sent');
    }
    return this.repo.sendRequest(requesterId, addresseeId);
  }

  async acceptRequest(friendshipId: string, userId: string): Promise<void> {
    return this.repo.acceptRequest(friendshipId, userId);
  }

  async rejectRequest(friendshipId: string, userId: string): Promise<void> {
    return this.repo.rejectRequest(friendshipId, userId);
  }

  async removeFriend(friendshipId: string, userId: string): Promise<void> {
    return this.repo.removeFriend(friendshipId, userId);
  }

  async getFriends(userId: string): Promise<FriendWithUser[]> {
    return this.repo.getFriends(userId);
  }

  async getPendingRequests(userId: string): Promise<FriendWithUser[]> {
    return this.repo.getPendingRequests(userId);
  }

  async getSentRequests(userId: string): Promise<FriendWithUser[]> {
    return this.repo.getSentRequests(userId);
  }

  async searchUsers(query: string, currentUserId: string): Promise<UserSearchResult[]> {
    if (!query || query.trim().length < 2) {
      throw new Error('Search query must be at least 2 characters');
    }
    return this.repo.searchUsers(query.trim(), currentUserId);
  }
}
