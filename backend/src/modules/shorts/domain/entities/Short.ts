export interface Short {
  short_id: string;
  user_id: string;
  book_id: string;
  quote_text: string;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  ranking_score: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ShortWithDetails extends Short {
  book_title: string;
  book_author_name: string;
  book_cover_image_url?: string;
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
  tags: string[];
  is_liked_by_user?: boolean;
}

export interface CreateShortDTO {
  user_id: string;
  book_id?: string;
  custom_book_title?: string;
  quote_text: string;
  tags?: string[];
}

export interface ShortComment {
  comment_id: string;
  short_id: string;
  user_id: string;
  comment_text: string;
  created_at: Date;
  updated_at: Date;
}

export interface ShortCommentWithUser extends ShortComment {
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
}
