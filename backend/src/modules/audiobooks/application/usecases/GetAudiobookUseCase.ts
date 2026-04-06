import { IAudiobookRepository, IPlaybackHistoryRepository } from '../../domain/repositories/IAudiobookRepository';
import { Audiobook, PlaybackHistory, PlaybackHistoryDTO } from '../../domain/entities/Audiobook';
import { NotFoundError } from '../../../../shared/utils/AppError';

export class GetAudiobookUseCase {
  constructor(private audiobookRepository: IAudiobookRepository) {}

  async execute(audiobookId: string): Promise<Audiobook> {
    const audiobook = await this.audiobookRepository.getById(audiobookId);
    
    if (!audiobook) {
      throw new NotFoundError('Audiobook not found');
    }

    // Increment view count
    await this.audiobookRepository.incrementViewCount(audiobookId);

    return audiobook;
  }
}

export class GetAudiobooksUseCase {
  constructor(private audiobookRepository: IAudiobookRepository) {}

  async execute(limit?: number, offset?: number): Promise<Audiobook[]> {
    return this.audiobookRepository.getPublished(limit, offset);
  }
}

export class GetUserAudiobooksUseCase {
  constructor(private audiobookRepository: IAudiobookRepository) {}

  async execute(uploaderId: string, limit?: number, offset?: number): Promise<Audiobook[]> {
    return this.audiobookRepository.getByUploaderId(uploaderId, limit, offset);
  }
}

export class SearchAudiobooksUseCase {
  constructor(private audiobookRepository: IAudiobookRepository) {}

  async execute(query: string, limit?: number, offset?: number): Promise<Audiobook[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    return this.audiobookRepository.search(query.trim(), limit, offset);
  }
}

export class SavePlaybackPositionUseCase {
  constructor(private playbackHistoryRepository: IPlaybackHistoryRepository) {}

  async execute(data: PlaybackHistoryDTO): Promise<PlaybackHistory> {
    return this.playbackHistoryRepository.createOrUpdate(data);
  }
}

export class GetPlaybackHistoryUseCase {
  constructor(private playbackHistoryRepository: IPlaybackHistoryRepository) {}

  async execute(userId: string, limit?: number, offset?: number): Promise<PlaybackHistory[]> {
    return this.playbackHistoryRepository.getUserPlaybackHistories(userId, limit, offset);
  }
}

export class GetRecentlyPlayedUseCase {
  constructor(private playbackHistoryRepository: IPlaybackHistoryRepository) {}

  async execute(userId: string, limit?: number): Promise<PlaybackHistory[]> {
    return this.playbackHistoryRepository.getRecentlyPlayed(userId, limit || 10);
  }
}

export class MarkAudiobookCompletedUseCase {
  constructor(private playbackHistoryRepository: IPlaybackHistoryRepository) {}

  async execute(audiobookId: string, userId: string): Promise<PlaybackHistory> {
    return this.playbackHistoryRepository.markAsCompleted(audiobookId, userId);
  }
}
