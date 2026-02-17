import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  useWindowDimensions,
  Image,
  FlatList,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface Message {
  id: string;
  name: string;
  message: string;
  time: string;
  avatar: string;
  unreadCount?: number;
  isRead?: boolean;
}

interface MessagesProps {
  onOpenMenu: () => void;
  onSearch: () => void;
  onMessagePress: (messageId: string) => void;
  onNewMessage: () => void;
}

const Messages: React.FC<MessagesProps> = ({
  onOpenMenu,
  onSearch,
  onMessagePress,
  onNewMessage,
}) => {
  const { width } = useWindowDimensions();
  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;

  const messages: Message[] = [
    {
      id: '1',
      name: 'Jacob Jones',
      message: 'Get ready to rock and roll with us! We...',
      time: '2:30 PM',
      avatar: 'https://i.pravatar.cc/150?img=12',
      unreadCount: 1,
    },
    {
      id: '2',
      name: 'Robert Fox',
      message: 'About what we spoke the other time ...',
      time: '2:30 PM',
      avatar: 'https://i.pravatar.cc/150?img=13',
      unreadCount: 1,
    },
    {
      id: '3',
      name: 'Guy Hawkins',
      message: 'Just checking up on you',
      time: '2:30 PM',
      avatar: 'https://i.pravatar.cc/150?img=33',
      unreadCount: 1,
    },
    {
      id: '4',
      name: 'Leslie Alexander',
      message: 'How are okay in doing this morning?',
      time: '2:30 PM',
      avatar: 'https://i.pravatar.cc/150?img=45',
      unreadCount: 1,
    },
    {
      id: '5',
      name: 'Jacob Jones',
      message: 'Are you okay in this difficult times',
      time: '2:30 PM',
      avatar: 'https://i.pravatar.cc/150?img=11',
      isRead: true,
    },
    {
      id: '6',
      name: 'Albert Flores',
      message: 'Hi',
      time: '2:30 PM',
      avatar: 'https://i.pravatar.cc/150?img=22',
      isRead: true,
    },
    {
      id: '7',
      name: 'Ronald Richards',
      message: 'The date was wonderful!',
      time: 'Sat',
      avatar: 'https://i.pravatar.cc/150?img=27',
    },
    {
      id: '8',
      name: 'Darlene Robertson',
      message: 'I just got employed in my dream job',
      time: 'Sat',
      avatar: 'https://i.pravatar.cc/150?img=47',
    },
    {
      id: '9',
      name: 'Theresa Webb',
      message: 'I am sad',
      time: 'Sat',
      avatar: 'https://i.pravatar.cc/150?img=20',
    },
    {
      id: '10',
      name: 'Dianne Russell',
      message: 'Reminder of our meeting has been sent to...',
      time: 'Sat',
      avatar: 'https://i.pravatar.cc/150?img=44',
    },
    {
      id: '11',
      name: 'Ralph Edwards',
      message: 'I am hungry',
      time: 'Sat',
      avatar: 'https://i.pravatar.cc/150?img=59',
    },
    {
      id: '12',
      name: 'Jacob Jones',
      message: 'Are you okay in this difficult times',
      time: 'Sat',
      avatar: 'https://i.pravatar.cc/150?img=68',
    },
  ];

  const renderMessageItem = ({ item }: { item: Message }) => (
    <TouchableOpacity
      style={styles.messageItem}
      onPress={() => onMessagePress(item.id)}
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.avatar }} style={styles.avatar} />

      <View style={styles.messageContent}>
        <View style={styles.messageHeader}>
          <Text style={styles.name}>{item.name}</Text>
          {item.isRead && (
            <Ionicons
              name="checkmark-done"
              size={isSmallScreen ? 14 : 16}
              color="#F3BD55"
              style={styles.readIcon}
            />
          )}
          <Text style={styles.time}>{item.time}</Text>
        </View>
        <Text style={styles.messageText} numberOfLines={1}>
          {item.message}
        </Text>
      </View>

      {item.unreadCount && item.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{item.unreadCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onOpenMenu} style={styles.menuButton}>
          <Ionicons name="menu" size={isSmallScreen ? 24 : 28} color="#FFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Messages</Text>

        <TouchableOpacity onPress={onSearch} style={styles.searchButton}>
          <Ionicons name="search" size={isSmallScreen ? 24 : 28} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <FlatList
        data={messages}
        renderItem={renderMessageItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={onNewMessage}>
        <Ionicons
          name="chatbubbles"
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
    menuButton: {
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
