import React, { useState, useRef, useEffect } from 'react';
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
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface ChatMessage {
  id: string;
  text: string;
  time: string;
  isSent: boolean;
  isRead?: boolean;
}

interface ChatScreenProps {
  onBack: () => void;
  contactName: string;
  contactAvatar: string;
  lastSeen: string;
  onMenu: () => void;
}

const ChatScreen: React.FC<ChatScreenProps> = ({
  onBack,
  contactName = 'Jacob Jones',
  contactAvatar = 'https://i.pravatar.cc/150?img=12',
  lastSeen = 'Last seen 5 Minutes ago',
  onMenu,
}) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      text: 'Good morning, thank you for having me. My name is Sarah and I have a background in marketing with a focus on digital strategies.',
      time: '5:45 PM',
      isSent: false,
    },
    {
      id: '2',
      text: 'Good morning, thank you for having me. My name is Sarah and I have a background in marketing with a focus on digital strategies.',
      time: '5:45 PM',
      isSent: true,
      isRead: true,
    },
  ]);

  const { width } = useWindowDimensions();
  const flatListRef = useRef<FlatList>(null);
  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;

  const handleSend = () => {
    if (message.trim()) {
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        text: message,
        time: new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
        isSent: true,
        isRead: false,
      };
      setMessages([...messages, newMessage]);
      setMessage('');
      
      // Scroll to bottom after sending
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const renderDateSeparator = () => (
    <View style={styles.dateSeparator}>
      <Text style={styles.dateText}>November 11</Text>
    </View>
  );

  const renderMessage = ({ item, index }: { item: ChatMessage; index: number }) => {
    const showDateSeparator = index === 0;
    
    return (
      <>
        {showDateSeparator && renderDateSeparator()}
        <View
          style={[
            styles.messageContainer,
            item.isSent ? styles.sentContainer : styles.receivedContainer,
          ]}
        >
          <View
            style={[
              styles.messageBubble,
              item.isSent ? styles.sentBubble : styles.receivedBubble,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                item.isSent ? styles.sentText : styles.receivedText,
              ]}
            >
              {item.text}
            </Text>
          </View>
          <View style={[styles.timeContainer, item.isSent && styles.sentTimeContainer]}>
            <Text style={styles.timeText}>{item.time}</Text>
            {item.isSent && item.isRead && (
              <Ionicons
                name="checkmark-done"
                size={isSmallScreen ? 14 : 16}
                color="#9C9C9C"
                style={styles.checkIcon}
              />
            )}
          </View>
        </View>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Ionicons
              name="chevron-back"
              size={isSmallScreen ? 24 : 28}
              color="#FFF"
            />
          </TouchableOpacity>

          <Image source={{ uri: contactAvatar }} style={styles.avatar} />

          <View style={styles.headerInfo}>
            <Text style={styles.contactName}>{contactName}</Text>
            <Text style={styles.lastSeen}>{lastSeen}</Text>
          </View>

          <TouchableOpacity onPress={onMenu} style={styles.menuButton}>
            <Ionicons
              name="ellipsis-vertical"
              size={isSmallScreen ? 20 : 24}
              color="#FFF"
            />
          </TouchableOpacity>
        </View>

        {/* Messages List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        />

        {/* Input Bar */}
        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons
              name="happy-outline"
              size={isSmallScreen ? 22 : 24}
              color="#9C9C9C"
            />
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Type your message"
            placeholderTextColor="#9C9C9C"
            value={message}
            onChangeText={setMessage}
            multiline
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />

          <TouchableOpacity style={styles.iconButton}>
            <Ionicons
              name="mic-outline"
              size={isSmallScreen ? 22 : 24}
              color="#9C9C9C"
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconButton}>
            <Ionicons
              name="attach-outline"
              size={isSmallScreen ? 22 : 24}
              color="#9C9C9C"
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
      backgroundColor: '#E6A741',
      paddingHorizontal: isSmall ? 8 : 12,
      paddingVertical: isSmall ? 8 : 10,
      height: isSmall ? 64 : 70,
    },
    backButton: {
      padding: 4,
      marginRight: isSmall ? 4 : 8,
    },
    avatar: {
      width: isSmall ? 44 : 48,
      height: isSmall ? 44 : 48,
      borderRadius: isSmall ? 22 : 24,
      marginRight: isSmall ? 8 : 12,
    },
    headerInfo: {
      flex: 1,
    },
    contactName: {
      color: '#FFF',
      fontSize: isSmall ? 16 : 18,
      fontWeight: '600',
      fontFamily: 'Inter',
      marginBottom: 2,
    },
    lastSeen: {
      color: 'rgba(255, 255, 255, 0.8)',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '400',
      fontFamily: 'Inter',
    },
    menuButton: {
      padding: 4,
      marginLeft: 8,
    },
    messagesContent: {
      paddingHorizontal: isSmall ? 12 : 16,
      paddingTop: isSmall ? 16 : 20,
      paddingBottom: isSmall ? 16 : 20,
    },
    dateSeparator: {
      alignItems: 'center',
      marginVertical: isSmall ? 16 : 20,
    },
    dateText: {
      color: '#E0E0E0',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '500',
      fontFamily: 'Inter',
    },
    messageContainer: {
      marginBottom: isSmall ? 12 : 16,
      maxWidth: '80%',
    },
    receivedContainer: {
      alignSelf: 'flex-start',
    },
    sentContainer: {
      alignSelf: 'flex-end',
    },
    messageBubble: {
      paddingHorizontal: isSmall ? 14 : 16,
      paddingVertical: isSmall ? 10 : 12,
      borderRadius: 16,
      marginBottom: 4,
    },
    receivedBubble: {
      backgroundColor: '#FFF',
      borderTopLeftRadius: 4,
    },
    sentBubble: {
      backgroundColor: '#C5CAE9',
      borderTopRightRadius: 4,
    },
    messageText: {
      fontSize: isSmall ? 13 : 14,
      lineHeight: isSmall ? 19 : 21,
      fontFamily: 'Inter',
    },
    receivedText: {
      color: '#000',
    },
    sentText: {
      color: '#000',
    },
    timeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 4,
    },
    sentTimeContainer: {
      justifyContent: 'flex-end',
    },
    timeText: {
      color: '#9C9C9C',
      fontSize: isSmall ? 10 : 11,
      fontWeight: '400',
      fontFamily: 'Inter',
    },
    checkIcon: {
      marginLeft: 4,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#FFF',
      paddingHorizontal: isSmall ? 10 : 12,
      paddingVertical: isSmall ? 8 : 10,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      marginTop: 8,
    },
    iconButton: {
      padding: isSmall ? 6 : 8,
    },
    input: {
      flex: 1,
      fontSize: isSmall ? 14 : 15,
      color: '#000',
      fontFamily: 'Inter',
      paddingHorizontal: isSmall ? 8 : 12,
      paddingVertical: isSmall ? 6 : 8,
      maxHeight: 100,
    },
  });
};

export default ChatScreen;
