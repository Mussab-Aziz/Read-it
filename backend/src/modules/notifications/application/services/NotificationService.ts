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

  async createNotification(data: CreateNotificationDTO) {
    return await this.notificationRepository.create(data);
  }
}
