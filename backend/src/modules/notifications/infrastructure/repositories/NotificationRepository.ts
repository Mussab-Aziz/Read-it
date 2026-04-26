import { Pool } from 'pg';
import { INotificationRepository } from '../../domain/repositories/INotificationRepository';
import { Notification, CreateNotificationDTO } from '../../domain/entities/Notification';
import pool from '../../../../shared/database/config';

export class NotificationRepository implements INotificationRepository {
  private db: Pool;

  constructor() {
    this.db = pool;
  }

  async create(notificationData: CreateNotificationDTO): Promise<Notification> {
    const query = `
      INSERT INTO notifications (
        user_id, type, title, message, related_book_id, related_user_id
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      notificationData.user_id,
      notificationData.type,
      notificationData.title,
      notificationData.message,
      notificationData.related_book_id || null,
      notificationData.related_user_id || null,
    ];

    const result = await this.db.query(query, values);
    return result.rows[0];
  }

  async findByUserId(userId: string, limit: number = 50): Promise<Notification[]> {
    const query = `
      SELECT * FROM notifications 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2
    `;
    const result = await this.db.query(query, [userId, limit]);
    return result.rows;
  }

  async findUnreadByUserId(userId: string, limit: number = 100): Promise<Notification[]> {
    const query = `
      SELECT * FROM notifications 
      WHERE user_id = $1 AND is_read = FALSE
      ORDER BY created_at DESC
      LIMIT $2
    `;
    const result = await this.db.query(query, [userId, limit]);
    return result.rows;
  }

  async markAsRead(notificationId: string): Promise<void> {
    const query = 'UPDATE notifications SET is_read = TRUE WHERE notification_id = $1';
    await this.db.query(query, [notificationId]);
  }

  async markAllAsRead(userId: string): Promise<void> {
    const query = 'UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE';
    await this.db.query(query, [userId]);
  }

  async getUnreadCount(userId: string): Promise<number> {
    const query = 'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = FALSE';
    const result = await this.db.query(query, [userId]);
    return parseInt(result.rows[0].count);
  }
}
