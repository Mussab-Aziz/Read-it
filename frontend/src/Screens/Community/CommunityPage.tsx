import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Animated,
  LayoutAnimation,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Modal,
  FlatList,
} from 'react-native';
import {
  ChevronLeft,
  Search,
  Compass,
  Shield,
  Users,
  ChevronUp,
  ChevronDown,
  Star,
  Plus,
  ChevronRight,
  X,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, fontSize, fontWeight, shadows } from '../../theme';
import { moderateScale } from '../../utils';
import {
  discoverCommunities,
  getMyCommunities,
  getModeratingCommunities,
  Community as APICommunity,
} from '../../services/communityService';

// ============================================
// TYPES
// ============================================

interface Community {
  id: string;
  name: string;
  avatar: string;
  memberCount: number;
  bookTitle?: string;
  bookAuthor?: string;
  description?: string | null;
  postsTodayCount?: number;
}

interface Section {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<any>;
  showStars: boolean;
  communities: Community[];
}

// ============================================
// HELPERS
// ============================================

const SERVER_BASE = 'http://10.0.2.2:3000';

const mapAPICommunity = (c: APICommunity): Community => ({
  id: c.community_id,
  name: `b/${c.name}`,
  avatar: c.book_cover_image_url
    ? `${SERVER_BASE}${c.book_cover_image_url}`
    : 'https://i.pravatar.cc/150?img=5',
  memberCount: c.member_count,
  bookTitle: c.book_title,
  bookAuthor: c.book_author_name,
  description: c.description,
  postsTodayCount: c.posts_today_count,
});

// ============================================
// SUB-COMPONENTS
// ============================================

/** Single book cover thumbnail for a community row */
const CoverThumbnail: React.FC<{ uri: string; size: number }> = ({ uri, size }) => (
  <Image
    source={{ uri }}
    style={{
      width: size,
      height: size,
      borderRadius: size / 4,
      backgroundColor: colors.background.card,
    }}
  />
);

/** A single community row inside a section card */
const CommunityRow: React.FC<{
  community: Community;
  sectionId: string;
  isStarred: boolean;
  showStar: boolean;
  onToggleStar: () => void;
  onPress: () => void;
  isLast: boolean;
  showRightIcon?: boolean;
}> = ({ community, isStarred, showStar, onToggleStar, onPress, isLast, showRightIcon = true }) => (
  <TouchableOpacity
    style={[styles.communityRow, !isLast && styles.communityRowBorder]}
    onPress={onPress}
    activeOpacity={0.6}
  >
    <CoverThumbnail uri={community.avatar} size={moderateScale(38)} />

    <View style={styles.communityInfo}>
      <Text style={styles.communityName} numberOfLines={1}>
        {community.name}
      </Text>
      <Text style={styles.communityMembers}>
        {community.memberCount.toLocaleString()} members
      </Text>
    </View>

    {showRightIcon ? (
      showStar ? (
        <TouchableOpacity
          onPress={onToggleStar}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.starButton}
        >
          <Star
            size={moderateScale(18)}
            color={colors.primary}
            strokeWidth={isStarred ? 0 : 1.5}
            fill={isStarred ? colors.primary : 'none'}
          />
        </TouchableOpacity>
      ) : (
        <ChevronRight
          size={moderateScale(16)}
          color={colors.text.tertiary}
          strokeWidth={1.5}
        />
      )
    ) : null}
  </TouchableOpacity>
);

// ============================================
// MAIN COMPONENT
// ============================================

const CommunityScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    discover: true,
    moderating: true,
    yours: true,
  });

  const [starred, setStarred] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [discoverList, setDiscoverList] = useState<Community[]>([]);
  const [moderatingList, setModeratingList] = useState<Community[]>([]);
  const [myList, setMyList] = useState<Community[]>([]);
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [discover, moderating, mine] = await Promise.all([
        discoverCommunities().catch(() => []),
        getModeratingCommunities().catch(() => []),
        getMyCommunities().catch(() => []),
      ]);
      setDiscoverList(discover.map(mapAPICommunity));
      setModeratingList(moderating.map(mapAPICommunity));
      setMyList(mine.map(mapAPICommunity));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Refetch when screen gains focus
  useEffect(() => {
    const unsubscribe = navigation?.addListener?.('focus', () => {
      fetchData();
    });
    return unsubscribe;
  }, [navigation, fetchData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  const sections: Section[] = [
    {
      id: 'discover',
      title: 'Discover',
      subtitle: 'Find book communities to join',
      icon: Compass,
      showStars: false,
      communities: discoverList,
    },
    {
      id: 'moderating',
      title: 'Moderating',
      subtitle: 'Communities you manage',
      icon: Shield,
      showStars: true,
      communities: moderatingList,
    },
    {
      id: 'yours',
      title: 'Your Communities',
      subtitle: 'Communities you\'ve joined',
      icon: Users,
      showStars: true,
      communities: myList,
    },
  ];

  const toggleSection = useCallback((sectionId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  }, []);

  const toggleStar = useCallback((key: string) => {
    setStarred((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleCommunityPress = useCallback(
    (sectionId: string, community: Community) => {
      if (sectionId === 'discover') {
        navigation?.navigate('CommunityJoinPage', {
          communityId: community.id,
          communityName: community.name,
          authorName: community.bookAuthor,
          coverImageUrl: community.avatar,
          memberCount: community.memberCount,
          postsTodayCount: community.postsTodayCount ?? 0,
          description: community.description,
        });
      } else if (sectionId === 'moderating') {
        navigation?.navigate('CommunityManagePage', {
          communityId: community.id,
          communityName: community.name,
        });
      } else {
        navigation?.navigate('CommunityFeed', {
          communityId: community.id,
          communityName: community.name,
          bookTitle: community.bookTitle,
        });
      }
    },
    [navigation],
  );

  const filterCommunitiesBySearch = (communities: Community[]) => {
    if (!searchQuery.trim()) return communities;
    const query = searchQuery.toLowerCase();
    return communities.filter(
      (community) =>
        community.name.toLowerCase().includes(query) ||
        community.bookTitle?.toLowerCase().includes(query) ||
        community.bookAuthor?.toLowerCase().includes(query)
    );
  };

  const searchResults = [
    ...filterCommunitiesBySearch(discoverList).map((c) => ({ ...c, sectionId: 'discover' })),
    ...filterCommunitiesBySearch(moderatingList).map((c) => ({ ...c, sectionId: 'moderating' })),
    ...filterCommunitiesBySearch(myList).map((c) => ({ ...c, sectionId: 'yours' })),
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          style={styles.headerIconBtn}
          activeOpacity={0.7}
        >
          <ChevronLeft size={moderateScale(24)} color={colors.text.primary} strokeWidth={2} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Community</Text>

        <TouchableOpacity 
          style={styles.headerIconBtn} 
          activeOpacity={0.7}
          onPress={() => setSearchVisible(true)}
        >
          <Search size={moderateScale(20)} color={colors.text.primary} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      {/* ── Body ── */}
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {sections.map((section) => {
          const SectionIcon = section.icon;
          const isOpen = expanded[section.id];

          return (
            <View key={section.id} style={styles.sectionCard}>
              {/* Card header row */}
              <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() => toggleSection(section.id)}
                activeOpacity={0.7}
              >
                <View style={styles.sectionIconCircle}>
                  <SectionIcon
                    size={moderateScale(18)}
                    color={colors.primary}
                    strokeWidth={2}
                  />
                </View>

                <View style={styles.sectionTitleGroup}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <Text style={styles.sectionSubtitle}>{section.subtitle}</Text>
                </View>

                <View style={styles.chevronCircle}>
                  {isOpen ? (
                    <ChevronUp size={moderateScale(16)} color={colors.primary} strokeWidth={2} />
                  ) : (
                    <ChevronDown size={moderateScale(16)} color={colors.primary} strokeWidth={2} />
                  )}
                </View>
              </TouchableOpacity>

              {/* Expanded community list */}
              {isOpen && (
                <View style={styles.communityList}>
                  {section.communities.map((community, idx) => {
                    const starKey = `${section.id}-${community.id}`;
                    return (
                      <CommunityRow
                        key={community.id}
                        community={community}
                        sectionId={section.id}
                        isStarred={!!starred[starKey]}
                        showStar={section.showStars}
                        onToggleStar={() => toggleStar(starKey)}
                        onPress={() => handleCommunityPress(section.id, community)}
                        isLast={idx === section.communities.length - 1}
                        showRightIcon={false}
                      />
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}

        {/* Bottom spacer for footer button */}
        <View style={{ height: moderateScale(80) }} />
      </ScrollView>
      )}

      {/* ── Floating "Create" button ── */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={styles.createFab}
          onPress={() => navigation?.navigate('CommunitySetUpPage')}
          activeOpacity={0.85}
        >
          <Plus size={moderateScale(20)} color={colors.text.dark} strokeWidth={2.5} />
          <Text style={styles.createFabText}>Create Community</Text>
        </TouchableOpacity>
      </View>

      {/* ── Search Modal ── */}
      <Modal
        visible={searchVisible}
        animationType="slide"
        onRequestClose={() => {
          setSearchVisible(false);
          setSearchQuery('');
        }}
      >
        <SafeAreaView style={styles.searchContainer} edges={['top']}>
          {/* Search Header */}
          <View style={styles.searchHeader}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search communities..."
              placeholderTextColor={colors.text.tertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            <TouchableOpacity
              onPress={() => {
                setSearchVisible(false);
                setSearchQuery('');
              }}
              style={styles.searchCloseBtn}
            >
              <X size={moderateScale(24)} color={colors.text.primary} strokeWidth={2} />
            </TouchableOpacity>
          </View>

          {/* Search Results */}
          <FlatList
            data={searchResults}
            renderItem={({ item, index }) => (
              <CommunityRow
                community={item}
                sectionId={item.sectionId}
                isStarred={!!starred[`${item.sectionId}-${item.id}`]}
                showStar={item.sectionId !== 'discover'}
                onToggleStar={() =>
                  toggleStar(`${item.sectionId}-${item.id}`)
                }
                onPress={() => {
                  handleCommunityPress(item.sectionId, item);
                  setSearchVisible(false);
                  setSearchQuery('');
                }}
                isLast={index === searchResults.length - 1}
                showRightIcon={false}
              />
            )}
            keyExtractor={(item) => `${item.sectionId}-${item.id}`}
            ListEmptyComponent={
              <View style={styles.emptySearch}>
                <Text style={styles.emptySearchText}>
                  {searchQuery.trim() ? 'No communities found' : 'Start typing to search...'}
                </Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.searchResultsList}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  // ── Root ──
  container: {
    flex: 1,
    backgroundColor: colors.background.tertiary,
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    height: moderateScale(56),
    backgroundColor: colors.background.secondary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.primary,
  },
  headerIconBtn: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: borderRadius.lg,
    backgroundColor: colors.background.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize['2xl']),
    fontWeight: fontWeight.bold,
    flex: 1,
    textAlign: 'center',
  },

  // ── Scroll Body ──
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing['3xl'],
  },

  // ── Section Card ──
  sectionCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  sectionIconCircle: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: borderRadius.full,
    backgroundColor: `${colors.primary}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitleGroup: {
    flex: 1,
    marginLeft: spacing.md,
  },
  sectionTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.lg),
    fontWeight: fontWeight.semiBold,
  },
  sectionSubtitle: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.sm),
    fontWeight: fontWeight.regular,
    marginTop: 2,
  },
  chevronCircle: {
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: borderRadius.full,
    backgroundColor: `${colors.primary}12`,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Community List inside card ──
  communityList: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  communityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  communityRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.primary,
  },
  communityInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  communityName: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.medium,
  },
  communityMembers: {
    color: colors.text.muted,
    fontSize: moderateScale(fontSize.xs),
    fontWeight: fontWeight.regular,
    marginTop: 1,
  },
  starButton: {
    padding: spacing.xs,
  },

  // ── Floating Create Button ──
  fabContainer: {
    position: 'absolute',
    bottom: spacing['2xl'],
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  createFab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(28),
    ...shadows.lg,
  },
  createFabText: {
    color: colors.text.dark,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.bold,
    marginLeft: spacing.sm,
  },

  // ── Search Modal ──
  searchContainer: {
    flex: 1,
    backgroundColor: colors.background.tertiary,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.primary,
    gap: spacing.md,
  },
  searchInput: {
    flex: 1,
    height: moderateScale(44),
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
  },
  searchCloseBtn: {
    padding: spacing.xs,
  },
  searchResultsList: {
    paddingVertical: spacing.sm,
  },
  emptySearch: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(60),
  },
  emptySearchText: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.regular,
  },
});

export default CommunityScreen;
