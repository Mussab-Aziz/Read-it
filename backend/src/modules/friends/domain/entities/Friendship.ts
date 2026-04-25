export interface Friendship {
  friendship_id: string;
  requester_id: string;
  addressee_id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'blocked';
  created_at: Date;
  updated_at: Date;
}

export interface FriendWithUser {
  friendship_id: string;
  user_id: string;
  name: string;
  profile_image_url?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'blocked';
  is_requester: boolean;
}

export interface UserSearchResult {
  user_id: string;
  name: string;
  profile_image_url?: string;
  friendship_status: 'pending' | 'accepted' | 'rejected' | 'blocked' | null;
  friendship_id: string | null;
  is_requester: boolean | null;
}
