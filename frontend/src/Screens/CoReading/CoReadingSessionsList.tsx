import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme/colors';

interface CoReadingSession {
  session_id: string;
  sessionName: string;
  bookTitle: string;
  bookAuthor: string;
  bookCover?: string;
  participants: number;
  status: 'active' | 'paused' | 'completed';
  currentChapter: number;
  startedAt: string;
  lastActivity: string;
}

interface CoReadingSessionsListProps {
  navigation: any;
}

const CoReadingSessionsList: React.FC<CoReadingSessionsListProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');

  // Mock data - Replace with actual API calls
  const mockActiveSessions: CoReadingSession[] = [
    {
      session_id: '1',
      sessionName: 'Evening Book Club',
      bookTitle: 'Atomic Habits',
      bookAuthor: 'James Clear',
      participants: 3,
      status: 'active',
      currentChapter: 4,
      startedAt: '2 days ago',
      lastActivity: '5 minutes ago',
    },
    {
      session_id: '2',
      sessionName: 'Weekend Readers',
      bookTitle: 'Deep Work',
      bookAuthor: 'Cal Newport',
      participants: 2,
      status: 'paused',
      currentChapter: 2,
      startedAt: '1 week ago',
      lastActivity: '2 hours ago',
    },
  ];

  const mockCompletedSessions: CoReadingSession[] = [
    {
      session_id: '3',
      sessionName: 'Morning Motivation',
      bookTitle: 'Rich Dad Poor Dad',
      bookAuthor: 'Robert Kiyosaki',
      participants: 4,
      status: 'completed',
      currentChapter: 8,
      startedAt: '3 weeks ago',
      lastActivity: '1 week ago',
    },
  ];

  const sessions = activeTab === 'active' ? mockActiveSessions : mockCompletedSessions;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return colors.status.success;
      case 'paused':
        return colors.status.warning;
      case 'completed':
        return colors.text.tertiary;
      default:
        return colors.text.tertiary;
    }
  };

  const renderSessionCard = ({ item }: { item: CoReadingSession }) => (
    <TouchableOpacity
      style={styles.sessionCard}
      onPress={() => {
        if (item.status === 'active' || item.status === 'paused') {
          navigation.navigate('ActiveCoReadingSession', {
            sessionName: item.sessionName,
            book: { title: item.bookTitle, author_name: item.bookAuthor },
          });
        }
      }}
    >
      {/* Book Cover Placeholder */}
      <View style={styles.bookCoverContainer}>
        {item.bookCover ? (
          <Image source={{ uri: item.bookCover }} style={styles.bookCover} />
        ) : (
          <View style={styles.bookCoverPlaceholder}>
            <Icon name="book-open-variant" size={32} color={colors.primary} />
          </View>
        )}
      </View>

      {/* Session Details */}
      <View style={styles.sessionDetails}>
        <View style={styles.sessionHeader}>
          <Text style={styles.sessionName} numberOfLines={1}>
            {item.sessionName}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: getStatusColor(item.status) },
              ]}
            />
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>

        <Text style={styles.bookTitle} numberOfLines={1}>
          {item.bookTitle}
        </Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>
          by {item.bookAuthor}
        </Text>

        <View style={styles.sessionMeta}>
          <View style={styles.metaItem}>
            <Icon name="account-multiple" size={16} color={colors.text.tertiary} />
            <Text style={styles.metaText}>{item.participants} readers</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Icon name="book-open-page-variant" size={16} color={colors.text.tertiary} />
            <Text style={styles.metaText}>Chapter {item.currentChapter}</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Icon name="clock-outline" size={16} color={colors.text.tertiary} />
            <Text style={styles.metaText}>{item.lastActivity}</Text>
          </View>
        </View>
      </View>

      {/* Arrow */}
      {item.status !== 'completed' && (
        <Icon name="chevron-right" size={24} color={colors.text.tertiary} />
      )}
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="book-remove-multiple-outline" size={80} color={colors.text.tertiary} />
      <Text style={styles.emptyTitle}>
        {activeTab === 'active' ? 'No Active Sessions' : 'No Completed Sessions'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {activeTab === 'active'
          ? 'Start a new co-reading session to read with friends'
          : 'Completed sessions will appear here'}
      </Text>
      {activeTab === 'active' && (
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('CoReaderCreationPage')}
        >
          <Icon name="plus" size={20} color={colors.text.dark} />
          <Text style={styles.createButtonText}>Create Session</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.tertiary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={30} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Co-Reading Sessions</Text>
        <TouchableOpacity onPress={() => navigation.navigate('CoReaderCreationPage')}>
          <Icon name="plus-circle" size={30} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.tabActive]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
            Active
          </Text>
          {activeTab === 'active' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'completed' && styles.tabActive]}
          onPress={() => setActiveTab('completed')}
        >
          <Text style={[styles.tabText, activeTab === 'completed' && styles.tabTextActive]}>
            Completed
          </Text>
          {activeTab === 'completed' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
      </View>

      {/* Sessions List */}
      <FlatList
        data={sessions}
        renderItem={renderSessionCard}
        keyExtractor={(item) => item.session_id}
        contentContainerStyle={[
          styles.listContainer,
          sessions.length === 0 && styles.listContainerEmpty,
        ]}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  headerTitle: {
    color: colors.text.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    position: 'relative',
  },
  tabActive: {
    // Active tab styling handled by indicator
  },
  tabText: {
    color: colors.text.tertiary,
    fontSize: 15,
    fontWeight: '600',
  },
  tabTextActive: {
    color: colors.primary,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.primary,
  },
  listContainer: {
    padding: 16,
  },
  listContainerEmpty: {
    flex: 1,
  },
  sessionCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  bookCoverContainer: {
    marginRight: 14,
  },
  bookCover: {
    width: 70,
    height: 100,
    borderRadius: 8,
  },
  bookCoverPlaceholder: {
    width: 70,
    height: 100,
    borderRadius: 8,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sessionDetails: {
    flex: 1,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sessionName: {
    color: colors.text.primary,
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  bookTitle: {
    color: colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  bookAuthor: {
    color: colors.text.tertiary,
    fontSize: 13,
   marginBottom: 12,
  },
  sessionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaDivider: {
    width: 1,
    height: 14,
    backgroundColor: colors.border.primary,
    marginHorizontal: 10,
  },
  metaText: {
    color: colors.text.tertiary,
    fontSize: 12,
    marginLeft: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    color: colors.text.primary,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    color: colors.text.tertiary,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  createButtonText: {
    color: colors.text.dark,
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
});

export default CoReadingSessionsList;
