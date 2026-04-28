import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';

// Types
export interface SummaryPage {
  page_id: string;
  summary_id: string;
  page_number: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface SummaryData {
  summary_id: string;
  user_id: string;
  book_id: string | null;
  custom_book_title: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  book_title: string;
  book_cover_image_url?: string;
  author_name: string;
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
  pages: SummaryPage[];
}

export interface CreateSummaryPayload {
  book_id?: string;
  custom_book_title?: string;
  pages: {
    page_number: number;
    title: string;
    content: string;
  }[];
}

export interface BookOption {
  book_id: string;
  title: string;
  author_name: string;
  cover_image_url?: string;
}

export interface BookOwnership {
  book_id: string;
  book_title: string;
  pricing_type: string;
  is_owned: boolean;
}

class SummaryService {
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

  // ─── Author's books for selector ─────────────────────────────────────

  async getAuthorBooks(): Promise<BookOption[]> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SUMMARIES.MY_BOOKS, { headers });
    const data = await this.parseResponse(response);
    return data.data.books;
  }

  // ─── CRUD ────────────────────────────────────────────────────────────

  async createSummary(payload: CreateSummaryPayload): Promise<SummaryData> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SUMMARIES.CREATE, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const data = await this.parseResponse(response);
    return data.data.summary;
  }

  async getMySummaries(): Promise<SummaryData[]> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SUMMARIES.MY_SUMMARIES, { headers });
    const data = await this.parseResponse(response);
    return data.data.summaries;
  }

  async getSummaryById(summaryId: string): Promise<SummaryData> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SUMMARIES.GET_BY_ID(summaryId), { headers });
    const data = await this.parseResponse(response);
    return data.data.summary;
  }

  async deleteSummary(summaryId: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SUMMARIES.DELETE(summaryId), {
      method: 'DELETE',
      headers,
    });
    await this.parseResponse(response);
  }

  async updateSummary(
    summaryId: string,
    payload: CreateSummaryPayload,
  ): Promise<SummaryData> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SUMMARIES.UPDATE(summaryId), {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload),
    });
    const data = await this.parseResponse(response);
    return data.data.summary;
  }

  // ─── Feed ────────────────────────────────────────────────────────────

  async getFeed(limit = 10, offset = 0): Promise<SummaryData[]> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(
      `${API_ENDPOINTS.SUMMARIES.FEED}?limit=${limit}&offset=${offset}`,
      { headers },
    );
    const data = await this.parseResponse(response);
    return data.data.summaries;
  }

  // ─── Book-specific ───────────────────────────────────────────────────

  async getSummariesByBook(bookId: string, limit = 10, offset = 0): Promise<SummaryData[]> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(
      `${API_ENDPOINTS.SUMMARIES.BY_BOOK(bookId)}?limit=${limit}&offset=${offset}`,
      { headers },
    );
    const data = await this.parseResponse(response);
    return data.data.summaries;
  }

  // ─── Bridge: book ownership check ────────────────────────────────────

  async checkBookOwnership(bookId: string): Promise<BookOwnership> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(API_ENDPOINTS.SUMMARIES.BOOK_OWNERSHIP(bookId), { headers });
    const data = await this.parseResponse(response);
    return data.data.ownership;
  }

  // ─── Search ──────────────────────────────────────────────────────────

  async searchSummaries(query: string, limit = 10, offset = 0): Promise<SummaryData[]> {
    const headers = await this.getAuthHeaders();
    const response = await fetch(
      `${API_ENDPOINTS.SUMMARIES.SEARCH}?q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`,
      { headers },
    );
    const data = await this.parseResponse(response);
    return data.data.summaries;
  }
}

export default new SummaryService();
