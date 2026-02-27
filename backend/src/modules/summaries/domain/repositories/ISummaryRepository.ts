import { Summary, SummaryPage, SummaryWithPages, CreateSummaryDTO, BookOwnershipResult, AuthorBookOption } from '../entities/Summary';

export interface ISummaryRepository {
  create(summaryData: CreateSummaryDTO): Promise<Summary>;
  addPages(summaryId: string, pages: { page_number: number; title: string; content: string }[]): Promise<SummaryPage[]>;
  findById(summaryId: string): Promise<Summary | null>;
  findByIdWithPages(summaryId: string): Promise<SummaryWithPages | null>;
  findByBookId(bookId: string, limit: number, offset: number): Promise<SummaryWithPages[]>;
  findByUserId(userId: string): Promise<SummaryWithPages[]>;
  delete(summaryId: string): Promise<void>;
  checkBookOwnership(bookId: string, userId: string): Promise<BookOwnershipResult>;
  getFeed(limit: number, offset: number): Promise<SummaryWithPages[]>;
  getAuthorBooks(userId: string): Promise<AuthorBookOption[]>;
}
