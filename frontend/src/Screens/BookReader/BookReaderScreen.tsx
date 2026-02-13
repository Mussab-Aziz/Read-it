import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { 
  ChevronLeft, 
  Type, 
  Sun,
  ChevronRight,
  ChevronLeft as ChevronLeftIcon,
} from 'lucide-react-native';
import { addFreeBookToLibrary } from '../../services/bookService';

const { width, height } = Dimensions.get('window');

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
  const [bookContent, setBookContent] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [fontSize, setFontSize] = useState(16);
  
  useEffect(() => {
    loadBook();
    // Automatically add free books to user's library
    if (book.pricing_type === 'free') {
      addFreeBookToLibrary(book.book_id);
    }
  }, []);

  const loadBook = async () => {
    try {
      // For now, display a message that EPUB reading will be implemented
      // You'll need to implement EPUB parsing on backend or use a simpler format
      setBookContent(`Welcome to ${book.title} by ${book.author_name}\n\nThe full EPUB reading experience will be implemented soon. For now, you can view book details here.\n\nThis is a placeholder for the actual book content that will be loaded from the EPUB file at: ${book.manuscript_url}`);
      setLoading(false);
    } catch (error) {
      console.error('Error loading book:', error);
      setBookContent('Error loading book content. Please try again.');
      setLoading(false);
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

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color="#FFF" />
        </TouchableOpacity>
        
        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle} numberOfLines={1}>{book.title}</Text>
          <Text style={styles.bookAuthor} numberOfLines={1}>{book.author_name}</Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconButton} onPress={() => setFontSize(prev => Math.min(prev + 2, 24))}>
            <Type size={24} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Sun size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Book Content */}
      <ScrollView style={styles.contentContainer} contentContainerStyle={styles.contentWrapper}>
        <Text style={[styles.bookText, { fontSize }]}>
          {bookContent}
        </Text>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => setCurrentPage(prev => Math.max(1, prev - 1))}
        >
          <ChevronLeftIcon size={20} color="#FFF" />
          <Text style={styles.navText}>Previous</Text>
        </TouchableOpacity>
        
        <Text style={styles.pageNumber}>Page {currentPage}</Text>
        
        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => setCurrentPage(prev => prev + 1)}
        >
          <Text style={styles.navText}>Next</Text>
          <ChevronRight size={20} color="#FFF" />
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
