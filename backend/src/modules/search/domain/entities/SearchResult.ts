export interface Book {
  book_id: string;
  title: string;
  author_name: string;
  description: string;
  pages: number;
  publisher: string;
  language: string;
  cover_image_url: string;
  manuscript_url: string;
  pricing_type: 'free' | 'paid';
  selling_price: number;
  platform_fee: number;
  created_at: Date;
  updated_at: Date;
  is_published: boolean;
  categories: string[];
  tags: string[];
}

export interface SearchFilters {
  query?: string;
  pricing_type?: 'free' | 'paid';
  categories?: string[];
  tags?: string[];
  min_price?: number;
  max_price?: number;
  language?: string;
  sort_by?: 'title' | 'author_name' | 'created_at' | 'selling_price';
  sort_order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  books: Book[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}
