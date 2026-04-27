import { Pool } from 'pg';
import pool from '../../../../shared/database/config';
import { IGamificationRepository } from '../../domain/repositories/IGamificationRepository';
import {
  Badge,
  UserBadge,
  ReadingStreak,
  ReadingChallenge,
  MotivationalQuote,
  CreateChallengeDTO,
} from '../../domain/entities/Gamification';

export class GamificationRepository implements IGamificationRepository {
  private db: Pool;

  constructor() {
    this.db = pool;
  }

  // ---- Badges ----

  async getAllBadges(): Promise<Badge[]> {
    const result = await this.db.query(
      'SELECT * FROM badges ORDER BY required_books ASC'
    );
    return result.rows;
  }

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    const result = await this.db.query(
      `SELECT ub.*, b.name AS badge_name, b.description AS badge_description,
              b.icon_url AS badge_icon_url, b.required_books
       FROM user_badges ub
       JOIN badges b ON ub.badge_id = b.badge_id
       WHERE ub.user_id = $1
       ORDER BY b.required_books ASC`,
      [userId]
    );
    return result.rows;
  }

  async awardBadge(userId: string, badgeId: string): Promise<UserBadge> {
    const result = await this.db.query(
      `INSERT INTO user_badges (user_id, badge_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, badge_id) DO NOTHING
       RETURNING *`,
      [userId, badgeId]
    );
    // If already existed, fetch it
    if (result.rows.length === 0) {
      const existing = await this.db.query(
        'SELECT * FROM user_badges WHERE user_id = $1 AND badge_id = $2',
        [userId, badgeId]
      );
      return existing.rows[0];
    }
    return result.rows[0];
  }

  async hasUserEarnedBadge(userId: string, badgeId: string): Promise<boolean> {
    const result = await this.db.query(
      'SELECT 1 FROM user_badges WHERE user_id = $1 AND badge_id = $2',
      [userId, badgeId]
    );
    return result.rowCount! > 0;
  }

  // ---- Streaks ----

  async getStreak(userId: string): Promise<ReadingStreak | null> {
    const result = await this.db.query(
      'SELECT * FROM reading_streaks WHERE user_id = $1',
      [userId]
    );
    return result.rows[0] || null;
  }

  async resetCurrentStreak(userId: string): Promise<void> {
    await this.db.query(
      `UPDATE reading_streaks SET current_streak = 0, updated_at = NOW() WHERE user_id = $1`,
      [userId]
    );
  }

  async upsertStreak(userId: string): Promise<ReadingStreak> {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

    // Fetch existing streak
    const existing = await this.getStreak(userId);

    if (!existing) {
      // First ever reading session
      const result = await this.db.query(
        `INSERT INTO reading_streaks (user_id, current_streak, longest_streak, last_reading_date)
         VALUES ($1, 1, 1, $2)
         RETURNING *`,
        [userId, today]
      );
      return result.rows[0];
    }

    const lastDate = existing.last_reading_date
      ? new Date(existing.last_reading_date).toISOString().slice(0, 10)
      : null;

    if (lastDate === today) {
      // Already counted today – no change
      return existing;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    let newStreak: number;
    if (lastDate === yesterdayStr) {
      // Consecutive day
      newStreak = existing.current_streak + 1;
    } else {
      // Streak broken
      newStreak = 1;
    }

    const newLongest = Math.max(newStreak, existing.longest_streak);

    const result = await this.db.query(
      `UPDATE reading_streaks
       SET current_streak = $1, longest_streak = $2, last_reading_date = $3, updated_at = NOW()
       WHERE user_id = $4
       RETURNING *`,
      [newStreak, newLongest, today, userId]
    );
    return result.rows[0];
  }

  // ---- Challenges ----

  async createChallenge(data: CreateChallengeDTO): Promise<ReadingChallenge> {
    const result = await this.db.query(
      `INSERT INTO reading_challenges
         (user_id, title, description, type, goal_books, goal_pages, goal_minutes, start_date, end_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        data.user_id,
        data.title,
        data.description || null,
        data.type,
        data.goal_books || null,
        data.goal_pages || null,
        data.goal_minutes || null,
        data.start_date,
        data.end_date,
      ]
    );
    return result.rows[0];
  }

  async getUserChallenges(userId: string, status?: string, limit: number = 50): Promise<ReadingChallenge[]> {
    let query = 'SELECT * FROM reading_challenges WHERE user_id = $1';
    const values: any[] = [userId];
    if (status) {
      query += ' AND status = $2';
      values.push(status);
    }
    query += ' ORDER BY created_at DESC LIMIT $' + (values.length + 1);
    values.push(limit);
    const result = await this.db.query(query, values);
    return result.rows;
  }

  async getChallengeById(challengeId: string): Promise<ReadingChallenge | null> {
    const result = await this.db.query(
      'SELECT * FROM reading_challenges WHERE challenge_id = $1',
      [challengeId]
    );
    return result.rows[0] || null;
  }

  async updateChallengeProgress(
    challengeId: string,
    booksDelta: number,
    pagesDelta: number,
    minutesDelta: number
  ): Promise<ReadingChallenge> {
    const result = await this.db.query(
      `UPDATE reading_challenges
       SET current_books   = current_books   + $1,
           current_pages   = current_pages   + $2,
           current_minutes = current_minutes + $3,
           updated_at      = NOW()
       WHERE challenge_id = $4
       RETURNING *`,
      [booksDelta, pagesDelta, minutesDelta, challengeId]
    );
    const challenge = result.rows[0] as ReadingChallenge;

    // Auto-complete if all set goals are met
    const booksGoalMet  = !challenge.goal_books   || challenge.current_books   >= challenge.goal_books;
    const pagesGoalMet  = !challenge.goal_pages   || challenge.current_pages   >= challenge.goal_pages;
    const minutesGoalMet = !challenge.goal_minutes || challenge.current_minutes >= challenge.goal_minutes;
    const hasAtLeastOneGoal = challenge.goal_books || challenge.goal_pages || challenge.goal_minutes;

    if (hasAtLeastOneGoal && booksGoalMet && pagesGoalMet && minutesGoalMet) {
      const completed = await this.db.query(
        `UPDATE reading_challenges SET status = 'completed', updated_at = NOW()
         WHERE challenge_id = $1 RETURNING *`,
        [challengeId]
      );
      return completed.rows[0];
    }
    return challenge;
  }

  async deleteChallenge(challengeId: string, userId: string): Promise<void> {
    await this.db.query(
      'DELETE FROM reading_challenges WHERE challenge_id = $1 AND user_id = $2',
      [challengeId, userId]
    );
  }

  async expireOverdueChallenges(): Promise<void> {
    await this.db.query(
      `UPDATE reading_challenges
       SET status = 'failed', updated_at = NOW()
       WHERE status = 'active' AND end_date < CURRENT_DATE`
    );
  }

  // ---- Quotes & Daily Interactions ----

  async getRandomQuote(): Promise<MotivationalQuote | null> {
    const result = await this.db.query(
      'SELECT * FROM motivational_quotes ORDER BY RANDOM() LIMIT 1'
    );
    return result.rows[0] || null;
  }

  async getQuoteById(quoteId: string): Promise<MotivationalQuote | null> {
    const result = await this.db.query(
      'SELECT * FROM motivational_quotes WHERE quote_id = $1',
      [quoteId]
    );
    return result.rows[0] || null;
  }

  /**
   * Records the user's first interaction for today.
   * Returns true if this IS the first interaction (a new row was inserted).
   */
  async recordDailyInteraction(userId: string, quoteId: string): Promise<boolean> {
    const result = await this.db.query(
      `INSERT INTO user_daily_interactions (user_id, interaction_date, quote_shown_id)
       VALUES ($1, CURRENT_DATE, $2)
       ON CONFLICT (user_id, interaction_date) DO NOTHING
       RETURNING interaction_id`,
      [userId, quoteId]
    );
    return result.rowCount! > 0;
  }

  // ---- Books completed (for badge evaluation) ----

  async getCompletedBooksCount(userId: string): Promise<number> {
    // Uses the library table: books that are fully read (progress = 100)
    const result = await this.db.query(
      `SELECT COUNT(*) FROM user_library
       WHERE user_id = $1 AND reading_progress >= 100`,
      [userId]
    );
    return parseInt(result.rows[0].count, 10);
  }
}
