export interface LibraryBook {
  library_id: number;
  user_id: string;
  book_id: string;
  acquired_at: Date;
  acquisition_type: 'purchase' | 'free' | 'gift';
  // Joined book details
  title?: string;
  author_name?: string;
  cover_image_url?: string;
  manuscript_url?: string;
  description?: string;
  pricing_type?: 'free' | 'paid';
}

export interface BookAccess {
  has_access: boolean;
  manuscript_url?: string;
  acquisition_type?: 'purchase' | 'free' | 'gift';
  acquired_at?: Date;
}
