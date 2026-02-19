import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';

const ReadingStreaksScreen = () => {
  // Dummy data to keep the JSX clean
  const weekDays = [
    { day: 'M', active: true },
    { day: 'T', active: true },
    { day: 'W', active: true },
    { day: 'T', active: false },
    { day: 'F', active: true },
    { day: 'S', active: true },
    { day: 'S', active: false },
  ];

  const achievements = [
    {
      id: 1,
      icon: 'lightbulb-outline',
      title: 'Avid Reader',
      subtitle: 'Stories are now part of your routine.',
      badge: '10 Books',
      iconBg: '#F0C767',
      iconColor: '#282828',
    },
    {
      id: 2,
      icon: 'book-open-outline',
      title: 'Page Turner',
      subtitle: 'Curiosity is turning into habit.',
      badge: '3 Books',
      iconBg: '#F0C767',
      iconColor: '#282828',
    },
    {
      id: 3,
      icon: 'lock',
      title: 'Story Seeker',
      subtitle: "Reading is no longer a hobby, it's who you are.",
      badge: '25 Books', 
      iconBg: '#5A5A5A',
      iconColor: '#FFFFFF',
      isLocked: true,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#282828" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <Icon name="chevron-left" size={32} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reading Streaks</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Current Streak Card */}
        <View style={styles.streakCard}>
          <View style={styles.streakCardTop}>
            <View>
              <Text style={styles.streakLabel}>Current Streak</Text>
              <Text style={styles.streakValue}>
                12 <Text style={styles.streakUnit}>days</Text>
              </Text>
            </View>
            <TouchableOpacity style={styles.letsGoButton}>
              <Text style={styles.letsGoText}>Let's Go</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.daysRow}>
            {weekDays.map((item, index) => (
              <View key={index} style={styles.dayContainer}>
                <View style={[styles.dayCircle, item.active ? styles.dayCircleActive : styles.dayCircleInactive]}>
                  {item.active && <Icon name="fire" size={20} color="#282828" />}
                </View>
                <Text style={styles.dayText}>{item.day}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Level & Progress */}
        <View style={styles.levelSection}>
          <View style={styles.levelHeader}>
            <Text style={styles.levelText}>
              Level 5: <Text style={styles.levelRole}>Scholar</Text>
            </Text>
            <Text style={styles.levelProgressText}>75/100 Books</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBarFill, { width: '75%' }]} />
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Icon name="book-outline" size={24} color="#EAB352" />
            </View>
            <Text style={styles.statValue}>14</Text>
            <Text style={styles.statLabel}>Books</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Icon name="clock-outline" size={24} color="#EAB352" />
            </View>
            <Text style={styles.statValue}>48H</Text>
            <Text style={styles.statLabel}>Time</Text>
          </View>
        </View>

        {/* Recent Achievements */}
        <Text style={styles.sectionTitle}>Recent Achievements</Text>
        <View style={styles.achievementsList}>
          {achievements.map((item) => (
            <View key={item.id} style={styles.achievementCard}>
              <View style={[styles.achievementIconContainer, { backgroundColor: item.iconBg }]}>
                <Icon name={item.icon} size={24} color={item.iconColor} />
              </View>
              <View style={styles.achievementTextContainer}>
                <Text style={styles.achievementTitle}>{item.title}</Text>
                <Text style={styles.achievementSubtitle}>{item.subtitle}</Text>
              </View>
              <View style={[styles.badge, item.isLocked && styles.badgeLocked]}>
                <Text style={[styles.badgeText, item.isLocked && styles.badgeTextLocked]}>
                  {item.badge}
                </Text>
              </View>
            </View>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const colors = {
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
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    color: colors.textWhite,
    fontSize: 18,
    fontWeight: '500',
  },
  headerRight: {
    width: 32, // Balances the header based on the back button's icon size
  },
  streakCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 20,
    marginBottom: 25,
  },
  streakCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  streakLabel: {
    color: colors.textWhite,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  streakValue: {
    color: colors.textWhite,
    fontSize: 32,
    fontWeight: '700',
  },
  streakUnit: {
    fontSize: 16,
    fontWeight: '500',
  },
  letsGoButton: {
    backgroundColor: '#594B31',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  letsGoText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayContainer: {
    alignItems: 'center',
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  dayCircleActive: {
    backgroundColor: colors.primary,
  },
  dayCircleInactive: {
    backgroundColor: '#5A5A5A',
  },
  dayText: {
    color: colors.textWhite,
    fontSize: 12,
    fontWeight: '600',
  },
  levelSection: {
    marginBottom: 25,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 10,
  },
  levelText: {
    color: colors.textWhite,
    fontSize: 16,
    fontWeight: '700',
  },
  levelRole: {
    color: colors.primary,
  },
  levelProgressText: {
    color: colors.textGrey,
    fontSize: 12,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#5A5A5A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 35,
  },
  statCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    width: '47%',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4E422D', // Slightly darker backing for the stats icons
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    color: colors.textWhite,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.textWhite,
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    color: colors.textWhite,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 15,
  },
  achievementsList: {
    gap: 12,
  },
  achievementCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  achievementIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  achievementTextContainer: {
    flex: 1,
    paddingRight: 10,
  },
  achievementTitle: {
    color: colors.textWhite,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  achievementSubtitle: {
    color: colors.textGrey,
    fontSize: 12,
    lineHeight: 16,
  },
  badge: {
    backgroundColor: colors.badgeBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeLocked: {
    backgroundColor: '#4A4A4A',
  },
  badgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextLocked: {
    color: colors.textWhite,
  },
});

export default ReadingStreaksScreen;