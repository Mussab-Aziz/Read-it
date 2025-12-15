export interface Book {
  book_id: string;
  author_id: string;
  title: string;
  author_name: string;
  description?: string;
  pages?: number;
  publisher?: string;
  language?: string;
  cover_image_url?: string;
  manuscript_url?: string;
  pricing_type: 'free' | 'paid';
  selling_price: number;
  platform_fee: number;
  created_at: Date;
  updated_at: Date;
  is_published: boolean;
}

export interface CreateBookDTO {
  author_id: string;
  title: string;
  author_name: string;
  description?: string;
  pages?: number;
  publisher?: string;
  language?: string;
  pricing_type: 'free' | 'paid';
  selling_price?: number;
  categories: string[];
  tags: string[];
}
