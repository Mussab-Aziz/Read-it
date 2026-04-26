import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme/colors';
import {
  getGamificationSummary,
  getDailyQuote,
  GamificationSummary,
  MotivationalQuote,
} from '../../services/gamificationService';

interface GamificationHubProps {
  navigation: any;
}

const BADGE_ICONS: Record<string, string> = {
  'Page Turner': 'book-open-page-variant',
  'Avid Reader': 'lightbulb-on-outline',
  'Story Seeker': 'magnify',
  'Resident Scholar': 'school-outline',
  'The Oracle': 'star-circle-outline',
};

const GamificationHub: React.FC<GamificationHubProps> = ({ navigation }) => {
  const [summary, setSummary] = useState<GamificationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [quoteModal, setQuoteModal] = useState(false);
  const [quote, setQuote] = useState<MotivationalQuote | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryData, quoteData] = await Promise.all([
        getGamificationSummary(),
        getDailyQuote(),
      ]);
      setSummary(summaryData);
      if (quoteData.is_first_interaction) {
        setQuote(quoteData.quote);
        setQuoteModal(true);
      }
    } catch (err) {
      console.error('Error loading gamification hub:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const streak = summary?.streak;
  const earnedBadges = summary?.badges ?? [];
  const activeChallenges = summary?.activeChallenges ?? [];

  // Progress to next badge
  const totalCompleted = earnedBadges.length > 0
    ? Math.max(...earnedBadges.map(b => b.required_books ?? 0))
    : 0;
  const BADGE_THRESHOLDS = [3, 10, 25, 50, 100];
  const nextThreshold = BADGE_THRESHOLDS.find(t => t > totalCompleted) ?? 100;
  const prevThreshold = BADGE_THRESHOLDS.filter(t => t <= totalCompleted).pop() ?? 0;
  const progressPct = prevThreshold === nextThreshold
    ? 1
    : (totalCompleted - prevThreshold) / (nextThreshold - prevThreshold);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={32} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Progress</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Streak Banner */}
        <TouchableOpacity
          style={styles.streakBanner}
          onPress={() => navigation.navigate('ReadingStreaks')}
          activeOpacity={0.85}
        >
          <View style={styles.streakLeft}>
            <Icon name="fire" size={36} color={colors.primary} />
            <View style={styles.streakTextBlock}>
              <Text style={styles.streakCount}>{streak?.current_streak ?? 0} day streak</Text>
              <Text style={styles.streakSub}>Longest: {streak?.longest_streak ?? 0} days</Text>
            </View>
          </View>
          <Icon name="chevron-right" size={22} color={colors.text.tertiary} />
        </TouchableOpacity>

        {/* Badges Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Badges</Text>
          <TouchableOpacity onPress={() => navigation.navigate('BadgesScreen')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {/* Progress to next badge */}
        <View style={styles.badgeProgressCard}>
          <View style={styles.badgeProgressTop}>
            <Text style={styles.badgeProgressLabel}>Progress to next badge</Text>
            <Text style={styles.badgeProgressCount}>
              {totalCompleted} / {nextThreshold} books
            </Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${Math.min(progressPct * 100, 100)}%` }]} />
          </View>
        </View>

        {/* Earned badges row */}
        {earnedBadges.length === 0 ? (
          <View style={styles.emptyCard}>
            <Icon name="medal-outline" size={32} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>Complete 3 books to earn your first badge!</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.badgesRow}>
            {earnedBadges.map(b => (
              <View key={b.user_badge_id} style={styles.badgePill}>
                <Icon name={BADGE_ICONS[b.badge_name] ?? 'medal'} size={22} color={colors.primary} />
                <Text style={styles.badgePillText}>{b.badge_name}</Text>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Challenges Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Challenges</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ReadingChallenges')}>
            <Text style={styles.seeAll}>Manage</Text>
          </TouchableOpacity>
        </View>

        {activeChallenges.length === 0 ? (
          <View style={styles.emptyCard}>
            <Icon name="flag-outline" size={32} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No active challenges. Set one to stay motivated!</Text>
            <TouchableOpacity
              style={styles.createBtn}
              onPress={() => navigation.navigate('ReadingChallenges')}
            >
              <Text style={styles.createBtnText}>Create Challenge</Text>
            </TouchableOpacity>
          </View>
        ) : (
          activeChallenges.slice(0, 3).map(ch => {
            const booksGoal = ch.goal_books ?? 0;
            const pagesGoal = ch.goal_pages ?? 0;
            const minsGoal = ch.goal_minutes ?? 0;
            const totalGoal = booksGoal + pagesGoal + minsGoal;
            const totalCurrent = (booksGoal > 0 ? ch.current_books : 0)
              + (pagesGoal > 0 ? ch.current_pages : 0)
              + (minsGoal > 0 ? ch.current_minutes : 0);
            const pct = totalGoal > 0 ? Math.min(totalCurrent / totalGoal, 1) : 0;
            const daysLeft = Math.ceil(
              (new Date(ch.end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );

            return (
              <View key={ch.challenge_id} style={styles.challengeCard}>
                <View style={styles.challengeTop}>
                  <View style={styles.challengeTypePill}>
                    <Text style={styles.challengeTypeText}>{ch.type}</Text>
                  </View>
                  <Text style={styles.challengeDaysLeft}>
                    {daysLeft > 0 ? `${daysLeft}d left` : 'Ends today'}
                  </Text>
                </View>
                <Text style={styles.challengeTitle}>{ch.title}</Text>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${pct * 100}%` }]} />
                </View>
                <Text style={styles.challengeProgress}>
                  {Math.round(pct * 100)}% complete
                </Text>
              </View>
            );
          })
        )}

        {/* Quick actions */}
        <Text style={[styles.sectionTitle, { marginTop: 24, marginBottom: 12 }]}>Quick Actions</Text>
        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => navigation.navigate('ReadingStreaks')}
          >
            <Icon name="fire" size={28} color={colors.primary} />
            <Text style={styles.quickCardText}>Streaks</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => navigation.navigate('BadgesScreen')}
          >
            <Icon name="medal" size={28} color={colors.primary} />
            <Text style={styles.quickCardText}>Badges</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => navigation.navigate('ReadingChallenges')}
          >
            <Icon name="flag-checkered" size={28} color={colors.primary} />
            <Text style={styles.quickCardText}>Challenges</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Daily Quote Modal */}
      <Modal
        visible={quoteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setQuoteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.quoteCard}>
            <Icon name="format-quote-open" size={36} color={colors.primary} style={{ marginBottom: 8 }} />
            <Text style={styles.quoteText}>{quote?.text}</Text>
            {quote?.author && (
              <Text style={styles.quoteAuthor}>— {quote.author}</Text>
            )}
            <TouchableOpacity style={styles.quoteDismiss} onPress={() => setQuoteModal(false)}>
              <Text style={styles.quoteDismissText}>Start Reading</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.primary },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.card,
  },
  backButton: { padding: 5 },
  headerTitle: { color: colors.text.primary, fontSize: 18, fontWeight: '600' },
  headerRight: { width: 32 },
  scrollContent: { padding: 20, paddingBottom: 50 },

  // Streak banner
  streakBanner: {
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
    borderWidth: 1,
    borderColor: colors.background.card,
  },
  streakLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  streakTextBlock: {},
  streakCount: { color: colors.text.primary, fontSize: 18, fontWeight: '700' },
  streakSub: { color: colors.text.tertiary, fontSize: 13, marginTop: 2 },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: { color: colors.text.primary, fontSize: 16, fontWeight: '600' },
  seeAll: { color: colors.primary, fontSize: 13 },

  // Badge progress
  badgeProgressCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
  },
  badgeProgressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  badgeProgressLabel: { color: colors.text.secondary, fontSize: 13 },
  badgeProgressCount: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  progressBarBg: {
    height: 8,
    backgroundColor: colors.background.card,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },

  // Badges row
  badgesRow: { marginBottom: 28 },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.background.secondary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 10,
  },
  badgePillText: { color: colors.text.primary, fontSize: 13 },

  // Empty state
  emptyCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 28,
    gap: 10,
  },
  emptyText: {
    color: colors.text.tertiary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  createBtn: {
    marginTop: 6,
    backgroundColor: colors.primary,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 9,
  },
  createBtnText: { color: '#1A1A1A', fontSize: 14, fontWeight: '600' },

  // Challenge card
  challengeCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  challengeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  challengeTypePill: {
    backgroundColor: colors.background.card,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  challengeTypeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  challengeDaysLeft: { color: colors.text.tertiary, fontSize: 12 },
  challengeTitle: {
    color: colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
  },
  challengeProgress: { color: colors.text.tertiary, fontSize: 12, marginTop: 6 },

  // Quick actions
  quickActionsRow: { flexDirection: 'row', gap: 12 },
  quickCard: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  quickCardText: { color: colors.text.secondary, fontSize: 12 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  quoteCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    width: '100%',
  },
  quoteText: {
    color: colors.text.primary,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 16,
  },
  quoteAuthor: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 24,
  },
  quoteDismiss: {
    backgroundColor: colors.primary,
    borderRadius: 22,
    paddingHorizontal: 32,
    paddingVertical: 12,
  },
  quoteDismissText: { color: '#1A1A1A', fontSize: 15, fontWeight: '700' },
});

export default GamificationHub;
