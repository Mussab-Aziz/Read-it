import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme/colors';
import { addFreeBookToLibrary } from '../../services/bookService';
import bookReaderService from '../../services/bookReaderService';
import { sanitizeContent } from '../../utils/htmlSanitizer';
import { recordReadingActivity, notifyBookCompleted } from '../../services/gamificationService';

const { width: _w } = Dimensions.get('window');

interface Chapter {
  chapter_number: number;
  title: string;
  id?: string;
}

interface RouteParams {
  book: {
    book_id: string;
    title: string;
    author_name: string;
    manuscript_url: string;
    cover_image_url?: string;
    pricing_type?: string;
  };
}

export default function BookReaderScreen({ navigation, route }: { navigation: any; route: any }) {
  const params = route.params as RouteParams | undefined;
  
  // Safety check for missing params
  if (!params || !params.book) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={[styles.header, { backgroundColor: colors.background.secondary, borderBottomColor: colors.border.primary }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
            <Icon name="chevron-left" size={26} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.headerBookTitle, { color: colors.text.primary }]}>Book Reader</Text>
          <View style={styles.headerBtn} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.text.primary, fontSize: 16, textAlign: 'center', paddingHorizontal: 20 }}>
            Book information not found. Please select a book from your library.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('ReaderLibrary')}
            style={{ marginTop: 20, backgroundColor: colors.primary, paddingHorizontal: 30, paddingVertical: 12, borderRadius: 8 }}
          >
            <Text style={{ color: colors.text.dark, fontSize: 16, fontWeight: '600' }}>Go to Library</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const { book } = params;
  const [loading, setLoading] = useState(true);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [currentChapter, setCurrentChapter] = useState(1);
  const [chapterContent, setChapterContent] = useState<string>('');
  const [chapterTitle, setChapterTitle] = useState<string>('');
  const [fontSize, setFontSize] = useState(18);
  const [darkMode, setDarkMode] = useState(true);
  const [showChapterMenu, setShowChapterMenu] = useState(false);
  const chapterStartTime = React.useRef<number>(Date.now());
  
  useEffect(() => {
    initializeBook();
    // Automatically add free books to user's library
    if (book.pricing_type === 'free') {
      addFreeBookToLibrary(book.book_id);
    }
  }, []);

  const initializeBook = async () => {
    try {
      console.log('📖 Initializing book:', book.title, '- Book ID:', book.book_id);
      // Load chapters list
      console.log('📚 Fetching chapters...');
      const chapterList = await bookReaderService.getBookChapters(book.book_id);
      console.log('✅ Loaded', chapterList.length, 'chapters');
      setChapters(chapterList);
      
      // Load first chapter
      if (chapterList.length > 0) {
        console.log('📖 Loading first chapter...');
        await loadChapter(1, true);
        // Record that the user opened/started reading (1 page, time tracked per chapter)
        recordReadingActivity(1, 0).catch(() => {});
      } else {
        console.warn('⚠️ No chapters found in book');
        setChapterContent('No chapters found in this book.');
      }
    } catch (error) {
      console.error('❌ Error initializing book:', error);
      Alert.alert('Error', 'Failed to load book. Please try again.');
      setChapterContent('Error loading book content. The book format may not be supported.');
    } finally {
      setLoading(false);
    }
  };

  const loadChapter = async (chapterNumber: number, isInitial = false) => {
    try {
      setLoadingChapter(true);

      // Record time spent on previous chapter (skip for initial load)
      if (!isInitial) {
        const minutesRead = Math.max(1, Math.round((Date.now() - chapterStartTime.current) / 60000));
        // Estimate ~20 pages per chapter
        recordReadingActivity(20, minutesRead).catch(() => {});

        // If we just finished the last chapter, notify gamification
        if (chapterNumber > chapters.length) {
          notifyBookCompleted().catch(() => {});
        }
      }

      console.log('📖 Loading chapter', chapterNumber, 'for book:', book.book_id);
      const content = await bookReaderService.getChapterContent(book.book_id, chapterNumber);
      console.log('✅ Loaded chapter content, length:', content.content?.length || 0, 'characters');
      
      // Sanitize content to remove any HTML tags
      const cleanContent = sanitizeContent(content.content || '');
      console.log('🧹 Sanitized content, length:', cleanContent.length, 'characters');
      
      setChapterContent(cleanContent);
      setChapterTitle(content.title || `Chapter ${chapterNumber}`);
      setCurrentChapter(chapterNumber);

      // Reset timer for new chapter
      chapterStartTime.current = Date.now();
    } catch (error) {
      console.error('❌ Error loading chapter:', error);
      Alert.alert('Error', `Failed to load chapter ${chapterNumber}`);
    } finally {
      setLoadingChapter(false);
    }
  };

  const handlePreviousChapter = () => {
    if (currentChapter > 1) {
      loadChapter(currentChapter - 1);
    }
  };

  const handleNextChapter = () => {
    if (currentChapter < chapters.length) {
      loadChapter(currentChapter + 1);
    } else {
      // User pressed Next on the last chapter — book completed
      const minutesRead = Math.max(1, Math.round((Date.now() - chapterStartTime.current) / 60000));
      recordReadingActivity(20, minutesRead).catch(() => {});
      notifyBookCompleted().catch(() => {});
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: darkMode ? '#0F0F0F' : '#FFF8F0' }]}>
        <View style={[styles.container, styles.centerContent]}>
          <ActivityIndicator size="large" color="#FDBA36" />
          <Text style={[styles.loadingText, { color: darkMode ? '#E5E5E5' : '#2C2C2C' }]}>Loading book...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Theme-aware color values — dark uses app colors, light uses warm reading palette
  const bg = darkMode ? colors.background.primary : '#FFF8F0';
  const surface = darkMode ? colors.background.secondary : '#FAFAFA';
  const border = darkMode ? colors.border.primary : '#E0E0E0';
  const textPrimary = darkMode ? colors.text.primary : '#2C2C2C';
  const textSecondary = darkMode ? colors.text.secondary : '#666666';
  const textTertiary = darkMode ? colors.text.tertiary : '#AAAAAA';
  const accent = colors.primary;
  const contentBg = darkMode ? colors.background.tertiary : '#FFF8F0';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: surface, borderBottomColor: border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Icon name="chevron-left" size={26} color={accent} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerBookTitle, { color: textPrimary }]} numberOfLines={1}>
            {book.title}
          </Text>
          {chapterTitle ? (
            <Text style={[styles.headerChapterName, { color: accent }]} numberOfLines={1}>
              {chapterTitle}
            </Text>
          ) : null}
        </View>

        {/* Spacer to balance back button */}
        <View style={styles.headerBtn} />
      </View>

      {/* Controls Bar */}
      <View style={[styles.controlsBar, { backgroundColor: surface, borderBottomColor: border }]}>
        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: `${accent}20` }]}
          onPress={() => setShowChapterMenu(true)}
        >
          <Icon name="format-list-bulleted" size={20} color={textPrimary} />
          <Text style={[styles.controlText, { color: textPrimary }]}>Chapters</Text>
        </TouchableOpacity>

        <View style={[styles.fontSizeControl, { backgroundColor: `${accent}20` }]}>
          <TouchableOpacity style={styles.fontBtn} onPress={() => setFontSize(Math.max(12, fontSize - 2))}>
            <Icon name="format-font-size-decrease" size={20} color={textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.fontSizeText, { color: textPrimary }]}>{fontSize}px</Text>
          <TouchableOpacity style={styles.fontBtn} onPress={() => setFontSize(Math.min(32, fontSize + 2))}>
            <Icon name="format-font-size-increase" size={20} color={textPrimary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.controlBtn, { backgroundColor: `${accent}20` }]}
          onPress={() => setDarkMode(!darkMode)}
        >
          <Icon name={darkMode ? 'weather-sunny' : 'weather-night'} size={20} color={textPrimary} />
          <Text style={[styles.controlText, { color: textPrimary }]}>{darkMode ? 'Light' : 'Dark'}</Text>
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      {loadingChapter ? (
        <View style={[styles.contentLoadingContainer, { backgroundColor: contentBg }]}>
          <ActivityIndicator size="large" color={accent} />
          <Text style={[styles.loadingText, { color: textSecondary }]}>
            Loading chapter {currentChapter}...
          </Text>
        </View>
      ) : (
        <ScrollView
          style={[styles.scrollView, { backgroundColor: contentBg }]}
          contentContainerStyle={styles.scrollContent}
        >
          {chapterTitle ? (
            <Text style={[styles.chapterHeading, { fontSize: fontSize + 6, color: accent }]}>
              {chapterTitle}
            </Text>
          ) : null}
          <Text style={[styles.contentText, { fontSize, lineHeight: fontSize * 1.7, color: textPrimary }]}>
            {chapterContent}
          </Text>
        </ScrollView>
      )}

      {/* Fixed Bottom Navigation — stays in place when zooming/scrolling */}
      <View style={[styles.footer, { backgroundColor: surface, borderTopColor: border }]}>
        <TouchableOpacity
          style={[styles.navButton, { backgroundColor: `${accent}20` }, currentChapter <= 1 && styles.navButtonDisabled]}
          onPress={handlePreviousChapter}
          disabled={currentChapter <= 1}
        >
          <Icon name="chevron-left" size={24} color={currentChapter <= 1 ? textTertiary : accent} />
          <Text style={[styles.navText, { color: currentChapter <= 1 ? textTertiary : accent }]}>Previous</Text>
        </TouchableOpacity>

        <Text style={[styles.pageIndicator, { color: textSecondary }]}>
          {chapters.length > 0 ? `Ch ${currentChapter} of ${chapters.length}` : 'No chapters'}
        </Text>

        <TouchableOpacity
          style={[styles.navButton, { backgroundColor: `${accent}20` }, currentChapter >= chapters.length && styles.navButtonDisabled]}
          onPress={handleNextChapter}
          disabled={currentChapter >= chapters.length}
        >
          <Text style={[styles.navText, { color: currentChapter >= chapters.length ? textTertiary : accent }]}>Next</Text>
          <Icon name="chevron-right" size={24} color={currentChapter >= chapters.length ? textTertiary : accent} />
        </TouchableOpacity>
      </View>

      {/* Chapter Menu Modal */}
      <Modal visible={showChapterMenu} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: surface }]}>
            <View style={[styles.modalHeader, { borderBottomColor: border }]}>
              <Text style={[styles.modalTitle, { color: textPrimary }]}>Chapters</Text>
              <TouchableOpacity onPress={() => setShowChapterMenu(false)}>
                <Icon name="close" size={24} color={textPrimary} />
              </TouchableOpacity>
            </View>
            {chapters.length === 0 ? (
              <View style={styles.emptyChapters}>
                <Text style={[styles.emptyChaptersText, { color: textTertiary }]}>No chapters available</Text>
              </View>
            ) : (
              <FlatList
                data={chapters}
                keyExtractor={(item) => item.chapter_number.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.chapterItem,
                      { borderBottomColor: `${border}80` },
                      item.chapter_number === currentChapter && { backgroundColor: `${accent}15` },
                    ]}
                    onPress={() => {
                      setShowChapterMenu(false);
                      loadChapter(item.chapter_number);
                    }}
                  >
                    <Text style={[
                      styles.chapterNumber,
                      { color: item.chapter_number === currentChapter ? accent : textTertiary },
                    ]}>
                      {item.chapter_number}
                    </Text>
                    <Text style={[
                      styles.chapterTitleText,
                      { color: item.chapter_number === currentChapter ? accent : textPrimary },
                      item.chapter_number === currentChapter && { fontWeight: '600' },
                    ]}>
                      {item.title}
                    </Text>
                    {item.chapter_number === currentChapter && (
                      <Icon name="check-circle" size={20} color={accent} />
                    )}
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerBtn: {
    padding: 4,
    width: 38,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerBookTitle: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  headerChapterName: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
    textAlign: 'center',
  },
  // Controls Bar
  controlsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  controlText: {
    fontSize: 13,
    marginLeft: 6,
    fontWeight: '500',
  },
  fontSizeControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  fontBtn: {
    padding: 4,
  },
  fontSizeText: {
    fontSize: 13,
    fontWeight: '600',
    marginHorizontal: 8,
    minWidth: 38,
    textAlign: 'center',
  },
  // Content
  contentLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  chapterHeading: {
    fontWeight: '700',
    marginBottom: 20,
    lineHeight: 36,
  },
  contentText: {
    letterSpacing: 0.3,
    marginBottom: 30,
  },
  // Fixed Footer Navigation
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  navButtonDisabled: {
    backgroundColor: 'transparent',
    opacity: 0.4,
  },
  navText: {
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 4,
  },
  pageIndicator: {
    fontSize: 14,
    fontWeight: '500',
  },
  // Chapter Modal
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  emptyChapters: {
    padding: 40,
    alignItems: 'center',
  },
  emptyChaptersText: {
    fontSize: 15,
  },
  chapterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  chapterNumber: {
    fontSize: 18,
    fontWeight: '700',
    width: 40,
  },
  chapterTitleText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
});
