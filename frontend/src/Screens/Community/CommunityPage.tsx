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
  Platform,
  UIManager,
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
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, borderRadius, fontSize, fontWeight, shadows } from '../../theme';
import { moderateScale } from '../../utils';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ============================================
// TYPES
// ============================================

interface Community {
  id: string;
  name: string;
  avatar: string;
  memberCount: number;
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
// MOCK DATA
// ============================================

const communityList: Community[] = [
  {
    id: '1',
    name: 'b/AtomicHabits',
    avatar: 'https://i.pravatar.cc/150?img=5',
    memberCount: 2340,
  },
  {
    id: '2',
    name: 'b/RichDadPoorDad',
    avatar: 'https://i.pravatar.cc/150?img=9',
    memberCount: 1820,
  },
  {
    id: '3',
    name: 'b/ZeroToOne',
    avatar: 'https://i.pravatar.cc/150?img=15',
    memberCount: 956,
  },
];

// ============================================
// SUB-COMPONENTS
// ============================================

/** Overlapping pair of avatars for a community row */
const StackedAvatars: React.FC<{ avatar: string; size: number }> = ({ avatar, size }) => (
  <View style={{ width: size * 1.45, height: size, position: 'relative' }}>
    <Image
      source={{ uri: avatar }}
      style={[
        stackedStyles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          left: 0,
          zIndex: 2,
        },
      ]}
    />
    <Image
      source={{ uri: `${avatar}&r=1` }}
      style={[
        stackedStyles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          left: size * 0.45,
          zIndex: 1,
        },
      ]}
    />
  </View>
);

const stackedStyles = StyleSheet.create({
  avatar: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: colors.background.card,
  },
});

/** A single community row inside a section card */
const CommunityRow: React.FC<{
  community: Community;
  sectionId: string;
  isStarred: boolean;
  showStar: boolean;
  onToggleStar: () => void;
  onPress: () => void;
  isLast: boolean;
}> = ({ community, isStarred, showStar, onToggleStar, onPress, isLast }) => (
  <TouchableOpacity
    style={[styles.communityRow, !isLast && styles.communityRowBorder]}
    onPress={onPress}
    activeOpacity={0.6}
  >
    <StackedAvatars avatar={community.avatar} size={moderateScale(30)} />

    <View style={styles.communityInfo}>
      <Text style={styles.communityName} numberOfLines={1}>
        {community.name}
      </Text>
      <Text style={styles.communityMembers}>
        {community.memberCount.toLocaleString()} members
      </Text>
    </View>

    {showStar ? (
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
    )}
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

  const sections: Section[] = [
    {
      id: 'discover',
      title: 'Discover',
      subtitle: 'Find book communities to join',
      icon: Compass,
      showStars: false,
      communities: communityList,
    },
    {
      id: 'moderating',
      title: 'Moderating',
      subtitle: 'Communities you manage',
      icon: Shield,
      showStars: true,
      communities: communityList,
    },
    {
      id: 'yours',
      title: 'Your Communities',
      subtitle: 'Communities you\'ve joined',
      icon: Users,
      showStars: true,
      communities: communityList,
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
      if (sectionId === 'yours') {
        navigation?.navigate('CommunityFeed', { communityName: community.name });
      } else {
        navigation?.navigate('ChatScreen', { contactName: community.name });
      }
    },
    [navigation],
  );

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

        <TouchableOpacity style={styles.headerIconBtn} activeOpacity={0.7}>
          <Search size={moderateScale(20)} color={colors.text.primary} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      {/* ── Body ── */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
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
});

export default CommunityScreen;
