export interface Notification {
  notification_id: string;
  user_id: string;
  type: 'book_uploaded' | 'book_purchased' | 'book_approved' | 'book_edited';
  title: string;
  message: string;
  related_book_id?: string;
  related_user_id?: string;
  is_read: boolean;
  created_at: Date;
}

export interface CreateNotificationDTO {
  user_id: string;
  type: string;
  title: string;
  message: string;
  related_book_id?: string;
  related_user_id?: string;
}
