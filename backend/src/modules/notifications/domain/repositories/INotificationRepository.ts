import { Notification, CreateNotificationDTO } from '../entities/Notification';

export interface INotificationRepository {
  create(notificationData: CreateNotificationDTO): Promise<Notification>;
  findByUserId(userId: string, limit?: number): Promise<Notification[]>;
  findUnreadByUserId(userId: string): Promise<Notification[]>;
  markAsRead(notificationId: string): Promise<void>;
  markAllAsRead(userId: string): Promise<void>;
  getUnreadCount(userId: string): Promise<number>;
}
