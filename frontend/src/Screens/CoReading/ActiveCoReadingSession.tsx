import React, { useState, useRef, useEffect } from 'react';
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

const { width } = Dimensions.get('window');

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
  const [currentPage, setCurrentPage] = useState(1);
  const [participants, setParticipants] = useState<CoReadingParticipant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      loadParticipants();
      // Set up polling for participant updates every 5 seconds
      const interval = setInterval(loadParticipants, 5000);
      return () => clearInterval(interval);
    }
  }, [sessionId]);

  useEffect(() => {
    // Update location when chapter or page changes
    if (sessionId) {
      updateLocation();
    }
  }, [currentChapter, currentPage]);

  const loadParticipants = async () => {
    if (!sessionId) return;
    
    try {
      const data = await getSessionParticipants(sessionId);
      setParticipants(data);
    } catch (error) {
      console.error('Error loading participants:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateLocation = async () => {
    if (!sessionId) return;
    
    try {
      await updateParticipantLocation(sessionId, {
        current_chapter: currentChapter,
        current_page: currentPage,
      });
    } catch (error) {
      console.error('Error updating location:', error);
    }
  };

  const mockChapters = [
    { id: 1, title: 'Introduction to Co-Reading' },
    { id: 2, title: 'The Benefits of Reading Together' },
    { id: 3, title: 'Effective Communication' },
    { id: 4, title: 'Building Reading Habits' },
    { id: 5, title: 'Collaborative Notes' },
  ];

  const SAMPLE_CONTENT = `Chapter ${currentChapter}: Introduction

The art of reading together brings a unique dimension to the solitary act of reading. When we share our thoughts and experiences with fellow readers, we open ourselves to new perspectives and deeper understanding.

Co-reading allows us to:
• Share insights in real-time
• Discuss different interpretations
• Stay motivated and accountable
• Build stronger connections through shared experiences

Research shows that readers who engage in collaborative reading retain information 40% better than those who read alone. The social aspect creates memorable moments that anchor the content in our minds.

As you progress through this chapter, notice how your co-readers respond to different passages. Their reactions might highlight aspects you hadn't considered, enriching your overall comprehension.`;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Icon name="chevron-left" size={26} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.sessionName}>{sessionName || 'Co-Reading'}</Text>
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
      {loading ? (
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
                <Text style={styles.readerStatus}>
                  Ch {reader.current_chapter}, Pg {reader.current_page}
                </Text>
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
          <TouchableOpacity
            style={styles.fontBtn}
            onPress={() => setFontSize(Math.max(12, fontSize - 2))}
          >
            <Icon name="format-font-size-decrease" size={20} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.fontSizeText}>{fontSize}px</Text>
          <TouchableOpacity
            style={styles.fontBtn}
            onPress={() => setFontSize(Math.min(24, fontSize + 2))}
          >
            <Icon name="format-font-size-increase" size={20} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.controlBtn}>
          <Icon name="comment-text-outline" size={20} color={colors.text.primary} />
          <Text style={styles.controlText}>Notes</Text>
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.contentText, { fontSize }]}>{SAMPLE_CONTENT}</Text>

        {/* Page Navigation */}
        <View style={styles.pageNavigation}>
          <TouchableOpacity
            style={[styles.navButton, currentPage === 1 && styles.navButtonDisabled]}
            onPress={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <Icon name="chevron-left" size={24} color={currentPage === 1 ? colors.text.tertiary : colors.primary} />
            <Text style={[styles.navText, currentPage === 1 && styles.navTextDisabled]}>Previous</Text>
          </TouchableOpacity>

          <Text style={styles.pageIndicator}>Page {currentPage} of 120</Text>

          <TouchableOpacity
            style={styles.navButton}
            onPress={() => setCurrentPage(currentPage + 1)}
          >
            <Text style={styles.navText}>Next</Text>
            <Icon name="chevron-right" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </ScrollView>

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
            <FlatList
              data={mockChapters}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.chapterItem, item.id === currentChapter && styles.chapterItemActive]}
                  onPress={() => {
                    setCurrentChapter(item.id);
                    setShowChapterMenu(false);
                  }}
                >
                  <Text style={[styles.chapterNumber, item.id === currentChapter && styles.chapterNumberActive]}>
                    {item.id}
                  </Text>
                  <Text style={[styles.chapterTitle, item.id === currentChapter && styles.chapterTitleActive]}>
                    {item.title}
                  </Text>
                  {item.id === currentChapter && (
                    <Icon name="check-circle" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  contentText: {
    color: colors.text.primary,
    lineHeight: 28,
    marginBottom: 30,
  },
  pageNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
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
  chapterTitle: {
    flex: 1,
    color: colors.text.primary,
    fontSize: 15,
    fontWeight: '500',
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
