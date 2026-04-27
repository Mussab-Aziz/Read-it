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
import { 
  getPublishedBooks, 
  getBookOfTheDay, 
  getBookCoverUrl,
  formatPrice,
  Book 
} from '../../services/bookService';
import savedBooksService from '../../services/savedBooksService';
import ReadingOptionsModal from '../../components/ReadingOptionsModal';
import { getMyStreak } from '../../services/gamificationService';
import { getUnreadCount } from '../../services/notificationService';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface BookCardProps {
  book: Book;
  showBookmark?: boolean;
  isSaved?: boolean;
  onPress?: () => void;
  onBookmarkPress?: () => void;
}

const BookCard: React.FC<BookCardProps> = ({ 
  book, 
  showBookmark = true, 
  isSaved = false,
  onPress,
  onBookmarkPress 
}) => (
  <TouchableOpacity style={styles.bookCard} onPress={onPress} activeOpacity={0.7}>
    <Image source={{ uri: getBookCoverUrl(book.cover_image_url) }} style={styles.bookImage} />
    <View style={styles.bookInfo}>
      <Text style={styles.bookTitle} numberOfLines={2}>{book.title}</Text>
      <Text style={styles.bookAuthor}>{book.author_name}</Text>
      <Text style={styles.bookPrice}>{formatPrice(book.selling_price)}</Text>
      {showBookmark && (
        <TouchableOpacity 
          style={styles.bookmarkButton}
          onPress={(e) => {
            e.stopPropagation();
            onBookmarkPress?.();
          }}
        >
          <Bookmark 
            size={13} 
            color={isSaved ? "#FFFFFF" : "#FDFCF7"} 
            fill={isSaved ? "#FFFFFF" : "none"}
          />
        </TouchableOpacity>
      )}
    </View>
  </TouchableOpacity>
);

function HomeScreen({ navigation }: { navigation: any }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [bookOfDay, setBookOfDay] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedBookIds, setSavedBookIds] = useState<Set<string>>(new Set());
  const [showReadingOptions, setShowReadingOptions] = useState(false);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [unreadNotifCount, setUnreadNotifCount] = useState<number>(0);

  useEffect(() => {
    loadBooks();
    loadSavedBooks();
    loadStreak();
    loadUnreadCount();
  }, []);

  const loadStreak = async () => {
    try {
      const streak = await getMyStreak();
      setCurrentStreak(streak.current_streak ?? 0);
    } catch {
      // silent fail — streak banner is non-critical
    }
  };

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
      console.log('🔍 Starting to load books...');
      const [allBooks, featuredBook] = await Promise.all([
        getPublishedBooks(),
        getBookOfTheDay()
      ]);
      console.log('📚 Books loaded:', allBooks.length, 'books');
      console.log('⭐ Book of day:', featuredBook?.title);
      setBooks(allBooks);
      setBookOfDay(featuredBook);
    } catch (error: any) {
      console.error('❌ Error loading books:', error);
      if (error.response) {
        console.error('Response error:', error.response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadSavedBooks = async () => {
    try {
      const savedBooks = await savedBooksService.getSavedBooks();
      const ids = new Set(savedBooks.map(book => book.book_id));
      setSavedBookIds(ids);
    } catch (error) {
      console.error('Error loading saved books:', error);
    }
  };

  const handleToggleSave = async (book: Book) => {
    try {
      const isSaved = await savedBooksService.toggleSave(book);
      
      // Update the saved books set
      setSavedBookIds(prev => {
        const newSet = new Set(prev);
        if (isSaved) {
          newSet.add(book.book_id);
        } else {
          newSet.delete(book.book_id);
        }
        return newSet;
      });
    } catch (error) {
      console.error('Error toggling save:', error);
    }
  };

  const renderBookItem = ({ item }: { item: Book }) => (
    <BookCard 
      book={item} 
      isSaved={savedBookIds.has(item.book_id)}
      onPress={() => navigation.navigate('BookDetailForFreeBooks', { book: item })}
      onBookmarkPress={() => handleToggleSave(item)}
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

        {/* Gamification Banner */}
        <TouchableOpacity
          style={styles.gamificationBanner}
          onPress={() => navigation.navigate('GamificationHub')}
          activeOpacity={0.85}
        >
          <View style={styles.gamBannerLeft}>
            <Icon name="fire" size={28} color="#F3BD55" />
            <View style={styles.gamBannerText}>
              <Text style={styles.gamBannerTitle}>
                {currentStreak > 0 ? `${currentStreak} day streak!` : 'Start your streak'}
              </Text>
              <Text style={styles.gamBannerSub}>Badges · Challenges · Progress</Text>
            </View>
          </View>
          <Icon name="chevron-right" size={22} color="#A3A3A3" />
        </TouchableOpacity>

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

            <TouchableOpacity 
              style={styles.featuredCard}
              onPress={() => navigation.navigate('BookDetailForFreeBooks', { book: bookOfDay })}
              activeOpacity={0.8}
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
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <BottomNav
        activeTab="Home"
        mode="reader"
        onNavigate={(screen, animation) => navigation.navigate(screen as never, { animation } as never)}
        onReadingPress={() => setShowReadingOptions(true)}
      />

      <ReadingOptionsModal
        visible={showReadingOptions}
        onClose={() => setShowReadingOptions(false)}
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
  gamificationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2A2A2A',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(243,189,85,0.2)',
  },
  gamBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  gamBannerText: {
    gap: 2,
  },
  gamBannerTitle: {
    color: '#FDFCF7',
    fontSize: 15,
    fontWeight: '600',
  },
  gamBannerSub: {
    color: '#A3A3A3',
    fontSize: 12,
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
    shadowOffset: { width: 0, height: 4.96 },
    shadowOpacity: 0.25,
    shadowRadius: 4.96,
    elevation: 5,
  },
  bookInfo: {
    position: 'relative',
  },
  bookTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FDFCF7',
    letterSpacing: 0.288,
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 8,
    fontWeight: '400',
    color: '#FDFCF7',
    letterSpacing: 0.238,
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
    backgroundColor: '#FFEB00',
    borderRadius: 6.2,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4.13 },
    shadowOpacity: 0.25,
    shadowRadius: 4.13,
    elevation: 5,
  },
  featuredImage: {
    width: 118,
    height: 172,
    borderRadius: 6.2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4.13 },
    shadowOpacity: 0.25,
    shadowRadius: 4.13,
    elevation: 5,
  },
  featuredContent: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  featuredCategory: {
    fontSize: 9,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 0.264,
    marginBottom: 8,
  },
  featuredTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 0.66,
    marginBottom: 8,
  },
  featuredSubtitle: {
    fontSize: 13,
    fontWeight: '400',
    color: '#000',
    letterSpacing: 0.396,
    lineHeight: 15.84,
  },
});
// Export as HomepageReader for navigation
export default function HomepageReader({ navigation }: { navigation: any }) {
  return <HomeScreen navigation={navigation} />;
}
