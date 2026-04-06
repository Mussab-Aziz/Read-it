import { Audiobook, CreateAudiobookDTO, UpdateAudiobookDTO, PlaybackHistory, PlaybackHistoryDTO, AudiobookReview, AudiobookDownload } from '../entities/Audiobook';

export interface IAudiobookRepository {
  // Audiobook CRUD operations
  create(bookData: CreateAudiobookDTO): Promise<Audiobook>;
  getById(audiobookId: string): Promise<Audiobook | null>;
  getByBookId(bookId: string): Promise<Audiobook | null>;
  getAll(limit?: number, offset?: number): Promise<Audiobook[]>;
  getPublished(limit?: number, offset?: number): Promise<Audiobook[]>;
  getByUploaderId(uploaderId: string, limit?: number, offset?: number): Promise<Audiobook[]>;
  update(audiobookId: string, updateData: UpdateAudiobookDTO): Promise<Audiobook>;
  delete(audiobookId: string): Promise<boolean>;
  
  // View and download tracking
  incrementViewCount(audiobookId: string): Promise<void>;
  incrementDownloadCount(audiobookId: string): Promise<void>;
  
  // Search and filter
  search(query: string, limit?: number, offset?: number): Promise<Audiobook[]>;
}

export interface IPlaybackHistoryRepository {
  // Playback tracking
  createOrUpdate(data: PlaybackHistoryDTO): Promise<PlaybackHistory>;
  getByAudiobookAndUser(audiobookId: string, userId: string): Promise<PlaybackHistory | null>;
  getUserPlaybackHistories(userId: string, limit?: number, offset?: number): Promise<PlaybackHistory[]>;
  getRecentlyPlayed(userId: string, limit?: number): Promise<PlaybackHistory[]>;
  updatePlaybackPosition(audiobookId: string, userId: string, positionMs: number): Promise<PlaybackHistory>;
  markAsCompleted(audiobookId: string, userId: string): Promise<PlaybackHistory>;
  delete(history_id: string): Promise<boolean>;
}

export interface IAudiobookDownloadRepository {
  // Download tracking
  createDownload(audiobookId: string, userId: string): Promise<AudiobookDownload>;
  getDownload(audiobookId: string, userId: string): Promise<AudiobookDownload | null>;
  markAsCompleted(downloadId: string): Promise<AudiobookDownload>;
  getUserDownloads(userId: string, limit?: number, offset?: number): Promise<AudiobookDownload[]>;
  getAudiobookDownloads(audiobookId: string, limit?: number, offset?: number): Promise<AudiobookDownload[]>;
  delete(downloadId: string): Promise<boolean>;
}

export interface IAudiobookReviewRepository {
  // Review management
  createReview(data: Omit<AudiobookReview, 'review_id' | 'created_at' | 'updated_at'>): Promise<AudiobookReview>;
  getReview(reviewId: string): Promise<AudiobookReview | null>;
  getAudiobookReviews(audiobookId: string, limit?: number, offset?: number): Promise<AudiobookReview[]>;
  getUserReview(audiobookId: string, userId: string): Promise<AudiobookReview | null>;
  updateReview(reviewId: string, updateData: Partial<AudiobookReview>): Promise<AudiobookReview>;
  deleteReview(reviewId: string): Promise<boolean>;
  getAudiobookAverageRating(audiobookId: string): Promise<number>;
}
