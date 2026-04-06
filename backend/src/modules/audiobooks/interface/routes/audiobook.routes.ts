import { Router } from 'express';
import { AudiobookController } from '../controllers/AudiobookController';
import { PlaybackController } from '../controllers/PlaybackController';
import { audioUpload } from '../../application/services/AudioFileHandler';
import { authenticateToken } from '../../../../shared/middleware/auth';

const router = Router();

const audiobookController = new AudiobookController();
const playbackController = new PlaybackController();

// ============================================================================
// AUDIOBOOK ROUTES
// ============================================================================

// Upload audiobook (requires authentication and file)
router.post(
  '/upload',
  authenticateToken,
  audioUpload.single('audioFile'),
  audiobookController.uploadAudiobook
);

// Search audiobooks (must come before :audiobookId)
router.get('/search', audiobookController.searchAudiobooks);

// Get all published audiobooks
router.get('/', audiobookController.getAllAudiobooks);

// Get user's audiobooks
router.get('/my-audiobooks', authenticateToken, audiobookController.getUserAudiobooks);

// Get audiobook by book ID
router.get('/book/:bookId', audiobookController.getAudiobookByBook);

// ============================================================================
// PLAYBACK & LISTENING ROUTES
// ============================================================================

// Save playback position
router.post('/playback/save', authenticateToken, playbackController.savePlaybackPosition);

// Get user's playback history (before :audiobookId)
router.get('/playback-history', authenticateToken, playbackController.getPlaybackHistory);

// Get recently played audiobooks
router.get('/recently-played', authenticateToken, playbackController.getRecentlyPlayed);

// Get current playback for an audiobook
router.get('/playback/:audiobookId', authenticateToken, playbackController.getCurrentPlayback);

// ============================================================================
// DOWNLOAD ROUTES
// ============================================================================

// Get user's downloads (before :audiobookId)
router.get('/downloads', authenticateToken, playbackController.getUserDownloads);

// ============================================================================
// REVIEW ROUTES (before :audiobookId routes)
// ============================================================================

// Get reviews for audiobook
router.get('/:audiobookId/reviews', playbackController.getAudiobookReviews);

// Add review for audiobook
router.post('/:audiobookId/reviews', authenticateToken, playbackController.addReview);

// Update review
router.put('/reviews/:reviewId', authenticateToken, playbackController.updateReview);

// Delete review
router.delete('/reviews/:reviewId', authenticateToken, playbackController.deleteReview);

// ============================================================================
// AUDIOBOOK DETAIL ROUTES (must be after specific routes)
// ============================================================================

// Get single audiobook details
router.get('/:audiobookId', audiobookController.getAudiobook);

// Stream audio file
router.get('/:audiobookId/stream', audiobookController.streamAudio);

// Update audiobook metadata (requires authentication and ownership)
router.put('/:audiobookId', authenticateToken, audiobookController.updateAudiobook);

// Publish audiobook
router.post('/:audiobookId/publish', authenticateToken, audiobookController.publishAudiobook);

// Mark audiobook as completed
router.post('/:audiobookId/complete', authenticateToken, playbackController.markAsCompleted);

// Request audiobook download
router.post('/:audiobookId/download', authenticateToken, playbackController.requestDownload);

// Delete audiobook
router.delete('/:audiobookId', authenticateToken, audiobookController.deleteAudiobook);

// Clear playback history
router.delete('/playback-history', authenticateToken, playbackController.clearPlaybackHistory);

export default router;
