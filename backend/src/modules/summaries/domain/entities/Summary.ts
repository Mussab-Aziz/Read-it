export interface Summary {
  summary_id: string;
  user_id: string;
  book_id: string | null;
  custom_book_title: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface SummaryPage {
  page_id: string;
  summary_id: string;
  page_number: number;
  title: string;
  content: string;
  created_at: Date;
  updated_at: Date;
}

export interface SummaryWithPages extends Summary {
  book_title: string;
  book_cover_image_url?: string;
  author_name: string;
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
  pages: SummaryPage[];
}

export interface CreateSummaryPageDTO {
  page_number: number;
  title: string;
  content: string;
}

export interface CreateSummaryDTO {
  user_id: string;
  book_id?: string;
  custom_book_title?: string;
  pages: CreateSummaryPageDTO[];
}

export interface BookOwnershipResult {
  book_id: string;
  book_title: string;
  pricing_type: string;
  is_owned: boolean;
}

export interface AuthorBookOption {
  book_id: string;
  title: string;
  author_name: string;
  cover_image_url?: string;
}
