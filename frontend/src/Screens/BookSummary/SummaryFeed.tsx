import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookOpen, User, Clock, ChevronRight, Search, X } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, fontFamily } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';
import summaryService, { SummaryData } from '../../services/summaryService';

const LIMIT = 10;

const SummaryFeed: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [summaries, setSummaries] = useState<SummaryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchTimeoutId, setSearchTimeoutId] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadFeed();
  }, []);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const feed = await summaryService.getFeed(LIMIT, 0);
      setSummaries(feed);
      setOffset(LIMIT);
      setHasMore(feed.length === LIMIT);
    } catch (error: any) {
      console.error('Failed to load summaries feed:', error?.message || error);
      Alert.alert('Error', error?.message || 'Failed to load summaries.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback((text: string) => {
    setSearchQuery(text);

    // Clear previous timeout
    if (searchTimeoutId) {
      clearTimeout(searchTimeoutId);
    }

    // If search is empty, load feed
    if (text.trim().length === 0) {
      setIsSearching(false);
      setOffset(0);
      loadFeed();
      return;
    }

    // Set new timeout for debounced search
    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await summaryService.searchSummaries(text, LIMIT, 0);
        setSummaries(results);
        setOffset(LIMIT);
        setHasMore(results.length === LIMIT);
      } catch (error: any) {
        console.error('Failed to search summaries:', error?.message || error);
        Alert.alert('Error', error?.message || 'Failed to search summaries.');
      } finally {
        setIsSearching(false);
      }
    }, 500);

    setSearchTimeoutId(timeoutId);
  }, [searchTimeoutId]);

  const clearSearch = () => {
    setSearchQuery('');
    setIsSearching(false);
    if (searchTimeoutId) {
      clearTimeout(searchTimeoutId);
    }
    loadFeed();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const feed = await summaryService.getFeed(LIMIT, 0);
      setSummaries(feed);
      setOffset(LIMIT);
      setHasMore(feed.length === LIMIT);
    } catch (error) {
      console.error('Failed to refresh summaries:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const more = isSearching
        ? await summaryService.searchSummaries(searchQuery, LIMIT, offset)
        : await summaryService.getFeed(LIMIT, offset);
      setSummaries(prev => [...prev, ...more]);
      setOffset(prev => prev + LIMIT);
      setHasMore(more.length === LIMIT);
    } catch (error) {
      console.error('Failed to load more summaries:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  const openSummary = useCallback(
    (summary: SummaryData) => {
      navigation.navigate('ReadSummaryPage', { summaryId: summary.summary_id });
    },
    [navigation],
  );

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const renderSummaryCard = ({ item }: { item: SummaryData }) => {
    const pageCount = item.pages?.length ?? 0;
    const firstPagePreview =
      item.pages?.[0]?.content?.substring(0, 120) ?? '';

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() => openSummary(item)}
      >
        {/* Book cover + info */}
        <View style={styles.cardRow}>
          {item.book_cover_image_url ? (
            <Image
              source={{ uri: item.book_cover_image_url }}
              style={styles.coverImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.coverPlaceholder}>
              <BookOpen size={moderateScale(24)} color={colors.primary} />
            </View>
          )}

          <View style={styles.cardInfo}>
            <Text style={styles.bookTitle} numberOfLines={1}>
              {item.book_title}
            </Text>

            <View style={styles.authorRow}>
              <User size={moderateScale(12)} color={colors.text.tertiary} />
              <Text style={styles.authorName} numberOfLines={1}>
                {item.user_pen_name || item.user_name}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <Clock size={moderateScale(12)} color={colors.text.tertiary} />
              <Text style={styles.metaText}>{formatDate(item.created_at)}</Text>
              <Text style={styles.metaDot}>·</Text>
              <Text style={styles.metaText}>
                {pageCount} {pageCount === 1 ? 'page' : 'pages'}
              </Text>
            </View>
          </View>

          <ChevronRight
            size={moderateScale(20)}
            color={colors.text.tertiary}
            style={styles.chevron}
          />
        </View>

        {/* Preview snippet */}
        {firstPagePreview.length > 0 && (
          <Text style={styles.preview} numberOfLines={2}>
            {firstPagePreview}
            {firstPagePreview.length >= 120 ? '…' : ''}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  // ─── Loading state ───────────────────────────────────────────────────

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title="Summaries" onBack={() => navigation.goBack()} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  // ─── Main view ───────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Summaries" onBack={() => navigation.goBack()} />

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Search size={moderateScale(18)} color={colors.text.tertiary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search summaries, authors..."
            placeholderTextColor={colors.text.tertiary}
            value={searchQuery}
            onChangeText={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <X size={moderateScale(18)} color={colors.text.tertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {summaries.length === 0 ? (
        <View style={styles.centered}>
          <BookOpen size={moderateScale(64)} color={colors.text.tertiary} />
          <Text style={styles.emptyTitle}>
            {searchQuery ? 'No summaries found' : 'No summaries yet'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery ? 'Try a different search term' : 'Published summaries will appear here.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={summaries}
          keyExtractor={item => item.summary_id}
          renderItem={renderSummaryCard}
          contentContainerStyle={styles.list}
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
              <View style={styles.footer}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    height: moderateScale(44),
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
    fontFamily: fontFamily.montserrat,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: moderateScale(32),
  },
  footer: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },

  // ── Card ────────────────────────────────────────────────────────────

  card: {
    backgroundColor: '#2A2A2A',
    borderRadius: borderRadius.xl,
    padding: moderateScale(16),
    marginBottom: spacing.md,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coverImage: {
    width: moderateScale(52),
    height: moderateScale(72),
    borderRadius: borderRadius.md,
  },
  coverPlaceholder: {
    width: moderateScale(52),
    height: moderateScale(72),
    borderRadius: borderRadius.md,
    backgroundColor: '#3A3A3A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  bookTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.lg),
    fontWeight: fontWeight.semiBold,
    fontFamily: fontFamily.montserrat,
    marginBottom: 4,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  authorName: {
    color: colors.text.secondary,
    fontSize: moderateScale(fontSize.sm),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.xs),
  },
  metaDot: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.xs),
  },
  chevron: {
    marginLeft: spacing.sm,
  },

  // ── Preview ─────────────────────────────────────────────────────────

  preview: {
    color: colors.text.secondary,
    fontSize: moderateScale(fontSize.sm),
    lineHeight: moderateScale(20),
    marginTop: spacing.sm,
  },

  // ── Empty state ─────────────────────────────────────────────────────

  emptyTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.xl),
    fontWeight: fontWeight.bold,
    marginTop: spacing.lg,
  },
  emptySubtitle: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.md),
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});

export default SummaryFeed;
