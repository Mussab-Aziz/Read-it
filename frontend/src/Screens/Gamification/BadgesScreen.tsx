import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors as appColors } from '../../theme/colors';
import { getAllBadges, getMyBadges, Badge, UserBadge } from '../../services/gamificationService';

interface BadgesScreenProps {
  navigation: any;
}

const BADGE_ICONS: Record<string, string> = {
  'Page Turner': 'book-open-page-variant',
  'Avid Reader': 'lightbulb-on-outline',
  'Story Seeker': 'magnify',
  'Resident Scholar': 'school-outline',
  'The Oracle': 'star-circle-outline',
};

const BADGE_DESCRIPTIONS: Record<string, string> = {
  'Page Turner': 'Read your first 3 books',
  'Avid Reader': 'Read 10 books total',
  'Story Seeker': 'Devour 25 books',
  'Resident Scholar': 'Complete 50 books',
  'The Oracle': 'Master 100 books',
};

const BadgesScreen: React.FC<BadgesScreenProps> = ({ navigation }) => {
  const [allBadges, setAllBadges] = useState<Badge[]>([]);
  const [earnedBadges, setEarnedBadges] = useState<UserBadge[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBadges = useCallback(async () => {
    setLoading(true);
    try {
      const [all, earned] = await Promise.all([getAllBadges(), getMyBadges()]);
      setAllBadges(all);
      setEarnedBadges(earned);
    } catch (err) {
      console.error('Error loading badges:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBadges();
    }, [loadBadges])
  );

  const earnedMap = new Map<string, UserBadge>(
    earnedBadges.map(ub => [ub.badge_id, ub])
  );

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#282828" />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={appColors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const earnedCount = earnedBadges.length;
  const totalCount = allBadges.length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#282828" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={32} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Badges</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Summary Banner */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryLeft}>
            <Text style={styles.summaryCount}>{earnedCount}/{totalCount}</Text>
            <Text style={styles.summaryLabel}>Badges Earned</Text>
          </View>
          <View style={styles.summaryProgress}>
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  { width: totalCount > 0 ? `${(earnedCount / totalCount) * 100}%` as any : '0%' },
                ]}
              />
            </View>
            <Text style={styles.progressLabel}>
              {totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0}% complete
            </Text>
          </View>
        </View>

        {/* Badge List */}
        <Text style={styles.sectionTitle}>All Badges</Text>
        <View style={styles.badgeList}>
          {allBadges.map(badge => {
            const earned = earnedMap.get(badge.badge_id);
            const iconName = BADGE_ICONS[badge.name] ?? 'medal-outline';
            const description = BADGE_DESCRIPTIONS[badge.name] ?? badge.name;

            return (
              <View key={badge.badge_id} style={[styles.badgeCard, !earned && styles.badgeCardLocked]}>
                <View style={[styles.iconWrapper, earned ? styles.iconWrapperEarned : styles.iconWrapperLocked]}>
                  <Icon
                    name={earned ? iconName : 'lock-outline'}
                    size={28}
                    color={earned ? '#282828' : '#888'}
                  />
                </View>
                <View style={styles.badgeInfo}>
                  <Text style={[styles.badgeName, !earned && styles.badgeNameLocked]}>
                    {badge.name}
                  </Text>
                  <Text style={styles.badgeDesc}>{description}</Text>
                  {earned && earned.earned_at && (
                    <View style={styles.earnedRow}>
                      <Icon name="check-circle" size={12} color={appColors.primary} />
                      <Text style={styles.earnedDate}>Earned {formatDate(earned.earned_at)}</Text>
                    </View>
                  )}
                </View>
                {earned ? (
                  <View style={styles.checkBadge}>
                    <Icon name="check" size={16} color="#282828" />
                  </View>
                ) : (
                  <View style={styles.lockedBadge}>
                    <Text style={styles.lockedText}>Locked</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const palette = {
  background: '#282828',
  cardBg: '#333333',
  primary: '#EAB352',
  textWhite: '#FFFFFF',
  textGrey: '#A3A3A3',
  divider: '#424242',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: palette.divider,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    color: palette.textWhite,
    fontSize: 18,
    fontWeight: '500',
  },
  headerRight: {
    width: 32,
  },
  summaryCard: {
    backgroundColor: palette.cardBg,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 16,
  },
  summaryLeft: {
    alignItems: 'center',
  },
  summaryCount: {
    color: palette.primary,
    fontSize: 28,
    fontWeight: '700',
  },
  summaryLabel: {
    color: palette.textGrey,
    fontSize: 11,
    marginTop: 2,
  },
  summaryProgress: {
    flex: 1,
    gap: 6,
  },
  progressBg: {
    height: 8,
    backgroundColor: '#5A5A5A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: palette.primary,
    borderRadius: 4,
  },
  progressLabel: {
    color: palette.textGrey,
    fontSize: 12,
  },
  sectionTitle: {
    color: palette.textWhite,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 14,
  },
  badgeList: {
    gap: 12,
  },
  badgeCard: {
    backgroundColor: palette.cardBg,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  badgeCardLocked: {
    opacity: 0.65,
  },
  iconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapperEarned: {
    backgroundColor: palette.primary,
  },
  iconWrapperLocked: {
    backgroundColor: '#4A4A4A',
  },
  badgeInfo: {
    flex: 1,
    gap: 3,
  },
  badgeName: {
    color: palette.textWhite,
    fontSize: 15,
    fontWeight: '600',
  },
  badgeNameLocked: {
    color: palette.textGrey,
  },
  badgeDesc: {
    color: palette.textGrey,
    fontSize: 12,
  },
  earnedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  earnedDate: {
    color: palette.primary,
    fontSize: 11,
  },
  checkBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#4A4A4A',
    borderRadius: 10,
  },
  lockedText: {
    color: palette.textGrey,
    fontSize: 10,
  },
});

export default BadgesScreen;
