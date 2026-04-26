import { Response } from 'express';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { GamificationService } from '../../application/services/GamificationService';
import { CreateChallengeDTO, UpdateChallengeProgressDTO } from '../../domain/entities/Gamification';

export class GamificationController {
  private service: GamificationService;

  constructor() {
    this.service = new GamificationService();
  }

  // ---- Badges ----

  /** GET /api/gamification/badges */
  getAllBadges = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const badges = await this.service.getAllBadges();
      res.status(200).json({ badges });
    } catch (error: any) {
      console.error('Error fetching badges:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /** GET /api/gamification/badges/me */
  getMyBadges = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const badges = await this.service.getUserBadges(userId);
      res.status(200).json({ badges });
    } catch (error: any) {
      console.error('Error fetching user badges:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /** GET /api/gamification/badges/friends/:friendId */
  getFriendBadges = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { friendId } = req.params;
      const badges = await this.service.getFriendBadges(friendId);
      res.status(200).json({ badges });
    } catch (error: any) {
      console.error('Error fetching friend badges:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  // ---- Streaks ----

  /** GET /api/gamification/streaks */
  getMyStreak = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const streak = await this.service.getStreak(userId);
      res.status(200).json({ streak });
    } catch (error: any) {
      console.error('Error fetching streak:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * POST /api/gamification/streaks/record
   * Body: { pages_read, minutes_read }
   * Called from the reading module whenever a user records reading activity.
   */
  recordReadingActivity = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { pages_read = 0, minutes_read = 0 } = req.body;

      if (typeof pages_read !== 'number' || typeof minutes_read !== 'number') {
        res.status(400).json({ error: 'pages_read and minutes_read must be numbers' });
        return;
      }

      const streak = await this.service.recordReadingActivity(userId, pages_read, minutes_read);
      res.status(200).json({ streak });
    } catch (error: any) {
      console.error('Error recording reading activity:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * POST /api/gamification/books/completed
   * Body: {} (just the authenticated user's ID is needed)
   * Called when a book is marked 100% complete.
   */
  onBookCompleted = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const newBadges = await this.service.onBookCompleted(userId);
      res.status(200).json({
        message: 'Book completion recorded',
        new_badges: newBadges,
      });
    } catch (error: any) {
      console.error('Error processing book completion:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  // ---- Challenges ----

  /** POST /api/gamification/challenges */
  createChallenge = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { title, description, type, goal_books, goal_pages, goal_minutes, start_date, end_date } = req.body;

      if (!title || !type || !start_date || !end_date) {
        res.status(400).json({ error: 'title, type, start_date, and end_date are required' });
        return;
      }

      if (!['daily', 'weekly', 'monthly'].includes(type)) {
        res.status(400).json({ error: 'type must be daily, weekly, or monthly' });
        return;
      }

      const data: CreateChallengeDTO = {
        user_id: userId,
        title,
        description,
        type,
        goal_books,
        goal_pages,
        goal_minutes,
        start_date,
        end_date,
      };

      const challenge = await this.service.createChallenge(data);
      res.status(201).json({ challenge });
    } catch (error: any) {
      console.error('Error creating challenge:', error);
      if (
        error.message.includes('end_date') ||
        error.message.includes('goal') ||
        error.message.includes('challenges must')
      ) {
        res.status(400).json({ error: error.message });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /** GET /api/gamification/challenges */
  getMyChallenges = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { status } = req.query;
      const challenges = await this.service.getUserChallenges(userId, status as string | undefined);
      res.status(200).json({ challenges });
    } catch (error: any) {
      console.error('Error fetching challenges:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * PATCH /api/gamification/challenges/:challengeId/progress
   * Body: { books_delta?, pages_delta?, minutes_delta? }
   */
  updateChallengeProgress = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { challengeId } = req.params;
      const { books_delta, pages_delta, minutes_delta } = req.body;

      const dto: UpdateChallengeProgressDTO = {
        challenge_id: challengeId,
        user_id: userId,
        books_delta,
        pages_delta,
        minutes_delta,
      };

      const challenge = await this.service.updateChallengeProgress(dto);
      res.status(200).json({ challenge });
    } catch (error: any) {
      console.error('Error updating challenge progress:', error);
      if (error.message === 'Challenge not found') {
        res.status(404).json({ error: error.message }); return;
      }
      if (error.message === 'Unauthorized' || error.message === 'Challenge is no longer active') {
        res.status(403).json({ error: error.message }); return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /** DELETE /api/gamification/challenges/:challengeId */
  deleteChallenge = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const { challengeId } = req.params;
      await this.service.deleteChallenge(challengeId, userId);
      res.status(200).json({ message: 'Challenge deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting challenge:', error);
      if (error.message === 'Challenge not found') {
        res.status(404).json({ error: error.message }); return;
      }
      if (error.message === 'Unauthorized') {
        res.status(403).json({ error: error.message }); return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  // ---- Motivational Quote ----

  /** GET /api/gamification/daily-quote */
  getDailyQuote = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const result = await this.service.getDailyQuote(userId);
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Error fetching daily quote:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  // ---- Summary ----

  /** GET /api/gamification/summary */
  getSummary = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

      const summary = await this.service.getGamificationSummary(userId);
      res.status(200).json({ summary });
    } catch (error: any) {
      console.error('Error fetching gamification summary:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
