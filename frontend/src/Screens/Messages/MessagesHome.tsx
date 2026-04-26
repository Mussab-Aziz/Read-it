import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  useWindowDimensions,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageSquarePlus, Search, CheckCheck, X, ChevronLeft } from 'lucide-react-native';
import { messageService, Conversation, MessageRequest } from '../../services/messageService';
import { useFocusEffect } from '@react-navigation/native';

interface Message {
  id: string;
  name: string;
  message: string;
  time: string;
  avatar: string;
  unreadCount?: number;
  isRead?: boolean;
}

const Messages: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messageRequests, setMessageRequests] = useState<MessageRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const conversationsData = await messageService.getConversations();
      setConversations(conversationsData);
      
      // Try to load message requests, but don't fail if it errors
      try {
        const requestsData = await messageService.getMessageRequests();
        setMessageRequests(requestsData);
      } catch (reqError) {
        console.warn('Warning: Could not load message requests:', reqError);
        setMessageRequests([]);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const handleAcceptRequest = async (requestId: string, conversationId: string, senderId: string, senderName: string, senderAvatar: string) => {
    try {
      await messageService.acceptMessageRequest(requestId);
      setMessageRequests(messageRequests.filter(req => req.request_id !== requestId));
      // Navigate to the chat
      navigation?.navigate('ChatScreen', {
        conversationId,
        contactId: senderId,
        contactName: senderName,
        contactAvatar: senderAvatar || 'https://i.pravatar.cc/150',
        lastSeen: 'Last seen recently',
      });
    } catch (error) {
      console.error('Error accepting message request:', error);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      await messageService.rejectMessageRequest(requestId);
      setMessageRequests(messageRequests.filter(req => req.request_id !== requestId));
    } catch (error) {
      console.error('Error rejecting message request:', error);
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessageRequestItem = ({ item }: { item: MessageRequest }) => (
    <View style={styles.messageRequestItem}>
      <Image 
        source={{ uri: item.sender_avatar || 'https://i.pravatar.cc/150' }} 
        style={styles.requestAvatar} 
      />
      <View style={styles.requestContent}>
        <Text style={styles.requestName}>{item.sender_name}</Text>
        <Text style={styles.requestMessage} numberOfLines={1}>{item.first_message || 'Sent you a message'}</Text>
      </View>
      <View style={styles.requestButtons}>
        <TouchableOpacity 
          style={styles.acceptBtn}
          onPress={() => handleAcceptRequest(item.request_id, item.conversation_id, item.sender_id, item.sender_name, item.sender_avatar)}
        >
          <CheckCheck size={18} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.rejectBtn}
          onPress={() => handleRejectRequest(item.request_id)}
        >
          <X size={18} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderMessageItem = ({ item }: { item: Conversation }) => (
    <TouchableOpacity
      style={styles.messageItem}
      onPress={() =>
        navigation?.navigate('ChatScreen', {
          conversationId: item.conversation_id,
          contactId: item.participant_id,
          contactName: item.participant_name,
          contactAvatar: item.participant_avatar || 'https://i.pravatar.cc/150',
          lastSeen: 'Last seen recently',
        })
      }
      activeOpacity={0.7}
    >
      <Image 
        source={{ uri: item.participant_avatar || 'https://i.pravatar.cc/150' }} 
        style={styles.avatar} 
      />

      <View style={styles.messageContent}>
        <View style={styles.messageHeader}>
          <Text style={styles.name}>{item.participant_name}</Text>
          <Text style={styles.time}>{formatTime(item.last_message_time)}</Text>
        </View>
        <Text style={styles.messageText} numberOfLines={1}>
          {item.last_message || 'Start a conversation'}
        </Text>
      </View>

      {item.unread_count > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{item.unread_count}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
        >
          <ChevronLeft size={isSmallScreen ? 24 : 28} color="#FFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Messages</Text>

        <TouchableOpacity 
          style={styles.searchButton}
          onPress={() => setShowSearch(!showSearch)}
        >
          <Search size={isSmallScreen ? 24 : 28} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      {showSearch && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search conversations..."
            placeholderTextColor="#9C9C9C"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </View>
      )}

      {/* Content */}
      {loading ? (
        <ActivityIndicator size="large" color="#F3BD55" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={conversations.filter(conv => 
            conv.participant_name.toLowerCase().includes(searchQuery.toLowerCase())
          )}
          renderItem={renderMessageItem}
          keyExtractor={(item) => item.conversation_id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            messageRequests.length > 0 ? (
              <>
                <Text style={styles.sectionHeader}>Message Requests</Text>
                <FlatList
                  data={messageRequests}
                  renderItem={renderMessageRequestItem}
                  keyExtractor={(item) => item.request_id}
                  scrollEnabled={false}
                  style={styles.requestsList}
                />
                <Text style={styles.sectionHeader}>Messages</Text>
              </>
            ) : null
          }
          ListEmptyComponent={
            messageRequests.length === 0 ? (
              <Text style={{ color: '#E0E0E0', textAlign: 'center', marginTop: 50 }}>
                No messages yet
              </Text>
            ) : null
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation?.navigate('FindUsers')}
      >
        <MessageSquarePlus
          size={isSmallScreen ? 24 : 28}
          color="#3A3A3A"
        />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;
  const isMedium = width >= 380 && width < 480;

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
    backButton: {
      padding: 4,
      width: isSmall ? 36 : 40,
      alignItems: 'flex-start',
    },
    headerTitle: {
      color: '#FFF',
      fontSize: isSmall ? 18 : 20,
      fontWeight: '700',
      fontFamily: 'Inter',
      flex: 1,
      textAlign: 'center',
    },
    searchButton: {
      padding: 4,
      width: isSmall ? 36 : 40,
      alignItems: 'flex-end',
    },
    searchContainer: {
      backgroundColor: '#2A2A2A',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 8 : 10,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(230, 167, 65, 0.3)',
    },
    searchInput: {
      backgroundColor: '#3A3A3A',
      color: '#FFF',
      fontSize: isSmall ? 14 : 16,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#E6A741',
      fontFamily: 'Inter',
    },
    listContent: {
      paddingBottom: isSmall ? 80 : 90,
    },
    messageItem: {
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
    messageContent: {
      flex: 1,
    },
    messageHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    name: {
      color: '#F3BD55',
      fontSize: isSmall ? 14 : 16,
      fontWeight: '600',
      fontFamily: 'Inter',
      flex: 1,
    },
    readIcon: {
      marginRight: 6,
    },
    time: {
      color: '#E0E0E0',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '400',
      fontFamily: 'Inter',
    },
    messageText: {
      color: '#E0E0E0',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '400',
      fontFamily: 'Inter',
      lineHeight: isSmall ? 18 : 20,
    },
    unreadBadge: {
      backgroundColor: '#F3BD55',
      borderRadius: isSmall ? 10 : 12,
      width: isSmall ? 20 : 24,
      height: isSmall ? 20 : 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 8,
    },
    unreadText: {
      color: '#3A3A3A',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '700',
      fontFamily: 'Inter',
    },
    sectionHeader: {
      color: '#999',
      fontSize: isSmall ? 12 : 14,
      fontWeight: '600',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: 12,
      marginTop: 12,
    },
    requestsList: {
      marginBottom: 12,
    },
    messageRequestItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 10 : 12,
      borderBottomWidth: 0.5,
      borderBottomColor: 'rgba(255, 255, 255, 0.1)',
      backgroundColor: 'rgba(243, 189, 85, 0.05)',
    },
    requestAvatar: {
      width: isSmall ? 44 : 48,
      height: isSmall ? 44 : 48,
      borderRadius: isSmall ? 22 : 24,
      marginRight: isSmall ? 10 : 12,
      borderWidth: 2,
      borderColor: '#F3BD55',
    },
    requestContent: {
      flex: 1,
    },
    requestName: {
      color: '#F3BD55',
      fontSize: isSmall ? 14 : 15,
      fontWeight: '600',
      fontFamily: 'Inter',
      marginBottom: 2,
    },
    requestMessage: {
      color: '#E0E0E0',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '400',
      fontFamily: 'Inter',
    },
    requestButtons: {
      flexDirection: 'row',
      gap: 8,
    },
    acceptBtn: {
      backgroundColor: '#4CAF50',
      borderRadius: 20,
      width: isSmall ? 36 : 40,
      height: isSmall ? 36 : 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    rejectBtn: {
      backgroundColor: '#E74C3C',
      borderRadius: 20,
      width: isSmall ? 36 : 40,
      height: isSmall ? 36 : 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    fab: {
      position: 'absolute',
      bottom: isSmall ? 20 : 24,
      right: isSmall ? 20 : 24,
      backgroundColor: '#F3BD55',
      width: isSmall ? 56 : 60,
      height: isSmall ? 56 : 60,
      borderRadius: isSmall ? 28 : 30,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 6,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: 0.3,
      shadowRadius: 4.5,
    },
  });
};

export default Messages;
