import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  useWindowDimensions,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { messageService, ConversationParticipant } from '../../services/messageService';

const FindUsers: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestedUsers, setSuggestedUsers] = useState<ConversationParticipant[]>([]);
  const [results, setResults] = useState<ConversationParticipant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    loadSuggestedUsers();
  }, []);

  const loadSuggestedUsers = async () => {
    try {
      setLoading(true);
      console.log('Fetching suggested users...');
      const users = await messageService.getSuggestedUsers();
      console.log('Suggested users received:', users);
      setSuggestedUsers(users);
      setResults(users);
    } catch (error: any) {
      console.error('Error loading suggested users:', error.message || error);
      setSuggestedUsers([]);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length === 0) {
      setResults(suggestedUsers);
      setSearching(false);
      return;
    }

    setSearching(true);
    try {
      const users = await messageService.searchUsers(query);
      setResults(users);
    } catch (error) {
      console.error('Error searching users:', error);
    } finally {
      setSearching(false);
    }
  };

  const handleUserSelect = async (user: ConversationParticipant) => {
    try {
      const conversationId = await messageService.startOrGetConversation(user.user_id);
      navigation?.navigate('ChatScreen', {
        conversationId,
        contactId: user.user_id,
        contactName: user.name,
        contactAvatar: user.profile_image_url || 'https://i.pravatar.cc/150',
        lastSeen: 'Last seen recently',
      });
    } catch (error) {
      console.error('Error starting conversation:', error);
    }
  };

  const renderUserItem = ({ item }: { item: ConversationParticipant }) => (
    <TouchableOpacity
      style={styles.userItem}
      onPress={() => handleUserSelect(item)}
      activeOpacity={0.7}
    >
      <Image 
        source={{ uri: item.profile_image_url || 'https://i.pravatar.cc/150' }} 
        style={styles.avatar} 
      />
      <View style={styles.userContent}>
        <Text style={styles.userName}>{item.name}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()}>
          <ArrowLeft size={isSmallScreen ? 24 : 28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Chat</Text>
        <View style={{ width: isSmallScreen ? 24 : 28 }} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={searchQuery ? "Search users..." : "Search or message contacts"}
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </View>

      {/* Results */}
      {loading ? (
        <ActivityIndicator size="large" color="#F3BD55" style={{ marginTop: 50 }} />
      ) : (
        <>
          {searchQuery.trim().length === 0 && suggestedUsers.length > 0 && (
            <Text style={styles.sectionTitle}>Suggested Contacts</Text>
          )}
          <FlatList
            data={results}
            renderItem={renderUserItem}
            keyExtractor={(item) => item.user_id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              searchQuery.trim().length > 0 ? (
                <Text style={{ color: '#E0E0E0', textAlign: 'center', marginTop: 50 }}>
                  No users found
                </Text>
              ) : (
                <Text style={{ color: '#999', textAlign: 'center', marginTop: 50 }}>
                  {suggestedUsers.length === 0 ? 'No users available' : 'No contacts'}
                </Text>
              )
            }
          />
        </>
      )}
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#3A3A3A',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: '#E6A741',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 12 : 14,
      height: isSmall ? 56 : 60,
    },
    headerTitle: {
      color: '#FFF',
      fontSize: isSmall ? 18 : 20,
      fontWeight: '700',
      fontFamily: 'Inter',
    },
    searchContainer: {
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 10 : 12,
      backgroundColor: '#3A3A3A',
    },
    searchInput: {
      backgroundColor: '#4A4A4A',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: isSmall ? 8 : 10,
      color: '#FFF',
      fontSize: isSmall ? 14 : 16,
    },
    sectionTitle: {
      color: '#999',
      fontSize: isSmall ? 12 : 14,
      fontWeight: '600',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: 12,
    },
    listContent: {
      paddingBottom: 20,
    },
    userItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 10 : 12,
      borderBottomWidth: 0.5,
      borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    avatar: {
      width: isSmall ? 48 : 52,
      height: isSmall ? 48 : 52,
      borderRadius: isSmall ? 24 : 26,
      marginRight: isSmall ? 10 : 12,
    },
    userContent: {
      flex: 1,
    },
    userName: {
      color: '#FFF',
      fontSize: isSmall ? 14 : 16,
      fontWeight: '500',
      fontFamily: 'Inter',
    },
  });
};

export default FindUsers;
