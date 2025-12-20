import { LibraryBook, BookAccess } from '../entities/Library';

export interface ILibraryRepository {
  getUserLibrary(userId: string, limit?: number, offset?: number): Promise<LibraryBook[]>;
  hasBook(userId: string, bookId: string): Promise<boolean>;
  getBookAccess(userId: string, bookId: string): Promise<BookAccess>;
  addToLibrary(userId: string, bookId: string, acquisitionType: 'purchase' | 'free' | 'gift'): Promise<LibraryBook>;
}
