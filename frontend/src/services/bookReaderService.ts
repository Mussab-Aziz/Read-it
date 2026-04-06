import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sanitizeContent } from '../utils/htmlSanitizer';

// API Configuration - same as in config/api.ts
const API_BASE_URL = 'http://10.0.2.2:3000/api';

interface Chapter {
  chapter_number: number;
  title: string;
  id?: string;
}

interface ChapterContent {
  chapter_number: number;
  title: string;
  content: string;
}

interface ChaptersResponse {
  status: string;
  data: {
    bookId: string;
    title: string;
    totalChapters: number;
    chapters: Chapter[];
  };
}

interface ChapterContentResponse {
  status: string;
  data: ChapterContent;
}

class BookReaderService {
  /**
   * Get list of chapters for a book
   */
  async getBookChapters(bookId: string): Promise<Chapter[]> {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('User not authenticated');
      }

      const response = await axios.get<ChaptersResponse>(
        `${API_BASE_URL}/books/${bookId}/chapters`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.status === 'success') {
        return response.data.data.chapters || [];
      }
      throw new Error(response.data.status);
    } catch (error) {
      console.error('Error fetching book chapters:', error);
      throw error;
    }
  }

  /**
   * Get content for a specific chapter
   */
  async getChapterContent(bookId: string, chapterNumber: number): Promise<ChapterContent> {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('User not authenticated');
      }

      console.log(`📖 [BookReaderService] Fetching chapter ${chapterNumber} for book ${bookId}`);

      const response = await axios.get<ChapterContentResponse>(
        `${API_BASE_URL}/books/${bookId}/chapters/content`,
        {
          params: {
            chapterNumber,
          },
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000, // 30 second timeout for large chapters
        }
      );

      if (response.data.status === 'success') {
        const content = response.data.data;
        console.log(`✅ [BookReaderService] Received chapter ${chapterNumber}, content length: ${content.content.length} chars`);
        
        // Check if content has HTML (for debugging)
        if (content.content.includes('<') && content.content.includes('>')) {
          console.warn(`⚠️ [BookReaderService] Chapter ${chapterNumber} contains HTML tags, will sanitize on display`);
        }
        
        return content;
      }
      throw new Error(response.data.status);
    } catch (error) {
      console.error(`❌ [BookReaderService] Error fetching chapter ${chapterNumber}:`, error);
      throw error;
    }
  }

  /**
   * Get metadata for a book (title, author, total chapters, etc.)
   */
  async getBookMetadata(bookId: string) {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('User not authenticated');
      }

      const response = await axios.get(
        `${API_BASE_URL}/books/${bookId}/metadata`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.status === 'success') {
        return response.data.data;
      }
      throw new Error(response.data.status);
    } catch (error) {
      console.error('Error fetching book metadata:', error);
      throw error;
    }
  }
}

export default new BookReaderService();
