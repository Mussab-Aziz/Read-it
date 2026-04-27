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
import { getMyStreak, ReadingStreak } from '../../services/gamificationService';

interface ReadingStreaksScreenProps {
  navigation: any;
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const ReadingStreaksScreen: React.FC<ReadingStreaksScreenProps> = ({ navigation }) => {
  const [streak, setStreak] = useState<ReadingStreak | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStreak = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMyStreak();
      setStreak(data);
    } catch (err) {
      console.error('Error loading streak:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStreak();
    }, [loadStreak])
  );

  const buildWeekDots = () => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    const lastReadDate = streak?.last_reading_date ? new Date(streak.last_reading_date) : null;
    const lastReadStr = lastReadDate ? new Date(lastReadDate.getTime()).toISOString().slice(0, 10) : null;

    // If last_reading_date is not today or yesterday the streak is broken — show no active dots
    const streakBroken = !lastReadStr || (lastReadStr !== todayStr && lastReadStr !== yesterdayStr);
    const current = streakBroken ? 0 : (streak?.current_streak ?? 0);

    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(today);
      day.setDate(today.getDate() - (6 - i));
      const dayLabel = DAY_LABELS[day.getDay() === 0 ? 6 : day.getDay() - 1];

      let active = false;
      if (!streakBroken && lastReadDate && current > 0) {
        // Compute difference in calendar days between lastReadDate and this day
        const lastMidnight = new Date(lastReadDate);
        lastMidnight.setHours(0, 0, 0, 0);
        const dayMidnight = new Date(day);
        dayMidnight.setHours(0, 0, 0, 0);
        const diffDays = Math.round((lastMidnight.getTime() - dayMidnight.getTime()) / (1000 * 60 * 60 * 24));
        active = diffDays >= 0 && diffDays < current;
      }
      return { label: dayLabel, active };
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

  const weekDays = buildWeekDots();

  // Mirror the backend broken-streak check on the frontend for instant display accuracy
  const today2 = new Date().toISOString().slice(0, 10);
  const yest2 = new Date(); yest2.setDate(yest2.getDate() - 1);
  const yest2Str = yest2.toISOString().slice(0, 10);
  const lastRead2 = streak?.last_reading_date ? new Date(streak.last_reading_date).toISOString().slice(0, 10) : null;
  const streakIsBroken = !lastRead2 || (lastRead2 !== today2 && lastRead2 !== yest2Str);
  const currentStreak = streakIsBroken ? 0 : (streak?.current_streak ?? 0);
  const longestStreak = streak?.longest_streak ?? 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#282828" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={32} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reading Streaks</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Current Streak Card */}
        <View style={styles.streakCard}>
          <View style={styles.streakCardTop}>
            <View>
              <Text style={styles.streakLabel}>Current Streak</Text>
              <Text style={styles.streakValue}>
                {currentStreak} <Text style={styles.streakUnit}>days</Text>
              </Text>
            </View>
            {currentStreak === 0 ? (
              <View style={styles.letsGoButton}>
                <Text style={styles.letsGoText}>Start today!</Text>
              </View>
            ) : (
              <View style={[styles.letsGoButton, { backgroundColor: appColors.primary, flexDirection: 'row', alignItems: 'center' }]}>
                <Icon name="fire" size={16} color="#282828" />
                <Text style={[styles.letsGoText, { color: '#282828', marginLeft: 4 }]}>On fire!</Text>
              </View>
            )}
          </View>

          <View style={styles.daysRow}>
            {weekDays.map((item, index) => (
              <View key={index} style={styles.dayContainer}>
                <View style={[styles.dayCircle, item.active ? styles.dayCircleActive : styles.dayCircleInactive]}>
                  {item.active
                    ? <Icon name="fire" size={20} color="#282828" />
                    : <Icon name="circle-outline" size={14} color="#777" />
                  }
                </View>
                <Text style={styles.dayText}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Icon name="fire" size={24} color="#EAB352" />
            </View>
            <Text style={styles.statValue}>{currentStreak}</Text>
            <Text style={styles.statLabel}>Current</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Icon name="trophy-outline" size={24} color="#EAB352" />
            </View>
            <Text style={styles.statValue}>{longestStreak}</Text>
            <Text style={styles.statLabel}>Best</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Icon name="calendar-check-outline" size={24} color="#EAB352" />
            </View>
            <Text style={styles.statValue}>
              {streak?.last_reading_date
                ? new Date(streak.last_reading_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                : '—'}
            </Text>
            <Text style={styles.statLabel}>Last Read</Text>
          </View>
        </View>

        {/* Streak Milestones */}
        <Text style={styles.sectionTitle}>Streak Milestones</Text>
        <View style={styles.achievementsList}>
          {[7, 14, 30, 60, 100].map(milestone => {
            const reached = longestStreak >= milestone;
            return (
              <View key={milestone} style={styles.achievementCard}>
                <View style={[styles.achievementIconContainer, { backgroundColor: reached ? appColors.primary : '#5A5A5A' }]}>
                  <Icon name={reached ? 'check-circle' : 'lock-outline'} size={22} color={reached ? '#282828' : '#FFF'} />
                </View>
                <View style={styles.achievementTextContainer}>
                  <Text style={styles.achievementTitle}>{milestone}-Day Streak</Text>
                  <Text style={styles.achievementSubtitle}>
                    {reached ? 'Achieved!' : `Read for ${milestone} consecutive days`}
                  </Text>
                </View>
                <View style={[styles.badge, !reached && styles.badgeLocked]}>
                  <Text style={[styles.badgeText, !reached && styles.badgeTextLocked]}>
                    {milestone}d
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Tip */}
        <View style={styles.tipCard}>
          <Icon name="lightbulb-outline" size={20} color="#EAB352" />
          <Text style={styles.tipText}>Reading even 10 minutes a day keeps your streak alive!</Text>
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
  badgeBg: '#594B31',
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
  streakCard: {
    backgroundColor: palette.cardBg,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  streakCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  streakLabel: {
    color: palette.textGrey,
    fontSize: 13,
    marginBottom: 4,
  },
  streakValue: {
    color: palette.textWhite,
    fontSize: 36,
    fontWeight: '700',
  },
  streakUnit: {
    fontSize: 18,
    fontWeight: '400',
    color: palette.textGrey,
  },
  letsGoButton: {
    backgroundColor: '#594B31',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  letsGoText: {
    color: palette.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayContainer: {
    alignItems: 'center',
    gap: 6,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleActive: {
    backgroundColor: palette.primary,
  },
  dayCircleInactive: {
    backgroundColor: '#5A5A5A',
  },
  dayText: {
    color: palette.textGrey,
    fontSize: 11,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: palette.cardBg,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4E422D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    color: palette.textWhite,
    fontSize: 16,
    fontWeight: '700',
  },
  statLabel: {
    color: palette.textGrey,
    fontSize: 11,
  },
  sectionTitle: {
    color: palette.textWhite,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 14,
  },
  achievementsList: {
    gap: 10,
    marginBottom: 20,
  },
  achievementCard: {
    backgroundColor: palette.cardBg,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  achievementIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  achievementTextContainer: {
    flex: 1,
    paddingRight: 8,
  },
  achievementTitle: {
    color: palette.textWhite,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 3,
  },
  achievementSubtitle: {
    color: palette.textGrey,
    fontSize: 12,
    lineHeight: 16,
  },
  badge: {
    backgroundColor: palette.badgeBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeLocked: {
    backgroundColor: '#4A4A4A',
  },
  badgeText: {
    color: palette.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextLocked: {
    color: palette.textWhite,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: palette.cardBg,
    borderRadius: 12,
    padding: 16,
    gap: 10,
    marginTop: 4,
  },
  tipText: {
    flex: 1,
    color: palette.textGrey,
    fontSize: 13,
    lineHeight: 20,
  },
});

export default ReadingStreaksScreen;