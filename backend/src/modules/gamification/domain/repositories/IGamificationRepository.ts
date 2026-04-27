import {
  Badge,
  UserBadge,
  ReadingStreak,
  ReadingChallenge,
  MotivationalQuote,
  CreateChallengeDTO,
} from '../entities/Gamification';

export interface IGamificationRepository {
  // Badges
  getAllBadges(): Promise<Badge[]>;
  getUserBadges(userId: string): Promise<UserBadge[]>;
  awardBadge(userId: string, badgeId: string): Promise<UserBadge>;
  hasUserEarnedBadge(userId: string, badgeId: string): Promise<boolean>;

  // Streaks
  getStreak(userId: string): Promise<ReadingStreak | null>;
  upsertStreak(userId: string): Promise<ReadingStreak>;
  resetCurrentStreak(userId: string): Promise<void>;

  // Challenges
  createChallenge(data: CreateChallengeDTO): Promise<ReadingChallenge>;
  getUserChallenges(userId: string, status?: string): Promise<ReadingChallenge[]>;
  getChallengeById(challengeId: string): Promise<ReadingChallenge | null>;
  updateChallengeProgress(
    challengeId: string,
    booksDelta: number,
    pagesDelta: number,
    minutesDelta: number
  ): Promise<ReadingChallenge>;
  deleteChallenge(challengeId: string, userId: string): Promise<void>;
  expireOverdueChallenges(): Promise<void>;

  // Quotes
  getRandomQuote(): Promise<MotivationalQuote | null>;
  getQuoteById(quoteId: string): Promise<MotivationalQuote | null>;
  recordDailyInteraction(userId: string, quoteId: string): Promise<boolean>; // returns true if first interaction today

  // Books completed count (for badge evaluation)
  getCompletedBooksCount(userId: string): Promise<number>;
}
