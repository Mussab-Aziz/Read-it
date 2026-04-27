import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Modal,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import {
  getSessionParticipants,
  updateParticipantLocation,
  CoReadingParticipant,
} from '../../services/coReadingService';
import bookReaderService from '../../services/bookReaderService';
import { sanitizeContent } from '../../utils/htmlSanitizer';

const { width } = Dimensions.get('window');

interface Chapter {
  chapter_number: number;
  title: string;
  id?: string;
}

interface ActiveCoReadingSessionProps {
  navigation: any;
  route: any;
}

const ActiveCoReadingSession: React.FC<ActiveCoReadingSessionProps> = ({ navigation, route }) => {
  const { sessionId, sessionName, book } = route.params || {};

  const [fontSize, setFontSize] = useState(16);
  const [showChapterMenu, setShowChapterMenu] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [currentChapter, setCurrentChapter] = useState(1);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterContent, setChapterContent] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [contentLoading, setContentLoading] = useState(true);
  const [chapterLoading, setChapterLoading] = useState(false);
  const [participants, setParticipants] = useState<CoReadingParticipant[]>([]);
  const [participantsLoading, setParticipantsLoading] = useState(true);

  // ─── Load Book Content ─────────────────────────────────────────────

  useEffect(() => {
    if (book?.book_id) {
      initBook();
    } else {
      setChapterContent('Book content not available. The session may be missing book information.');
      setContentLoading(false);
    }
  }, [book?.book_id]);

  const initBook = async () => {
    try {
      setContentLoading(true);
      const chapterList = await bookReaderService.getBookChapters(book.book_id);
      setChapters(chapterList);
      if (chapterList.length > 0) {
        await loadChapter(1);
      } else {
        setChapterContent('No chapters found in this book.');
        setContentLoading(false);
      }
    } catch (error) {
      console.error('Error initializing co-reading book:', error);
      setChapterContent('Failed to load book content. Please go back and try again.');
      setContentLoading(false);
    }
  };

  const loadChapter = async (chapterNumber: number) => {
    try {
      setChapterLoading(true);
      const content = await bookReaderService.getChapterContent(book.book_id, chapterNumber);
      const clean = sanitizeContent(content.content || '');
      setChapterContent(clean);
      setChapterTitle(content.title || `Chapter ${chapterNumber}`);
      setCurrentChapter(chapterNumber);

      // Sync location with other participants
      if (sessionId) {
        updateParticipantLocation(sessionId, {
          current_chapter: chapterNumber,
          current_page: 1,
        }).catch(() => {});
      }
    } catch (error) {
      console.error(`Error loading chapter ${chapterNumber}:`, error);
      Alert.alert('Error', `Failed to load chapter ${chapterNumber}`);
    } finally {
      setChapterLoading(false);
      setContentLoading(false);
    }
  };

  // ─── Participants Polling ──────────────────────────────────────────

  useEffect(() => {
    if (sessionId) {
      loadParticipants();
      const interval = setInterval(loadParticipants, 5000);
      return () => clearInterval(interval);
    }
  }, [sessionId]);

  const loadParticipants = async () => {
    if (!sessionId) return;
    try {
      const data = await getSessionParticipants(sessionId);
      setParticipants(data);
    } catch (error) {
      console.error('Error loading participants:', error);
    } finally {
      setParticipantsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Icon name="chevron-left" size={26} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.sessionName} numberOfLines={1}>{sessionName || 'Co-Reading'}</Text>
          <Text style={styles.bookTitle} numberOfLines={1}>
            {book?.title || 'Book Title'}
          </Text>
        </View>

        <TouchableOpacity onPress={() => setShowParticipants(true)} style={styles.headerBtn}>
          <View style={styles.participantsBadge}>
            <Icon name="account-multiple" size={22} color={colors.text.dark} />
            <View style={styles.participantCount}>
              <Text style={styles.participantCountText}>{participants.length}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Co-Readers Status Bar */}
      {participantsLoading ? (
        <View style={styles.loadingBar}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : (
        <View style={styles.coReadersBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {participants.map((reader) => (
              <View key={reader.participant_id} style={styles.readerCard}>
                <View style={[styles.readerAvatar, !reader.is_online && styles.readerOffline]}>
                  <Icon name="account-circle" size={32} color={colors.primary} />
                  {reader.is_online && <View style={styles.onlineIndicator} />}
                </View>
                <Text style={styles.readerName} numberOfLines={1}>{reader.user_name || 'User'}</Text>
                <Text style={styles.readerStatus}>Ch {reader.current_chapter}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Reading Controls */}
      <View style={styles.controlsBar}>
        <TouchableOpacity style={styles.controlBtn} onPress={() => setShowChapterMenu(true)}>
          <Icon name="format-list-bulleted" size={20} color={colors.text.primary} />
          <Text style={styles.controlText}>Chapters</Text>
        </TouchableOpacity>

        <View style={styles.fontSizeControl}>
          <TouchableOpacity style={styles.fontBtn} onPress={() => setFontSize(Math.max(12, fontSize - 2))}>
            <Icon name="format-font-size-decrease" size={20} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.fontSizeText}>{fontSize}px</Text>
          <TouchableOpacity style={styles.fontBtn} onPress={() => setFontSize(Math.min(28, fontSize + 2))}>
            <Icon name="format-font-size-increase" size={20} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.controlBtn}>
          <Icon name="comment-text-outline" size={20} color={colors.text.primary} />
          <Text style={styles.controlText}>Notes</Text>
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      {contentLoading || chapterLoading ? (
        <View style={styles.contentLoadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.contentLoadingText}>
            {contentLoading ? 'Loading book...' : `Loading chapter ${currentChapter}...`}
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {chapterTitle ? (
            <Text style={[styles.chapterHeading, { fontSize: fontSize + 6 }]}>{chapterTitle}</Text>
          ) : null}
          <Text style={[styles.contentText, { fontSize }]}>{chapterContent}</Text>
        </ScrollView>
      )}

      {/* Fixed Bottom Navigation */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.navButton, currentChapter <= 1 && styles.navButtonDisabled]}
          onPress={() => loadChapter(currentChapter - 1)}
          disabled={currentChapter <= 1}
        >
          <Icon name="chevron-left" size={24} color={currentChapter <= 1 ? colors.text.tertiary : colors.primary} />
          <Text style={[styles.navText, currentChapter <= 1 && styles.navTextDisabled]}>Previous</Text>
        </TouchableOpacity>

        <Text style={styles.pageIndicator}>
          {chapters.length > 0 ? `Ch ${currentChapter} of ${chapters.length}` : `Ch ${currentChapter}`}
        </Text>

        <TouchableOpacity
          style={[styles.navButton, currentChapter >= chapters.length && styles.navButtonDisabled]}
          onPress={() => loadChapter(currentChapter + 1)}
          disabled={currentChapter >= chapters.length}
        >
          <Text style={[styles.navText, currentChapter >= chapters.length && styles.navTextDisabled]}>Next</Text>
          <Icon name="chevron-right" size={24} color={currentChapter >= chapters.length ? colors.text.tertiary : colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Chapter Menu Modal */}
      <Modal visible={showChapterMenu} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chapters</Text>
              <TouchableOpacity onPress={() => setShowChapterMenu(false)}>
                <Icon name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            {chapters.length === 0 ? (
              <View style={styles.emptyChapters}>
                <Text style={styles.emptyChaptersText}>No chapters available</Text>
              </View>
            ) : (
              <FlatList
                data={chapters}
                keyExtractor={(item) => item.chapter_number.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.chapterItem, item.chapter_number === currentChapter && styles.chapterItemActive]}
                    onPress={() => {
                      setShowChapterMenu(false);
                      loadChapter(item.chapter_number);
                    }}
                  >
                    <Text style={[styles.chapterNumber, item.chapter_number === currentChapter && styles.chapterNumberActive]}>
                      {item.chapter_number}
                    </Text>
                    <Text style={[styles.chapterTitleText, item.chapter_number === currentChapter && styles.chapterTitleActive]}>
                      {item.title}
                    </Text>
                    {item.chapter_number === currentChapter && (
                      <Icon name="check-circle" size={20} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* Participants Modal */}
      <Modal visible={showParticipants} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Participants</Text>
              <TouchableOpacity onPress={() => setShowParticipants(false)}>
                <Icon name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={participants}
              keyExtractor={(item) => item.participant_id}
              renderItem={({ item }) => (
                <View style={styles.participantItem}>
                  <View style={styles.participantLeft}>
                    <View style={[styles.participantAvatar, !item.is_online && styles.readerOffline]}>
                      <Icon name="account-circle" size={40} color={colors.primary} />
                      {item.is_online && <View style={styles.onlineIndicator} />}
                    </View>
                    <View style={styles.participantInfo}>
                      <Text style={styles.participantName}>{item.user_name || 'User'}</Text>
                      <Text style={styles.participantLocation}>
                        Chapter {item.current_chapter}, Page {item.current_page}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, !item.is_online && styles.statusBadgeOffline]}>
                    <Text style={[styles.statusText, !item.is_online && styles.statusTextOffline]}>
                      {item.is_online ? 'Online' : 'Offline'}
                    </Text>
                  </View>
                </View>
              )}
            />
          </View>
        </View>
      </Modal>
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
  headerBtn: {
    padding: 4,
    width: 38,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  sessionName: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  bookTitle: {
    color: colors.text.secondary,
    fontSize: 12,
    marginTop: 2,
  },
  participantsBadge: {
    position: 'relative',
  },
  participantCount: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  participantCountText: {
    color: colors.text.dark,
    fontSize: 11,
    fontWeight: '700',
  },
  coReadersBar: {
    backgroundColor: colors.background.secondary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },  loadingBar: {
    backgroundColor: colors.background.secondary,
    paddingVertical: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },  readerCard: {
    alignItems: 'center',
    marginRight: 16,
    width: 70,
  },
  readerAvatar: {
    position: 'relative',
    marginBottom: 6,
  },
  readerOffline: {
    opacity: 0.5,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.status.success,
    borderWidth: 2,
    borderColor: colors.background.secondary,
  },
  readerName: {
    color: colors.text.primary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  readerStatus: {
    color: colors.text.tertiary,
    fontSize: 10,
    marginTop: 2,
  },
  controlsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: `${colors.primary}15`,
  },
  controlText: {
    color: colors.text.primary,
    fontSize: 13,
    marginLeft: 6,
    fontWeight: '500',
  },
  fontSizeControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.primary}15`,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  fontBtn: {
    padding: 4,
  },
  fontSizeText: {
    color: colors.text.primary,
    fontSize: 13,
    fontWeight: '600',
    marginHorizontal: 8,
    minWidth: 38,
    textAlign: 'center',
  },
  contentLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  contentLoadingText: {
    color: colors.text.secondary,
    fontSize: 15,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 30,
  },
  chapterHeading: {
    color: colors.primary,
    fontWeight: '700',
    marginBottom: 20,
    lineHeight: 36,
  },
  contentText: {
    color: colors.text.primary,
    lineHeight: 28,
    marginBottom: 30,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: `${colors.primary}20`,
    borderRadius: 8,
  },
  navButtonDisabled: {
    backgroundColor: 'transparent',
    opacity: 0.4,
  },
  navText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 4,
  },
  navTextDisabled: {
    color: colors.text.tertiary,
  },
  pageIndicator: {
    color: colors.text.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  modalTitle: {
    color: colors.text.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  chapterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: `${colors.border.primary}50`,
  },
  chapterItemActive: {
    backgroundColor: `${colors.primary}15`,
  },
  chapterNumber: {
    color: colors.text.tertiary,
    fontSize: 18,
    fontWeight: '700',
    width: 40,
  },
  chapterNumberActive: {
    color: colors.primary,
  },
  chapterTitleText: {
    flex: 1,
    color: colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  emptyChapters: {
    padding: 40,
    alignItems: 'center',
  },
  emptyChaptersText: {
    color: colors.text.tertiary,
    fontSize: 15,
  },
  chapterTitleActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  participantItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: `${colors.border.primary}50`,
  },
  participantLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  participantAvatar: {
    position: 'relative',
  },
  participantInfo: {
    marginLeft: 14,
    flex: 1,
  },
  participantName: {
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  participantLocation: {
    color: colors.text.tertiary,
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: `${colors.status.success}20`,
    borderRadius: 12,
  },
  statusBadgeOffline: {
    backgroundColor: `${colors.text.tertiary}20`,
  },
  statusText: {
    color: colors.status.success,
    fontSize: 12,
    fontWeight: '600',
  },
  statusTextOffline: {
    color: colors.text.tertiary,
  },
});

export default ActiveCoReadingSession;
