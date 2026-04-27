import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';

export interface AppNotification {
  notification_id: string;
  type: string;
  title: string;
  message: string;
  related_book_id?: string;
  related_user_id?: string;
  is_read: boolean;
  created_at: string;
}

async function getAuthHeaders() {
  const token = await AsyncStorage.getItem('token');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function getNotifications(limit = 50): Promise<AppNotification[]> {
  const headers = await getAuthHeaders();
  const url = `${API_ENDPOINTS.NOTIFICATIONS.GET_ALL}?limit=${limit}`;
  const response = await fetch(url, { method: 'GET', headers });
  const result = await response.json();
  if (result.status === 'success') {
    return result.data.notifications;
  }
  return [];
}

export async function getUnreadCount(): Promise<number> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.NOTIFICATIONS.GET_UNREAD_COUNT, {
      method: 'GET',
      headers,
    });
    const result = await response.json();
    if (result.status === 'success') {
      return result.data.count ?? 0;
    }
    return 0;
  } catch {
    return 0;
  }
}

export async function markAsRead(notificationId: string): Promise<void> {
  const headers = await getAuthHeaders();
  await fetch(API_ENDPOINTS.NOTIFICATIONS.MARK_AS_READ(notificationId), {
    method: 'PUT',
    headers,
  });
}

export async function markAllAsRead(): Promise<void> {
  const headers = await getAuthHeaders();
  await fetch(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_AS_READ, {
    method: 'PUT',
    headers,
  });
}
