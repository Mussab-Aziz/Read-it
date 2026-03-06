export interface Community {
  community_id: string;
  book_id: string;
  owner_id: string;
  name: string;
  description: string | null;
  is_private: boolean;
  approval_required: boolean;
  member_count: number;
  posts_today_count: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CommunityWithDetails extends Community {
  book_title: string;
  book_author_name: string;
  book_cover_image_url?: string;
  owner_name: string;
  owner_pen_name?: string;
}

export interface CommunityMember {
  member_id: string;
  community_id: string;
  user_id: string;
  role: 'owner' | 'moderator' | 'member';
  is_starred: boolean;
  joined_at: Date;
}

export interface CommunityMemberWithUser extends CommunityMember {
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
}

export interface CommunityPost {
  post_id: string;
  community_id: string;
  user_id: string;
  title: string;
  body: string;
  likes_count: number;
  comments_count: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CommunityPostWithDetails extends CommunityPost {
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
  is_liked_by_user?: boolean;
}

export interface PostComment {
  comment_id: string;
  post_id: string;
  user_id: string;
  parent_comment_id: string | null;
  comment_text: string;
  likes_count: number;
  replies_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface PostCommentWithUser extends PostComment {
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
  is_liked_by_user?: boolean;
}

export interface CreateCommunityDTO {
  book_id: string;
  owner_id: string;
  name: string;
  description?: string;
  is_private?: boolean;
  approval_required?: boolean;
}

export interface CreatePostDTO {
  community_id: string;
  thread_id?: string;
  user_id: string;
  title: string;
  body: string;
}

// ─── Threads ───────────────────────────────────────────────────────────

export interface CommunityThread {
  thread_id: string;
  community_id: string;
  title: string;
  description: string | null;
  chapter_number: number | null;
  is_chapter_thread: boolean;
  created_by: string;
  post_count: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CommunityThreadWithDetails extends CommunityThread {
  creator_name: string;
  creator_pen_name?: string;
  latest_post_at?: Date;
}

export interface CreateThreadDTO {
  community_id: string;
  title: string;
  description?: string;
  chapter_number?: number;
  is_chapter_thread?: boolean;
  created_by: string;
}

// ─── Reports ──────────────────────────────────────────────────────────

export interface PostReport {
  report_id: string;
  post_id: string;
  community_id: string;
  reported_by: string;
  reason: 'spam' | 'harassment' | 'inappropriate' | 'misinformation' | 'other';
  description: string | null;
  status: 'pending' | 'reviewed' | 'dismissed';
  reviewed_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface PostReportWithDetails extends PostReport {
  reporter_name: string;
  reporter_pen_name?: string;
  post_title: string;
  post_body: string;
  post_author_name: string;
  post_author_pen_name?: string;
}

export interface UpdateCommunityDTO {
  name?: string;
  description?: string;
  is_private?: boolean;
  approval_required?: boolean;
}
