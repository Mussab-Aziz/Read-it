import { Book, CreateBookDTO } from '../entities/Book';

export interface IBookRepository {
  create(bookData: CreateBookDTO): Promise<Book>;
  findById(bookId: string): Promise<Book | null>;
  findByAuthorId(authorId: string): Promise<Book[]>;
  update(bookId: string, bookData: Partial<CreateBookDTO>): Promise<Book>;
  updateCoverImage(bookId: string, coverImageUrl: string): Promise<void>;
  updateManuscript(bookId: string, manuscriptUrl: string): Promise<void>;
  updateContentHash(bookId: string, contentHash: string): Promise<void>;
  addCategories(bookId: string, categories: string[]): Promise<void>;
  addTags(bookId: string, tags: string[]): Promise<void>;
  findByContentHash(contentHash: string): Promise<Book | null>;
  findByContentHashExcluding(contentHash: string, excludeBookId: string): Promise<Book | null>;
  findByAuthorApproximate(authorName: string): Promise<Book[]>;
}
