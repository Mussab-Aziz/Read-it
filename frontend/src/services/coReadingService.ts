import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://10.0.2.2:3000/api/co-reading';

// Helper function to get auth token
const getAuthToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem('token');
    console.log('🔑 CoReading - Token retrieved:', token ? `${token.substring(0, 20)}...` : 'null');
    return token;
  } catch (error) {
    console.error('❌ CoReading - Error getting auth token:', error);
    return null;
  }
};

export interface CoReadingSession {
  session_id: string;
  session_name: string;
  book_id: string;
  creator_id: string;
  status: 'active' | 'paused' | 'completed';
  current_chapter: number;
  total_participants: number;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  // Joined fields
  book_title?: string;
  book_author_name?: string;
  book_cover_image_url?: string;
  creator_name?: string;
  creator_profile_image_url?: string;
}

export interface CoReadingParticipant {
  participant_id: string;
  session_id: string;
  user_id: string;
  current_chapter: number;
  current_page: number;
  is_online: boolean;
  joined_at: string;
  last_active_at?: string;
  left_at?: string;
  // Joined fields
  user_name?: string;
  user_profile_image_url?: string;
}

export interface CoReadingNote {
  note_id: string;
  session_id: string;
  user_id: string;
  chapter_number?: number;
  page_number?: number;
  note_text: string;
  note_type: 'highlight' | 'note' | 'question' | 'bookmark';
  is_shared: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  user_name?: string;
  user_profile_image_url?: string;
}

export interface CreateSessionDTO {
  session_name: string;
  book_id: string;
  participant_ids: string[];
}

export interface UpdateParticipantLocationDTO {
  current_chapter: number;
  current_page: number;
}

export interface CreateNoteDTO {
  chapter_number?: number;
  page_number?: number;
  note_text: string;
  note_type: 'highlight' | 'note' | 'question' | 'bookmark';
  is_shared: boolean;
}

const getAuthHeaders = async () => {
  const token = await getAuthToken();
  
  if (!token) {
    console.error('❌ CoReading - No authentication token found');
    throw new Error('No authentication token found. Please login again.');
  }
  
  console.log('✅ CoReading - Auth headers prepared');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  };
};

// Session management
export const createCoReadingSession = async (data: CreateSessionDTO): Promise<CoReadingSession> => {
  const config = await getAuthHeaders();
  const response = await axios.post(`${API_URL}/sessions`, data, config);
  return response.data;
};

export const getActiveCoReadingSessions = async (): Promise<CoReadingSession[]> => {
  try {
    const config = await getAuthHeaders();
    console.log('📡 Fetching active sessions from:', `${API_URL}/sessions/active`);
    const response = await axios.get(`${API_URL}/sessions/active`, config);
    console.log('✅ Active sessions response:', response.data);
    console.log('✅ Number of sessions:', Array.isArray(response.data) ? response.data.length : 'NOT AN ARRAY');
    return Array.isArray(response.data) ? response.data : (response.data.data || []);
  } catch (error: any) {
    console.error('❌ Error fetching active sessions:', error.response?.data || error.message);
    throw error;
  }
};

export const getCompletedCoReadingSessions = async (): Promise<CoReadingSession[]> => {
  try {
    const config = await getAuthHeaders();
    const response = await axios.get(`${API_URL}/sessions/completed`, config);
    return Array.isArray(response.data) ? response.data : (response.data.data || []);
  } catch (error: any) {
    console.error('❌ Error fetching completed sessions:', error.response?.data || error.message);
    throw error;
  }
};

export const getCoReadingSessionById = async (session_id: string): Promise<CoReadingSession> => {
  const config = await getAuthHeaders();
  const response = await axios.get(`${API_URL}/sessions/${session_id}`, config);
  return response.data;
};

export const updateCoReadingSessionStatus = async (
  session_id: string,
  status: 'active' | 'paused' | 'completed'
): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.put(`${API_URL}/sessions/${session_id}/status`, { status }, config);
};

export const deleteCoReadingSession = async (session_id: string): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.delete(`${API_URL}/sessions/${session_id}`, config);
};

// Participant management
export const addParticipantsToSession = async (
  session_id: string,
  user_ids: string[]
): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.post(`${API_URL}/sessions/${session_id}/participants`, { user_ids }, config);
};

export const leaveCoReadingSession = async (session_id: string): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.delete(`${API_URL}/sessions/${session_id}/participants/leave`, config);
};

export const getSessionParticipants = async (session_id: string): Promise<CoReadingParticipant[]> => {
  const config = await getAuthHeaders();
  const response = await axios.get(`${API_URL}/sessions/${session_id}/participants`, config);
  return response.data;
};

export const updateParticipantLocation = async (
  session_id: string,
  data: UpdateParticipantLocationDTO
): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.put(`${API_URL}/sessions/${session_id}/participants/location`, data, config);
};

// Progress tracking
export const recordProgress = async (
  session_id: string,
  chapter_number: number,
  page_number: number,
  reading_time_seconds: number
): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.post(
    `${API_URL}/sessions/${session_id}/progress`,
    { chapter_number, page_number, reading_time_seconds },
    config
  );
};

// Notes
export const createNote = async (
  session_id: string,
  data: CreateNoteDTO
): Promise<CoReadingNote> => {
  const config = await getAuthHeaders();
  const response = await axios.post(`${API_URL}/sessions/${session_id}/notes`, data, config);
  return response.data;
};

export const getSessionNotes = async (
  session_id: string,
  chapter_number?: number
): Promise<CoReadingNote[]> => {
  const config = await getAuthHeaders();
  const url = chapter_number !== undefined
    ? `${API_URL}/sessions/${session_id}/notes?chapter_number=${chapter_number}`
    : `${API_URL}/sessions/${session_id}/notes`;
  const response = await axios.get(url, config);
  return response.data;
};

export const deleteNote = async (note_id: string): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.delete(`${API_URL}/notes/${note_id}`, config);
};

// Invitation types
export interface CoReadingInvitation {
  invitation_id: string;
  session_id: string;
  inviter_id: string;
  invitee_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  updated_at: string;
  session_name: string;
  book_id: string;
  book_title: string;
  book_author_name: string;
  book_cover_image_url?: string;
  inviter_name: string;
  inviter_profile_image_url?: string;
}

export const getPendingInvitations = async (): Promise<CoReadingInvitation[]> => {
  try {
    const config = await getAuthHeaders();
    console.log('📩 Fetching pending invitations from:', `${API_URL}/invitations`);
    const response = await axios.get(`${API_URL}/invitations`, config);
    console.log('✅ Invitations response:', response.data);
    console.log('✅ Number of invitations:', response.data.data?.length || 0);
    return response.data.data || [];
  } catch (error: any) {
    console.error('❌ Error fetching invitations:', error.response?.data || error.message);
    throw error;
  }
};

export const acceptInvitation = async (invitation_id: string): Promise<string> => {
  const config = await getAuthHeaders();
  const response = await axios.put(`${API_URL}/invitations/${invitation_id}/accept`, {}, config);
  return response.data.session_id;
};

export const declineInvitation = async (invitation_id: string): Promise<void> => {
  const config = await getAuthHeaders();
  await axios.put(`${API_URL}/invitations/${invitation_id}/decline`, {}, config);
};
