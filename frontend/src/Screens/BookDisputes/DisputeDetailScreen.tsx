import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Paperclip, Send, AlertTriangle } from 'lucide-react-native';
import { useImagePickerNative } from '../../hooks/useImagePickerNative';
import {
  getDisputeById,
  sendDisputeMessage,
  DisputeDetail,
  DisputeMessage,
  DISPUTE_REASON_LABELS,
} from '../../services/disputeService';
import { API_SERVER_URL } from '../../config/api';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  open:        { label: 'Open',        color: '#F3BD55', bg: 'rgba(243,189,85,0.15)' },
  in_progress: { label: 'In Progress', color: '#64B5F6', bg: 'rgba(100,181,246,0.15)' },
  resolved:    { label: 'Resolved',    color: '#81C784', bg: 'rgba(129,199,132,0.15)' },
  dismissed:   { label: 'Dismissed',   color: '#9E9E9E', bg: 'rgba(158,158,158,0.15)' },
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

interface Props {
  navigation: any;
  route: { params: { disputeId: string } };
}

export default function DisputeDetailScreen({ navigation, route }: Props) {
  const { disputeId } = route.params;

  const [dispute, setDispute] = useState<DisputeDetail | null>(null);
  const [messages, setMessages] = useState<DisputeMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [messageText, setMessageText] = useState('');
  const [attachment, setAttachment] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [sending, setSending] = useState(false);

  const { pickImage } = useImagePickerNative();
  const flatListRef = useRef<FlatList>(null);

  const load = useCallback(async () => {
    try {
      const data = await getDisputeById(disputeId);
      setDispute(data.dispute);
      setMessages(data.messages);
    } catch (e: any) {
      setError(e.message || 'Failed to load dispute');
    }
  }, [disputeId]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  const handlePickAttachment = async () => {
    const result = await pickImage();
    if (!result) return;
    // Always use a fixed filename — content:// URIs have no extension
    setAttachment({
      uri: result.uri,
      name: 'attachment.jpg',
      type: 'image/jpeg',
    });
  };

  const handleSend = async () => {
    if (!messageText.trim() && !attachment) return;
    if (!dispute) return;

    const isClosed = dispute.status === 'resolved' || dispute.status === 'dismissed';
    if (isClosed) return;

    setSending(true);
    try {
      const msg = await sendDisputeMessage(disputeId, messageText.trim(), attachment);
      setMessages(prev => [...prev, msg]);
      setMessageText('');
      setAttachment(null);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({ item }: { item: DisputeMessage }) => {
    const isAdmin = item.sender_type === 'admin';
    const isImage = item.attachment_url && /\.(jpg|jpeg|png|gif)$/i.test(item.attachment_url);

    return (
      <View style={[styles.msgRow, isAdmin ? styles.msgRowAdmin : styles.msgRowUser]}>
        <View style={[styles.bubble, isAdmin ? styles.bubbleAdmin : styles.bubbleUser]}>
          <Text style={styles.senderLabel}>
            {isAdmin ? '⚖️ Admin' : (item.sender_name || 'You')}
          </Text>
          {item.message ? (
            <Text style={[styles.msgText, isAdmin && styles.msgTextAdmin]}>{item.message}</Text>
          ) : null}
          {item.attachment_url && (
            <View style={styles.attachmentContainer}>
              {isImage ? (
                <TouchableOpacity
                  onPress={() => {
                    const url = `${API_SERVER_URL}${item.attachment_url}`;
                    Linking.openURL(url);
                  }}
                >
                  <Image
                    source={{ uri: `${API_SERVER_URL}${item.attachment_url}` }}
                    style={styles.attachmentImage}
                    resizeMode="cover"
                  />
                  <Text style={styles.attachmentHint}>Tap to open</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.fileAttachment}
                  onPress={() => {
                    const url = `${API_SERVER_URL}${item.attachment_url}`;
                    Linking.openURL(url);
                  }}
                >
                  <Text style={styles.fileIcon}>📎</Text>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {item.attachment_name || 'Attachment'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          <Text style={styles.msgTime}>{formatTime(item.created_at)}</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color="#F3BD55" />
          <Text style={styles.loadingText}>Loading dispute…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !dispute) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.backBtnStandalone} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.loadingCenter}>
          <AlertTriangle size={40} color="#FF5252" strokeWidth={1.5} />
          <Text style={styles.errorText}>{error || 'Dispute not found'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusCfg = STATUS_CONFIG[dispute.status] || STATUS_CONFIG.open;
  const isClosed = dispute.status === 'resolved' || dispute.status === 'dismissed';

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>{dispute.book_title}</Text>
          <View style={[styles.badge, { backgroundColor: statusCfg.bg }]}>
            <Text style={[styles.badgeText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Dispute Info Banner */}
      <View style={styles.infoBanner}>
        <Text style={styles.infoReason}>
          <Text style={styles.infoLabel}>Reason: </Text>
          {DISPUTE_REASON_LABELS[dispute.reason]}
        </Text>
        <Text style={styles.infoDescription} numberOfLines={3}>{dispute.description}</Text>
        {dispute.admin_note ? (
          <View style={styles.adminNoteBox}>
            <Text style={styles.adminNoteText}>📌 Admin note: {dispute.admin_note}</Text>
          </View>
        ) : null}
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.message_id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          ListEmptyComponent={
            <View style={styles.emptyMessages}>
              <Text style={styles.emptyMsgText}>
                No messages yet. Send a message to start the conversation with our admin team.
              </Text>
            </View>
          }
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />

        {/* Attachment preview */}
        {attachment && (
          <View style={styles.attachmentPreview}>
            <Image source={{ uri: attachment.uri }} style={styles.attachmentPreviewImage} />
            <Text style={styles.attachmentPreviewName} numberOfLines={1}>{attachment.name}</Text>
            <TouchableOpacity
              style={styles.removeAttachmentBtn}
              onPress={() => setAttachment(null)}
            >
              <Text style={styles.removeAttachmentText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Input bar */}
        {isClosed ? (
          <View style={styles.closedBar}>
            <Text style={styles.closedText}>
              This dispute has been {dispute.status}. No further messages can be sent.
            </Text>
          </View>
        ) : (
          <View style={styles.inputBar}>
            <TouchableOpacity
              style={styles.attachBtn}
              onPress={handlePickAttachment}
            >
              <Paperclip size={20} color="#9E9E9E" strokeWidth={2} />
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              placeholder="Type a message…"
              placeholderTextColor="#6B6B6B"
              multiline
              value={messageText}
              onChangeText={setMessageText}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                (!messageText.trim() && !attachment) && styles.sendBtnDisabled,
              ]}
              onPress={handleSend}
              disabled={sending || (!messageText.trim() && !attachment)}
            >
              {sending ? (
                <ActivityIndicator size="small" color="#272828" />
              ) : (
                <Send size={18} color="#272828" strokeWidth={2.5} />
              )}
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#272828',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#272828',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnStandalone: {
    margin: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#272828',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FDFCF7',
    textAlign: 'center',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  infoBanner: {
    backgroundColor: '#272828',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
  },
  infoLabel: {
    fontWeight: '700',
    color: '#FDFCF7',
  },
  infoReason: {
    fontSize: 13,
    color: '#9E9E9E',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 13,
    color: '#FDFCF7',
    lineHeight: 18,
  },
  adminNoteBox: {
    marginTop: 8,
    padding: 8,
    backgroundColor: 'rgba(243,189,85,0.08)',
    borderLeftWidth: 3,
    borderLeftColor: '#F3BD55',
    borderRadius: 4,
  },
  adminNoteText: {
    fontSize: 12,
    color: '#F3BD55',
    fontStyle: 'italic',
  },
  messageList: {
    padding: 16,
    paddingBottom: 8,
  },
  msgRow: {
    marginBottom: 12,
  },
  msgRowUser: {
    alignItems: 'flex-start',
  },
  msgRowAdmin: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 16,
    padding: 12,
  },
  bubbleUser: {
    backgroundColor: '#272828',
    borderBottomLeftRadius: 4,
  },
  bubbleAdmin: {
    backgroundColor: '#4A3F00',
    borderBottomRightRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(243,189,85,0.3)',
  },
  senderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F3BD55',
    marginBottom: 4,
  },
  msgText: {
    fontSize: 14,
    color: '#FDFCF7',
    lineHeight: 20,
  },
  msgTextAdmin: {
    color: '#FDFCF7',
  },
  msgTime: {
    fontSize: 10,
    color: '#6B6B6B',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  attachmentContainer: {
    marginTop: 8,
  },
  attachmentImage: {
    width: 180,
    height: 130,
    borderRadius: 10,
  },
  attachmentHint: {
    fontSize: 10,
    color: '#9E9E9E',
    marginTop: 2,
    textAlign: 'center',
  },
  fileAttachment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    padding: 8,
    borderRadius: 8,
  },
  fileIcon: {
    fontSize: 18,
  },
  fileName: {
    fontSize: 13,
    color: '#FDFCF7',
    flex: 1,
  },
  emptyMessages: {
    padding: 32,
    alignItems: 'center',
  },
  emptyMsgText: {
    fontSize: 14,
    color: '#6B6B6B',
    textAlign: 'center',
    lineHeight: 20,
  },
  attachmentPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#272828',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#3A3A3A',
  },
  attachmentPreviewImage: {
    width: 40,
    height: 40,
    borderRadius: 6,
  },
  attachmentPreviewName: {
    flex: 1,
    fontSize: 13,
    color: '#FDFCF7',
  },
  removeAttachmentBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4A4A4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeAttachmentText: {
    fontSize: 12,
    color: '#FDFCF7',
    fontWeight: '700',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: '#272828',
    borderTopWidth: 1,
    borderTopColor: '#3A3A3A',
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
  },
  attachBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3A3A3A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  input: {
    flex: 1,
    backgroundColor: '#3A3A3A',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    color: '#FDFCF7',
    maxHeight: 120,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3BD55',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  sendBtnDisabled: {
    opacity: 0.4,
  },
  closedBar: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#272828',
    borderTopWidth: 1,
    borderTopColor: '#3A3A3A',
  },
  closedText: {
    fontSize: 13,
    color: '#9E9E9E',
    textAlign: 'center',
  },
  loadingCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#9E9E9E',
  },
  errorText: {
    fontSize: 15,
    color: '#FF5252',
    textAlign: 'center',
  },
});
