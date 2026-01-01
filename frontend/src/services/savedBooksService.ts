import AsyncStorage from '@react-native-async-storage/async-storage';
import { Book } from './bookService';
import { STORAGE_KEYS } from '../constants/config';

const API_BASE_URL = 'http://10.0.2.2:3000/api';
const SAVED_BOOKS_KEY = 'saved_books';

export interface SavedBook extends Book {
  saved_at: string;
}

class SavedBooksService {
  /**
   * Get auth token
   */
  private async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  /**
   * Get all saved books from API and cache locally
   */
  async getSavedBooks(): Promise<SavedBook[]> {
    try {
      const token = await this.getAuthToken();
      console.log('📚 getSavedBooks - Token exists:', !!token);
      
      if (token) {
        // Fetch from API
        console.log('📚 Fetching from API:', `${API_BASE_URL}/saved-books`);
        const response = await fetch(`${API_BASE_URL}/saved-books`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        console.log('📚 API Response status:', response.status);
        if (response.ok) {
          const data = await response.json();
          const books = data.data.books || [];
          console.log('📚 Books from API:', books.length);
          // Cache the result
          await AsyncStorage.setItem(SAVED_BOOKS_KEY, JSON.stringify(books));
          return books;
        } else {
          const errorText = await response.text();
          console.log('📚 API Error:', response.status, errorText);
        }
      } else {
        console.log('📚 No token, using cache only');
      }
      
      // Fallback to cache if no token or API fails
      const savedBooksJson = await AsyncStorage.getItem(SAVED_BOOKS_KEY);
      return savedBooksJson ? JSON.parse(savedBooksJson) : [];
    } catch (error) {
      console.error('Error getting saved books:', error);
      // Return cached data on error
      const savedBooksJson = await AsyncStorage.getItem(SAVED_BOOKS_KEY);
      return savedBooksJson ? JSON.parse(savedBooksJson) : [];
    }
  }

  /**
   * Check if a book is saved
   */
  async isBookSaved(bookId: string): Promise<boolean> {
    try {
      const savedBooks = await this.getSavedBooks();
      return savedBooks.some(book => book.book_id === bookId);
    } catch (error) {
      console.error('Error checking if book is saved:', error);
      return false;
    }
  }

  /**
   * Save a book to API and cache locally
   */
  async saveBook(book: Book): Promise<void> {
    try {
      const token = await this.getAuthToken();
      console.log('💾 saveBook - Token exists:', !!token, 'Book ID:', book.book_id);
      console.log('💾 API_BASE_URL:', API_BASE_URL);
      
      if (token) {
        // Save to API
        console.log('💾 Saving to API:', `${API_BASE_URL}/saved-books`);
        const response = await fetch(`${API_BASE_URL}/saved-books`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ book_id: book.book_id }),
        });

        console.log('💾 Save response status:', response.status);
        if (!response.ok) {
          const errorText = await response.text();
          console.warn('💾 Failed to save book to server:', response.status, errorText);
        } else {
          console.log('💾 Book saved to API successfully');
        }
      } else {
        console.log('💾 No token, saving to cache only');
      }

      // Update local cache
      const savedBooks = await this.getSavedBooks();
      const isAlreadySaved = savedBooks.some(b => b.book_id === book.book_id);
      
      if (!isAlreadySaved) {
        const savedBook: SavedBook = {
          ...book,
          saved_at: new Date().toISOString(),
        };
        savedBooks.push(savedBook);
        await AsyncStorage.setItem(SAVED_BOOKS_KEY, JSON.stringify(savedBooks));
        console.log('✅ Book saved:', book.title);
      }
    } catch (error) {
      console.error('Error saving book:', error);
      throw error;
    }
  }

  /**
   * Unsave a book from API and cache
   */
  async unsaveBook(bookId: string): Promise<void> {
    try {
      console.log('🗑️ unsaveBook called for:', bookId);
      const token = await this.getAuthToken();
      console.log('🗑️ Token exists:', !!token);
      
      if (token) {
        // Remove from API
        console.log('🗑️ Calling API DELETE:', `${API_BASE_URL}/saved-books/${bookId}`);
        const response = await fetch(`${API_BASE_URL}/saved-books/${bookId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        console.log('🗑️ API DELETE response status:', response.status);
        if (!response.ok) {
          const errorText = await response.text();
          console.warn('🗑️ Failed to remove book from server:', response.status, errorText);
          console.warn('Removing locally only');
        } else {
          console.log('🗑️ Book removed from API successfully');
        }
      }

      // Update local cache - always do this regardless of API success
      const currentCache = await AsyncStorage.getItem(SAVED_BOOKS_KEY);
      console.log('🗑️ Current cache:', currentCache ? 'exists' : 'empty');
      
      if (currentCache) {
        const savedBooks = JSON.parse(currentCache);
        console.log('🗑️ Books in cache before filter:', savedBooks.length);
        const filteredBooks = savedBooks.filter((book: SavedBook) => book.book_id !== bookId);
        console.log('🗑️ Books in cache after filter:', filteredBooks.length);
        await AsyncStorage.setItem(SAVED_BOOKS_KEY, JSON.stringify(filteredBooks));
        console.log('✅ Book removed from cache:', bookId);
      }
    } catch (error) {
      console.error('❌ Error unsaving book:', error);
      throw error;
    }
  }

  /**
   * Toggle save status of a book
   */
  async toggleSave(book: Book): Promise<boolean> {
    try {
      const isSaved = await this.isBookSaved(book.book_id);
      if (isSaved) {
        await this.unsaveBook(book.book_id);
        return false; // Now unsaved
      } else {
        await this.saveBook(book);
        return true; // Now saved
      }
    } catch (error) {
      console.error('Error toggling save:', error);
      throw error;
    }
  }

  /**
   * Clear all saved books
   */
  async clearSavedBooks(): Promise<void> {
    try {
      await AsyncStorage.removeItem(SAVED_BOOKS_KEY);
      console.log('✅ All saved books cleared');
    } catch (error) {
      console.error('Error clearing saved books:', error);
      throw error;
    }
  }
}

export const savedBooksService = new SavedBooksService();
export default savedBooksService;
