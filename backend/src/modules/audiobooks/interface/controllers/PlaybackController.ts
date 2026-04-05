import { Request, Response, NextFunction } from 'express';
import { AudiobookService } from '../../application/services/AudiobookService';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { PlaybackHistoryDTO } from '../../domain/entities/Audiobook';

export class PlaybackController {
  private audiobookService: AudiobookService;

  constructor() {
    this.audiobookService = new AudiobookService();
  }

  // Save playback position
  savePlaybackPosition = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const { audiobookId, currentPositionMs, totalDurationMs } = req.body;

      // Validate required fields
      if (!audiobookId) {
        return res.status(400).json({
          status: 'error',
          message: 'Audiobook ID is required',
        });
      }

      if (currentPositionMs === undefined || currentPositionMs < 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Current position must be a non-negative number',
        });
      }

      if (!totalDurationMs || totalDurationMs <= 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Total duration must be greater than 0',
        });
      }

      // Check if audiobook exists
      const audiobook = await this.audiobookService.getAudiobook(audiobookId);
      if (!audiobook) {
        return res.status(404).json({
          status: 'error',
          message: 'Audiobook not found',
        });
      }

      const playbackData: PlaybackHistoryDTO = {
        audiobook_id: audiobookId,
        user_id: userId,
        current_position_milliseconds: currentPositionMs,
        total_duration_milliseconds: totalDurationMs,
        is_completed: currentPositionMs >= totalDurationMs * 0.95, // Mark as completed if 95% through
      };

      const history = await this.audiobookService.savePlaybackPosition(playbackData);

      res.status(200).json({
        status: 'success',
        message: 'Playback position saved',
        data: { history },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get current playback for an audiobook
  getCurrentPlayback = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const { audiobookId } = req.params;

      if (!audiobookId) {
        return res.status(400).json({
          status: 'error',
          message: 'Audiobook ID is required',
        });
      }

      const history = await this.audiobookService.getCurrentPlayback(audiobookId, userId);

      if (!history) {
        return res.status(404).json({
          status: 'error',
          message: 'No playback history found',
        });
      }

      res.status(200).json({
        status: 'success',
        data: { history },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get user's playback history
  getPlaybackHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const histories = await this.audiobookService.getPlaybackHistory(userId, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { histories, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get recently played audiobooks
  getRecentlyPlayed = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

      const histories = await this.audiobookService.getRecentlyPlayed(userId, limit);

      res.status(200).json({
        status: 'success',
        data: { histories },
      });
    } catch (error) {
      next(error);
    }
  };

  // Mark audiobook as completed
  markAsCompleted = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const { audiobookId } = req.params;

      if (!audiobookId) {
        return res.status(400).json({
          status: 'error',
          message: 'Audiobook ID is required',
        });
      }

      const history = await this.audiobookService.markAsCompleted(audiobookId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Audiobook marked as completed',
        data: { history },
      });
    } catch (error) {
      next(error);
    }
  };

  // Clear playback history
  clearPlaybackHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      await this.audiobookService.clearPlaybackHistory(userId);

      res.status(200).json({
        status: 'success',
        message: 'Playback history cleared',
      });
    } catch (error) {
      next(error);
    }
  };

  // Request download
  requestDownload = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const { audiobookId } = req.params;

      if (!audiobookId) {
        return res.status(400).json({
          status: 'error',
          message: 'Audiobook ID is required',
        });
      }

      // Check if audiobook exists
      const audiobook = await this.audiobookService.getAudiobook(audiobookId);
      if (!audiobook) {
        return res.status(404).json({
          status: 'error',
          message: 'Audiobook not found',
        });
      }

      const download = await this.audiobookService.getOrCreateDownload(audiobookId, userId);

      res.status(200).json({
        status: 'success',
        message: 'Download initiated',
        data: { download },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get user's downloads
  getUserDownloads = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const downloads = await this.audiobookService.getUserDownloads(userId, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { downloads, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  // Add review
  addReview = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const { audiobookId } = req.params;
      const { rating, reviewText } = req.body;

      if (!audiobookId) {
        return res.status(400).json({
          status: 'error',
          message: 'Audiobook ID is required',
        });
      }

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({
          status: 'error',
          message: 'Rating must be between 1 and 5',
        });
      }

      // Check if audiobook exists
      const audiobook = await this.audiobookService.getAudiobook(audiobookId);
      if (!audiobook) {
        return res.status(404).json({
          status: 'error',
          message: 'Audiobook not found',
        });
      }

      const review = await this.audiobookService.addReview(
        audiobookId,
        userId,
        rating,
        reviewText
      );

      res.status(201).json({
        status: 'success',
        message: 'Review added successfully',
        data: { review },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get audiobook reviews
  getAudiobookReviews = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { audiobookId } = req.params;

      if (!audiobookId) {
        return res.status(400).json({
          status: 'error',
          message: 'Audiobook ID is required',
        });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const reviews = await this.audiobookService.getAudiobookReviews(audiobookId, limit, offset);
      const averageRating = await this.audiobookService.getAverageRating(audiobookId);

      res.status(200).json({
        status: 'success',
        data: { reviews, averageRating, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  // Update review
  updateReview = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const { reviewId } = req.params;
      const { rating, reviewText } = req.body;

      if (!rating && !reviewText) {
        return res.status(400).json({
          status: 'error',
          message: 'Rating or review text must be provided',
        });
      }

      const review = await this.audiobookService.updateReview(reviewId, rating, reviewText);

      res.status(200).json({
        status: 'success',
        message: 'Review updated successfully',
        data: { review },
      });
    } catch (error) {
      next(error);
    }
  };

  // Delete review
  deleteReview = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const { reviewId } = req.params;

      const deleted = await this.audiobookService.deleteReview(reviewId);

      if (!deleted) {
        return res.status(404).json({
          status: 'error',
          message: 'Review not found',
        });
      }

      res.status(200).json({
        status: 'success',
        message: 'Review deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}
