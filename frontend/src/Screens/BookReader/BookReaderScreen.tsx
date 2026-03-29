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
  Type, 
  Sun,
  ChevronRight,
  ChevronLeft as ChevronLeftIcon,
} from 'lucide-react-native';
import { addFreeBookToLibrary } from '../../services/bookService';
import bookReaderService from '../../services/bookReaderService';
import { sanitizeContent } from '../../utils/htmlSanitizer';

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
  const [fontSize, setFontSize] = useState(16);
  const [darkMode, setDarkMode] = useState(false);
  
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
        await loadChapter(1);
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

  const loadChapter = async (chapterNumber: number) => {
    try {
      setLoadingChapter(true);
      console.log('📖 Loading chapter', chapterNumber, 'for book:', book.book_id);
      const content = await bookReaderService.getChapterContent(book.book_id, chapterNumber);
      console.log('✅ Loaded chapter content, length:', content.content?.length || 0, 'characters');
      
      // Sanitize content to remove any HTML tags
      const cleanContent = sanitizeContent(content.content || '');
      console.log('🧹 Sanitized content, length:', cleanContent.length, 'characters');
      
      setChapterContent(cleanContent);
      setChapterTitle(content.title || `Chapter ${chapterNumber}`);
      setCurrentChapter(chapterNumber);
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
      <View style={[styles.header, { backgroundColor: darkMode ? '#1A1A1A' : '#F5F5F5' }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color={darkMode ? '#FFF' : '#000'} />
        </TouchableOpacity>
        
        <View style={styles.bookInfo}>
          <Text style={[styles.bookTitle, { color: darkMode ? '#FFF' : '#000' }]} numberOfLines={1}>
            {book.title}
          </Text>
          <Text style={[styles.chapterTitleHeader, { color: darkMode ? '#FDBA36' : '#FF8C00' }]} numberOfLines={1}>
            {chapterTitle}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconButton} onPress={() => setFontSize(prev => Math.min(prev + 2, 24))}>
            <Type size={24} color={darkMode ? '#FFF' : '#000'} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={() => setDarkMode(!darkMode)}>
            <Sun size={24} color={darkMode ? '#FDBA36' : '#000'} />
          </TouchableOpacity>
        </View>
      </View>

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
          <Text style={[styles.bookText, { fontSize, color: contentTextColor }]}>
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
    paddingVertical: 12,
    backgroundColor: '#1A1A1A',
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
    zIndex: 10,
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
  bookInfo: {
    flex: 1,
    alignItems: 'flex-start',
    marginRight: 8,
  },
  bookTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.9,
  },
  bookAuthor: {
    color: '#FDBA36', 
    fontSize: 12,
    marginTop: 2,
  },
  headerInfo: {
    flex: 1,
    alignItems: 'flex-start',
    marginRight: 8,
  },
  chapterTitleHeader: {
    color: '#FDBA36', 
    fontSize: 12,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconButton: {
    padding: 4,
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
    color: '#2C2C2C',
    lineHeight: 28,
    textAlign: 'justify',
  },

  // Footer Styles
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1F1F1F',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: Platform.OS === 'ios' ? 30 : 16,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  navText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  pageNumber: {
    color: '#888',
    fontSize: 14,
  },
});
