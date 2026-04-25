import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme/colors';
import {
  Friend,
  UserSearchResult,
  getFriends,
  getPendingRequests,
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  removeFriend,
} from '../../services/friendService';

type Tab = 'friends' | 'requests' | 'search';

const PROFILE_PLACEHOLDER = 'https://ui-avatars.com/api/?background=F3BD55&color=000&bold=true&size=128';

function getAvatarUri(name: string, url?: string): string {
  if (url) return url;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=F3BD55&color=000&bold=true&size=128`;
}

export default function FriendsPage({ navigation }: { navigation: any }) {
  const [activeTab, setActiveTab] = useState<Tab>('friends');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<Friend[]>([]);
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'friends') loadFriends();
    else if (activeTab === 'requests') loadRequests();
    else setSearchResults([]);
  }, [activeTab]);

  const loadFriends = async () => {
    try {
      setLoading(true);
      const data = await getFriends();
      setFriends(data);
    } catch (e: any) {
      Alert.alert('Error', 'Failed to load friends');
    } finally {
      setLoading(false);
    }
  };

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await getPendingRequests();
      setRequests(data);
    } catch (e: any) {
      Alert.alert('Error', 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      setSearching(true);
      const results = await searchUsers(query);
      setSearchResults(results);
    } catch (e: any) {
      // silently fail on search
    } finally {
      setSearching(false);
    }
  }, []);

  const handleSendRequest = async (userId: string) => {
    try {
      setActionLoading(userId);
      await sendFriendRequest(userId);
      // Update local state to reflect pending
      setSearchResults(prev =>
        prev.map(u =>
          u.user_id === userId
            ? { ...u, friendship_status: 'pending', is_requester: true }
            : u
        )
      );
      Alert.alert('Success', 'Friend request sent!');
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Failed to send request');
    } finally {
      setActionLoading(null);
    }
  };

  const handleAccept = async (friendshipId: string) => {
    try {
      setActionLoading(friendshipId);
      await acceptFriendRequest(friendshipId);
      setRequests(prev => prev.filter(r => r.friendship_id !== friendshipId));
      Alert.alert('Success', 'Friend request accepted!');
    } catch (e: any) {
      Alert.alert('Error', 'Failed to accept request');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (friendshipId: string) => {
    try {
      setActionLoading(friendshipId);
      await rejectFriendRequest(friendshipId);
      setRequests(prev => prev.filter(r => r.friendship_id !== friendshipId));
    } catch (e: any) {
      Alert.alert('Error', 'Failed to reject request');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemoveFriend = (friendshipId: string, name: string) => {
    Alert.alert(
      'Remove Friend',
      `Remove ${name} from your friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoading(friendshipId);
              await removeFriend(friendshipId);
              setFriends(prev => prev.filter(f => f.friendship_id !== friendshipId));
            } catch (e: any) {
              Alert.alert('Error', 'Failed to remove friend');
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  const renderFriendItem = ({ item }: { item: Friend }) => (
    <View style={styles.userRow}>
      <Image source={{ uri: getAvatarUri(item.name, item.profile_image_url) }} style={styles.avatar} />
      <Text style={styles.userName} numberOfLines={1}>{item.name}</Text>
      <TouchableOpacity
        style={styles.removeBtn}
        onPress={() => handleRemoveFriend(item.friendship_id, item.name)}
        disabled={actionLoading === item.friendship_id}
      >
        {actionLoading === item.friendship_id ? (
          <ActivityIndicator size="small" color={colors.status.error} />
        ) : (
          <Icon name="account-remove-outline" size={22} color={colors.status.error} />
        )}
      </TouchableOpacity>
    </View>
  );

  const renderRequestItem = ({ item }: { item: Friend }) => (
    <View style={styles.userRow}>
      <Image source={{ uri: getAvatarUri(item.name, item.profile_image_url) }} style={styles.avatar} />
      <Text style={styles.userName} numberOfLines={1}>{item.name}</Text>
      <View style={styles.requestActions}>
        {actionLoading === item.friendship_id ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <>
            <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAccept(item.friendship_id)}>
              <Icon name="check" size={18} color={colors.text.dark} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(item.friendship_id)}>
              <Icon name="close" size={18} color={colors.text.primary} />
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );

  const renderSearchItem = ({ item }: { item: UserSearchResult }) => {
    const isPending = item.friendship_status === 'pending';
    const isAccepted = item.friendship_status === 'accepted';
    const isLoading = actionLoading === item.user_id;

    return (
      <View style={styles.userRow}>
        <Image source={{ uri: getAvatarUri(item.name, item.profile_image_url) }} style={styles.avatar} />
        <Text style={styles.userName} numberOfLines={1}>{item.name}</Text>
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : isAccepted ? (
          <View style={styles.friendBadge}>
            <Icon name="account-check" size={16} color={colors.primary} />
            <Text style={styles.friendBadgeText}>Friends</Text>
          </View>
        ) : isPending ? (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingBadgeText}>
              {item.is_requester ? 'Requested' : 'Respond'}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => handleSendRequest(item.user_id)}
          >
            <Icon name="account-plus-outline" size={16} color={colors.text.dark} />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.tertiary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={30} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Friends</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {(['friends', 'requests', 'search'] as Tab[]).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab === 'friends' ? 'My Friends' : tab === 'requests' ? 'Requests' : 'Find People'}
            </Text>
            {tab === 'requests' && requests.length > 0 && activeTab !== 'requests' && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{requests.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Search Input (only on search tab) */}
      {activeTab === 'search' && (
        <View style={styles.searchContainer}>
          <Icon name="magnify" size={20} color={colors.text.tertiary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name..."
            placeholderTextColor={colors.text.tertiary}
            value={searchQuery}
            onChangeText={handleSearch}
            autoFocus
          />
          {searching && <ActivityIndicator size="small" color={colors.primary} />}
        </View>
      )}

      {/* Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : activeTab === 'friends' ? (
        <FlatList
          data={friends}
          keyExtractor={item => item.friendship_id}
          renderItem={renderFriendItem}
          contentContainerStyle={friends.length === 0 ? styles.center : styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="account-group-outline" size={64} color={colors.text.tertiary} />
              <Text style={styles.emptyText}>No friends yet</Text>
              <Text style={styles.emptySubText}>Search for people to add as friends</Text>
            </View>
          }
        />
      ) : activeTab === 'requests' ? (
        <FlatList
          data={requests}
          keyExtractor={item => item.friendship_id}
          renderItem={renderRequestItem}
          contentContainerStyle={requests.length === 0 ? styles.center : styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="account-clock-outline" size={64} color={colors.text.tertiary} />
              <Text style={styles.emptyText}>No pending requests</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={searchResults}
          keyExtractor={item => item.user_id}
          renderItem={renderSearchItem}
          contentContainerStyle={searchResults.length === 0 ? styles.center : styles.list}
          ListEmptyComponent={
            searchQuery.length >= 2 && !searching ? (
              <View style={styles.emptyContainer}>
                <Icon name="account-search-outline" size={64} color={colors.text.tertiary} />
                <Text style={styles.emptyText}>No users found</Text>
              </View>
            ) : searchQuery.length < 2 ? (
              <View style={styles.emptyContainer}>
                <Icon name="account-search-outline" size={64} color={colors.text.tertiary} />
                <Text style={styles.emptyText}>Search for people</Text>
                <Text style={styles.emptySubText}>Type a name to find users on Read-it</Text>
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}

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
    backgroundColor: colors.background.tertiary,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 13,
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: '700',
  },
  badge: {
    backgroundColor: colors.status.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    marginLeft: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    margin: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 46,
    color: colors.text.primary,
    fontSize: 15,
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 8,
  },
  emptyText: {
    color: colors.text.secondary,
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  emptySubText: {
    color: colors.text.tertiary,
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.background.card,
  },
  userName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
  },
  removeBtn: {
    padding: 6,
  },
  requestActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptBtn: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 8,
  },
  rejectBtn: {
    backgroundColor: colors.background.card,
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 4,
  },
  addBtnText: {
    color: colors.text.dark,
    fontSize: 13,
    fontWeight: '700',
  },
  friendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  friendBadgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  pendingBadge: {
    backgroundColor: colors.background.card,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  pendingBadgeText: {
    color: colors.text.tertiary,
    fontSize: 12,
  },
});
