import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://10.0.2.2:3000/api/friends';

export interface Friend {
  friendship_id: string;
  user_id: string;
  name: string;
  profile_image_url?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'blocked';
  is_requester: boolean;
}

export interface UserSearchResult {
  user_id: string;
  name: string;
  profile_image_url?: string;
  friendship_status: 'pending' | 'accepted' | 'rejected' | 'blocked' | null;
  friendship_id: string | null;
  is_requester: boolean | null;
}

const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('token');
  if (!token) throw new Error('No authentication token found');
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const getFriends = async (): Promise<Friend[]> => {
  const config = await getAuthHeaders();
  const response = await axios.get(API_URL, config);
  return response.data.data || [];
};

export const getPendingRequests = async (): Promise<Friend[]> => {
  const config = await getAuthHeaders();
  const response = await axios.get(`${API_URL}/requests`, config);
  return response.data.data || [];
};

export const getSentRequests = async (): Promise<Friend[]> => {
  const config = await getAuthHeaders();
  const response = await axios.get(`${API_URL}/sent`, config);
  return response.data.data || [];
};

export const searchUsers = async (query: string): Promise<UserSearchResult[]> => {
  const config = await getAuthHeaders();
  const response = await axios.get(`${API_URL}/search`, {
    ...config,
    params: { q: query },
  });
  return response.data.data || [];
};

export const sendFriendRequest = async (userId: string): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.post(`${API_URL}/request/${userId}`, {}, config);
};

export const acceptFriendRequest = async (friendshipId: string): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.put(`${API_URL}/request/${friendshipId}/accept`, {}, config);
};

export const rejectFriendRequest = async (friendshipId: string): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.put(`${API_URL}/request/${friendshipId}/reject`, {}, config);
};

export const removeFriend = async (friendshipId: string): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.delete(`${API_URL}/${friendshipId}`, config);
};
