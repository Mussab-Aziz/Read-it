import { Router } from 'express';
import { GamificationController } from '../controllers/GamificationController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();
const controller = new GamificationController();

// ---- Badges ----
// GET  /api/gamification/badges           – all available badges (catalogue)
router.get('/badges', authenticateToken, controller.getAllBadges);
// GET  /api/gamification/badges/me        – badges earned by the current user
router.get('/badges/me', authenticateToken, controller.getMyBadges);
// GET  /api/gamification/badges/friends/:friendId – view a friend's badges
router.get('/badges/friends/:friendId', authenticateToken, controller.getFriendBadges);

// ---- Streaks ----
// GET  /api/gamification/streaks          – current user's streak info
router.get('/streaks', authenticateToken, controller.getMyStreak);
// POST /api/gamification/streaks/record   – record a reading session (update streak + challenges)
router.post('/streaks/record', authenticateToken, controller.recordReadingActivity);

// ---- Book completion ----
// POST /api/gamification/books/completed  – triggered when a book hits 100% progress
router.post('/books/completed', authenticateToken, controller.onBookCompleted);

// ---- Challenges ----
// POST   /api/gamification/challenges                              – create challenge
router.post('/challenges', authenticateToken, controller.createChallenge);
// GET    /api/gamification/challenges?status=active|completed|failed – list challenges
router.get('/challenges', authenticateToken, controller.getMyChallenges);
// PATCH  /api/gamification/challenges/:challengeId/progress       – update progress manually
router.patch('/challenges/:challengeId/progress', authenticateToken, controller.updateChallengeProgress);
// DELETE /api/gamification/challenges/:challengeId                 – delete a challenge
router.delete('/challenges/:challengeId', authenticateToken, controller.deleteChallenge);

// ---- Daily motivational quote ----
// GET /api/gamification/daily-quote  – returns quote + whether it's the first interaction today
router.get('/daily-quote', authenticateToken, controller.getDailyQuote);

// ---- Gamification summary (analytics integration) ----
// GET /api/gamification/summary
router.get('/summary', authenticateToken, controller.getSummary);

export default router;
