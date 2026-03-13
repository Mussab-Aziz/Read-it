import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  useWindowDimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, MoreVertical, Smile, Mic, Paperclip, CheckCheck, Send } from 'lucide-react-native';
import { messageService } from '../../services/messageService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import jwtDecode from 'jwt-decode';
import base64 from 'react-native-base64';

// Typescript environment fix for React Native globals
declare var global: any;

// Polyfill atob/btoa for jwt-decode on React Native
if (typeof global.atob === 'undefined') {
  global.atob = base64.decode;
}
if (typeof global.btoa === 'undefined') {
  global.btoa = base64.encode;
}

interface ChatMessage {
  id: string;
  text: string;
  time: string;
  isSent: boolean;
  isRead?: boolean;
}

const ChatScreen: React.FC<{ navigation?: any; route?: any }> = ({ navigation, route }) => {
  const contactName = route?.params?.contactName ?? 'Participant';
  const contactAvatar = route?.params?.contactAvatar ?? 'https://i.pravatar.cc/150';
  const lastSeen = route?.params?.lastSeen ?? 'Last seen recently';
  const passedConversationId = route?.params?.conversationId;
  const contactId = route?.params?.contactId;
  
  const [conversationId, setConversationId] = useState<string | null>(passedConversationId || null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [myUserId, setMyUserId] = useState<string | null>(null);

  useEffect(() => {
    const initChat = async () => {
      // Get own user id from token
      const token = await AsyncStorage.getItem('token');
      if (token) {
        const decoded: any = jwtDecode(token);
        setMyUserId(decoded.userId);
      }

      // If we don't have conversation_id but we have contactId, fetch/create it
      let activeConvId = passedConversationId;
      if (!activeConvId && contactId) {
        activeConvId = await messageService.startOrGetConversation(contactId);
        setConversationId(activeConvId);
      }

      // Load messages
      if (activeConvId) {
        loadMessages(activeConvId);
      }
    };
    initChat();
  }, [passedConversationId, contactId]);

  const loadMessages = async (convId: string) => {
    try {
      const data = await messageService.getMessages(convId);
      // Map to frontend ChatMessage format
      const mapped = data.map((m: any) => ({
        id: m.message_id,
        text: m.content,
        time: new Date(m.created_at).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
        isSent: m.sender_id === myUserId,
        isRead: m.is_read,
        rawDate: new Date(m.created_at)
      })).sort((a: any, b: any) => a.rawDate - b.rawDate);
      
      setMessages(mapped);
      
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }, 100);
    } catch (e) {
      console.error('Failed to load messages', e);
    }
  };

  const { width } = useWindowDimensions();
  const flatListRef = useRef<FlatList>(null);
  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;

  const handleSend = async () => {
    if (message.trim() && conversationId) {
      const tempMessage = message.trim();
      setMessage('');

      // Optimistic update
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        text: tempMessage,
        time: new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
        isSent: true,
        isRead: false,
      };
      setMessages([...messages, newMessage]);
      
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

      // Async send
      try {
        await messageService.sendMessage(conversationId, tempMessage);
        // Could reload to get actual IDs, but for demo optimistic is fine
      } catch (e) {
        console.error('Failed to send', e);
        // handle fail logic here...
      }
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
              <CheckCheck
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
          <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backButton}>
            <ChevronLeft
              size={isSmallScreen ? 24 : 28}
              color="#FFF"
            />
          </TouchableOpacity>

          <Image source={{ uri: contactAvatar }} style={styles.avatar} />

          <View style={styles.headerInfo}>
            <Text style={styles.contactName}>{contactName}</Text>
            <Text style={styles.lastSeen}>{lastSeen}</Text>
          </View>

          <TouchableOpacity style={styles.menuButton}>
            <MoreVertical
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
            <Smile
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
            <Mic
              size={isSmallScreen ? 22 : 24}
              color="#9C9C9C"
            />
          </TouchableOpacity>

          {message.trim().length > 0 ? (
            <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
              <Send size={isSmallScreen ? 20 : 22} color="#FFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.iconButton}>
              <Paperclip
                size={isSmallScreen ? 22 : 24}
                color="#9C9C9C"
              />
            </TouchableOpacity>
          )}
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
    sendButton: {
      padding: isSmall ? 6 : 8,
      backgroundColor: '#E6A741',
      borderRadius: 20,
      marginLeft: 4,
      justifyContent: 'center',
      alignItems: 'center',
      width: isSmall ? 36 : 40,
      height: isSmall ? 36 : 40,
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
