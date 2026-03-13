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
import { MessageSquarePlus, Search, CheckCheck } from 'lucide-react-native';
import { messageService, Conversation } from '../../services/messageService';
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
  const [loading, setLoading] = useState(true);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const data = await messageService.getConversations();
      setConversations(data);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadConversations();
    }, [])
  );

  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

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
        <View style={styles.headerSpacer} />

        <Text style={styles.headerTitle}>Messages</Text>

        <TouchableOpacity style={styles.searchButton}>
          <Search size={isSmallScreen ? 24 : 28} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      {loading ? (
        <ActivityIndicator size="large" color="#F3BD55" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderMessageItem}
          keyExtractor={(item) => item.conversation_id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={{ color: '#E0E0E0', textAlign: 'center', marginTop: 50 }}>
              No messages yet
            </Text>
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
    headerSpacer: {
      padding: 4,
      width: isSmall ? 36 : 40,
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
