import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Menu,
  Search,
  MessageCircle,
  Bookmark,
  Bell,
} from 'lucide-react-native';
import BottomNav from '../../components/BottomNav';
import UploadOptionsModal from '../../components/UploadOptionsModal';
import { 
  getPublishedBooks, 
  getBookOfTheDay, 
  getBookCoverUrl,
  formatPrice,
  Book 
} from '../../services/bookService';
import { getUnreadCount } from '../../services/notificationService';

interface BookCardProps {
  book: Book;
  showBookmark?: boolean;
  onPress?: () => void;
}

const BookCard: React.FC<BookCardProps> = ({ book, showBookmark = true, onPress }) => {
  return (
    <TouchableOpacity style={styles.bookCard} onPress={onPress} activeOpacity={0.85} disabled={!onPress}>
      <Image source={{ uri: getBookCoverUrl(book.cover_image_url) }} style={styles.bookImage} />
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.bookAuthor}>{book.author_name}</Text>
        <Text style={styles.bookPrice}>{formatPrice(book.selling_price)}</Text>
        {showBookmark && (
          <TouchableOpacity style={styles.bookmarkButton}>
            <Bookmark size={13} color="#FDFCF7" />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

function HomeScreen({ navigation }: { navigation: any }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [bookOfDay, setBookOfDay] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUploadOptions, setShowUploadOptions] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState<number>(0);

  useEffect(() => {
    loadBooks();
    loadUnreadCount();
  }, []);

  const loadUnreadCount = async () => {
    try {
      const count = await getUnreadCount();
      setUnreadNotifCount(count);
    } catch {
      // silent fail
    }
  };

  const loadBooks = async () => {
    try {
      const [allBooks, featuredBook] = await Promise.all([
        getPublishedBooks(),
        getBookOfTheDay()
      ]);
      setBooks(allBooks);
      setBookOfDay(featuredBook);
    } catch (error: any) {
      console.error('Error loading books:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderBookItem = ({ item }: { item: Book }) => (
    <BookCard
      book={item}
      onPress={() => navigation.navigate('BookDetailForFreeBooks', { book: item })}
    />
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.container, styles.centerContent]}>
          <ActivityIndicator size="large" color="#F3BD55" />
          <Text style={styles.loadingText}>Loading books...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerSide}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('CommunityPage')}
          >
            <Menu size={24} color="#FDFCF7" />
          </TouchableOpacity>
        </View>

        <View style={styles.headerCenter}>
          <Text style={styles.logo} numberOfLines={1}>
            Read-it
          </Text>
        </View>

        <View style={[styles.headerSide, styles.headerRight]}>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('ExplorePage')}>
            <Search size={28} color="#FDFCF7" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('MessagesHome')}>
            <MessageCircle size={28} color="#FDFCF7" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {
              setUnreadNotifCount(0);
              navigation.navigate('NotificationPage');
            }}
          >
            <View>
              <Bell size={28} color="#FDFCF7" />
              {unreadNotifCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>
                    {unreadNotifCount > 99 ? '99+' : unreadNotifCount}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Recommendations Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommendations</Text>
          </View>

          <FlatList
            data={books.slice(0, Math.floor(books.length / 2))}
            renderItem={renderBookItem}
            keyExtractor={(item) => `rec-${item.book_id}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bookList}
            ListEmptyComponent={<Text style={styles.emptyText}>No books yet</Text>}
          />
        </View>

        {/* Popular This Week Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Popular this Week</Text>
          </View>

          <FlatList
            data={books.slice(Math.floor(books.length / 2))}
            renderItem={renderBookItem}
            keyExtractor={(item) => `pop-${item.book_id}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bookList}
            ListEmptyComponent={<Text style={styles.emptyText}>No books yet</Text>}
          />
        </View>

        {/* Book of the Day */}
        {bookOfDay && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Book of the day</Text>

            <View style={styles.featuredCard}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => navigation.navigate('BookDetailForFreeBooks', { book: bookOfDay })}
                style={{ flexDirection: 'row', flex: 1 }}
              >
                <Image
                  source={{ uri: getBookCoverUrl(bookOfDay.cover_image_url) }}
                  style={styles.featuredImage}
                />
                <View style={styles.featuredContent}>
                  <Text style={styles.featuredCategory}>
                    {formatPrice(bookOfDay.selling_price)}
                  </Text>
                  <Text style={styles.featuredTitle}>{bookOfDay.title}</Text>
                  <Text style={styles.featuredSubtitle} numberOfLines={3}>
                    {bookOfDay.description || 'A must-read book!'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

        <BottomNav
          activeTab="Home"
          mode="author"
          onNavigate={(screen, animation) => navigation.navigate(screen as never, { animation } as never)}
          onUploadPress={() => setShowUploadOptions(true)}
        />

        <UploadOptionsModal
          visible={showUploadOptions}
          onClose={() => setShowUploadOptions(false)}
          onSelectOption={(screen) => navigation.navigate(screen)}
        />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#FDFCF7',
  },
  emptyText: {
    fontSize: 14,
    color: '#FDFCF7',
    opacity: 0.7,
    paddingVertical: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
  },
  headerSide: {
    width: 80,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
  },
  logo: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '400',
    fontFamily: 'adlery-pro.regular',
    color: '#FDFCF7',
    letterSpacing: 0.84,
    flexShrink: 1,
    includeFontPadding: true,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  headerRight: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  iconButton: {
    padding: 4,
  },
  notifBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#E53935',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  notifBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 23,
    fontWeight: '700',
    color: '#FDFCF7',
    letterSpacing: 0.684,
  },
  bookList: {
    gap: 14,
  },
  bookCard: {
    width: 141,
  },
  bookImage: {
    width: 141,
    height: 182,
    borderRadius: 7.5,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  bookInfo: {
    position: 'relative',
  },
  bookTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FDFCF7',
    marginBottom: 4,
    letterSpacing: 0.39,
  },
  bookAuthor: {
    fontSize: 11,
    fontWeight: '400',
    color: '#FDFCF7',
    opacity: 0.7,
    letterSpacing: 0.33,
  },
  bookPrice: {
    fontSize: 9,
    fontWeight: '600',
    color: '#F3BD55',
    marginTop: 4,
  },
  bookmarkButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    padding: 4,
  },
  featuredCard: {
    flexDirection: 'row',
    backgroundColor: '#4A4A4A',
    borderRadius: 12,
    padding: 16,
    gap: 16,
  },
  featuredImage: {
    width: 118,
    height: 153,
    borderRadius: 7.5,
  },
  featuredContent: {
    flex: 1,
    justifyContent: 'center',
  },
  featuredCategory: {
    fontSize: 10,
    fontWeight: '400',
    color: '#F3BD55',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  featuredTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FDFCF7',
    marginBottom: 8,
    letterSpacing: 0.48,
  },
  featuredSubtitle: {
    fontSize: 11,
    fontWeight: '400',
    color: '#FDFCF7',
    opacity: 0.8,
    letterSpacing: 0.33,
    lineHeight: 16,
  },
});

export default function HomepageAuthor({ navigation }: { navigation: any }) {
  return <HomeScreen navigation={navigation} />;
}