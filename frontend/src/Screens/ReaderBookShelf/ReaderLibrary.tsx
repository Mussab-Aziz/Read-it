import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, BookOpen, Download, Heart, X, ShoppingCart } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addToCart } from '../../features/cart/api/cartApi';
import { API_ENDPOINTS } from '../../config/api';
import savedBooksService, { SavedBook } from '../../services/savedBooksService';
import { getBookCoverUrl, formatPrice } from '../../services/bookService';
import Toast from '../../components/Toast';

const { width } = Dimensions.get('window');

type TabType = 'Saved' | 'Purchased' | 'Downloads';

interface LibraryBook {
  library_id: number;
  book_id: string;
  title: string;
  author_name: string;
  cover_image_url?: string;
  description?: string;
  acquisition_type: 'purchase' | 'free' | 'gift';
  acquired_at: string;
  pricing_type: 'free' | 'paid';
  selling_price?: number;
}

export default function ReaderLibrary({ navigation }: { navigation: any }) {
  const [activeTab, setActiveTab] = useState<TabType>('Saved');
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [savedBooks, setSavedBooks] = useState<SavedBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [showViewCartAction, setShowViewCartAction] = useState(false);

  useEffect(() => {
    loadLibrary();
    loadSavedBooks();
  }, []);

  useEffect(() => {
    // Reload saved books when tab becomes active
    const unsubscribe = navigation.addListener('focus', () => {
      if (activeTab === 'Saved') {
        loadSavedBooks();
      }
    });
    return unsubscribe;
  }, [navigation, activeTab]);

  const loadLibrary = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Please login to view your library');
        navigation.navigate('LoginPage');
        return;
      }

      const response = await fetch(API_ENDPOINTS.LIBRARY.GET_BOOKS, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.status === 'success') {
        setBooks(data.data.books);
      } else {
        Alert.alert('Error', data.message || 'Failed to load library');
      }
    } catch (error) {
      console.error('Error loading library:', error);
      Alert.alert('Error', 'Failed to load your library. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadSavedBooks = async () => {
    try {
      const saved = await savedBooksService.getSavedBooks();
      setSavedBooks(saved);
    } catch (error) {
      console.error('Error loading saved books:', error);
    }
  };

  const isBookPurchased = (bookId: string): boolean => {
    // Check if book exists in purchased library
    return books.some(book => book.book_id === bookId);
  };

  const handleAddToCart = async (book: SavedBook) => {
    try {
      console.log('Adding book to cart:', book.book_id, book.title);
      await addToCart(book.book_id);
      console.log('Book added successfully');
      setToastMessage(`"${book.title}" added to cart`);
      setToastType('success');
      setShowViewCartAction(true);
      setToastVisible(true);
    } catch (error) {
      console.error('Error adding to cart:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setToastMessage(`Failed to add book: ${errorMessage}`);
      setToastType('error');
      setShowViewCartAction(false);
      setToastVisible(true);
    }
  };

  const handleRemoveSaved = async (bookId: string) => {
    Alert.alert(
      'Remove Book',
      'Are you sure you want to remove this book from saved?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await savedBooksService.unsaveBook(bookId);
              await loadSavedBooks();
            } catch (error) {
              console.error('Error removing saved book:', error);
              Alert.alert('Error', 'Failed to remove book');
            }
          },
        },
      ]
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadLibrary();
    if (activeTab === 'Saved') {
      loadSavedBooks();
    }
  };

  const handleReadBook = async (bookId: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await fetch(API_ENDPOINTS.LIBRARY.CHECK_ACCESS(bookId), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.status === 'success' && data.data.has_access) {
        // Navigate to reading view with manuscript URL
        Alert.alert('Success', `Opening: ${data.data.manuscript_url}`);
        // TODO: Navigate to reader view
        // navigation.navigate('BookReader', { manuscriptUrl: data.data.manuscript_url, bookId });
      } else {
        Alert.alert('Access Denied', 'You do not have access to this book');
      }
    } catch (error) {
      console.error('Error checking access:', error);
      Alert.alert('Error', 'Failed to open book. Please try again.');
    }
  };

  const renderBookItem = ({ item }: { item: LibraryBook }) => (
    <View style={styles.bookCard}>
      <Image
        source={{ 
          uri: item.cover_image_url 
            ? `http://10.0.2.2:3000${item.cover_image_url}` 
            : 'https://via.placeholder.com/120x180'
        }}
        style={styles.bookCover}
      />
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>{item.author_name}</Text>
        {item.selling_price !== undefined && item.selling_price > 0 && (
          <Text style={styles.bookPrice}>${item.selling_price.toFixed(2)}</Text>
        )}
        <View style={styles.badgeContainer}>
          <View style={[styles.badge, item.acquisition_type === 'free' ? styles.freeBadge : styles.paidBadge]}>
            <Text style={styles.badgeText}>{item.acquisition_type}</Text>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.readButton}
          onPress={() => handleReadBook(item.book_id)}
        >
          <BookOpen size={16} color="#FFFFFF" />
          <Text style={styles.readButtonText}>Read Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSavedBookItem = ({ item }: { item: SavedBook }) => {
    const isPaid = item.pricing_type === 'paid' && item.selling_price > 0;
    const isPurchased = isBookPurchased(item.book_id);
    const canRead = !isPaid || isPurchased;

    return (
      <View style={styles.bookCard}>
        <Image
          source={{ 
            uri: getBookCoverUrl(item.cover_image_url)
          }}
          style={styles.bookCover}
        />
        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.bookAuthor} numberOfLines={1}>{item.author_name}</Text>
          {item.selling_price !== undefined && item.selling_price > 0 && (
            <Text style={styles.bookPrice}>{formatPrice(item.selling_price)}</Text>
          )}
          <View style={styles.savedBookActions}>
            {canRead ? (
              <TouchableOpacity 
                style={styles.readButton}
                onPress={() => navigation.navigate('BookReaderScreen', { book: item })}
              >
                <BookOpen size={16} color="#000000" />
                <Text style={styles.readButtonTextBlack}>Read</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={styles.addToCartButton}
                onPress={() => handleAddToCart(item)}
              >
                <ShoppingCart size={16} color="#000000" />
                <Text style={styles.addToCartButtonText}>Add to Cart</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity 
              style={styles.removeButton}
              onPress={() => handleRemoveSaved(item.book_id)}
            >
              <X size={16} color="#FFFFFF" />
              <Text style={styles.removeButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <BookOpen size={80} color="#666" />
      <Text style={styles.emptyTitle}>No Books Found</Text>
      <Text style={styles.emptyText}>
        {activeTab === 'Saved' && 'You haven\'t saved any books yet'}
        {activeTab === 'Purchased' && 'You haven\'t purchased any books yet'}
        {activeTab === 'Downloads' && 'You don\'t have any downloaded books yet'}
      </Text>
      <TouchableOpacity 
        style={styles.exploreButton}
        onPress={() => navigation.navigate('ExplorePage')}
      >
        <Text style={styles.exploreButtonText}>Explore Books</Text>
      </TouchableOpacity>
    </View>
  );

  const TabButton = ({ title }: { title: TabType }) => (
    <TouchableOpacity 
      style={[styles.tabButton, activeTab === title && styles.tabButtonActive]} 
      onPress={() => setActiveTab(title)}
      activeOpacity={0.7}
    >
      <Text style={[styles.tabText, activeTab === title && styles.tabTextActive]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const getDisplayData = () => {
    if (activeTab === 'Saved') {
      return savedBooks;
    } else if (activeTab === 'Purchased') {
      return books.filter(book => book.acquisition_type === 'purchase');
    } else {
      // Downloads - placeholder
      return books; // TODO: Implement download tracking
    }
  };

  const displayData = getDisplayData();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Books</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TabButton title="Saved" />
        <TabButton title="Purchased" />
        <TabButton title="Downloads" />
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F3BD55" />
          <Text style={styles.loadingText}>Loading your books...</Text>
        </View>
      ) : (
        <FlatList
          data={displayData as any}
          renderItem={activeTab === 'Saved' ? renderSavedBookItem as any : renderBookItem as any}
          keyExtractor={(item: any, index) => 
            activeTab === 'Saved' 
              ? `saved-${item.book_id}-${index}` 
              : `lib-${item.library_id}`
          }
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={renderEmptyState}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />
      )}

      {/* Toast Notification */}
      <Toast
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onDismiss={() => setToastVisible(false)}
        actionText={showViewCartAction ? 'View Cart' : undefined}
        onActionPress={showViewCartAction ? () => {
          setToastVisible(false);
          navigation.navigate('CartPage');
        } : undefined}
        duration={showViewCartAction ? 0 : 3000}
      />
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
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FDFCF7',
    letterSpacing: 0.5,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#4A4A4A',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#F3BD55',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B0B0B0',
  },
  tabTextActive: {
    color: '#000000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#E5E5E5',
    fontSize: 16,
    marginTop: 16,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  bookCard: {
    flexDirection: 'row',
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    elevation: 2,
  },
  bookCover: {
    width: 100,
    height: 150,
    borderRadius: 8,
  },
  bookInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FDFCF7',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    color: '#B0B0B0',
    marginBottom: 8,
  },
  bookPrice: {
    fontSize: 14,
    color: '#F3BD55',
    fontWeight: '600',
    marginBottom: 8,
  },
  badgeContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  freeBadge: {
    backgroundColor: '#4CAF50',
  },
  paidBadge: {
    backgroundColor: '#F3BD55',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    textTransform: 'capitalize',
  },
  savedBookActions: {
    flexDirection: 'row',
    gap: 8,
  },
  readButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3BD55',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  readButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  readButtonTextBlack: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '600',
  },
  addToCartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3BD55',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  addToCartButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '600',
  },
  removeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  removeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#FDFCF7',
    marginTop: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#B0B0B0',
    textAlign: 'center',
    marginBottom: 32,
  },
  exploreButton: {
    backgroundColor: '#F3BD55',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
