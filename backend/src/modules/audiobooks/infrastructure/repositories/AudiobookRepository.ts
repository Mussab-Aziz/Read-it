import pool from '../../../../shared/database/config';
import { Audiobook, CreateAudiobookDTO, UpdateAudiobookDTO, PlaybackHistory, PlaybackHistoryDTO, AudiobookReview, AudiobookDownload } from '../../domain/entities/Audiobook';
import { IAudiobookRepository, IPlaybackHistoryRepository, IAudiobookDownloadRepository, IAudiobookReviewRepository } from '../../domain/repositories/IAudiobookRepository';
import { ValidationError, NotFoundError } from '../../../../shared/utils/AppError';

export class AudiobookRepository implements IAudiobookRepository {
  async create(bookData: CreateAudiobookDTO): Promise<Audiobook> {
    const query = `
      INSERT INTO audiobooks (
        book_id, uploader_id, title, description, narrator_name, file_url,
        file_size_mb, file_format, duration_milliseconds, duration_seconds,
        cover_image_url, pricing_type, selling_price, platform_fee, is_published
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *;
    `;

    const values = [
      bookData.book_id,
      bookData.uploader_id,
      bookData.title,
      bookData.description || null,
      bookData.narrator_name || null,
      bookData.file_url,
      bookData.file_size_mb || 0,
      bookData.file_format,
      bookData.duration_milliseconds,
      bookData.duration_seconds,
      bookData.cover_image_url || null,
      bookData.pricing_type,
      bookData.selling_price || 0,
      bookData.platform_fee || 0,
      bookData.is_published || false,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async getById(audiobookId: string): Promise<Audiobook | null> {
    const query = 'SELECT * FROM audiobooks WHERE audiobook_id = $1;';
    const result = await pool.query(query, [audiobookId]);
    return result.rows[0] || null;
  }

  async getByBookId(bookId: string): Promise<Audiobook | null> {
    const query = 'SELECT * FROM audiobooks WHERE book_id = $1;';
    const result = await pool.query(query, [bookId]);
    return result.rows[0] || null;
  }

  async getAll(limit?: number, offset?: number): Promise<Audiobook[]> {
    let query = 'SELECT * FROM audiobooks WHERE is_available = true';
    const values: any[] = [];

    if (limit) {
      query += ` LIMIT ${limit}`;
      if (offset) {
        query += ` OFFSET ${offset}`;
      }
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  async getPublished(limit?: number, offset?: number): Promise<Audiobook[]> {
    let query = 'SELECT * FROM audiobooks WHERE is_published = true AND is_available = true ORDER BY created_at DESC';
    const values: any[] = [];

    if (limit) {
      query += ` LIMIT ${limit}`;
      if (offset) {
        query += ` OFFSET ${offset}`;
      }
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  async getByUploaderId(uploaderId: string, limit?: number, offset?: number): Promise<Audiobook[]> {
    let query = 'SELECT * FROM audiobooks WHERE uploader_id = $1 ORDER BY created_at DESC';
    let values: any[] = [uploaderId];

    if (limit) {
      query += ` LIMIT ${limit}`;
      if (offset) {
        query += ` OFFSET ${offset}`;
      }
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  async update(audiobookId: string, updateData: UpdateAudiobookDTO): Promise<Audiobook> {
    const audiobook = await this.getById(audiobookId);
    if (!audiobook) {
      throw new NotFoundError('Audiobook not found');
    }

    const setFields: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;

    if (updateData.title !== undefined) {
      setFields.push(`title = $${paramCounter}`);
      values.push(updateData.title);
      paramCounter++;
    }
    if (updateData.description !== undefined) {
      setFields.push(`description = $${paramCounter}`);
      values.push(updateData.description);
      paramCounter++;
    }
    if (updateData.narrator_name !== undefined) {
      setFields.push(`narrator_name = $${paramCounter}`);
      values.push(updateData.narrator_name);
      paramCounter++;
    }
    if (updateData.cover_image_url !== undefined) {
      setFields.push(`cover_image_url = $${paramCounter}`);
      values.push(updateData.cover_image_url);
      paramCounter++;
    }
    if (updateData.pricing_type !== undefined) {
      setFields.push(`pricing_type = $${paramCounter}`);
      values.push(updateData.pricing_type);
      paramCounter++;
    }
    if (updateData.selling_price !== undefined) {
      setFields.push(`selling_price = $${paramCounter}`);
      values.push(updateData.selling_price);
      paramCounter++;
    }
    if (updateData.is_published !== undefined) {
      setFields.push(`is_published = $${paramCounter}`);
      values.push(updateData.is_published);
      paramCounter++;
    }

    setFields.push(`updated_at = NOW()`);

    values.push(audiobookId);
    const query = `UPDATE audiobooks SET ${setFields.join(', ')} WHERE audiobook_id = $${paramCounter} RETURNING *;`;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async delete(audiobookId: string): Promise<boolean> {
    const query = 'DELETE FROM audiobooks WHERE audiobook_id = $1;';
    const result = await pool.query(query, [audiobookId]);
    return result.rowCount! > 0;
  }

  async incrementViewCount(audiobookId: string): Promise<void> {
    const query = 'UPDATE audiobooks SET view_count = view_count + 1 WHERE audiobook_id = $1;';
    await pool.query(query, [audiobookId]);
  }

  async incrementDownloadCount(audiobookId: string): Promise<void> {
    const query = 'UPDATE audiobooks SET download_count = download_count + 1 WHERE audiobook_id = $1;';
    await pool.query(query, [audiobookId]);
  }

  async search(query: string, limit?: number, offset?: number): Promise<Audiobook[]> {
    let sql = `
      SELECT * FROM audiobooks 
      WHERE is_published = true AND is_available = true
      AND (title ILIKE $1 OR description ILIKE $1 OR narrator_name ILIKE $1)
      ORDER BY created_at DESC
    `;
    const values = [`%${query}%`];

    if (limit) {
      sql += ` LIMIT ${limit}`;
      if (offset) {
        sql += ` OFFSET ${offset}`;
      }
    }

    const result = await pool.query(sql, values);
    return result.rows;
  }
}

export class PlaybackHistoryRepository implements IPlaybackHistoryRepository {
  async createOrUpdate(data: PlaybackHistoryDTO): Promise<PlaybackHistory> {
    const playbackPercentage = data.total_duration_milliseconds > 0 
      ? (data.current_position_milliseconds / data.total_duration_milliseconds) * 100 
      : 0;

    const query = `
      INSERT INTO audiobook_playback_history (
        audiobook_id, user_id, current_position_milliseconds, 
        total_duration_milliseconds, playback_percentage, is_completed
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (audiobook_id, user_id)
      DO UPDATE SET
        current_position_milliseconds = $3,
        playback_percentage = $5,
        is_completed = $6,
        last_played_at = NOW(),
        updated_at = NOW()
      RETURNING *;
    `;

    const values = [
      data.audiobook_id,
      data.user_id,
      data.current_position_milliseconds,
      data.total_duration_milliseconds,
      playbackPercentage,
      data.is_completed || false,
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async getByAudiobookAndUser(audiobookId: string, userId: string): Promise<PlaybackHistory | null> {
    const query = `
      SELECT * FROM audiobook_playback_history 
      WHERE audiobook_id = $1 AND user_id = $2;
    `;
    const result = await pool.query(query, [audiobookId, userId]);
    return result.rows[0] || null;
  }

  async getUserPlaybackHistories(userId: string, limit?: number, offset?: number): Promise<PlaybackHistory[]> {
    let query = `
      SELECT * FROM audiobook_playback_history 
      WHERE user_id = $1 
      ORDER BY last_played_at DESC
    `;
    const values = [userId];

    if (limit) {
      query += ` LIMIT ${limit}`;
      if (offset) {
        query += ` OFFSET ${offset}`;
      }
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  async getRecentlyPlayed(userId: string, limit?: number): Promise<PlaybackHistory[]> {
    const query = `
      SELECT * FROM audiobook_playback_history 
      WHERE user_id = $1 AND last_played_at IS NOT NULL
      ORDER BY last_played_at DESC
      LIMIT $2;
    `;

    const result = await pool.query(query, [userId, limit || 10]);
    return result.rows;
  }

  async updatePlaybackPosition(audiobookId: string, userId: string, positionMs: number): Promise<PlaybackHistory> {
    const history = await this.getByAudiobookAndUser(audiobookId, userId);
    if (!history) {
      throw new NotFoundError('Playback history not found');
    }

    const playbackPercentage = history.total_duration_milliseconds > 0 
      ? (positionMs / history.total_duration_milliseconds) * 100 
      : 0;

    const query = `
      UPDATE audiobook_playback_history 
      SET 
        current_position_milliseconds = $1,
        playback_percentage = $2,
        last_played_at = NOW(),
        updated_at = NOW()
      WHERE audiobook_id = $3 AND user_id = $4
      RETURNING *;
    `;

    const result = await pool.query(query, [
      positionMs,
      playbackPercentage,
      audiobookId,
      userId,
    ]);

    return result.rows[0];
  }

  async markAsCompleted(audiobookId: string, userId: string): Promise<PlaybackHistory> {
    const query = `
      UPDATE audiobook_playback_history 
      SET 
        is_completed = true,
        completed_at = NOW(),
        playback_percentage = 100,
        updated_at = NOW()
      WHERE audiobook_id = $1 AND user_id = $2
      RETURNING *;
    `;

    const result = await pool.query(query, [audiobookId, userId]);
    if (result.rows.length === 0) {
      throw new NotFoundError('Playback history not found');
    }

    return result.rows[0];
  }

  async delete(history_id: string): Promise<boolean> {
    const query = 'DELETE FROM audiobook_playback_history WHERE history_id = $1;';
    const result = await pool.query(query, [history_id]);
    return result.rowCount! > 0;
  }
}

export class AudiobookDownloadRepository implements IAudiobookDownloadRepository {
  async createDownload(audiobookId: string, userId: string): Promise<AudiobookDownload> {
    const query = `
      INSERT INTO audiobook_downloads (audiobook_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (audiobook_id, user_id)
      DO UPDATE SET downloaded_at = NOW()
      RETURNING *;
    `;

    const result = await pool.query(query, [audiobookId, userId]);
    return result.rows[0];
  }

  async getDownload(audiobookId: string, userId: string): Promise<AudiobookDownload | null> {
    const query = `
      SELECT * FROM audiobook_downloads 
      WHERE audiobook_id = $1 AND user_id = $2;
    `;
    const result = await pool.query(query, [audiobookId, userId]);
    return result.rows[0] || null;
  }

  async markAsCompleted(downloadId: string): Promise<AudiobookDownload> {
    const query = `
      UPDATE audiobook_downloads 
      SET completed = true 
      WHERE download_id = $1 
      RETURNING *;
    `;

    const result = await pool.query(query, [downloadId]);
    if (result.rows.length === 0) {
      throw new NotFoundError('Download record not found');
    }

    return result.rows[0];
  }

  async getUserDownloads(userId: string, limit?: number, offset?: number): Promise<AudiobookDownload[]> {
    let query = `
      SELECT * FROM audiobook_downloads 
      WHERE user_id = $1 
      ORDER BY downloaded_at DESC
    `;
    const values = [userId];

    if (limit) {
      query += ` LIMIT ${limit}`;
      if (offset) {
        query += ` OFFSET ${offset}`;
      }
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  async getAudiobookDownloads(audiobookId: string, limit?: number, offset?: number): Promise<AudiobookDownload[]> {
    let query = `
      SELECT * FROM audiobook_downloads 
      WHERE audiobook_id = $1 
      ORDER BY downloaded_at DESC
    `;
    const values = [audiobookId];

    if (limit) {
      query += ` LIMIT ${limit}`;
      if (offset) {
        query += ` OFFSET ${offset}`;
      }
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  async delete(downloadId: string): Promise<boolean> {
    const query = 'DELETE FROM audiobook_downloads WHERE download_id = $1;';
    const result = await pool.query(query, [downloadId]);
    return result.rowCount! > 0;
  }
}

export class AudiobookReviewRepository implements IAudiobookReviewRepository {
  async createReview(data: Omit<AudiobookReview, 'review_id' | 'created_at' | 'updated_at'>): Promise<AudiobookReview> {
    const query = `
      INSERT INTO audiobook_reviews (audiobook_id, user_id, rating, review_text)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;

    const result = await pool.query(query, [
      data.audiobook_id,
      data.user_id,
      data.rating,
      data.review_text || null,
    ]);

    return result.rows[0];
  }

  async getReview(reviewId: string): Promise<AudiobookReview | null> {
    const query = 'SELECT * FROM audiobook_reviews WHERE review_id = $1;';
    const result = await pool.query(query, [reviewId]);
    return result.rows[0] || null;
  }

  async getAudiobookReviews(audiobookId: string, limit?: number, offset?: number): Promise<AudiobookReview[]> {
    let query = `
      SELECT * FROM audiobook_reviews 
      WHERE audiobook_id = $1 
      ORDER BY created_at DESC
    `;
    const values = [audiobookId];

    if (limit) {
      query += ` LIMIT ${limit}`;
      if (offset) {
        query += ` OFFSET ${offset}`;
      }
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  async getUserReview(audiobookId: string, userId: string): Promise<AudiobookReview | null> {
    const query = `
      SELECT * FROM audiobook_reviews 
      WHERE audiobook_id = $1 AND user_id = $2;
    `;
    const result = await pool.query(query, [audiobookId, userId]);
    return result.rows[0] || null;
  }

  async updateReview(reviewId: string, updateData: Partial<AudiobookReview>): Promise<AudiobookReview> {
    const review = await this.getReview(reviewId);
    if (!review) {
      throw new NotFoundError('Review not found');
    }

    const setFields: string[] = ['updated_at = NOW()'];
    const values: any[] = [];
    let paramCounter = 1;

    if (updateData.rating !== undefined) {
      setFields.unshift(`rating = $${paramCounter}`);
      values.push(updateData.rating);
      paramCounter++;
    }
    if (updateData.review_text !== undefined) {
      setFields.unshift(`review_text = $${paramCounter}`);
      values.push(updateData.review_text);
      paramCounter++;
    }

    values.push(reviewId);
    const query = `
      UPDATE audiobook_reviews 
      SET ${setFields.join(', ')}
      WHERE review_id = $${paramCounter}
      RETURNING *;
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async deleteReview(reviewId: string): Promise<boolean> {
    const query = 'DELETE FROM audiobook_reviews WHERE review_id = $1;';
    const result = await pool.query(query, [reviewId]);
    return result.rowCount! > 0;
  }

  async getAudiobookAverageRating(audiobookId: string): Promise<number> {
    const query = `
      SELECT AVG(rating) as average_rating FROM audiobook_reviews 
      WHERE audiobook_id = $1;
    `;
    const result = await pool.query(query, [audiobookId]);
    return result.rows[0]?.average_rating || 0;
  }
}
