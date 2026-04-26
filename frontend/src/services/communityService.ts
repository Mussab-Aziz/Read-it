import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AvailableBook {
  book_id: string;
  title: string;
  author_name: string;
  cover_image_url?: string;
  manuscript_url?: string;
}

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
  created_at: string;
  updated_at: string;
  book_title: string;
  book_author_name: string;
  book_cover_image_url?: string;
  owner_name: string;
  owner_pen_name?: string;
}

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
  created_at: string;
  updated_at: string;
  creator_name: string;
  creator_pen_name?: string;
  latest_post_at?: string;
}

export interface CommunityPost {
  post_id: string;
  community_id: string;
  thread_id?: string;
  user_id: string;
  title: string;
  body: string;
  likes_count: number;
  comments_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
  is_liked_by_user?: boolean;
}

export interface CommentWithUser {
  comment_id: string;
  post_id: string;
  user_id: string;
  comment_text: string;
  parent_comment_id: string | null;
  likes_count: number;
  replies_count: number;
  created_at: string;
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
  is_liked_by_user?: boolean;
}

const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('token');
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const getAvailableBooks = async (search?: string): Promise<AvailableBook[]> => {
  const headers = await getAuthHeaders();
  const url = search
    ? `${API_ENDPOINTS.COMMUNITIES.AVAILABLE_BOOKS}?search=${encodeURIComponent(search)}`
    : API_ENDPOINTS.COMMUNITIES.AVAILABLE_BOOKS;
  const response = await axios.get(url, { headers });
  return response.data.data.books;
};

export const createCommunity = async (data: {
  book_id: string;
  name: string;
  description?: string;
  is_private?: boolean;
  approval_required?: boolean;
}): Promise<Community> => {
  const headers = await getAuthHeaders();
  const response = await axios.post(API_ENDPOINTS.COMMUNITIES.CREATE, data, { headers });
  return response.data.data.community;
};

export const discoverCommunities = async (limit = 20, offset = 0): Promise<Community[]> => {
  const headers = await getAuthHeaders();
  const response = await axios.get(
    `${API_ENDPOINTS.COMMUNITIES.DISCOVER}?limit=${limit}&offset=${offset}`,
    { headers }
  );
  return response.data.data.communities;
};

export const getMyCommunities = async (): Promise<Community[]> => {
  const headers = await getAuthHeaders();
  const response = await axios.get(API_ENDPOINTS.COMMUNITIES.MY_COMMUNITIES, { headers });
  return response.data.data.communities;
};

export const getModeratingCommunities = async (): Promise<Community[]> => {
  const headers = await getAuthHeaders();
  const response = await axios.get(API_ENDPOINTS.COMMUNITIES.MODERATING, { headers });
  return response.data.data.communities;
};

export const getCommunityById = async (communityId: string) => {
  const headers = await getAuthHeaders();
  const response = await axios.get(API_ENDPOINTS.COMMUNITIES.GET_BY_ID(communityId), { headers });
  return response.data.data;
};

export const joinCommunity = async (communityId: string) => {
  const headers = await getAuthHeaders();
  const response = await axios.post(API_ENDPOINTS.COMMUNITIES.JOIN(communityId), {}, { headers });
  return response.data;
};

export const leaveCommunity = async (communityId: string) => {
  const headers = await getAuthHeaders();
  const response = await axios.delete(API_ENDPOINTS.COMMUNITIES.LEAVE(communityId), { headers });
  return response.data;
};

export const getThreads = async (communityId: string): Promise<CommunityThread[]> => {
  const headers = await getAuthHeaders();
  const response = await axios.get(API_ENDPOINTS.COMMUNITIES.THREADS(communityId), { headers });
  return response.data.data.threads;
};

export const createThread = async (communityId: string, title: string, description?: string): Promise<CommunityThread> => {
  const headers = await getAuthHeaders();
  const response = await axios.post(
    API_ENDPOINTS.COMMUNITIES.CREATE_THREAD(communityId),
    { title, description },
    { headers }
  );
  return response.data.data.thread;
};

export const getThreadPosts = async (
  threadId: string,
  sort: 'trending' | 'new' = 'trending',
  limit = 20,
  offset = 0
): Promise<{ thread: CommunityThread; posts: CommunityPost[] }> => {
  const headers = await getAuthHeaders();
  const response = await axios.get(
    `${API_ENDPOINTS.COMMUNITIES.THREAD_POSTS(threadId)}?sort=${sort}&limit=${limit}&offset=${offset}`,
    { headers }
  );
  return response.data.data;
};

export const createThreadPost = async (
  threadId: string,
  title: string,
  body: string
): Promise<CommunityPost> => {
  const headers = await getAuthHeaders();
  const response = await axios.post(
    API_ENDPOINTS.COMMUNITIES.CREATE_THREAD_POST(threadId),
    { title, body },
    { headers }
  );
  return response.data.data.post;
};

export const likePost = async (postId: string) => {
  const headers = await getAuthHeaders();
  await axios.post(API_ENDPOINTS.COMMUNITIES.LIKE_POST(postId), {}, { headers });
};

export const unlikePost = async (postId: string) => {
  const headers = await getAuthHeaders();
  await axios.delete(API_ENDPOINTS.COMMUNITIES.UNLIKE_POST(postId), { headers });
};

export const getPostComments = async (postId: string, limit = 20, offset = 0): Promise<CommentWithUser[]> => {
  const headers = await getAuthHeaders();
  const response = await axios.get(
    `${API_ENDPOINTS.COMMUNITIES.GET_COMMENTS(postId)}?limit=${limit}&offset=${offset}`,
    { headers }
  );
  return response.data.data.comments;
};

export const addComment = async (postId: string, commentText: string, parentCommentId?: string): Promise<CommentWithUser> => {
  const headers = await getAuthHeaders();
  const body: any = { comment_text: commentText };
  if (parentCommentId) {
    body.parent_comment_id = parentCommentId;
  }
  const response = await axios.post(
    API_ENDPOINTS.COMMUNITIES.ADD_COMMENT(postId),
    body,
    { headers }
  );
  return response.data.data.comment;
};

export const getCommentReplies = async (commentId: string, limit = 20, offset = 0): Promise<CommentWithUser[]> => {
  const headers = await getAuthHeaders();
  const response = await axios.get(
    `${API_ENDPOINTS.COMMUNITIES.COMMENT_REPLIES(commentId)}?limit=${limit}&offset=${offset}`,
    { headers }
  );
  return response.data.data.replies;
};

export const likeComment = async (commentId: string) => {
  const headers = await getAuthHeaders();
  await axios.post(API_ENDPOINTS.COMMUNITIES.LIKE_COMMENT(commentId), {}, { headers });
};

export const unlikeComment = async (commentId: string) => {
  const headers = await getAuthHeaders();
  await axios.delete(API_ENDPOINTS.COMMUNITIES.UNLIKE_COMMENT(commentId), { headers });
};

export const deletePost = async (postId: string) => {
  const headers = await getAuthHeaders();
  await axios.delete(API_ENDPOINTS.COMMUNITIES.DELETE_POST(postId), { headers });
};

export const deleteComment = async (commentId: string) => {
  const headers = await getAuthHeaders();
  await axios.delete(API_ENDPOINTS.COMMUNITIES.DELETE_COMMENT(commentId), { headers });
};

export const deleteThread = async (threadId: string) => {
  const headers = await getAuthHeaders();
  await axios.delete(API_ENDPOINTS.COMMUNITIES.DELETE_THREAD(threadId), { headers });
};

export const updateCommunity = async (
  communityId: string,
  data: { name?: string; description?: string; is_private?: boolean; approval_required?: boolean }
) => {
  const headers = await getAuthHeaders();
  const res = await axios.put(API_ENDPOINTS.COMMUNITIES.UPDATE(communityId), data, { headers });
  return res.data.data.community;
};

export const reportPost = async (postId: string, reason: string, description?: string) => {
  const headers = await getAuthHeaders();
  const res = await axios.post(API_ENDPOINTS.COMMUNITIES.REPORT_POST(postId), { reason, description }, { headers });
  return res.data.data.report;
};

export interface PostReportWithDetails {
  report_id: string;
  post_id: string;
  community_id: string;
  reported_by: string;
  reason: string;
  description: string | null;
  status: string;
  reviewed_by: string | null;
  created_at: string;
  reporter_name: string;
  reporter_pen_name?: string;
  post_title: string;
  post_body: string;
  post_author_name: string;
  post_author_pen_name?: string;
}

export const getReportedPosts = async (communityId: string, status: string = 'pending'): Promise<PostReportWithDetails[]> => {
  const headers = await getAuthHeaders();
  const res = await axios.get(API_ENDPOINTS.COMMUNITIES.REPORTED_POSTS(communityId), { headers, params: { status } });
  return res.data.data.reports;
};

export const updateReportStatus = async (reportId: string, status: string, communityId: string) => {
  const headers = await getAuthHeaders();
  await axios.patch(API_ENDPOINTS.COMMUNITIES.UPDATE_REPORT(reportId), { status, communityId }, { headers });
};

export const deleteCommunity = async (communityId: string) => {
  const headers = await getAuthHeaders();
  await axios.delete(API_ENDPOINTS.COMMUNITIES.DELETE(communityId), { headers });
};

export interface CommunityMember {
  member_id: string;
  community_id: string;
  user_id: string;
  role: 'owner' | 'moderator' | 'member';
  is_starred: boolean;
  joined_at: string;
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
}

export const getMembers = async (communityId: string, limit: number = 50, offset: number = 0): Promise<{ members: CommunityMember[]; limit: number; offset: number }> => {
  const headers = await getAuthHeaders();
  const response = await axios.get(API_ENDPOINTS.COMMUNITIES.GET_MEMBERS(communityId, limit, offset), { headers });
  return response.data.data;
};

export const updateMemberRole = async (communityId: string, userId: string, role: 'member' | 'moderator') => {
  const headers = await getAuthHeaders();
  const response = await axios.patch(API_ENDPOINTS.COMMUNITIES.UPDATE_MEMBER_ROLE(communityId, userId), { role }, { headers });
  return response.data.data.member;
};
