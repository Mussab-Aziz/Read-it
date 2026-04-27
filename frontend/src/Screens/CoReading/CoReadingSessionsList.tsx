import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme/colors';
import {
  CoReadingSession,
  CoReadingInvitation,
  getActiveCoReadingSessions,
  getCompletedCoReadingSessions,
  getPendingInvitations,
  acceptInvitation,
  declineInvitation,
  deleteCoReadingSession,
} from '../../services/coReadingService';
import { getBookCoverUrl } from '../../services/bookService';

interface CoReadingSessionsListProps {
  navigation: any;
}

const CoReadingSessionsList: React.FC<CoReadingSessionsListProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'invitations'>('active');
  const [activeSessions, setActiveSessions] = useState<CoReadingSession[]>([]);
  const [completedSessions, setCompletedSessions] = useState<CoReadingSession[]>([]);
  const [invitations, setInvitations] = useState<CoReadingInvitation[]>([]);
  const [invitationCount, setInvitationCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async (tab?: 'active' | 'completed' | 'invitations') => {
    const targetTab = tab || activeTab;
    console.log('🔄 Loading data for tab:', targetTab);
    setLoading(true);
    try {
      // Always refresh invitation badge count
      const pendingInvites = await getPendingInvitations();
      setInvitationCount(pendingInvites.length);
      console.log('📊 Invitation count:', pendingInvites.length);

      if (targetTab === 'active') {
        const sessions = await getActiveCoReadingSessions();
        console.log('📚 Active sessions loaded:', sessions.length);
        setActiveSessions(sessions);
      } else if (targetTab === 'completed') {
        const sessions = await getCompletedCoReadingSessions();
        console.log('✔️ Completed sessions loaded:', sessions.length);
        setCompletedSessions(sessions);
      } else {
        console.log('📩 Setting invitations:', pendingInvites.length);
        setInvitations(pendingInvites);
      }
    } catch (error) {
      console.error('❌ Error loading data:', error);
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  // Refresh whenever the screen comes into focus (covers back-navigation too)
  useFocusEffect(
    useCallback(() => {
      console.log('🎯 Screen focused, reloading data...');
      loadData();
    }, [loadData])
  );

  // Also reload when the tab changes
  useEffect(() => {
    console.log('🔀 Tab changed to:', activeTab);
    loadData(activeTab);
  }, [activeTab, loadData]);

  const handleAccept = async (invitation: CoReadingInvitation) => {
    try {
      const session_id = await acceptInvitation(invitation.invitation_id);
      setInvitations(prev => prev.filter(i => i.invitation_id !== invitation.invitation_id));
      setInvitationCount(prev => Math.max(0, prev - 1));
      Alert.alert(
        'Joined!',
        `You joined "${invitation.session_name}"`,
        [
          {
            text: 'Open Session',
            onPress: () =>
              navigation.navigate('ActiveCoReadingSession', {
                sessionId: session_id,
                sessionName: invitation.session_name,
                book: {
                  book_id: invitation.book_id,
                  title: invitation.book_title,
                  author_name: invitation.book_author_name,
                  cover_image_url: invitation.book_cover_image_url,
                },
              }),
          },
          { text: 'Later', style: 'cancel' },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to accept invitation');
    }
  };

  const handleDecline = async (invitation: CoReadingInvitation) => {
    Alert.alert('Decline Invitation', `Decline "${invitation.session_name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Decline',
        style: 'destructive',
        onPress: async () => {
          try {
            await declineInvitation(invitation.invitation_id);
            setInvitations(prev => prev.filter(i => i.invitation_id !== invitation.invitation_id));
            setInvitationCount(prev => Math.max(0, prev - 1));
          } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to decline');
          }
        },
      },
    ]);
  };

  const handleDeleteSession = async (session: CoReadingSession) => {
    Alert.alert(
      'Delete Session',
      `Are you sure you want to delete "${session.session_name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCoReadingSession(session.session_id);
              // Refresh the sessions list
              if (activeTab === 'active') {
                setActiveSessions(prev => prev.filter(s => s.session_id !== session.session_id));
              } else if (activeTab === 'completed') {
                setCompletedSessions(prev => prev.filter(s => s.session_id !== session.session_id));
              }
              Alert.alert('Success', 'Session deleted successfully');
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.error || 'Failed to delete session');
            }
          },
        },
      ]
    );
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    const diffWeeks = Math.floor(diffMs / 604800000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;
  };

  const sessions = activeTab === 'active' ? activeSessions : completedSessions;

  const renderInvitationCard = ({ item }: { item: CoReadingInvitation }) => (
    <View style={styles.sessionCard}>
      <View style={styles.bookCoverContainer}>
        {item.book_cover_image_url ? (
          <Image source={{ uri: getBookCoverUrl(item.book_cover_image_url) }} style={styles.bookCover} />
        ) : (
          <View style={styles.bookCoverPlaceholder}>
            <Icon name="book-open-variant" size={32} color={colors.primary} />
          </View>
        )}
      </View>
      <View style={[styles.sessionDetails, { flex: 1 }]}>
        <Text style={styles.sessionName} numberOfLines={1}>{item.session_name}</Text>
        <Text style={styles.bookTitle} numberOfLines={1}>{item.book_title}</Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>by {item.book_author_name}</Text>
        <Text style={[styles.metaText, { marginTop: 4 }]}>
          Invited by <Text style={{ color: colors.primary }}>{item.inviter_name}</Text>
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <TouchableOpacity
            style={[styles.inviteBtn, { backgroundColor: colors.primary }]}
            onPress={() => handleAccept(item)}
          >
            <Icon name="check" size={14} color={colors.text.dark} />
            <Text style={[styles.inviteBtnText, { color: colors.text.dark }]}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.inviteBtn, { backgroundColor: colors.background.tertiary, borderWidth: 1, borderColor: colors.border.primary }]}
            onPress={() => handleDecline(item)}
          >
            <Icon name="close" size={14} color={colors.text.secondary} />
            <Text style={[styles.inviteBtnText, { color: colors.text.secondary }]}>Decline</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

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
            sessionId: item.session_id,
            sessionName: item.session_name,
            book: {
              book_id: item.book_id,
              title: item.book_title || 'Untitled',
              author_name: item.book_author_name || 'Unknown Author',
              cover_image_url: item.book_cover_image_url,
            },
          });
        }
      }}
    >
      {/* Book Cover Placeholder */}
      <View style={styles.bookCoverContainer}>
        {item.book_cover_image_url ? (
          <Image source={{ uri: getBookCoverUrl(item.book_cover_image_url) }} style={styles.bookCover} />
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
            {item.session_name}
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
          {item.book_title || 'Untitled'}
        </Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>
          by {item.book_author_name || 'Unknown Author'}
        </Text>

        <View style={styles.sessionMeta}>
          <View style={styles.metaItem}>
            <Icon name="account-multiple" size={16} color={colors.text.tertiary} />
            <Text style={styles.metaText}>{item.total_participants} readers</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Icon name="book-open-page-variant" size={16} color={colors.text.tertiary} />
            <Text style={styles.metaText}>Chapter {item.current_chapter}</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Icon name="clock-outline" size={16} color={colors.text.tertiary} />
            <Text style={styles.metaText}>{formatTimeAgo(item.updated_at)}</Text>
          </View>
        </View>
      </View>

      {/* Arrow and Delete */}
      <View style={styles.cardRightSection}>
        {item.status !== 'completed' && (
          <Icon name="chevron-right" size={24} color={colors.text.tertiary} />
        )}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteSession(item)}
        >
          <Icon name="delete-outline" size={20} color={colors.status.error} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon
        name={activeTab === 'invitations' ? 'email-open-outline' : 'book-remove-multiple-outline'}
        size={80}
        color={colors.text.tertiary}
      />
      <Text style={styles.emptyTitle}>
        {activeTab === 'active'
          ? 'No Active Sessions'
          : activeTab === 'completed'
          ? 'No Completed Sessions'
          : 'No Pending Invitations'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {activeTab === 'active'
          ? 'Start a new co-reading session to read with friends'
          : activeTab === 'completed'
          ? 'Completed sessions will appear here'
          : 'When a friend invites you to co-read, it will appear here'}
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
        <View style={{ width: 30 }} />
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
        <TouchableOpacity
          style={[styles.tab, activeTab === 'invitations' && styles.tabActive]}
          onPress={() => setActiveTab('invitations')}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={[styles.tabText, activeTab === 'invitations' && styles.tabTextActive]}>
              Invites
            </Text>
            {invitationCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{invitationCount}</Text>
              </View>
            )}
          </View>
          {activeTab === 'invitations' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : activeTab === 'invitations' ? (
        <FlatList
          data={invitations}
          renderItem={renderInvitationCard}
          keyExtractor={(item) => item.invitation_id}
          contentContainerStyle={[
            styles.listContainer,
            invitations.length === 0 && styles.listContainerEmpty,
          ]}
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
        />
      ) : (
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
      )}

      {/* Floating Create Session Button */}
      <View style={styles.bottomButtonContainer}>
        <TouchableOpacity
          style={styles.createSessionButton}
          onPress={() => navigation.navigate('CoReaderCreationPage')}
        >
          <Icon name="plus" size={24} color={colors.text.dark} />
          <Text style={styles.createSessionButtonText}>Create New Session</Text>
        </TouchableOpacity>
      </View>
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
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border.primary,
    alignItems: 'center',
  },
  bookCoverContainer: {
    marginRight: 12,
    flexShrink: 0,
  },
  bookCover: {
    width: 60,
    height: 85,
    borderRadius: 6,
  },
  bookCoverPlaceholder: {
    width: 60,
    height: 85,
    borderRadius: 6,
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
  },  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: colors.text.dark,
    fontSize: 11,
    fontWeight: '700',
  },
  bottomButtonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
    alignItems: 'center',
  },
  createSessionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    width: '100%',
  },
  createSessionButtonText: {
    color: colors.text.dark,
    fontSize: 14,
    fontWeight: '700',
  },
  inviteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  inviteBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  cardRightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    gap: 6,
  },
  deleteButton: {
    padding: 4,
  },
});

export default CoReadingSessionsList;
