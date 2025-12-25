/**
 * useBooks Hook
 * Custom hook for book-related operations.
 */

import { useState, useCallback } from 'react';
import * as booksApi from '../api/booksApi';
import type { Book, CreateBookData } from '../api/booksApi';

export interface UseBooksReturn {
  books: Book[];
  loading: boolean;
  error: string | null;
  searchBooks: (query?: string, category?: string) => Promise<void>;
  getMyBooks: () => Promise<void>;
  createBook: (data: CreateBookData) => Promise<Book | null>;
  clearError: () => void;
}

export const useBooks = (): UseBooksReturn => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchBooks = useCallback(async (query?: string, category?: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await booksApi.searchBooks({
        query,
        categories: category,
      });
      setBooks(result.books);
    } catch (err: any) {
      setError(err.message || 'Failed to search books');
    } finally {
      setLoading(false);
    }
  }, []);

  const getMyBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await booksApi.getMyBooks();
      setBooks(result);
    } catch (err: any) {
      setError(err.message || 'Failed to load books');
    } finally {
      setLoading(false);
    }
  }, []);

  const createBook = useCallback(async (data: CreateBookData): Promise<Book | null> => {
    setLoading(true);
    setError(null);
    try {
      const book = await booksApi.createBook(data);
      return book;
    } catch (err: any) {
      setError(err.message || 'Failed to create book');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    books,
    loading,
    error,
    searchBooks,
    getMyBooks,
    createBook,
    clearError,
  };
};

export default useBooks;
