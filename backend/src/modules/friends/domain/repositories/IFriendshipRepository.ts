import { Friendship, FriendWithUser, UserSearchResult } from '../entities/Friendship';

export interface IFriendshipRepository {
  sendRequest(requesterId: string, addresseeId: string): Promise<Friendship>;
  acceptRequest(friendshipId: string, userId: string): Promise<void>;
  rejectRequest(friendshipId: string, userId: string): Promise<void>;
  removeFriend(friendshipId: string, userId: string): Promise<void>;
  getFriends(userId: string): Promise<FriendWithUser[]>;
  getPendingRequests(userId: string): Promise<FriendWithUser[]>;
  getSentRequests(userId: string): Promise<FriendWithUser[]>;
  searchUsers(query: string, currentUserId: string): Promise<UserSearchResult[]>;
  getFriendshipStatus(userId1: string, userId2: string): Promise<Friendship | null>;
}
