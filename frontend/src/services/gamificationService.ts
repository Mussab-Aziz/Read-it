import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';

// ---- Types ----

export interface Badge {
  badge_id: string;
  name: string;
  description: string;
  icon_url?: string;
  required_books: number;
}

export interface UserBadge extends Badge {
  user_badge_id: string;
  earned_at: string;
  badge_name: string;
  badge_description: string;
  badge_icon_url?: string;
}

export interface ReadingStreak {
  streak_id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_reading_date: string | null;
  updated_at: string;
}

export type ChallengeType = 'daily' | 'weekly' | 'monthly';
export type ChallengeStatus = 'active' | 'completed' | 'failed';

export interface ReadingChallenge {
  challenge_id: string;
  user_id: string;
  title: string;
  description?: string;
  type: ChallengeType;
  goal_books?: number;
  goal_pages?: number;
  goal_minutes?: number;
  current_books: number;
  current_pages: number;
  current_minutes: number;
  status: ChallengeStatus;
  start_date: string;
  end_date: string;
  created_at: string;
}

export interface MotivationalQuote {
  quote_id: string;
  text: string;
  author?: string;
}

export interface DailyQuoteResponse {
  quote: MotivationalQuote;
  is_first_interaction: boolean;
}

export interface GamificationSummary {
  streak: ReadingStreak;
  badges: UserBadge[];
  activeChallenges: ReadingChallenge[];
  completedChallenges: ReadingChallenge[];
}

export interface CreateChallengeData {
  title: string;
  description?: string;
  type: ChallengeType;
  goal_books?: number;
  goal_pages?: number;
  goal_minutes?: number;
  start_date: string;
  end_date: string;
}

// ---- Helpers ----

const getHeaders = async (): Promise<HeadersInit> => {
  const token = await AsyncStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
};

const handleResponse = async (res: Response) => {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error((data && (data.error || data.message)) || `HTTP ${res.status}`);
  }
  return data;
};

// ---- API Calls ----

export const getAllBadges = async (): Promise<Badge[]> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.ALL_BADGES, {
    headers: await getHeaders(),
  });
  const data = await handleResponse(res);
  return data.badges;
};

export const getMyBadges = async (): Promise<UserBadge[]> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.MY_BADGES, {
    headers: await getHeaders(),
  });
  const data = await handleResponse(res);
  return data.badges;
};

export const getFriendBadges = async (friendId: string): Promise<UserBadge[]> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.FRIEND_BADGES(friendId), {
    headers: await getHeaders(),
  });
  const data = await handleResponse(res);
  return data.badges;
};

export const getMyStreak = async (): Promise<ReadingStreak> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.STREAK, {
    headers: await getHeaders(),
  });
  const data = await handleResponse(res);
  return data.streak;
};

export const recordReadingActivity = async (
  pagesRead: number,
  minutesRead: number
): Promise<ReadingStreak> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.RECORD_ACTIVITY, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify({ pages_read: pagesRead, minutes_read: minutesRead }),
  });
  const data = await handleResponse(res);
  return data.streak;
};

export const notifyBookCompleted = async (): Promise<UserBadge[]> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.BOOK_COMPLETED, {
    method: 'POST',
    headers: await getHeaders(),
  });
  const data = await handleResponse(res);
  return data.new_badges;
};

export const getMyChallenges = async (
  status?: ChallengeStatus
): Promise<ReadingChallenge[]> => {
  const url = status
    ? `${API_ENDPOINTS.GAMIFICATION.CHALLENGES}?status=${status}`
    : API_ENDPOINTS.GAMIFICATION.CHALLENGES;
  const res = await fetch(url, { headers: await getHeaders() });
  const data = await handleResponse(res);
  return data.challenges;
};

export const createChallenge = async (
  payload: CreateChallengeData
): Promise<ReadingChallenge> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.CHALLENGES, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await handleResponse(res);
  return data.challenge;
};

export const updateChallengeProgress = async (
  challengeId: string,
  delta: { books_delta?: number; pages_delta?: number; minutes_delta?: number }
): Promise<ReadingChallenge> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.CHALLENGE_PROGRESS(challengeId), {
    method: 'PATCH',
    headers: await getHeaders(),
    body: JSON.stringify(delta),
  });
  const data = await handleResponse(res);
  return data.challenge;
};

export const deleteChallenge = async (challengeId: string): Promise<void> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.DELETE_CHALLENGE(challengeId), {
    method: 'DELETE',
    headers: await getHeaders(),
  });
  await handleResponse(res);
};

export const getDailyQuote = async (): Promise<DailyQuoteResponse> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.DAILY_QUOTE, {
    headers: await getHeaders(),
  });
  return handleResponse(res);
};

export const getGamificationSummary = async (): Promise<GamificationSummary> => {
  const res = await fetch(API_ENDPOINTS.GAMIFICATION.SUMMARY, {
    headers: await getHeaders(),
  });
  const data = await handleResponse(res);
  return data.summary;
};
