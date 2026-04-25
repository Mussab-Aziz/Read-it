import { Router } from 'express';
import { CoReadingController } from '../controllers/CoReadingController';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();
const controller = new CoReadingController();

// Session management
router.post('/sessions', authenticateToken, controller.createSession);
router.get('/sessions/active', authenticateToken, controller.getUserActiveSessions);
router.get('/sessions/completed', authenticateToken, controller.getUserCompletedSessions);
router.get('/sessions/:session_id', authenticateToken, controller.getSessionById);
router.put('/sessions/:session_id/status', authenticateToken, controller.updateSessionStatus);
router.delete('/sessions/:session_id', authenticateToken, controller.deleteSession);

// Participant management
router.post('/sessions/:session_id/participants', authenticateToken, controller.addParticipants);
router.delete('/sessions/:session_id/participants/leave', authenticateToken, controller.leaveSession);
router.get('/sessions/:session_id/participants', authenticateToken, controller.getSessionParticipants);
router.put('/sessions/:session_id/participants/location', authenticateToken, controller.updateParticipantLocation);

// Progress tracking
router.post('/sessions/:session_id/progress', authenticateToken, controller.recordProgress);
router.get('/sessions/:session_id/progress', authenticateToken, controller.getUserProgressInSession);

// Notes
router.post('/sessions/:session_id/notes', authenticateToken, controller.createNote);
router.get('/sessions/:session_id/notes', authenticateToken, controller.getSessionNotes);
router.delete('/notes/:note_id', authenticateToken, controller.deleteNote);

// Invitations
router.get('/invitations', authenticateToken, controller.getPendingInvitations);
router.put('/invitations/:invitation_id/accept', authenticateToken, controller.acceptInvitation);
router.put('/invitations/:invitation_id/decline', authenticateToken, controller.declineInvitation);

export default router;
