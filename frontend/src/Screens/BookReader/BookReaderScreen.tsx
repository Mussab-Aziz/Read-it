import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ChevronLeft, 
  Sun,
  ChevronRight,
  ChevronLeft as ChevronLeftIcon,
  Type,
} from 'lucide-react-native';
import { addFreeBookToLibrary } from '../../services/bookService';
import bookReaderService from '../../services/bookReaderService';
import { sanitizeContent } from '../../utils/htmlSanitizer';
import { recordReadingActivity, notifyBookCompleted } from '../../services/gamificationService';

const { width, height } = Dimensions.get('window');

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
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ChevronLeft color="#E5E5E5" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Book Reader</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: '#E5E5E5', fontSize: 16, textAlign: 'center', paddingHorizontal: 20 }}>
            Book information not found. Please select a book from your library.
          </Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('ReaderLibrary')}
            style={{ marginTop: 20, backgroundColor: '#F3BD55', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 8 }}
          >
            <Text style={{ color: '#000', fontSize: 16, fontWeight: '600' }}>Go to Library</Text>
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
  const [showFontSizeMenu, setShowFontSizeMenu] = useState(false);
  const chapterStartTime = React.useRef<number>(Date.now());

  const changeFontSize = (size: number) => {
    setFontSize(size);
  };
  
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
      <SafeAreaView style={styles.container}>
        <View style={[styles.container, styles.centerContent]}>
          <ActivityIndicator size="large" color="#FDBA36" />
          <Text style={styles.loadingText}>Loading book...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const contentBgColor = darkMode ? '#1A1A1A' : '#FFF8F0';
  const contentTextColor = darkMode ? '#E5E5E5' : '#2C2C2C';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: darkMode ? '#0F0F0F' : '#FFF8F0' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: darkMode ? '#1A1A1A' : '#FAFAFA' }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color={darkMode ? '#FFF' : '#2C2C2C'} />
        </TouchableOpacity>
        
        <View style={styles.centerHeaderContent}>
          <Text style={[styles.bookTitleHeader, { color: darkMode ? '#FFF' : '#2C2C2C' }]} numberOfLines={1}>
            {book.title}
          </Text>
          <Text style={[styles.chapterNameHeader, { color: '#FDBA36' }]} numberOfLines={1}>
            {chapterTitle}
          </Text>
        </View>

        <View style={styles.headerRightControls}>
          <TouchableOpacity 
            style={styles.headerIconButton}
            onPress={() => setShowFontSizeMenu(!showFontSizeMenu)}
          >
            <Type size={24} color={darkMode ? '#FFF' : '#2C2C2C'} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.headerIconButton}
            onPress={() => setDarkMode(!darkMode)}
          >
            <Sun size={24} color={darkMode ? '#FDBA36' : '#444'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Font Size Menu with Horizontal Scroll */}
      {showFontSizeMenu && (
        <View style={[styles.fontSizeMenuContainer, { backgroundColor: darkMode ? '#252525' : '#F5F5F5' }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            bounces={true}
            scrollEventThrottle={16}
            contentContainerStyle={styles.fontSizeMenuScroll}
          >
            {[16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40].map((size) => (
              <TouchableOpacity
                key={size}
                style={[
                  styles.fontSizeOption,
                  fontSize === size && styles.fontSizeOptionActive,
                ]}
                onPress={() => changeFontSize(size)}
              >
                <Text
                  style={[
                    styles.fontSizeOptionText,
                    { fontSize: size },
                    {
                      color: fontSize === size 
                        ? '#FDBA36' 
                        : darkMode ? '#E5E5E5' : '#2C2C2C',
                    },
                  ]}
                >
                  Aa
                </Text>
                <Text
                  style={[
                    styles.fontSizeLabel,
                    {
                      color: fontSize === size 
                        ? '#FDBA36' 
                        : darkMode ? '#999' : '#666',
                    },
                  ]}
                >
                  {size}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Book Content */}
      {loadingChapter ? (
        <View style={[styles.contentContainer, { backgroundColor: contentBgColor }, styles.centerContent]}>
          <ActivityIndicator size="large" color="#FDBA36" />
          <Text style={[styles.loadingText, { color: contentTextColor, marginTop: 12 }]}>
            Loading chapter...
          </Text>
        </View>
      ) : (
        <ScrollView 
          style={[styles.contentContainer, { backgroundColor: contentBgColor }]} 
          contentContainerStyle={styles.contentWrapper}
        >
          <Text style={[styles.bookText, { fontSize, lineHeight: fontSize * 1.6, color: contentTextColor }]}>
            {chapterContent}
          </Text>
        </ScrollView>
      )}

      {/* Bottom Navigation */}
      <View style={[styles.footer, { backgroundColor: darkMode ? '#1F1F1F' : '#F5F5F5' }]}>
        <TouchableOpacity 
          style={styles.navButton}
          onPress={handlePreviousChapter}
          disabled={currentChapter === 1}
        >
          <ChevronLeftIcon size={20} color={currentChapter === 1 ? '#CCC' : darkMode ? '#FFF' : '#000'} />
          <Text style={[styles.navText, { color: currentChapter === 1 ? '#CCC' : darkMode ? '#FFF' : '#000' }]}>
            Prev
          </Text>
        </TouchableOpacity>
        
        <Text style={[styles.pageNumber, { color: darkMode ? '#888' : '#666' }]}>
          {chapters.length > 0 ? `${currentChapter} / ${chapters.length}` : 'No chapters'}
        </Text>
        
        <TouchableOpacity 
          style={styles.navButton}
          onPress={handleNextChapter}
          disabled={currentChapter >= chapters.length}
        >
          <Text style={[styles.navText, { color: currentChapter >= chapters.length ? '#CCC' : darkMode ? '#FFF' : '#000' }]}>
            Next
          </Text>
          <ChevronRight size={20} color={currentChapter >= chapters.length ? '#CCC' : darkMode ? '#FFF' : '#000'} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#E5E5E5',
  },
  // Header Styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#1A1A1A',
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
    zIndex: 10,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  centerHeaderContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookTitleHeader: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  chapterNameHeader: {
    color: '#FDBA36',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '600',
  },
  headerRightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: 12,
  },
  headerIconButton: {
    padding: 8,
    borderRadius: 8,
  },

  // Font Size Menu
  fontSizeMenuContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  fontSizeMenuScroll: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  fontSizeOption: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  fontSizeOptionActive: {
    backgroundColor: 'rgba(253, 186, 54, 0.2)',
  },
  fontSizeOptionText: {
    fontWeight: '700',
    marginBottom: 4,
  },
  fontSizeLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  
  // Reader Container
  contentContainer: {
    flex: 1,
    backgroundColor: '#FFF8F0',
  },
  contentWrapper: {
    padding: 20,
    paddingBottom: 40,
  },
  bookText: {
    color: '#2A2A2A',
    textAlign: 'left',
    letterSpacing: 0.3,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },

  // Footer Styles
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1F1F1F',
    paddingHorizontal: 24,
    paddingVertical: 18,
    paddingBottom: Platform.OS === 'ios' ? 30 : 18,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  navText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  pageNumber: {
    color: '#AAA',
    fontSize: 15,
    fontWeight: '600',
  },
});
