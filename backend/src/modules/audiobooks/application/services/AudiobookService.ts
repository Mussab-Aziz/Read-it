import { AudiobookRepository, PlaybackHistoryRepository, AudiobookDownloadRepository, AudiobookReviewRepository } from '../../infrastructure/repositories/AudiobookRepository';
import { IAudiobookRepository, IPlaybackHistoryRepository, IAudiobookDownloadRepository, IAudiobookReviewRepository } from '../../domain/repositories/IAudiobookRepository';
import { Audiobook, CreateAudiobookDTO, PlaybackHistoryDTO, PlaybackHistory } from '../../domain/entities/Audiobook';

export class AudiobookService {
  private audiobookRepository: IAudiobookRepository;
  private playbackHistoryRepository: IPlaybackHistoryRepository;
  private downloadRepository: IAudiobookDownloadRepository;
  private reviewRepository: IAudiobookReviewRepository;

  constructor() {
    this.audiobookRepository = new AudiobookRepository();
    this.playbackHistoryRepository = new PlaybackHistoryRepository();
    this.downloadRepository = new AudiobookDownloadRepository();
    this.reviewRepository = new AudiobookReviewRepository();
  }

  // Audiobook management
  async uploadAudiobook(data: CreateAudiobookDTO): Promise<Audiobook> {
    return this.audiobookRepository.create(data);
  }

  async getAudiobook(audiobookId: string): Promise<Audiobook | null> {
    const audiobook = await this.audiobookRepository.getById(audiobookId);
    if (audiobook) {
      await this.audiobookRepository.incrementViewCount(audiobookId);
    }
    return audiobook;
  }

  async getAudiobookByBook(bookId: string): Promise<Audiobook | null> {
    return this.audiobookRepository.getByBookId(bookId);
  }

  async getAllAudiobooks(limit?: number, offset?: number): Promise<Audiobook[]> {
    return this.audiobookRepository.getPublished(limit, offset);
  }

  async getUserAudiobooks(uploaderId: string, limit?: number, offset?: number): Promise<Audiobook[]> {
    return this.audiobookRepository.getByUploaderId(uploaderId, limit, offset);
  }

  async searchAudiobooks(query: string, limit?: number, offset?: number): Promise<Audiobook[]> {
    return this.audiobookRepository.search(query, limit, offset);
  }

  async updateAudiobook(audiobookId: string, updateData: any): Promise<Audiobook> {
    return this.audiobookRepository.update(audiobookId, updateData);
  }

  async deleteAudiobook(audiobookId: string): Promise<boolean> {
    return this.audiobookRepository.delete(audiobookId);
  }

  async publishAudiobook(audiobookId: string): Promise<Audiobook> {
    return this.audiobookRepository.update(audiobookId, { is_published: true });
  }

  // Playback tracking
  async savePlaybackPosition(data: PlaybackHistoryDTO): Promise<PlaybackHistory> {
    return this.playbackHistoryRepository.createOrUpdate(data);
  }

  async getPlaybackHistory(userId: string, limit?: number, offset?: number): Promise<PlaybackHistory[]> {
    return this.playbackHistoryRepository.getUserPlaybackHistories(userId, limit, offset);
  }

  async getCurrentPlayback(audiobookId: string, userId: string): Promise<PlaybackHistory | null> {
    return this.playbackHistoryRepository.getByAudiobookAndUser(audiobookId, userId);
  }

  async getRecentlyPlayed(userId: string, limit?: number): Promise<PlaybackHistory[]> {
    return this.playbackHistoryRepository.getRecentlyPlayed(userId, limit || 10);
  }

  async markAsCompleted(audiobookId: string, userId: string): Promise<PlaybackHistory> {
    return this.playbackHistoryRepository.markAsCompleted(audiobookId, userId);
  }

  async clearPlaybackHistory(userId: string): Promise<void> {
    const histories = await this.playbackHistoryRepository.getUserPlaybackHistories(userId);
    for (const history of histories) {
      await this.playbackHistoryRepository.delete(history.history_id);
    }
  }

  // Download management
  async getOrCreateDownload(audiobookId: string, userId: string): Promise<any> {
    let download = await this.downloadRepository.getDownload(audiobookId, userId);
    if (!download) {
      download = await this.downloadRepository.createDownload(audiobookId, userId);
      await this.audiobookRepository.incrementDownloadCount(audiobookId);
    }
    return download;
  }

  async completeDownload(downloadId: string): Promise<any> {
    return this.downloadRepository.markAsCompleted(downloadId);
  }

  async getUserDownloads(userId: string, limit?: number, offset?: number): Promise<any[]> {
    return this.downloadRepository.getUserDownloads(userId, limit, offset);
  }

  // Review management
  async addReview(audiobookId: string, userId: string, rating: number, reviewText?: string): Promise<any> {
    return this.reviewRepository.createReview({
      audiobook_id: audiobookId,
      user_id: userId,
      rating,
      review_text: reviewText,
      helpful_count: 0,
    });
  }

  async updateReview(reviewId: string, rating?: number, reviewText?: string): Promise<any> {
    return this.reviewRepository.updateReview(reviewId, {
      rating,
      review_text: reviewText,
    } as any);
  }

  async getAudiobookReviews(audiobookId: string, limit?: number, offset?: number): Promise<any[]> {
    return this.reviewRepository.getAudiobookReviews(audiobookId, limit, offset);
  }

  async getAverageRating(audiobookId: string): Promise<number> {
    return this.reviewRepository.getAudiobookAverageRating(audiobookId);
  }

  async deleteReview(reviewId: string): Promise<boolean> {
    return this.reviewRepository.deleteReview(reviewId);
  }
}
