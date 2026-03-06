import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  ActivityIndicator,
  TextInput,
  Modal,
  Alert,
  Share,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getThreads,
  getThreadPosts,
  createThread,
  createThreadPost,
  likePost,
  unlikePost,
  getPostComments,
  addComment,
  getCommentReplies,
  likeComment,
  unlikeComment,
  deletePost,
  deleteComment,
  deleteThread,
  reportPost,
  getCommunityById,
  CommunityThread,
  CommunityPost,
  CommentWithUser,
} from '../../services/communityService';

interface CommunityFeedProps {
  navigation?: any;
  route?: any;
}

const CommunityFeed: React.FC<CommunityFeedProps> = ({
  navigation,
  route,
}) => {
  const communityId = route?.params?.communityId;
  const communityName = route?.params?.communityName ?? 'Community';
  const bookTitle = route?.params?.bookTitle ?? '';
  const initialThreadId = route?.params?.threadId;
  const initialThreadTitle = route?.params?.threadTitle;

  const { width } = useWindowDimensions();
  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;

  // Thread list state
  const [threads, setThreads] = useState<CommunityThread[]>([]);
  const [loadingThreads, setLoadingThreads] = useState(true);

  // Thread posts state
  const [currentThread, setCurrentThread] = useState<{ id: string; title: string } | null>(
    initialThreadId ? { id: initialThreadId, title: initialThreadTitle || '' } : null
  );
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [activeTab, setActiveTab] = useState<'trending' | 'new'>('trending');

  // Create thread modal
  const [showCreateThread, setShowCreateThread] = useState(false);
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadDesc, setNewThreadDesc] = useState('');
  const [creatingThread, setCreatingThread] = useState(false);

  // Create post modal
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [creatingPost, setCreatingPost] = useState(false);

  // Inline comments state
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<CommentWithUser[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [replyingTo, setReplyingTo] = useState<{ commentId: string; userName: string } | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, CommentWithUser[]>>({});
  const [loadingReplies, setLoadingReplies] = useState<Record<string, boolean>>({});

  // Auth & permission state
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [communityOwnerId, setCommunityOwnerId] = useState<string | null>(null);

  useEffect(() => {
    const loadUserAndOwner = async () => {
      try {
        const userJson = await AsyncStorage.getItem('user');
        if (userJson) {
          const user = JSON.parse(userJson);
          setCurrentUserId(user.user_id);
        }
      } catch {}
      if (communityId) {
        try {
          const data = await getCommunityById(communityId);
          setCommunityOwnerId(data.community?.owner_id || null);
        } catch {}
      }
    };
    loadUserAndOwner();
  }, [communityId]);

  const canDelete = (authorId: string) =>
    currentUserId === authorId || currentUserId === communityOwnerId;

  const handleDeleteThread = (threadId: string) => {
    Alert.alert('Delete Thread', 'Are you sure you want to delete this thread and all its posts?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteThread(threadId);
            setThreads(prev => prev.filter(t => t.thread_id !== threadId));
          } catch (err: any) {
            Alert.alert('Error', err.response?.data?.message || 'Failed to delete thread');
          }
        },
      },
    ]);
  };

  const handleReportPost = (postId: string) => {
    const reasons = [
      { text: 'Spam', value: 'spam' },
      { text: 'Harassment', value: 'harassment' },
      { text: 'Inappropriate', value: 'inappropriate' },
      { text: 'Misinformation', value: 'misinformation' },
      { text: 'Other', value: 'other' },
    ];
    Alert.alert('Report Post', 'Select a reason for reporting:', [
      ...reasons.map(r => ({
        text: r.text,
        onPress: async () => {
          try {
            await reportPost(postId, r.value);
            Alert.alert('Reported', 'Thank you for reporting this post. A moderator will review it.');
          } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to report post';
            Alert.alert('Error', msg);
          }
        },
      })),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  };

  const handleDeletePost = (postId: string) => {
    Alert.alert('Delete Post', 'Are you sure you want to delete this post?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deletePost(postId);
            setPosts(prev => prev.filter(p => p.post_id !== postId));
          } catch (err: any) {
            Alert.alert('Error', err.response?.data?.message || 'Failed to delete post');
          }
        },
      },
    ]);
  };

  const handleDeleteComment = (commentId: string, parentCommentId?: string) => {
    Alert.alert('Delete Comment', 'Are you sure you want to delete this comment?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteComment(commentId);
            if (parentCommentId) {
              // Remove from expanded replies
              setExpandedReplies(prev => ({
                ...prev,
                [parentCommentId]: (prev[parentCommentId] || []).filter(r => r.comment_id !== commentId),
              }));
              // Decrement parent replies_count
              setComments(prev =>
                prev.map(c =>
                  c.comment_id === parentCommentId
                    ? { ...c, replies_count: Math.max(c.replies_count - 1, 0) }
                    : c,
                ),
              );
            } else {
              // Remove top-level comment
              setComments(prev => prev.filter(c => c.comment_id !== commentId));
            }
            // Decrement post comment count
            if (commentsPostId) {
              setPosts(prev =>
                prev.map(p =>
                  p.post_id === commentsPostId
                    ? { ...p, comments_count: Math.max(p.comments_count - 1, 0) }
                    : p,
                ),
              );
            }
          } catch (err: any) {
            Alert.alert('Error', err.response?.data?.message || 'Failed to delete comment');
          }
        },
      },
    ]);
  };

  const fetchThreads = useCallback(async () => {
    if (!communityId) return;
    setLoadingThreads(true);
    try {
      const result = await getThreads(communityId);
      setThreads(result);
    } catch (err) {
      console.error('Failed to load threads:', err);
    } finally {
      setLoadingThreads(false);
    }
  }, [communityId]);

  const fetchPosts = useCallback(async (threadId: string) => {
    setLoadingPosts(true);
    try {
      const result = await getThreadPosts(threadId, activeTab);
      setPosts(result.posts);
    } catch (err) {
      console.error('Failed to load posts:', err);
    } finally {
      setLoadingPosts(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (currentThread) {
      fetchPosts(currentThread.id);
    } else {
      fetchThreads();
    }
  }, [currentThread, fetchPosts, fetchThreads]);

  const handleOpenThread = (thread: CommunityThread) => {
    setCurrentThread({ id: thread.thread_id, title: thread.title });
  };

  const handleBackFromThread = () => {
    setCurrentThread(null);
    setPosts([]);
  };

  const toggleLike = async (postId: string) => {
    const post = posts.find(p => p.post_id === postId);
    if (!post) return;
    const wasLiked = post.is_liked_by_user;

    setPosts(prev =>
      prev.map(p =>
        p.post_id === postId
          ? {
              ...p,
              is_liked_by_user: !wasLiked,
              likes_count: wasLiked ? p.likes_count - 1 : p.likes_count + 1,
            }
          : p,
      ),
    );

    try {
      if (wasLiked) {
        await unlikePost(postId);
      } else {
        await likePost(postId);
      }
    } catch {
      // Revert on failure
      setPosts(prev =>
        prev.map(p =>
          p.post_id === postId
            ? {
                ...p,
                is_liked_by_user: wasLiked,
                likes_count: wasLiked ? p.likes_count + 1 : p.likes_count - 1,
              }
            : p,
        ),
      );
    }
  };

  const openComments = async (postId: string) => {
    if (commentsPostId === postId) {
      // Toggle off if same post
      setCommentsPostId(null);
      setComments([]);
      setNewComment('');
      setReplyingTo(null);
      setExpandedReplies({});
      return;
    }
    setCommentsPostId(postId);
    setLoadingComments(true);
    setReplyingTo(null);
    setExpandedReplies({});
    setNewComment('');
    try {
      const result = await getPostComments(postId);
      setComments(result);
    } catch {
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !commentsPostId) return;
    setSubmittingComment(true);
    try {
      const comment = await addComment(commentsPostId, newComment.trim(), replyingTo?.commentId);
      setNewComment('');

      if (replyingTo) {
        // Update parent comment's replies_count optimistically
        setComments(prev =>
          prev.map(c =>
            c.comment_id === replyingTo.commentId
              ? { ...c, replies_count: c.replies_count + 1 }
              : c,
          ),
        );
        // Add to expanded replies if they're showing
        if (expandedReplies[replyingTo.commentId]) {
          setExpandedReplies(prev => ({
            ...prev,
            [replyingTo.commentId]: [...prev[replyingTo.commentId], comment],
          }));
        }
        setReplyingTo(null);
      } else {
        // New top-level comment - prepend to list
        setComments(prev => [comment, ...prev]);
      }
      // Update comment count in post list
      setPosts(prev =>
        prev.map(p =>
          p.post_id === commentsPostId
            ? { ...p, comments_count: p.comments_count + 1 }
            : p,
        ),
      );
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to add comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const toggleCommentLike = async (commentId: string, isReplyOf?: string) => {
    const updateComment = (c: CommentWithUser) =>
      c.comment_id === commentId
        ? {
            ...c,
            is_liked_by_user: !c.is_liked_by_user,
            likes_count: c.is_liked_by_user ? c.likes_count - 1 : c.likes_count + 1,
          }
        : c;

    if (isReplyOf && expandedReplies[isReplyOf]) {
      const target = expandedReplies[isReplyOf].find(r => r.comment_id === commentId);
      setExpandedReplies(prev => ({
        ...prev,
        [isReplyOf]: prev[isReplyOf].map(updateComment),
      }));
      try {
        if (target?.is_liked_by_user) {
          await unlikeComment(commentId);
        } else {
          await likeComment(commentId);
        }
      } catch {
        setExpandedReplies(prev => ({
          ...prev,
          [isReplyOf]: prev[isReplyOf].map(updateComment),
        }));
      }
    } else {
      const target = comments.find(c => c.comment_id === commentId);
      setComments(prev => prev.map(updateComment));
      try {
        if (target?.is_liked_by_user) {
          await unlikeComment(commentId);
        } else {
          await likeComment(commentId);
        }
      } catch {
        setComments(prev => prev.map(updateComment));
      }
    }
  };

  const toggleReplies = async (commentId: string) => {
    if (expandedReplies[commentId]) {
      setExpandedReplies(prev => {
        const next = { ...prev };
        delete next[commentId];
        return next;
      });
      return;
    }
    setLoadingReplies(prev => ({ ...prev, [commentId]: true }));
    try {
      const replies = await getCommentReplies(commentId);
      setExpandedReplies(prev => ({ ...prev, [commentId]: replies }));
    } catch {
      // ignore
    } finally {
      setLoadingReplies(prev => ({ ...prev, [commentId]: false }));
    }
  };

  const handleShare = async (post: CommunityPost) => {
    try {
      await Share.share({
        message: `${post.title}\n\n${post.body}\n\n— shared from ${communityName} on Read-it`,
      });
    } catch {
      // User cancelled or share failed
    }
  };

  const handleCreateThread = async () => {
    if (!newThreadTitle.trim()) {
      Alert.alert('Error', 'Thread title is required');
      return;
    }
    setCreatingThread(true);
    try {
      await createThread(communityId, newThreadTitle.trim(), newThreadDesc.trim() || undefined);
      setShowCreateThread(false);
      setNewThreadTitle('');
      setNewThreadDesc('');
      fetchThreads();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create thread');
    } finally {
      setCreatingThread(false);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostTitle.trim() || !newPostBody.trim()) {
      Alert.alert('Error', 'Title and body are required');
      return;
    }
    if (!currentThread) return;
    setCreatingPost(true);
    try {
      await createThreadPost(currentThread.id, newPostTitle.trim(), newPostBody.trim());
      setShowCreatePost(false);
      setNewPostTitle('');
      setNewPostBody('');
      fetchPosts(currentThread.id);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create post');
    } finally {
      setCreatingPost(false);
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  // ─── Thread List View ──────────────────────────────────────────────────

  const renderThread = ({ item }: { item: CommunityThread }) => (
    <TouchableOpacity
      style={styles.threadCard}
      activeOpacity={0.85}
      onPress={() => handleOpenThread(item)}
    >
      <View style={styles.threadLeft}>
        <Ionicons
          name={item.is_chapter_thread ? 'book-outline' : 'chatbubbles-outline'}
          size={isSmallScreen ? 20 : 24}
          color="#F3BD55"
        />
      </View>
      <View style={styles.threadContent}>
        <Text style={styles.threadTitle} numberOfLines={1}>{item.title}</Text>
        {item.description ? (
          <Text style={styles.threadDesc} numberOfLines={1}>{item.description}</Text>
        ) : null}
        <View style={styles.threadMeta}>
          <Ionicons name="chatbubble-outline" size={12} color="#9E9E9E" />
          <Text style={styles.threadMetaText}>{item.post_count} posts</Text>
          {item.latest_post_at && (
            <>
              <Text style={styles.threadMetaDot}>·</Text>
              <Text style={styles.threadMetaText}>{formatTimeAgo(item.latest_post_at)}</Text>
            </>
          )}
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {canDelete(item.created_by) && (
          <TouchableOpacity
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => handleDeleteThread(item.thread_id)}
          >
            <Ionicons name="trash-outline" size={isSmallScreen ? 15 : 17} color="#666" />
          </TouchableOpacity>
        )}
        <Ionicons name="chevron-forward" size={18} color="#9E9E9E" />
      </View>
    </TouchableOpacity>
  );

  // ─── Post List View (Reddit-inspired) ─────────────────────────────────

  const renderPost = ({ item }: { item: CommunityPost }) => (
    <View style={styles.postCard}>
      {/* Reddit-style meta line */}
      <View style={styles.postMeta}>
        <View style={styles.postMetaLeft}>
          <View style={styles.miniAvatar}>
            <Ionicons name="person" size={isSmallScreen ? 10 : 12} color="#F3BD55" />
          </View>
          <Text style={styles.postMetaUser}>u/{item.user_pen_name || item.user_name}</Text>
          <Text style={styles.postMetaDot}>·</Text>
          <Text style={styles.postMetaTime}>{formatTimeAgo(item.created_at)}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {currentUserId !== item.user_id && (
            <TouchableOpacity
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => handleReportPost(item.post_id)}
            >
              <Ionicons name="flag-outline" size={isSmallScreen ? 15 : 17} color="#666" />
            </TouchableOpacity>
          )}
          {canDelete(item.user_id) && (
            <TouchableOpacity
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => handleDeletePost(item.post_id)}
            >
              <Ionicons name="trash-outline" size={isSmallScreen ? 15 : 17} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Title */}
      <Text style={styles.postTitle}>{item.title}</Text>

      {/* Body (truncated) */}
      {item.body ? (
        <Text style={styles.postBody} numberOfLines={4}>{item.body}</Text>
      ) : null}

      {/* Reddit-style pill action bar */}
      <View style={styles.postActions}>
        {/* Like pill */}
        <TouchableOpacity
          style={[styles.actionPill, item.is_liked_by_user && styles.actionPillActive]}
          onPress={() => toggleLike(item.post_id)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={item.is_liked_by_user ? 'heart' : 'heart-outline'}
            size={isSmallScreen ? 18 : 20}
            color={item.is_liked_by_user ? '#F3BD55' : '#9E9E9E'}
          />
          <Text style={[styles.actionPillText, item.is_liked_by_user && { color: '#F3BD55' }]}>
            {item.likes_count}
          </Text>
        </TouchableOpacity>

        {/* Comments pill */}
        <TouchableOpacity
          style={[styles.actionPill, commentsPostId === item.post_id && styles.actionPillActive]}
          onPress={() => openComments(item.post_id)}
          activeOpacity={0.7}
        >
          <Ionicons name={commentsPostId === item.post_id ? 'chatbubble' : 'chatbubble-outline'} size={isSmallScreen ? 15 : 17} color={commentsPostId === item.post_id ? '#F3BD55' : '#9E9E9E'} />
          <Text style={[styles.actionPillText, commentsPostId === item.post_id && { color: '#F3BD55' }]}>{item.comments_count}</Text>
        </TouchableOpacity>

        {/* Share pill */}
        <TouchableOpacity
          style={styles.actionPill}
          onPress={() => handleShare(item)}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-redo-outline" size={isSmallScreen ? 15 : 17} color="#9E9E9E" />
          <Text style={styles.actionPillText}>Share</Text>
        </TouchableOpacity>
      </View>

      {/* Inline Comment Section (Instagram-style) */}
      {commentsPostId === item.post_id && (
        <View style={styles.inlineCommentsSection}>
          <View style={styles.inlineCommentsDivider} />

          {loadingComments ? (
            <ActivityIndicator size="small" color="#F3BD55" style={{ marginVertical: 16 }} />
          ) : comments.length === 0 ? (
            <Text style={styles.inlineCommentsEmpty}>No comments yet. Be the first!</Text>
          ) : (
            <View style={{ marginBottom: 8 }}>
              {comments.map(comment => (
                <View key={comment.comment_id} style={styles.inlineCommentItem}>
                  {/* Comment Row */}
                  <View style={{ flexDirection: 'row' }}>
                    {/* Avatar */}
                    <View style={styles.inlineCommentAvatar}>
                      <Ionicons name="person-outline" size={isSmallScreen ? 14 : 16} color="#F3BD55" />
                    </View>
                    {/* Content */}
                    <View style={{ flex: 1 }}>
                      {/* Username + time */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                        <Text style={styles.inlineCommentUser}>
                          {comment.user_pen_name || comment.user_name}
                        </Text>
                        <Text style={styles.inlineCommentTime}>
                          {formatTimeAgo(comment.created_at)}
                        </Text>
                      </View>
                      {/* Comment text */}
                      <Text style={styles.inlineCommentText}>
                        {comment.comment_text}
                      </Text>
                      {/* Action row: Like + Reply + Delete */}
                      <View style={styles.inlineCommentActions}>
                        <TouchableOpacity
                          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                          onPress={() => toggleCommentLike(comment.comment_id)}
                          activeOpacity={0.7}
                        >
                          <Ionicons
                            name={comment.is_liked_by_user ? 'thumbs-up' : 'thumbs-up-outline'}
                            size={isSmallScreen ? 14 : 16}
                            color={comment.is_liked_by_user ? '#F3BD55' : '#9E9E9E'}
                          />
                          {comment.likes_count > 0 && (
                            <Text style={{ color: '#9E9E9E', fontSize: isSmallScreen ? 11 : 12 }}>
                              {comment.likes_count}
                            </Text>
                          )}
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => setReplyingTo({ commentId: comment.comment_id, userName: comment.user_pen_name || comment.user_name })}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.inlineReplyBtn}>Reply</Text>
                        </TouchableOpacity>
                        {canDelete(comment.user_id) && (
                          <TouchableOpacity
                            onPress={() => handleDeleteComment(comment.comment_id)}
                            activeOpacity={0.7}
                          >
                            <Ionicons name="trash-outline" size={isSmallScreen ? 13 : 15} color="#9E9E9E" />
                          </TouchableOpacity>
                        )}
                      </View>

                      {/* View replies toggle */}
                      {comment.replies_count > 0 && (
                        <TouchableOpacity
                          style={styles.inlineViewReplies}
                          onPress={() => toggleReplies(comment.comment_id)}
                          activeOpacity={0.7}
                        >
                          <Ionicons
                            name={expandedReplies[comment.comment_id] ? 'chevron-up' : 'chevron-down'}
                            size={isSmallScreen ? 14 : 16}
                            color="#F3BD55"
                          />
                          <Text style={styles.inlineViewRepliesText}>
                            {expandedReplies[comment.comment_id]
                              ? 'Hide replies'
                              : `${comment.replies_count} ${comment.replies_count === 1 ? 'reply' : 'replies'}`}
                          </Text>
                        </TouchableOpacity>
                      )}

                      {/* Loading replies */}
                      {loadingReplies[comment.comment_id] && (
                        <ActivityIndicator size="small" color="#F3BD55" style={{ marginTop: 8, alignSelf: 'flex-start' }} />
                      )}

                      {/* Expanded replies */}
                      {expandedReplies[comment.comment_id]?.map(reply => (
                        <View key={reply.comment_id} style={styles.inlineReplyItem}>
                          <View style={styles.inlineReplyAvatar}>
                            <Ionicons name="person-outline" size={isSmallScreen ? 10 : 12} color="#F3BD55" />
                          </View>
                          <View style={{ flex: 1 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 3 }}>
                              <Text style={styles.inlineReplyUser}>
                                {reply.user_pen_name || reply.user_name}
                              </Text>
                              <Text style={styles.inlineReplyTime}>
                                {formatTimeAgo(reply.created_at)}
                              </Text>
                            </View>
                            <Text style={styles.inlineReplyText}>
                              {reply.comment_text}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: isSmallScreen ? 14 : 18 }}>
                              <TouchableOpacity
                                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                                onPress={() => toggleCommentLike(reply.comment_id, comment.comment_id)}
                                activeOpacity={0.7}
                              >
                                <Ionicons
                                  name={reply.is_liked_by_user ? 'thumbs-up' : 'thumbs-up-outline'}
                                  size={isSmallScreen ? 12 : 14}
                                  color={reply.is_liked_by_user ? '#F3BD55' : '#9E9E9E'}
                                />
                                {reply.likes_count > 0 && (
                                  <Text style={{ color: '#9E9E9E', fontSize: isSmallScreen ? 10 : 11 }}>
                                    {reply.likes_count}
                                  </Text>
                                )}
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => setReplyingTo({ commentId: comment.comment_id, userName: reply.user_pen_name || reply.user_name })}
                                activeOpacity={0.7}
                              >
                                <Text style={{ color: '#9E9E9E', fontSize: isSmallScreen ? 10 : 11, fontWeight: '600' }}>
                                  Reply
                                </Text>
                              </TouchableOpacity>
                              {canDelete(reply.user_id) && (
                                <TouchableOpacity
                                  onPress={() => handleDeleteComment(reply.comment_id, comment.comment_id)}
                                  activeOpacity={0.7}
                                >
                                  <Ionicons name="trash-outline" size={isSmallScreen ? 11 : 13} color="#9E9E9E" />
                                </TouchableOpacity>
                              )}
                            </View>
                          </View>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Reply indicator */}
          {replyingTo && (
            <View style={styles.inlineReplyIndicator}>
              <Text style={styles.inlineReplyIndicatorText}>
                Replying to <Text style={{ fontWeight: '700' }}>@{replyingTo.userName}</Text>
              </Text>
              <TouchableOpacity onPress={() => setReplyingTo(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={18} color="#F3BD55" />
              </TouchableOpacity>
            </View>
          )}

          {/* Input row */}
          <View style={styles.inlineCommentInputRow}>
            <TextInput
              style={styles.inlineCommentInput}
              placeholder={replyingTo ? `Reply to @${replyingTo.userName}...` : 'Add a comment...'}
              placeholderTextColor="#9E9E9E"
              value={newComment}
              onChangeText={setNewComment}
            />
            <TouchableOpacity
              onPress={handleAddComment}
              disabled={submittingComment || !newComment.trim()}
              style={[
                styles.inlineCommentSendBtn,
                { backgroundColor: newComment.trim() ? '#F3BD55' : 'rgba(243,189,85,0.3)' },
              ]}
            >
              {submittingComment ? (
                <ActivityIndicator size="small" color="#2A2825" />
              ) : (
                <Ionicons name="send" size={isSmallScreen ? 14 : 16} color="#2A2825" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  // ─── Main Render ───────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (currentThread && !initialThreadId) {
              handleBackFromThread();
            } else {
              navigation?.goBack();
            }
          }}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={isSmallScreen ? 22 : 26} color="#FFF" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {bookTitle || communityName}
          </Text>
          {currentThread && (
            <View style={styles.chapterRow}>
              <Ionicons
                name="book-outline"
                size={isSmallScreen ? 12 : 14}
                color="#F3BD55"
                style={{ marginRight: 4 }}
              />
              <Text style={styles.chapterTitle}>{currentThread.title}</Text>
            </View>
          )}
        </View>

        <View style={styles.backButton} />
      </View>

      <View style={styles.divider} />

      {/* Thread List Mode or Post List Mode */}
      {currentThread ? (
        <>
          {/* Filter Tabs */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'trending' && styles.activeTab]}
              onPress={() => setActiveTab('trending')}
              activeOpacity={0.8}
            >
              <Text style={styles.tabEmoji}>🔥</Text>
              <Text style={[styles.tabText, activeTab === 'trending' && styles.activeTabText]}>
                Trending
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeTab === 'new' && styles.activeTab]}
              onPress={() => setActiveTab('new')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="time-outline"
                size={isSmallScreen ? 14 : 16}
                color={activeTab === 'new' ? '#2A2825' : '#E0E0E0'}
                style={{ marginRight: 4 }}
              />
              <Text style={[styles.tabText, activeTab === 'new' && styles.activeTabText]}>
                New
              </Text>
            </TouchableOpacity>
          </View>

          {loadingPosts ? (
            <ActivityIndicator size="large" color="#F3BD55" style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={posts}
              renderItem={renderPost}
              keyExtractor={item => item.post_id}
              contentContainerStyle={[styles.listContent, posts.length === 0 && { flex: 1 }]}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Ionicons name="chatbubble-ellipses-outline" size={48} color="#9E9E9E" />
                  <Text style={styles.emptyTitle}>No posts yet</Text>
                  <Text style={styles.emptySubtitle}>Be the first to start a discussion!</Text>
                </View>
              }
            />
          )}

          {/* FAB - Create Post */}
          <TouchableOpacity
            style={styles.fab}
            onPress={() => setShowCreatePost(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={isSmallScreen ? 28 : 32} color="#2A2825" />
          </TouchableOpacity>
        </>
      ) : (
        <>
          {/* Section Headers */}
          {loadingThreads ? (
            <ActivityIndicator size="large" color="#F3BD55" style={{ marginTop: 40 }} />
          ) : threads.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="list-outline" size={48} color="#9E9E9E" />
              <Text style={styles.emptyTitle}>No threads yet</Text>
              <Text style={styles.emptySubtitle}>Threads will appear once the community is set up</Text>
            </View>
          ) : (
            <FlatList
              data={threads}
              renderItem={renderThread}
              keyExtractor={item => item.thread_id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <View>
                  {threads.some(t => t.is_chapter_thread) && (
                    <Text style={styles.sectionHeader}>📖 Chapter Discussions</Text>
                  )}
                </View>
              }
            />
          )}

          {/* FAB - Create Thread */}
          <TouchableOpacity
            style={styles.fab}
            onPress={() => setShowCreateThread(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={isSmallScreen ? 28 : 32} color="#2A2825" />
          </TouchableOpacity>
        </>
      )}

      {/* Create Thread Modal */}
      <Modal visible={showCreateThread} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Discussion Thread</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Thread title"
              placeholderTextColor="#9E9E9E"
              value={newThreadTitle}
              onChangeText={setNewThreadTitle}
            />
            <TextInput
              style={[styles.modalInput, styles.modalTextArea]}
              placeholder="Description (optional)"
              placeholderTextColor="#9E9E9E"
              value={newThreadDesc}
              onChangeText={setNewThreadDesc}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => { setShowCreateThread(false); setNewThreadTitle(''); setNewThreadDesc(''); }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmit, creatingThread && { opacity: 0.7 }]}
                onPress={handleCreateThread}
                disabled={creatingThread}
              >
                <Text style={styles.modalSubmitText}>{creatingThread ? 'Creating...' : 'Create'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Create Post Modal - Reddit Style Full Screen */}
      <Modal visible={showCreatePost} animationType="slide">
        <SafeAreaView style={{ flex: 1, backgroundColor: '#2A2825' }}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            {/* Header */}
            <View style={styles.cpHeader}>
              <TouchableOpacity
                onPress={() => { setShowCreatePost(false); setNewPostTitle(''); setNewPostBody(''); }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={isSmallScreen ? 24 : 26} color="#FFF" />
              </TouchableOpacity>
              <Text style={styles.cpHeaderTitle}>Create Post</Text>
              <TouchableOpacity
                style={[styles.cpPostBtn, (!newPostTitle.trim() || !newPostBody.trim() || creatingPost) && styles.cpPostBtnDisabled]}
                onPress={handleCreatePost}
                disabled={creatingPost || !newPostTitle.trim() || !newPostBody.trim()}
              >
                <Text style={styles.cpPostBtnText}>
                  {creatingPost ? 'Posting...' : 'Post'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Thread indicator */}
            <View style={styles.cpThreadChip}>
              <Ionicons name="chatbubbles-outline" size={isSmallScreen ? 13 : 15} color="#F3BD55" />
              <Text style={styles.cpThreadChipText}>{currentThread?.title || communityName}</Text>
            </View>

            <View style={styles.cpDivider} />

            {/* Title input */}
            <TextInput
              style={styles.cpTitleInput}
              placeholder="An interesting title"
              placeholderTextColor="#666"
              value={newPostTitle}
              onChangeText={setNewPostTitle}
              maxLength={300}
            />

            <View style={styles.cpDivider} />

            {/* Body input */}
            <TextInput
              style={styles.cpBodyInput}
              placeholder="What are your thoughts?"
              placeholderTextColor="#666"
              value={newPostBody}
              onChangeText={setNewPostBody}
              multiline
              textAlignVertical="top"
            />
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#2A2825',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 10 : 14,
    },
    backButton: {
      width: isSmall ? 32 : 36,
      padding: 4,
    },
    headerCenter: {
      flex: 1,
      alignItems: 'center',
    },
    headerTitle: {
      color: '#FFF',
      fontSize: isSmall ? 16 : 18,
      fontWeight: '700',
      fontFamily: 'Inter',
      textAlign: 'center',
      marginBottom: 2,
    },
    chapterRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    chapterTitle: {
      color: '#F3BD55',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '600',
      fontFamily: 'Inter',
    },
    divider: {
      height: 1,
      backgroundColor: 'rgba(255,255,255,0.12)',
      marginHorizontal: isSmall ? 12 : 16,
      marginBottom: isSmall ? 12 : 16,
    },
    tabRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: isSmall ? 12 : 16,
      marginBottom: isSmall ? 12 : 16,
    },
    tab: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 14 : 18,
      paddingVertical: isSmall ? 7 : 9,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.25)',
    },
    activeTab: {
      backgroundColor: '#F3BD55',
      borderColor: '#F3BD55',
    },
    tabEmoji: {
      fontSize: isSmall ? 13 : 15,
      marginRight: 4,
    },
    tabText: {
      color: '#E0E0E0',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '600',
      fontFamily: 'Inter',
    },
    activeTabText: {
      color: '#2A2825',
    },
    listContent: {
      paddingHorizontal: isSmall ? 10 : 14,
      paddingBottom: isSmall ? 90 : 100,
      gap: isSmall ? 12 : 14,
    },
    /* Thread Card */
    threadCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#3A3734',
      borderRadius: 14,
      padding: isSmall ? 14 : 16,
    },
    threadLeft: {
      width: isSmall ? 40 : 44,
      height: isSmall ? 40 : 44,
      borderRadius: isSmall ? 20 : 22,
      backgroundColor: 'rgba(243, 189, 85, 0.12)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: isSmall ? 10 : 12,
    },
    threadContent: {
      flex: 1,
    },
    threadTitle: {
      color: '#FFF',
      fontSize: isSmall ? 14 : 15,
      fontWeight: '600',
      fontFamily: 'Inter',
      marginBottom: 2,
    },
    threadDesc: {
      color: '#9E9E9E',
      fontSize: isSmall ? 12 : 13,
      fontFamily: 'Inter',
      marginBottom: 4,
    },
    threadMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    threadMetaText: {
      color: '#9E9E9E',
      fontSize: isSmall ? 11 : 12,
      fontFamily: 'Inter',
    },
    threadMetaDot: {
      color: '#9E9E9E',
      fontSize: isSmall ? 11 : 12,
    },
    sectionHeader: {
      color: '#F3BD55',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '700',
      fontFamily: 'Inter',
      marginBottom: isSmall ? 8 : 10,
    },
    /* Post Card - Reddit Style */
    postCard: {
      backgroundColor: '#3A3734',
      borderRadius: 12,
      padding: isSmall ? 12 : 16,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.06)',
    },
    postMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: isSmall ? 8 : 10,
    },
    postMetaLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: isSmall ? 4 : 6,
    },
    miniAvatar: {
      width: isSmall ? 20 : 24,
      height: isSmall ? 20 : 24,
      borderRadius: isSmall ? 10 : 12,
      backgroundColor: 'rgba(243, 189, 85, 0.15)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    postMetaUser: {
      color: '#C0BDB8',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '500',
      fontFamily: 'Inter',
    },
    postMetaDot: {
      color: '#666',
      fontSize: isSmall ? 10 : 11,
    },
    postMetaTime: {
      color: '#666',
      fontSize: isSmall ? 10 : 11,
      fontFamily: 'Inter',
    },
    postTitle: {
      color: '#FFF',
      fontSize: isSmall ? 15 : 17,
      fontWeight: '700',
      fontFamily: 'Inter',
      marginBottom: isSmall ? 6 : 8,
      lineHeight: isSmall ? 21 : 24,
    },
    postBody: {
      color: '#9E9E9E',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '400',
      fontFamily: 'Inter',
      lineHeight: isSmall ? 19 : 21,
      marginBottom: isSmall ? 10 : 12,
    },
    postActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: isSmall ? 8 : 10,
      marginTop: isSmall ? 2 : 4,
    },
    actionPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: isSmall ? 4 : 6,
      backgroundColor: '#2A2825',
      paddingHorizontal: isSmall ? 10 : 12,
      paddingVertical: isSmall ? 6 : 8,
      borderRadius: 20,
    },
    actionPillActive: {
      backgroundColor: 'rgba(243, 189, 85, 0.12)',
    },
    actionPillText: {
      color: '#9E9E9E',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '500',
      fontFamily: 'Inter',
    },
    /* Inline Comments Section */
    inlineCommentsSection: {
      marginTop: isSmall ? 8 : 10,
    },
    inlineCommentsDivider: {
      height: 1,
      backgroundColor: 'rgba(255,255,255,0.08)',
      marginBottom: isSmall ? 10 : 12,
    },
    inlineCommentsEmpty: {
      color: '#9E9E9E',
      textAlign: 'center',
      marginVertical: isSmall ? 12 : 16,
      fontSize: isSmall ? 13 : 14,
    },
    inlineCommentItem: {
      marginBottom: isSmall ? 14 : 18,
    },
    inlineCommentAvatar: {
      width: isSmall ? 30 : 34,
      height: isSmall ? 30 : 34,
      borderRadius: isSmall ? 15 : 17,
      borderWidth: 1,
      borderColor: '#F3BD55',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: isSmall ? 8 : 10,
      marginTop: 2,
    },
    inlineCommentUser: {
      color: '#F3BD55',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '600',
    },
    inlineCommentTime: {
      color: '#9E9E9E',
      fontSize: isSmall ? 10 : 11,
      marginLeft: 8,
    },
    inlineCommentText: {
      color: '#E0E0E0',
      fontSize: isSmall ? 13 : 14,
      lineHeight: isSmall ? 18 : 20,
      marginBottom: 8,
    },
    inlineCommentActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: isSmall ? 16 : 20,
    },
    inlineReplyBtn: {
      color: '#9E9E9E',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '600',
    },
    inlineViewReplies: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: isSmall ? 8 : 10,
      gap: 4,
    },
    inlineViewRepliesText: {
      color: '#F3BD55',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '600',
    },
    inlineReplyItem: {
      flexDirection: 'row',
      marginTop: isSmall ? 10 : 12,
      paddingLeft: isSmall ? 4 : 6,
    },
    inlineReplyAvatar: {
      width: isSmall ? 24 : 28,
      height: isSmall ? 24 : 28,
      borderRadius: isSmall ? 12 : 14,
      borderWidth: 1,
      borderColor: '#F3BD55',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: isSmall ? 6 : 8,
      marginTop: 2,
    },
    inlineReplyUser: {
      color: '#F3BD55',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '600',
    },
    inlineReplyTime: {
      color: '#9E9E9E',
      fontSize: isSmall ? 9 : 10,
      marginLeft: 6,
    },
    inlineReplyText: {
      color: '#E0E0E0',
      fontSize: isSmall ? 12 : 13,
      lineHeight: isSmall ? 17 : 19,
      marginBottom: 6,
    },
    inlineReplyIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(243, 189, 85, 0.1)',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginBottom: 8,
    },
    inlineReplyIndicatorText: {
      color: '#F3BD55',
      fontSize: isSmall ? 12 : 13,
      flex: 1,
    },
    inlineCommentInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    inlineCommentInput: {
      flex: 1,
      backgroundColor: '#2A2825',
      color: '#FFF',
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: isSmall ? 10 : 12,
      fontSize: isSmall ? 13 : 14,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.1)',
    },
    inlineCommentSendBtn: {
      width: isSmall ? 36 : 40,
      height: isSmall ? 36 : 40,
      borderRadius: isSmall ? 18 : 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    /* Create Post Bar */
    createPostBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#3A3734',
      borderRadius: 24,
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 10 : 12,
      marginBottom: isSmall ? 12 : 14,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.1)',
    },
    createPostBarAvatar: {
      width: isSmall ? 28 : 32,
      height: isSmall ? 28 : 32,
      borderRadius: isSmall ? 14 : 16,
      backgroundColor: 'rgba(243, 189, 85, 0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: isSmall ? 10 : 12,
    },
    createPostBarText: {
      color: '#666',
      fontSize: isSmall ? 14 : 15,
      fontFamily: 'Inter',
    },
    /* Create Post Full-Screen */
    cpHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: isSmall ? 14 : 18,
      paddingVertical: isSmall ? 10 : 14,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255,255,255,0.08)',
    },
    cpHeaderTitle: {
      color: '#FFF',
      fontSize: isSmall ? 16 : 18,
      fontWeight: '700',
      fontFamily: 'Inter',
    },
    cpPostBtn: {
      backgroundColor: '#F3BD55',
      paddingHorizontal: isSmall ? 16 : 20,
      paddingVertical: isSmall ? 8 : 10,
      borderRadius: 20,
    },
    cpPostBtnDisabled: {
      opacity: 0.4,
    },
    cpPostBtnText: {
      color: '#2A2825',
      fontSize: isSmall ? 14 : 15,
      fontWeight: '700',
      fontFamily: 'Inter',
    },
    cpThreadChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: isSmall ? 14 : 18,
      paddingVertical: isSmall ? 10 : 12,
    },
    cpThreadChipText: {
      color: '#F3BD55',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '600',
      fontFamily: 'Inter',
    },
    cpDivider: {
      height: 1,
      backgroundColor: 'rgba(255,255,255,0.06)',
      marginHorizontal: isSmall ? 14 : 18,
    },
    cpTitleInput: {
      color: '#FFF',
      fontSize: isSmall ? 18 : 20,
      fontWeight: '700',
      fontFamily: 'Inter',
      paddingHorizontal: isSmall ? 14 : 18,
      paddingVertical: isSmall ? 12 : 16,
    },
    cpBodyInput: {
      color: '#E0E0E0',
      fontSize: isSmall ? 15 : 16,
      fontFamily: 'Inter',
      paddingHorizontal: isSmall ? 14 : 18,
      paddingVertical: isSmall ? 12 : 16,
      flex: 1,
    },
    fab: {
      position: 'absolute',
      bottom: isSmall ? 20 : 24,
      right: isSmall ? 16 : 20,
      backgroundColor: '#F3BD55',
      width: isSmall ? 52 : 58,
      height: isSmall ? 52 : 58,
      borderRadius: isSmall ? 26 : 29,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
    },
    /* Empty State */
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: isSmall ? 60 : 80,
    },
    emptyTitle: {
      color: '#FFF',
      fontSize: isSmall ? 16 : 18,
      fontWeight: '700',
      marginTop: 12,
    },
    emptySubtitle: {
      color: '#9E9E9E',
      fontSize: isSmall ? 13 : 14,
      marginTop: 4,
    },
    /* Modal */
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'center',
      paddingHorizontal: isSmall ? 16 : 24,
    },
    modalContent: {
      backgroundColor: '#3A3734',
      borderRadius: 20,
      padding: isSmall ? 20 : 24,
    },
    modalTitle: {
      color: '#FFF',
      fontSize: isSmall ? 18 : 20,
      fontWeight: '700',
      marginBottom: isSmall ? 16 : 20,
    },
    modalInput: {
      backgroundColor: '#2A2825',
      color: '#FFF',
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: isSmall ? 14 : 15,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.1)',
    },
    modalTextArea: {
      height: isSmall ? 80 : 100,
      textAlignVertical: 'top',
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 12,
      marginTop: 8,
    },
    modalCancel: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.2)',
    },
    modalCancelText: {
      color: '#E0E0E0',
      fontSize: isSmall ? 14 : 15,
      fontWeight: '600',
    },
    modalSubmit: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: '#F3BD55',
    },
    modalSubmitText: {
      color: '#2A2825',
      fontSize: isSmall ? 14 : 15,
      fontWeight: '700',
    },
  });
};

export default CommunityFeed;
