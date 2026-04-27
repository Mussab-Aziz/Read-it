import { NotificationRepository } from '../../infrastructure/repositories/NotificationRepository';
import { CreateNotificationDTO } from '../../domain/entities/Notification';

export class NotificationService {
  private notificationRepository: NotificationRepository;

  constructor() {
    this.notificationRepository = new NotificationRepository();
  }

  async createBookUploadedNotification(authorId: string, bookTitle: string, bookId: string) {
    const notificationData: CreateNotificationDTO = {
      user_id: authorId,
      type: 'book_uploaded',
      title: 'Book Uploaded Successfully',
      message: `Your book "${bookTitle}" has been uploaded successfully and is now live!`,
      related_book_id: bookId,
    };

    return await this.notificationRepository.create(notificationData);
  }

  async createBookPurchasedNotification(
    authorId: string,
    buyerName: string,
    bookTitle: string,
    bookId: string,
    buyerId: string
  ) {
    const notificationData: CreateNotificationDTO = {
      user_id: authorId,
      type: 'book_purchased',
      title: 'New Book Purchase!',
      message: `${buyerName} purchased your book "${bookTitle}"`,
      related_book_id: bookId,
      related_user_id: buyerId,
    };

    return await this.notificationRepository.create(notificationData);
  }

  async createBookEditedNotification(authorId: string, bookTitle: string, bookId: string) {
    const notificationData: CreateNotificationDTO = {
      user_id: authorId,
      type: 'book_edited',
      title: 'Book Updated Successfully',
      message: `Your book "${bookTitle}" has been updated successfully!`,
      related_book_id: bookId,
    };

    return await this.notificationRepository.create(notificationData);
  }

  async createFriendRequestNotification(
    recipientId: string,
    requesterName: string,
    requesterId: string
  ) {
    const notificationData: CreateNotificationDTO = {
      user_id: recipientId,
      type: 'friend_request',
      title: 'New Friend Request',
      message: `${requesterName} sent you a friend request`,
      related_user_id: requesterId,
    };
    return await this.notificationRepository.create(notificationData);
  }

  async createFriendRequestAcceptedNotification(
    requesterId: string,
    accepterName: string,
    accepterId: string
  ) {
    const notificationData: CreateNotificationDTO = {
      user_id: requesterId,
      type: 'friend_request_accepted',
      title: 'Friend Request Accepted',
      message: `${accepterName} accepted your friend request`,
      related_user_id: accepterId,
    };
    return await this.notificationRepository.create(notificationData);
  }

  async createCoReadingInvitationNotification(
    inviteeId: string,
    inviterName: string,
    sessionName: string,
    inviterId: string
  ) {
    const notificationData: CreateNotificationDTO = {
      user_id: inviteeId,
      type: 'co_reading_invitation',
      title: 'Co-Reading Invitation',
      message: `${inviterName} invited you to co-read "${sessionName}"`,
      related_user_id: inviterId,
    };
    return await this.notificationRepository.create(notificationData);
  }

  async createMessageNotification(
    recipientId: string,
    senderName: string,
    senderId: string
  ) {
    const notificationData: CreateNotificationDTO = {
      user_id: recipientId,
      type: 'message_received',
      title: 'New Message',
      message: `${senderName} sent you a message`,
      related_user_id: senderId,
    };
    return await this.notificationRepository.create(notificationData);
  }

  async createCommunityJoinNotification(
    ownerId: string,
    joinerName: string,
    communityName: string,
    joinerId: string
  ) {
    const notificationData: CreateNotificationDTO = {
      user_id: ownerId,
      type: 'community_joined',
      title: 'New Community Member',
      message: `${joinerName} joined your community "${communityName}"`,
      related_user_id: joinerId,
    };
    return await this.notificationRepository.create(notificationData);
  }

  async createNotification(data: CreateNotificationDTO) {
    return await this.notificationRepository.create(data);
  }
}
