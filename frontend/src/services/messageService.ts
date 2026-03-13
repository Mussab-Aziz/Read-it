import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ConversationParticipant {
  user_id: string;
  name: string;
  profile_image_url: string;
}

export interface Conversation {
  conversation_id: string;
  participant_id: string;
  participant_name: string;
  participant_avatar: string;
  last_message?: string;
  last_message_time?: string;
  unread_count: number;
}

export interface ChatMessage {
  message_id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

// Intercept to add token for local service usage
const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('token');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const messageService = {
  getConversations: async (): Promise<Conversation[]> => {
    try {
      const config = await getAuthHeaders();
      const response = await axios.get(API_ENDPOINTS.MESSAGES.CONVERSATIONS, config);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching conversations', error);
      throw error;
    }
  },

  searchUsers: async (query: string): Promise<ConversationParticipant[]> => {
    try {
      const config = await getAuthHeaders();
      const response = await axios.get(`${API_ENDPOINTS.MESSAGES.SEARCH_USERS}?q=${query}`, config);
      return response.data.data;
    } catch (error) {
      console.error('Error searching users', error);
      throw error;
    }
  },

  startOrGetConversation: async (userId: string): Promise<string> => {
    try {
      const config = await getAuthHeaders();
      const response = await axios.post(API_ENDPOINTS.MESSAGES.GET_OR_CREATE(userId), {}, config);
      return response.data.data.conversationId;
    } catch (error) {
      console.error('Error starting conversation', error);
      throw error;
    }
  },

  getMessages: async (conversationId: string, limit = 50, offset = 0): Promise<ChatMessage[]> => {
    try {
      const config = await getAuthHeaders();
      const response = await axios.get(`${API_ENDPOINTS.MESSAGES.GET_MESSAGES(conversationId)}?limit=${limit}&offset=${offset}`, config);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching messages', error);
      throw error;
    }
  },

  sendMessage: async (conversationId: string, content: string): Promise<ChatMessage> => {
    try {
      const config = await getAuthHeaders();
      const response = await axios.post(API_ENDPOINTS.MESSAGES.SEND_MESSAGE(conversationId), { content }, config);
      return response.data.data;
    } catch (error) {
      console.error('Error sending message', error);
      throw error;
    }
  },

  getSuggestedUsers: async (): Promise<ConversationParticipant[]> => {
    try {
      const config = await getAuthHeaders();
      const response = await axios.get(API_ENDPOINTS.MESSAGES.SUGGESTED_USERS, config);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching suggested users', error);
      throw error;
    }
  }
};
