import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Dimensions,
  ActivityIndicator,
  TextInput,
  Modal,
  Share,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme';
import BottomNav from '../../components/BottomNav';
import ReadingOptionsModal from '../../components/ReadingOptionsModal';
import shortsService, { ShortData, ShortComment } from '../../services/shortsService';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// --- Types for your Props ---
interface ActionButtonProps {
  icon: string;
  count?: number;
  active?: boolean;
  onPress?: () => void;
}

const QuoteScreen: React.FC<{ navigation: any; route?: any }> = ({ navigation, route }) => {
  const [shorts, setShorts] = useState<ShortData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const targetShortId = route?.params?.shortId; // Get shortId from deep link

  // Comments modal state
  const [showComments, setShowComments] = useState(false);
  const [showReadingOptions, setShowReadingOptions] = useState(false);
  const [activeShortId, setActiveShortId] = useState<string | null>(null);
  const [comments, setComments] = useState<ShortComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [postingComment, setPostingComment] = useState(false);

  const LIMIT = 10;
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadFeed();
  }, []);

  useEffect(() => {
    // Scroll to target short if provided via deep link
    if (targetShortId && shorts.length > 0 && flatListRef.current) {
      const index = shorts.findIndex(s => s.short_id === targetShortId);
      if (index !== -1) {
        flatListRef.current.scrollToIndex({ index, animated: true });
      }
    }
  }, [shorts, targetShortId]);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const feed = await shortsService.getFeed(LIMIT, 0);
      console.log('[ShortsFeed] Loaded', feed.length, 'shorts');
      setShorts(feed);
      setOffset(LIMIT);
      setHasMore(feed.length === LIMIT);
    } catch (error: any) {
      console.error('Failed to load shorts feed:', error?.message || error);
      Alert.alert('Feed Error', error?.message || 'Failed to load shorts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const feed = await shortsService.getFeed(LIMIT, 0);
      setShorts(feed);
      setOffset(LIMIT);
      setHasMore(feed.length === LIMIT);
    } catch (error) {
      console.error('Failed to refresh feed:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const more = await shortsService.getFeed(LIMIT, offset);
      setShorts(prev => [...prev, ...more]);
      setOffset(prev => prev + LIMIT);
      setHasMore(more.length === LIMIT);
    } catch (error) {
      console.error('Failed to load more shorts:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleLike = async (shortId: string, isLiked: boolean) => {
    setShorts(prev =>
      prev.map(s =>
        s.short_id === shortId
          ? {
              ...s,
              is_liked_by_user: !isLiked,
              likes_count: isLiked ? s.likes_count - 1 : s.likes_count + 1,
            }
          : s,
      ),
    );

    try {
      if (isLiked) {
        await shortsService.unlikeShort(shortId);
      } else {
        await shortsService.likeShort(shortId);
      }
    } catch (error) {
      setShorts(prev =>
        prev.map(s =>
          s.short_id === shortId
            ? {
                ...s,
                is_liked_by_user: isLiked,
                likes_count: isLiked ? s.likes_count + 1 : s.likes_count - 1,
              }
            : s,
        ),
      );
    }
  };

  const handleShare = async (short: ShortData) => {
    try {
      const shareLink = `read-it://short/${short.short_id}`;
      const message = `"${short.quote_text}"\n\n— From "${short.book_title}" by ${short.book_author_name}\n\n${shareLink}`;
      await Share.share({
        message,
      });
      await shortsService.shareShort(short.short_id);
      setShorts(prev =>
        prev.map(s =>
          s.short_id === short.short_id
            ? { ...s, shares_count: s.shares_count + 1 }
            : s,
        ),
      );
    } catch (error) {
      // User cancelled share
    }
  };

  const openComments = async (shortId: string) => {
    setActiveShortId(shortId);
    setShowComments(true);
    setLoadingComments(true);
    try {
      const commentsList = await shortsService.getComments(shortId);
      setComments(commentsList);
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoadingComments(false);
    }
  };

  const handlePostComment = async () => {
    if (!commentText.trim() || !activeShortId || postingComment) return;

    setPostingComment(true);
    try {
      const newComment = await shortsService.addComment(activeShortId, commentText.trim());
      setComments(prev => [newComment, ...prev]);
      setCommentText('');
      setShorts(prev =>
        prev.map(s =>
          s.short_id === activeShortId
            ? { ...s, comments_count: s.comments_count + 1 }
            : s,
        ),
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to post comment');
    } finally {
      setPostingComment(false);
    }
  };

  const renderShortItem = ({ item }: { item: ShortData }) => (
    <View style={styles.shortCard}>
      <View style={styles.header}>
        <View style={styles.bookTag}>
          <Icon name="book-open-variant" size={18} color={colors.primary} />
          <Text style={styles.bookTagText} numberOfLines={1}>
            {item.book_title}
          </Text>
        </View>
      </View>

      <View style={styles.contentContainer}>
        <View style={styles.quoteWrapper}>
          <Text style={styles.quoteIcon}>"</Text>
          <Text style={styles.quoteText} numberOfLines={16}>{item.quote_text}</Text>
          <Text style={styles.authorText} numberOfLines={1}>
            — {item.user_pen_name || item.user_name}
          </Text>

          {item.tags && item.tags.length > 0 && (
            <View style={styles.hashtagContainer}>
              {item.tags.map(tag => (
                <Text key={tag} style={styles.hashtag}>
                  #{tag}
                </Text>
              ))}
            </View>
          )}
        </View>

        <View style={styles.sideActions}>
          <ActionButton
            icon={item.is_liked_by_user ? 'heart' : 'heart-outline'}
            count={item.likes_count}
            active={item.is_liked_by_user}
            onPress={() => handleLike(item.short_id, !!item.is_liked_by_user)}
          />
          <ActionButton
            icon="comment-text-multiple-outline"
            count={item.comments_count}
            onPress={() => openComments(item.short_id)}
          />
          <ActionButton
            icon="share-variant-outline"
            count={item.shares_count}
            onPress={() => handleShare(item)}
          />
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
          <BottomNav
            activeTab="Shorts"
            mode="reader"
            onNavigate={(screen, animation) =>
              navigation.navigate(screen as never, { animation } as never)
            }
            onReadingPress={() => setShowReadingOptions(true)}
          />

          <ReadingOptionsModal
            visible={showReadingOptions}
            onClose={() => setShowReadingOptions(false)}
            onSelectOption={(screen) => navigation.navigate(screen)}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

        {shorts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="format-quote-close" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyTitle}>No shorts yet</Text>
            <Text style={styles.emptySubtitle}>
              Be the first to share a quote!
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={shorts}
            keyExtractor={item => item.short_id}
            renderItem={renderShortItem}
            pagingEnabled
            snapToInterval={SCREEN_HEIGHT - 160}
            decelerationRate="fast"
            showsVerticalScrollIndicator={false}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            ListFooterComponent={
              loadingMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color={colors.primary} />
                </View>
              ) : null
            }
          />
        )}

        <BottomNav
          activeTab="Shorts"
          mode="reader"
          onNavigate={(screen, animation) =>
            navigation.navigate(screen as never, { animation } as never)
          }
          onReadingPress={() => setShowReadingOptions(true)}
        />

        <ReadingOptionsModal
          visible={showReadingOptions}
          onClose={() => setShowReadingOptions(false)}
          onSelectOption={(screen) => navigation.navigate(screen)}
        />

        {/* Comments Modal */}
        <Modal
          visible={showComments}
          animationType="slide"
          transparent
          onRequestClose={() => setShowComments(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.commentsModal}>
              <View style={styles.commentsHeader}>
                <Text style={styles.commentsTitle}>Comments</Text>
                <TouchableOpacity onPress={() => setShowComments(false)}>
                  <Icon name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>

              {loadingComments ? (
                <View style={styles.commentsLoading}>
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              ) : comments.length === 0 ? (
                <View style={styles.commentsEmpty}>
                  <Text style={styles.commentsEmptyText}>
                    No comments yet. Be the first!
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={comments}
                  keyExtractor={item => item.comment_id}
                  renderItem={({ item }) => (
                    <View style={styles.commentItem}>
                      <View style={styles.commentHeader}>
                        <Text style={styles.commentAuthor}>
                          {item.user_pen_name || item.user_name}
                        </Text>
                        <Text style={styles.commentTime}>
                          {new Date(item.created_at).toLocaleDateString()}
                        </Text>
                      </View>
                      <Text style={styles.commentText}>{item.comment_text}</Text>
                    </View>
                  )}
                  style={styles.commentsList}
                  showsVerticalScrollIndicator={false}
                />
              )}

              <View style={styles.commentInputContainer}>
                <TextInput
                  style={styles.commentInput}
                  placeholder="Write a comment..."
                  placeholderTextColor={colors.text.tertiary}
                  value={commentText}
                  onChangeText={setCommentText}
                  maxLength={500}
                  multiline
                />
                <TouchableOpacity
                  style={[
                    styles.commentSendButton,
                    !commentText.trim() && styles.commentSendButtonDisabled,
                  ]}
                  onPress={handlePostComment}
                  disabled={!commentText.trim() || postingComment}
                >
                  {postingComment ? (
                    <ActivityIndicator size="small" color={colors.black} />
                  ) : (
                    <Icon name="send" size={20} color={colors.black} />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// --- Sub-components with Types ---

const ActionButton: React.FC<ActionButtonProps> = ({ icon, count, active, onPress }) => (
  <TouchableOpacity style={styles.actionCircle} activeOpacity={0.7} onPress={onPress}>
    <Icon name={icon} size={28} color={active ? '#ff4444' : colors.primary} />
    {count !== undefined && count > 0 && (
      <Text style={styles.actionCount}>{count}</Text>
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    color: colors.text.primary,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 16,
  },
  emptySubtitle: {
    color: colors.text.tertiary,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  shortCard: {
    height: SCREEN_HEIGHT - 160,
    justifyContent: 'flex-start',
  },
  header: {
    alignItems: 'center',
    marginTop: 15,
  },
  bookTag: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: colors.border.primary,
  },
  bookTagText: {
    color: colors.text.primary,
    marginLeft: 10,
    fontWeight: '600',
    fontSize: 14,
    maxWidth: 200,
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 25,
    alignItems: 'center',
  },
  quoteWrapper: {
    flex: 1,
    paddingRight: 15,
  },
  quoteIcon: {
    color: colors.primary,
    fontSize: 50,
    fontWeight: 'bold',
    marginBottom: -10,
    marginLeft: -5,
  },
  quoteText: {
    color: colors.text.primary,
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '700',
  },
  authorText: {
    color: colors.primary,
    fontSize: 18,
    marginTop: 25,
    fontWeight: '500',
    fontStyle: 'italic',
  },
  hashtagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 20,
  },
  hashtag: {
    color: colors.text.muted,
    marginRight: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  sideActions: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  actionCount: {
    color: colors.text.secondary,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    position: 'absolute',
    bottom: -14,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },

  // ─── Comments Modal ────────────────────────────────────────────────

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  commentsModal: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    minHeight: '40%',
  },
  commentsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  commentsTitle: {
    color: colors.text.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  commentsLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 150,
  },
  commentsEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 150,
  },
  commentsEmptyText: {
    color: colors.text.tertiary,
    fontSize: 14,
  },
  commentsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  commentItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentAuthor: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  commentTime: {
    color: colors.text.tertiary,
    fontSize: 11,
  },
  commentText: {
    color: colors.text.primary,
    fontSize: 14,
    lineHeight: 20,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    gap: 10,
  },
  commentInput: {
    flex: 1,
    backgroundColor: colors.background.primary,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: colors.text.primary,
    fontSize: 14,
    maxHeight: 80,
  },
  commentSendButton: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentSendButtonDisabled: {
    opacity: 0.4,
  },
});

export default QuoteScreen;
