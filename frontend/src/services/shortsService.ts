import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS, API_URL } from '../config/api';

// Types
export interface ShortData {
  short_id: string;
  user_id: string;
  book_id: string;
  quote_text: string;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  ranking_score: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  book_title: string;
  book_author_name: string;
  book_cover_image_url?: string;
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
  tags: string[];
  is_liked_by_user?: boolean;
}

export interface ShortComment {
  comment_id: string;
  short_id: string;
  user_id: string;
  comment_text: string;
  created_at: string;
  updated_at: string;
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
}

export interface CreateShortPayload {
  book_id?: string;
  custom_book_title?: string;
  quote_text: string;
  tags?: string[];
}

export interface BookOption {
  book_id: string;
  title: string;
  author_name: string;
  cover_image_url?: string;
  isCustom?: boolean;
}

class ShortsService {
  private async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await AsyncStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  private async parseResponse(response: Response): Promise<any> {
    let data: any = null;
    try {
      data = await response.json();
    } catch (e) {}
    if (!response.ok) {
      const message =
        (data && (data.message || data.error)) ||
        `HTTP error! status: ${response.status}`;
      throw new Error(message);
    }
    return data;
  }

  // ─── Books for selection ─────────────────────────────────────────────

  async getPublishedBooks(): Promise<BookOption[]> {
    const response = await fetch(`${API_URL}/api/books/published`);
    const data = await this.parseResponse(response);
    return data.data.books.map((b: any) => ({
      book_id: b.book_id,
      title: b.title,
      author_name: b.author_name,
      cover_image_url: b.cover_image_url,
    }));
  }

  // ─── CRUD ────────────────────────────────────────────────────────────

  async createShort(payload: CreateShortPayload): Promise<ShortData> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.CREATE, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const data = await this.parseResponse(response);
    return data.data.short;
  }

  async getMyShorts(): Promise<ShortData[]> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.MY_SHORTS, { headers });
    const data = await this.parseResponse(response);
    return data.data.shorts;
  }

  async getShortById(shortId: string): Promise<ShortData> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.GET_BY_ID(shortId), { headers });
    const data = await this.parseResponse(response);
    return data.data.short;
  }

  async updateShort(shortId: string, payload: { quote_text: string; custom_book_title?: string }): Promise<ShortData> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.UPDATE(shortId), {
      method: 'PATCH',
      headers,
      body: JSON.stringify(payload),
    });
    const data = await this.parseResponse(response);
    return data.data.short;
  }

  async deleteShort(shortId: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.DELETE(shortId), {
      method: 'DELETE',
      headers,
    });
    await this.parseResponse(response);
  }

  // ─── Feed ────────────────────────────────────────────────────────────

  async getFeed(limit = 10, offset = 0): Promise<ShortData[]> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(
      `${API_ENDPOINTS.SHORTS.FEED}?limit=${limit}&offset=${offset}`,
      { headers }
    );
    const data = await this.parseResponse(response);
    return data.data.shorts;
  }

  // ─── Likes ───────────────────────────────────────────────────────────

  async likeShort(shortId: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.LIKE(shortId), {
      method: 'POST',
      headers,
    });
    await this.parseResponse(response);
  }

  async unlikeShort(shortId: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.UNLIKE(shortId), {
      method: 'DELETE',
      headers,
    });
    await this.parseResponse(response);
  }

  // ─── Comments ────────────────────────────────────────────────────────

  async getComments(shortId: string, limit = 20, offset = 0): Promise<ShortComment[]> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(
      `${API_ENDPOINTS.SHORTS.GET_COMMENTS(shortId)}?limit=${limit}&offset=${offset}`,
      { headers }
    );
    const data = await this.parseResponse(response);
    return data.data.comments;
  }

  async addComment(shortId: string, commentText: string): Promise<ShortComment> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.ADD_COMMENT(shortId), {
      method: 'POST',
      headers,
      body: JSON.stringify({ comment_text: commentText }),
    });
    const data = await this.parseResponse(response);
    return data.data.comment;
  }

  async deleteComment(commentId: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.DELETE_COMMENT(commentId), {
      method: 'DELETE',
      headers,
    });
    await this.parseResponse(response);
  }

  // ─── Share ───────────────────────────────────────────────────────────

  async shareShort(shortId: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SHORTS.SHARE(shortId), {
      method: 'POST',
      headers,
    });
    await this.parseResponse(response);
  }
}

export default new ShortsService();
