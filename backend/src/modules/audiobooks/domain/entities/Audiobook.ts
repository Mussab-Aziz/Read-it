// Domain Entity for Audiobook
export interface CreateAudiobookDTO {
  book_id: string;
  uploader_id: string;
  title: string;
  description?: string;
  narrator_name?: string;
  file_url: string;
  file_size_mb?: number;
  file_format: string;
  duration_milliseconds: number;
  duration_seconds: number;
  cover_image_url?: string;
  pricing_type: 'free' | 'paid';
  selling_price?: number;
  platform_fee?: number;
  is_published?: boolean;
}

export interface UpdateAudiobookDTO {
  title?: string;
  description?: string;
  narrator_name?: string;
  cover_image_url?: string;
  pricing_type?: 'free' | 'paid';
  selling_price?: number;
  is_published?: boolean;
}

export interface Audiobook {
  audiobook_id: string;
  book_id: string;
  uploader_id: string;
  title: string;
  description?: string;
  narrator_name?: string;
  file_url: string;
  file_size_mb?: number;
  file_format: string;
  duration_milliseconds: number;
  duration_seconds: number;
  cover_image_url?: string;
  pricing_type: 'free' | 'paid';
  selling_price: number;
  platform_fee: number;
  is_published: boolean;
  is_available: boolean;
  view_count: number;
  download_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface PlaybackHistoryDTO {
  audiobook_id: string;
  user_id: string;
  current_position_milliseconds: number;
  total_duration_milliseconds: number;
  playback_percentage?: number;
  is_completed?: boolean;
}

export interface PlaybackHistory {
  history_id: string;
  audiobook_id: string;
  user_id: string;
  current_position_milliseconds: number;
  total_duration_milliseconds: number;
  playback_percentage: number;
  is_completed: boolean;
  completed_at?: Date;
  last_played_at: Date;
  created_at: Date;
  updated_at: Date;
}

export interface AudiobookReview {
  review_id: string;
  audiobook_id: string;
  user_id: string;
  rating: number;
  review_text?: string;
  helpful_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface AudiobookDownload {
  download_id: string;
  audiobook_id: string;
  user_id: string;
  download_url?: string;
  expires_at?: Date;
  downloaded_at: Date;
  completed: boolean;
}
