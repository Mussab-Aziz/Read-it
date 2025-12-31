/**
 * Notifications Feature - API Layer
 */

import { API_CONFIG } from '../../../constants/config';
import { getToken } from '../../auth/api/authApi';

const API_BASE_URL = API_CONFIG.BASE_URL;

// Types
export interface Notification {
  notification_id: string;
  type: string;
  title: string;
  message: string;
  related_book_id?: string;
  is_read: boolean;
  created_at: string;
}

// API Endpoints
export const NOTIFICATIONS_ENDPOINTS = {
  GET_ALL: `${API_BASE_URL}/notifications`,
  GET_UNREAD: `${API_BASE_URL}/notifications/unread`,
  GET_UNREAD_COUNT: `${API_BASE_URL}/notifications/unread-count`,
  MARK_AS_READ: (notificationId: string) => `${API_BASE_URL}/notifications/${notificationId}/read`,
  MARK_ALL_AS_READ: `${API_BASE_URL}/notifications/mark-all-read`,
};

/**
 * Parse JSON response
 */
const parseJson = async (response: Response): Promise<any> => {
  let data: any = null;
  try {
    data = await response.json();
  } catch (e) {}
  if (!response.ok) {
    const message = (data && (data.message || data.error)) || `HTTP error! status: ${response.status}`;
    throw new Error(message);
  }
  return data;
};

/**
 * Get authorization headers
 */
const getAuthHeaders = async () => {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

/**
 * Get all notifications
 */
export const getAllNotifications = async (): Promise<Notification[]> => {
  const headers = await getAuthHeaders();
  const response = await fetch(NOTIFICATIONS_ENDPOINTS.GET_ALL, { headers });
  const data = await parseJson(response);
  return data.data.notifications || [];
};

/**
 * Get unread notifications
 */
export const getUnreadNotifications = async (): Promise<Notification[]> => {
  const headers = await getAuthHeaders();
  const response = await fetch(NOTIFICATIONS_ENDPOINTS.GET_UNREAD, { headers });
  const data = await parseJson(response);
  return data.data.notifications || [];
};

/**
 * Get unread count
 */
export const getUnreadCount = async (): Promise<number> => {
  const headers = await getAuthHeaders();
  const response = await fetch(NOTIFICATIONS_ENDPOINTS.GET_UNREAD_COUNT, { headers });
  const data = await parseJson(response);
  return data.data.count || 0;
};

/**
 * Mark notification as read
 */
export const markAsRead = async (notificationId: string): Promise<void> => {
  const headers = await getAuthHeaders();
  await fetch(NOTIFICATIONS_ENDPOINTS.MARK_AS_READ(notificationId), {
    method: 'PUT',
    headers,
  });
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async (): Promise<void> => {
  const headers = await getAuthHeaders();
  await fetch(NOTIFICATIONS_ENDPOINTS.MARK_ALL_AS_READ, {
    method: 'PUT',
    headers,
  });
};
