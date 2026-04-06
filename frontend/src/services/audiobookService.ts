import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

export interface Audiobook {
  audiobook_id: string;
  book_id: string;
  uploader_id: string;
  title: string;
  description?: string;
  narrator_name?: string;
  file_url: string;
  file_size_mb: number;
  file_format: string;
  duration_milliseconds: number;
  duration_seconds: number;
  cover_image_url?: string;
  pricing_type: 'free' | 'paid';
  selling_price: number;
  platform_fee: number;
  is_published: boolean;
  is_available: boolean;
  view_count: number;
  download_count: number;
  created_at: string;
  updated_at: string;
}

export interface PlaybackHistory {
  history_id: string;
  audiobook_id: string;
  user_id: string;
  current_position_milliseconds: number;
  total_duration_milliseconds: number;
  playback_percentage: number;
  is_completed: boolean;
  completed_at?: string;
  last_played_at: string;
  created_at: string;
  updated_at: string;
}

export interface AudiobookReview {
  review_id: string;
  audiobook_id: string;
  user_id: string;
  rating: number;
  review_text?: string;
  helpful_count: number;
  created_at: string;
  updated_at: string;
}

// ────────────────────────────────────────────────────────────
// audiobook Service
// ────────────────────────────────────────────────────────────

export const audiobookService = {
  // ─ Upload audiobook ─
  async uploadAudiobook(
    bookId: string,
    audioFile: { uri: string; name: string; type?: string },
    metadata: {
      title: string;
      description?: string;
      narrator_name?: string;
      pricing_type?: 'free' | 'paid';
      selling_price?: number;
    }
  ): Promise<Audiobook> {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const formData = new FormData();
    formData.append('audioFile', {
      uri: audioFile.uri,
      name: audioFile.name,
      type: audioFile.type || 'audio/mpeg',
    } as any);
    formData.append('book_id', bookId);
    formData.append('title', metadata.title);
    if (metadata.description) {
      formData.append('description', metadata.description);
    }
    if (metadata.narrator_name) {
      formData.append('narrator_name', metadata.narrator_name);
    }
    formData.append('pricing_type', metadata.pricing_type || 'free');
    if (metadata.pricing_type === 'paid' && metadata.selling_price) {
      formData.append('selling_price', metadata.selling_price.toString());
    }

    const response = await fetch(`${API_URL}/api/audiobooks/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to upload audiobook');
    }

    return data.data.audiobook;
  },

  // ─ Get single audiobook ─
  async getAudiobook(audiobookId: string): Promise<Audiobook> {
    const response = await fetch(`${API_URL}/api/audiobooks/${audiobookId}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch audiobook');
    }
    return data.data.audiobook;
  },

  // ─ Get audiobook for a book ─
  async getAudiobookByBook(bookId: string): Promise<Audiobook | null> {
    try {
      const response = await fetch(`${API_URL}/api/audiobooks/book/${bookId}`);
      if (response.status === 404) {
        return null;
      }
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch audiobook');
      }
      return data.data.audiobook;
    } catch (error) {
      console.error('Error fetching audiobook:', error);
      return null;
    }
  },

  // ─ Get all published audiobooks ─
  async getAllAudiobooks(limit = 20, offset = 0): Promise<Audiobook[]> {
    const response = await fetch(
      `${API_URL}/api/audiobooks?limit=${limit}&offset=${offset}`
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch audiobooks');
    }
    return data.data.audiobooks;
  },

  // ─ Get user's audiobooks ─
  async getUserAudiobooks(limit = 20, offset = 0): Promise<Audiobook[]> {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(
      `${API_URL}/api/audiobooks/my-audiobooks?limit=${limit}&offset=${offset}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch audiobooks');
    }
    return data.data.audiobooks;
  },

  // ─ Search audiobooks ─
  async searchAudiobooks(query: string, limit = 20, offset = 0): Promise<Audiobook[]> {
    const response = await fetch(
      `${API_URL}/api/audiobooks/search?q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to search audiobooks');
    }
    return data.data.audiobooks;
  },

  // ─ Save playback position ─
  async savePlaybackPosition(
    audiobookId: string,
    currentPositionMs: number,
    totalDurationMs: number
  ): Promise<PlaybackHistory> {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(`${API_URL}/api/audiobooks/playback/save`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        audiobookId,
        currentPositionMs: Math.round(currentPositionMs),
        totalDurationMs: Math.round(totalDurationMs),
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to save playback position');
    }
    return data.data.history;
  },

  // ─ Get current playback ─
  async getCurrentPlayback(audiobookId: string): Promise<PlaybackHistory | null> {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    try {
      const response = await fetch(
        `${API_URL}/api/audiobooks/playback/${audiobookId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 404) {
        return null;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch playback history');
      }
      return data.data.history;
    } catch (error) {
      console.error('Error fetching playback history:', error);
      return null;
    }
  },

  // ─ Mark audiobook as completed ─
  async markAsCompleted(audiobookId: string): Promise<PlaybackHistory> {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(
      `${API_URL}/api/audiobooks/${audiobookId}/complete`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to mark as completed');
    }
    return data.data.history;
  },

  // ─ Get playback history ─
  async getPlaybackHistory(limit = 20, offset = 0): Promise<PlaybackHistory[]> {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(
      `${API_URL}/api/audiobooks/playback-history?limit=${limit}&offset=${offset}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch playback history');
    }
    return data.data.histories;
  },

  // ─ Get recently played ─
  async getRecentlyPlayed(limit = 10): Promise<PlaybackHistory[]> {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(
      `${API_URL}/api/audiobooks/recently-played?limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch recently played');
    }
    return data.data.histories;
  },

  // ─ Get audiobook reviews ─
  async getAudiobookReviews(
    audiobookId: string,
    limit = 20,
    offset = 0
  ): Promise<{ reviews: AudiobookReview[]; averageRating: number }> {
    const response = await fetch(
      `${API_URL}/api/audiobooks/${audiobookId}/reviews?limit=${limit}&offset=${offset}`
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch reviews');
    }
    return {
      reviews: data.data.reviews,
      averageRating: data.data.averageRating,
    };
  },

  // ─ Add review ─
  async addReview(
    audiobookId: string,
    rating: number,
    reviewText?: string
  ): Promise<AudiobookReview> {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const response = await fetch(
      `${API_URL}/api/audiobooks/${audiobookId}/reviews`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rating,
          reviewText,
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to add review');
    }
    return data.data.review;
  },

  // ─ Get audio stream URL ─
  getAudioStreamUrl(audiobookId: string): string {
    return `${API_URL}/api/audiobooks/${audiobookId}/stream`;
  },
};
