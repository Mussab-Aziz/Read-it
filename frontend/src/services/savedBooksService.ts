import AsyncStorage from '@react-native-async-storage/async-storage';
import { Book } from './bookService';

const SAVED_BOOKS_KEY = 'saved_books';

export interface SavedBook extends Book {
  saved_at: string;
}

class SavedBooksService {
  /**
   * Get all saved books
   */
  async getSavedBooks(): Promise<SavedBook[]> {
    try {
      const savedBooksJson = await AsyncStorage.getItem(SAVED_BOOKS_KEY);
      if (savedBooksJson) {
        return JSON.parse(savedBooksJson);
      }
      return [];
    } catch (error) {
      console.error('Error getting saved books:', error);
      return [];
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
   * Save a book
   */
  async saveBook(book: Book): Promise<void> {
    try {
      const savedBooks = await this.getSavedBooks();
      
      // Check if already saved
      const isAlreadySaved = savedBooks.some(b => b.book_id === book.book_id);
      if (isAlreadySaved) {
        return;
      }

      // Add book with saved timestamp
      const savedBook: SavedBook = {
        ...book,
        saved_at: new Date().toISOString(),
      };

      savedBooks.push(savedBook);
      await AsyncStorage.setItem(SAVED_BOOKS_KEY, JSON.stringify(savedBooks));
      console.log('✅ Book saved:', book.title);
    } catch (error) {
      console.error('Error saving book:', error);
      throw error;
    }
  }

  /**
   * Unsave a book
   */
  async unsaveBook(bookId: string): Promise<void> {
    try {
      const savedBooks = await this.getSavedBooks();
      const filteredBooks = savedBooks.filter(book => book.book_id !== bookId);
      await AsyncStorage.setItem(SAVED_BOOKS_KEY, JSON.stringify(filteredBooks));
      console.log('✅ Book unsaved:', bookId);
    } catch (error) {
      console.error('Error unsaving book:', error);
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
