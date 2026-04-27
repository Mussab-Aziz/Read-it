import { IGamificationRepository } from '../../domain/repositories/IGamificationRepository';
import { GamificationRepository } from '../../infrastructure/repositories/GamificationRepository';
import {
  Badge,
  UserBadge,
  ReadingStreak,
  ReadingChallenge,
  DailyQuoteResponse,
  CreateChallengeDTO,
  UpdateChallengeProgressDTO,
} from '../../domain/entities/Gamification';
import { NotificationService } from '../../../notifications/application/services/NotificationService';

export class GamificationService {
  private repository: IGamificationRepository;
  private notificationService: NotificationService;

  constructor() {
    this.repository = new GamificationRepository();
    this.notificationService = new NotificationService();
  }

  // ---- Badges ----

  async getAllBadges(): Promise<Badge[]> {
    return this.repository.getAllBadges();
  }

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    return this.repository.getUserBadges(userId);
  }

  async getFriendBadges(friendId: string): Promise<UserBadge[]> {
    return this.repository.getUserBadges(friendId);
  }

  /**
   * Called after a book is marked as completed (reading_progress = 100).
   * Evaluates all badge thresholds and awards any newly earned badges.
   * Sends a notification for each new badge.
   */
  async evaluateAndAwardBadges(userId: string): Promise<UserBadge[]> {
    const completedCount = await this.repository.getCompletedBooksCount(userId);
    const allBadges = await this.repository.getAllBadges();
    const newlyEarned: UserBadge[] = [];

    for (const badge of allBadges) {
      if (completedCount >= badge.required_books) {
        const alreadyEarned = await this.repository.hasUserEarnedBadge(userId, badge.badge_id);
        if (!alreadyEarned) {
          const earned = await this.repository.awardBadge(userId, badge.badge_id);
          newlyEarned.push({ ...earned, badge_name: badge.name, badge_description: badge.description });

          // Notify user
          await this.notificationService.createNotification({
            user_id: userId,
            type: 'badge_earned',
            title: `Badge Earned: ${badge.name}!`,
            message: `Congratulations! You've earned the "${badge.name}" badge. ${badge.description}`,
          });
        }
      }
    }

    return newlyEarned;
  }

  // ---- Streaks ----

  async getStreak(userId: string): Promise<ReadingStreak> {
    const streak = await this.repository.getStreak(userId);
    if (!streak) {
      return {
        streak_id: '',
        user_id: userId,
        current_streak: 0,
        longest_streak: 0,
        last_reading_date: null,
        updated_at: new Date(),
      };
    }

    // Check if the streak is broken (last read was not today or yesterday)
    if (streak.current_streak > 0 && streak.last_reading_date) {
      const today = new Date().toISOString().slice(0, 10);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().slice(0, 10);
      const lastDate = new Date(streak.last_reading_date).toISOString().slice(0, 10);

      if (lastDate !== today && lastDate !== yesterdayStr) {
        // Streak is broken — reset in DB and return 0
        await this.repository.resetCurrentStreak(userId);
        return { ...streak, current_streak: 0 };
      }
    }

    return streak;
  }

  /**
   * Records a reading activity for today and updates the streak.
   * Also updates active challenges and expires overdue ones.
   * Should be called whenever a user reads (e.g., progress update).
   */
  async recordReadingActivity(
    userId: string,
    pagesRead: number,
    minutesRead: number
  ): Promise<ReadingStreak> {
    // Update streak
    const streak = await this.repository.upsertStreak(userId);

    // Expire any overdue challenges
    await this.repository.expireOverdueChallenges();

    // Update active challenges for this user
    const activeChallenges = await this.repository.getUserChallenges(userId, 'active');
    for (const challenge of activeChallenges) {
      await this.repository.updateChallengeProgress(
        challenge.challenge_id,
        0,
        pagesRead,
        minutesRead
      );
    }

    // Check if streak milestone notifications are needed (every 7 days)
    if (streak.current_streak > 0 && streak.current_streak % 7 === 0) {
      await this.notificationService.createNotification({
        user_id: userId,
        type: 'streak_milestone',
        title: `🔥 ${streak.current_streak}-Day Reading Streak!`,
        message: `Amazing! You've maintained a ${streak.current_streak}-day reading streak. Keep it up!`,
      });
    }

    return streak;
  }

  /**
   * Should be called when a book is fully completed (reading_progress = 100).
   */
  async onBookCompleted(userId: string): Promise<UserBadge[]> {
    // Expire overdue challenges first
    await this.repository.expireOverdueChallenges();

    // Increment books count in active challenges
    const activeChallenges = await this.repository.getUserChallenges(userId, 'active');
    for (const challenge of activeChallenges) {
      await this.repository.updateChallengeProgress(challenge.challenge_id, 1, 0, 0);
    }

    // Evaluate badges
    return this.evaluateAndAwardBadges(userId);
  }

  // ---- Challenges ----

  async createChallenge(data: CreateChallengeDTO): Promise<ReadingChallenge> {
    // Validate date range
    const start = new Date(data.start_date);
    const end = new Date(data.end_date);
    if (end <= start) {
      throw new Error('end_date must be after start_date');
    }

    // Validate at least one goal is set
    if (!data.goal_books && !data.goal_pages && !data.goal_minutes) {
      throw new Error('At least one goal (goal_books, goal_pages, or goal_minutes) must be provided');
    }

    // Validate type vs date range
    const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (data.type === 'daily' && diffDays > 1) {
      throw new Error('Daily challenges must span exactly 1 day');
    }
    if (data.type === 'weekly' && diffDays > 7) {
      throw new Error('Weekly challenges must span at most 7 days');
    }
    if (data.type === 'monthly' && diffDays > 31) {
      throw new Error('Monthly challenges must span at most 31 days');
    }

    await this.repository.expireOverdueChallenges();
    return this.repository.createChallenge(data);
  }

  async getUserChallenges(userId: string, status?: string): Promise<ReadingChallenge[]> {
    await this.repository.expireOverdueChallenges();
    return this.repository.getUserChallenges(userId, status);
  }

  async updateChallengeProgress(dto: UpdateChallengeProgressDTO): Promise<ReadingChallenge> {
    const challenge = await this.repository.getChallengeById(dto.challenge_id);
    if (!challenge) throw new Error('Challenge not found');
    if (challenge.user_id !== dto.user_id) throw new Error('Unauthorized');
    if (challenge.status !== 'active') throw new Error('Challenge is no longer active');

    const updated = await this.repository.updateChallengeProgress(
      dto.challenge_id,
      dto.books_delta || 0,
      dto.pages_delta || 0,
      dto.minutes_delta || 0
    );

    // Notify if just completed
    if (updated.status === 'completed') {
      await this.notificationService.createNotification({
        user_id: dto.user_id,
        type: 'challenge_completed',
        title: 'Challenge Completed!',
        message: `You've completed your "${updated.title}" reading challenge! 🎉`,
      });
    }

    return updated;
  }

  async deleteChallenge(challengeId: string, userId: string): Promise<void> {
    const challenge = await this.repository.getChallengeById(challengeId);
    if (!challenge) throw new Error('Challenge not found');
    if (challenge.user_id !== userId) throw new Error('Unauthorized');
    return this.repository.deleteChallenge(challengeId, userId);
  }

  // ---- Motivational Quote (first daily interaction) ----

  async getDailyQuote(userId: string): Promise<DailyQuoteResponse> {
    const quote = await this.repository.getRandomQuote();
    if (!quote) {
      throw new Error('No quotes available');
    }

    const isFirst = await this.repository.recordDailyInteraction(userId, quote.quote_id);

    // If not first interaction today, fetch the quote that was shown today
    if (!isFirst) {
      // Return a fresh random quote (user can re-open the app and see it again)
      return { quote, is_first_interaction: false };
    }

    return { quote, is_first_interaction: true };
  }

  // ---- Summary for analytics integration ----

  async getGamificationSummary(userId: string): Promise<{
    streak: ReadingStreak;
    badges: UserBadge[];
    activeChallenges: ReadingChallenge[];
    completedChallenges: ReadingChallenge[];
  }> {
    await this.repository.expireOverdueChallenges();
    const [streak, badges, activeChallenges, completedChallenges] = await Promise.all([
      this.getStreak(userId),
      this.repository.getUserBadges(userId),
      this.repository.getUserChallenges(userId, 'active'),
      this.repository.getUserChallenges(userId, 'completed'),
    ]);
    return { streak, badges, activeChallenges, completedChallenges };
  }
}
