// =============================================
// Gamification Domain Entities
// =============================================

export type ChallengeType = 'daily' | 'weekly' | 'monthly';
export type ChallengeStatus = 'active' | 'completed' | 'failed';

export interface Badge {
  badge_id: string;
  name: string;
  description: string;
  icon_url?: string;
  required_books: number;
  created_at: Date;
}

export interface UserBadge {
  user_badge_id: string;
  user_id: string;
  badge_id: string;
  earned_at: Date;
  // joined fields
  badge_name?: string;
  badge_description?: string;
  badge_icon_url?: string;
  required_books?: number;
}

export interface ReadingStreak {
  streak_id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_reading_date: Date | null;
  updated_at: Date;
}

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
  start_date: Date;
  end_date: Date;
  created_at: Date;
  updated_at: Date;
}

export interface MotivationalQuote {
  quote_id: string;
  text: string;
  author?: string;
}

export interface DailyInteraction {
  interaction_id: string;
  user_id: string;
  interaction_date: Date;
  quote_shown_id?: string;
  created_at: Date;
}

// ---- DTOs ----

export interface CreateChallengeDTO {
  user_id: string;
  title: string;
  description?: string;
  type: ChallengeType;
  goal_books?: number;
  goal_pages?: number;
  goal_minutes?: number;
  start_date: string; // ISO date string
  end_date: string;   // ISO date string
}

export interface UpdateChallengeProgressDTO {
  challenge_id: string;
  user_id: string;
  books_delta?: number;
  pages_delta?: number;
  minutes_delta?: number;
}

export interface DailyQuoteResponse {
  quote: MotivationalQuote;
  is_first_interaction: boolean;
}
