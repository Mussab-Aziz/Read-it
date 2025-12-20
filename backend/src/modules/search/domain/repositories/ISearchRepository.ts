import { Book, SearchFilters, SearchResult } from '../entities/SearchResult';

export interface ISearchRepository {
  searchBooks(filters: SearchFilters): Promise<SearchResult>;
  getBookById(bookId: string): Promise<Book | null>;
  getPopularBooks(limit: number): Promise<Book[]>;
  getBooksByCategory(category: string, limit: number): Promise<Book[]>;
  getAllCategories(): Promise<string[]>;
  getAllTags(): Promise<string[]>;
}
