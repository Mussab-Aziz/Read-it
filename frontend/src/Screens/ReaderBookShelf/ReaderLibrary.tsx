import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  ScrollView,
  InteractionManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { ArrowLeft, BookOpen, Download, Heart, X, ShoppingCart, Users } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addToCart } from '../../features/cart/api/cartApi';
import { API_ENDPOINTS } from '../../config/api';
import savedBooksService, { SavedBook } from '../../services/savedBooksService';
import downloadService, { DownloadedBook } from '../../services/downloadService';
import { getBookCoverUrl, formatPrice } from '../../services/bookService';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';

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
  const isFocused = useIsFocused();
  const [activeTab, setActiveTab] = useState<TabType>('Saved');
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [savedBooks, setSavedBooks] = useState<SavedBook[]>([]);
  const [downloadedBooks, setDownloadedBooks] = useState<DownloadedBook[]>([]);
  const [downloadingBooks, setDownloadingBooks] = useState<Set<string>>(new Set());
  const [downloadProgress, setDownloadProgress] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [showViewCartAction, setShowViewCartAction] = useState(false);
  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<{ id: string; title: string } | null>(null);
  const [deleteDownloadDialogVisible, setDeleteDownloadDialogVisible] = useState(false);
  const [bookToDeleteFromDownloads, setBookToDeleteFromDownloads] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    loadLibrary();
    loadSavedBooks();
    loadDownloadedBooks();
  }, []);

  useEffect(() => {
    // Reload data when tab becomes active
    const unsubscribe = navigation.addListener('focus', () => {
      if (activeTab === 'Saved') {
        loadSavedBooks();
      } else if (activeTab === 'Downloads') {
        loadDownloadedBooks();
      }
    });
    return unsubscribe;
  }, [navigation, activeTab]);

  const loadLibrary = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setToastMessage('Please login to view your library');
        setToastType('error');
        setShowViewCartAction(false);
        setToastVisible(true);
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
        setToastMessage(data.message || 'Failed to load library');
        setToastType('error');
        setShowViewCartAction(false);
        setToastVisible(true);
      }
    } catch (error) {
      console.error('Error loading library:', error);
      setToastMessage('Failed to load your library. Please try again.');
      setToastType('error');
      setShowViewCartAction(false);
      setToastVisible(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadSavedBooks = async () => {
    try {
      console.log('📚 loadSavedBooks called');
      const saved = await savedBooksService.getSavedBooks();
      console.log('📚 Loaded saved books:', saved.length);
      setSavedBooks(saved);
    } catch (error) {
      console.error('Error loading saved books:', error);
    }
  };

  const loadDownloadedBooks = async () => {
    try {
      console.log('📚 loadDownloadedBooks called');
      const downloaded = await downloadService.getDownloadedBooks();
      console.log('📚 Loaded downloaded books:', downloaded.length);
      
      // Debug: List actual files in download directory
      await downloadService.listDownloadedFiles();
      
      setDownloadedBooks(downloaded);
    } catch (error) {
      console.error('Error loading downloaded books:', error);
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
    console.log('🔔 handleRemoveSaved triggered for:', bookId);
    
    try {
      console.log('🗑️ Removing saved book:', bookId);
      await savedBooksService.unsaveBook(bookId);
      console.log('✅ Book removed from saved');
      
      // Immediately update the local state
      setSavedBooks(prevBooks => {
        const filtered = prevBooks.filter(book => book.book_id !== bookId);
        console.log('📚 Updated saved books count:', filtered.length);
        return filtered;
      });
      
      setToastMessage('Book removed from saved');
      setToastType('success');
      setShowViewCartAction(false);
      setToastVisible(true);
      
      // Also reload from service to ensure sync
      await loadSavedBooks();
    } catch (error) {
      console.error('❌ Error removing saved book:', error);
      setToastMessage('Failed to remove book');
      setToastType('error');
      setShowViewCartAction(false);
      setToastVisible(true);
    }
  };

  const performDeleteFromLibrary = async (bookId: string, bookTitle: string) => {
    console.log('✅ User confirmed deletion');
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setToastMessage('Please login to delete books');
        setToastType('error');
        setShowViewCartAction(false);
        setToastVisible(true);
        return;
      }

      console.log('📡 Making DELETE request to:', `${API_ENDPOINTS.LIBRARY.GET_BOOKS}/${bookId}`);
      const response = await fetch(`${API_ENDPOINTS.LIBRARY.GET_BOOKS}/${bookId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('📡 API Response:', data);

      if (data.status === 'success') {
        console.log('✅ Delete API call successful');
        // Immediately update the local state
        setBooks(prevBooks => {
          console.log('🔄 Updating books state. Before:', prevBooks.length);
          const updatedBooks = prevBooks.filter(book => {
            const shouldKeep = book.book_id !== bookId;
            if (!shouldKeep) {
              console.log('🗑️ Filtering out book:', book.book_id, book.title);
            }
            return shouldKeep;
          });
          console.log('📚 Books after deletion:', updatedBooks.length);
          console.log('📚 Remaining book IDs:', updatedBooks.map(b => b.book_id));
          return updatedBooks;
        });
        
        setToastMessage(`"${bookTitle}" deleted from library`);
        setToastType('success');
        setShowViewCartAction(false);
        setToastVisible(true);
      } else {
        console.log('❌ Delete API call failed:', data.message);
        setToastMessage(data.message || 'Failed to delete book');
        setToastType('error');
        setShowViewCartAction(false);
        setToastVisible(true);
      }
    } catch (error) {
      console.error('❌ Error deleting book from library:', error);
      setToastMessage('Failed to delete book. Please try again.');
      setToastType('error');
      setShowViewCartAction(false);
      setToastVisible(true);
    }
  };

  const handleDeleteFromLibrary = (bookId: string, bookTitle: string) => {
    console.log('🔔 handleDeleteFromLibrary triggered for:', bookId);
    console.log('📚 Current books count:', books.length);
    console.log('📚 Current books:', books.map(b => b.book_id));
    console.log('👁️ Screen is focused:', isFocused);
    
    // Check if screen is focused before showing dialog
    if (!isFocused) {
      console.log('⚠️ Screen not focused, skipping dialog');
      return;
    }
    
    // Show custom confirm dialog
    setBookToDelete({ id: bookId, title: bookTitle });
    setConfirmDialogVisible(true);
  };

  const handleConfirmDelete = () => {
    setConfirmDialogVisible(false);
    if (bookToDelete) {
      performDeleteFromLibrary(bookToDelete.id, bookToDelete.title);
      setBookToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    console.log('❌ Deletion cancelled');
    setConfirmDialogVisible(false);
    setBookToDelete(null);
  };

  const handleDownloadBook = async (book: LibraryBook) => {
    try {
      console.log('📥 Starting download for:', book.book_id);
      
      // Check if already downloaded
      const isDownloaded = await downloadService.isBookDownloaded(book.book_id);
      if (isDownloaded) {
        setToastMessage('Book already downloaded');
        setToastType('success');
        setToastVisible(true);
        return;
      }

      // Add to downloading set
      setDownloadingBooks(prev => new Set(prev).add(book.book_id));

      // Get manuscript URL
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await fetch(API_ENDPOINTS.LIBRARY.CHECK_ACCESS(book.book_id), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.status === 'success' && data.data.manuscript_url) {
        // Download the book
        await downloadService.downloadBook(
          book.book_id,
          book.title,
          book.author_name,
          data.data.manuscript_url,
          book.cover_image_url,
          book.selling_price,
          (progress: number) => {
            setDownloadProgress(prev => new Map(prev).set(book.book_id, progress));
          }
        );

        // Remove from downloading set
        setDownloadingBooks(prev => {
          const newSet = new Set(prev);
          newSet.delete(book.book_id);
          return newSet;
        });

        // Clear progress
        setDownloadProgress(prev => {
          const newMap = new Map(prev);
          newMap.delete(book.book_id);
          return newMap;
        });

        // Reload downloaded books
        await loadDownloadedBooks();

        setToastMessage(`"${book.title}" downloaded successfully`);
        setToastType('success');
        setToastVisible(true);
        
        // Debug: List files after download
        console.log('📂 Files after successful download:');
        await downloadService.listDownloadedFiles();
      } else {
        throw new Error('Failed to get manuscript URL');
      }
    } catch (error) {
      console.error('Error downloading book:', error);
      
      // Remove from downloading set
      setDownloadingBooks(prev => {
        const newSet = new Set(prev);
        newSet.delete(book.book_id);
        return newSet;
      });

      setToastMessage('Failed to download book');
      setToastType('error');
      setToastVisible(true);
    }
  };

  const handleDeleteDownload = (bookId: string, bookTitle: string) => {
    if (!isFocused) return;
    
    setBookToDeleteFromDownloads({ id: bookId, title: bookTitle });
    setDeleteDownloadDialogVisible(true);
  };

  const handleConfirmDeleteDownload = async () => {
    setDeleteDownloadDialogVisible(false);
    if (bookToDeleteFromDownloads) {
      try {
        await downloadService.deleteDownload(bookToDeleteFromDownloads.id);
        
        // Reload downloaded books
        await loadDownloadedBooks();

        setToastMessage(`"${bookToDeleteFromDownloads.title}" deleted from downloads`);
        setToastType('success');
        setToastVisible(true);
      } catch (error) {
        console.error('Error deleting download:', error);
        setToastMessage('Failed to delete download');
        setToastType('error');
        setToastVisible(true);
      }
      setBookToDeleteFromDownloads(null);
    }
  };

  const handleCancelDeleteDownload = () => {
    setDeleteDownloadDialogVisible(false);
    setBookToDeleteFromDownloads(null);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadLibrary();
    if (activeTab === 'Saved') {
      loadSavedBooks();
    } else if (activeTab === 'Downloads') {
      loadDownloadedBooks();
    }
  };

  const handleReadBook = async (bookId: string) => {
    try {
      console.log('📖 handleReadBook called with bookId:', bookId);
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.log('❌ No token found');
        return;
      }

      // Show loading message
      setToastMessage('Opening book...');
      setToastType('success');
      setShowViewCartAction(false);
      setToastVisible(true);

      // Check access and get manuscript URL
      console.log('🔍 Checking book access...');
      const response = await fetch(API_ENDPOINTS.LIBRARY.CHECK_ACCESS(bookId), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('✅ Access check response:', data);

      if (data.status === 'success' && data.data.has_access) {
        // Find the book in the library to get full details
        const book = books.find(b => b.book_id === bookId);
        console.log('📚 Found book in library:', book);
        
        if (book) {
          // Navigate to reader view with full book object
          console.log('🚀 Navigating to BookReaderScreen with book:', {
            book_id: book.book_id,
            title: book.title,
            author_name: book.author_name,
            manuscript_url: data.data.manuscript_url,
          });
          navigation.navigate('BookReaderScreen', { 
            book: {
              book_id: book.book_id,
              title: book.title,
              author_name: book.author_name,
              manuscript_url: data.data.manuscript_url,
              cover_image_url: book.cover_image_url,
              pricing_type: book.pricing_type,
            }
          });
        } else {
          console.log('❌ Book not found in library. Available books:', books.map(b => ({ id: b.book_id, title: b.title })));
          setToastMessage('Book not found in library');
          setToastType('error');
          setShowViewCartAction(false);
          setToastVisible(true);
        }
      } else {
        console.log('❌ Access denied or error in response');
        setToastMessage('You do not have access to this book');
        setToastType('error');
        setShowViewCartAction(false);
        setToastVisible(true);
      }
    } catch (error) {
      console.error('❌ Error checking access:', error);
      setToastMessage('Failed to open book. Please try again.');
      setToastType('error');
      setShowViewCartAction(false);
      setToastVisible(true);
    }
  };

  const renderBookItem = ({ item }: { item: LibraryBook }) => {
    console.log('📖 Rendering book item (PURCHASED TAB):', item.book_id, item.title);
    const isDownloading = downloadingBooks.has(item.book_id);
    const progress = downloadProgress.get(item.book_id) || 0;
    const isDownloaded = downloadedBooks.some(book => book.book_id === item.book_id);
    
    return (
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
        {item.selling_price !== undefined && Number(item.selling_price) > 0 && (
          <Text style={styles.bookPrice}>${Number(item.selling_price).toFixed(2)}</Text>
        )}
        <View style={styles.badgeContainer}>
          <View style={[styles.badge, item.pricing_type === 'free' ? styles.freeBadge : styles.paidBadge]}>
            <Text style={styles.badgeText}>
              {item.pricing_type === 'free' ? 'free' : `$${(Number(item.selling_price) || 0).toFixed(2)}`}
            </Text>
          </View>
          {isDownloaded && (
            <View style={[styles.badge, styles.downloadedBadge]}>
              <Download size={10} color="#FFFFFF" />
              <Text style={styles.badgeText}>Downloaded</Text>
            </View>
          )}
        </View>
        <View style={styles.purchasedBookActions}>
          <View style={styles.topButtonRow}>
            <TouchableOpacity 
              style={styles.readButton}
              onPress={() => {
                console.log('📖 Read button pressed for:', item.book_id);
                handleReadBook(item.book_id);
              }}
              activeOpacity={0.7}
            >
              <BookOpen size={16} color="#FFFFFF" />
              <Text style={styles.readButtonText}>Read Now</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => {
                console.log('🗑️ Delete button pressed for:', item.book_id, item.title);
                console.log('🗑️ About to call handleDeleteFromLibrary');
                handleDeleteFromLibrary(item.book_id, item.title);
                console.log('🗑️ handleDeleteFromLibrary called');
              }}
              activeOpacity={0.7}
            >
              <X size={16} color="#FF4444" />
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
          
          {!isDownloaded && !isDownloading && (
            <TouchableOpacity 
              style={styles.downloadButton}
              onPress={() => handleDownloadBook(item)}
              activeOpacity={0.7}
            >
              <Download size={16} color="#F3BD55" />
              <Text style={styles.downloadButtonText}>Download</Text>
            </TouchableOpacity>
          )}
          
          {isDownloading && (
            <View style={styles.downloadingButton}>
              <ActivityIndicator size="small" color="#F3BD55" />
              <Text style={styles.downloadingButtonText}>{Math.round(progress)}%</Text>
            </View>
          )}
        </View>
      </View>
    </View>
    );
  };

  const handleGetFreeBook = async (book: SavedBook) => {
    try {
      console.log('📥 Getting free book:', book.book_id, book.title);
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setToastMessage('Please login to get this book');
        setToastType('error');
        setShowViewCartAction(false);
        setToastVisible(true);
        return;
      }

      // Add free book to library
      const response = await fetch(API_ENDPOINTS.LIBRARY.ADD_FREE_BOOK, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ book_id: book.book_id }),
      });

      const data = await response.json();

      if (data.status === 'success') {
        // Remove from saved books
        await savedBooksService.unsaveBook(book.book_id);
        
        // Reload both saved books and library
        await Promise.all([
          loadSavedBooks(),
          loadLibrary()
        ]);
        
        setToastMessage(`"${book.title}" added to your library`);
        setToastType('success');
        setShowViewCartAction(false);
        setToastVisible(true);
      } else {
        setToastMessage(data.message || 'Failed to add book to library');
        setToastType('error');
        setShowViewCartAction(false);
        setToastVisible(true);
      }
    } catch (error) {
      console.error('Error getting free book:', error);
      setToastMessage('Failed to add book. Please try again.');
      setToastType('error');
      setShowViewCartAction(false);
      setToastVisible(true);
    }
  };

  const renderSavedBookItem = ({ item }: { item: SavedBook }) => {
    const isPaid = item.pricing_type === 'paid' && item.selling_price > 0;
    const isPurchased = isBookPurchased(item.book_id);
    const isFreeBook = !isPaid;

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
            {isFreeBook ? (
              <TouchableOpacity 
                style={styles.readButton}
                onPress={() => handleGetFreeBook(item)}
                activeOpacity={0.7}
              >
                <BookOpen size={16} color="#FFFFFF" />
                <Text style={styles.readButtonText}>Get this book</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={styles.addToCartButton}
                onPress={() => handleAddToCart(item)}
                activeOpacity={0.7}
              >
                <ShoppingCart size={16} color="#000000" />
                <Text style={styles.addToCartButtonText}>Add to Cart</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => {
                console.log('🗑️ Remove button pressed for saved book:', item.book_id);
                InteractionManager.runAfterInteractions(() => {
                  handleRemoveSaved(item.book_id);
                });
              }}
              activeOpacity={0.7}
            >
              <X size={16} color="#FF4444" />
              <Text style={styles.deleteButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderDownloadedBookItem = ({ item }: { item: DownloadedBook }) => (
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
        <Text style={styles.downloadInfo}>{downloadService.formatFileSize(item.file_size)}</Text>
        <View style={styles.purchasedBookActions}>
          <TouchableOpacity 
            style={styles.readButton}
            onPress={() => {
              navigation.navigate('BookReaderScreen', { 
                book: {
                  book_id: item.book_id,
                  title: item.title,
                  author_name: item.author_name,
                  manuscript_url: item.local_file_path,
                  cover_image_url: item.cover_image_url,
                  pricing_type: 'free'
                }
              });
            }}
            activeOpacity={0.7}
          >
            <BookOpen size={16} color="#FFFFFF" />
            <Text style={styles.readButtonText}>Read Offline</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => handleDeleteDownload(item.book_id, item.title)}
            activeOpacity={0.7}
          >
            <X size={16} color="#FF4444" />
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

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
      onPress={() => {
        console.log('📑 Tab changed to:', title);
        setActiveTab(title);
      }}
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
      // Show all books in library (both free and paid acquisitions)
      return books;
    } else {
      // Downloads - show downloaded books
      return downloadedBooks;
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
        <TouchableOpacity 
          style={styles.coReadingButton} 
          onPress={() => navigation.navigate('CoReadingSessionsList')}
        >
          <Users size={26} color="#F3BD55" strokeWidth={2} />
        </TouchableOpacity>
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
          renderItem={activeTab === 'Saved' ? renderSavedBookItem as any : activeTab === 'Downloads' ? renderDownloadedBookItem as any : renderBookItem as any}
          keyExtractor={(item: any, index) => 
            activeTab === 'Saved' 
              ? `saved-${item.book_id}-${index}` 
              : activeTab === 'Downloads'
              ? `downloaded-${item.book_id}-${index}`
              : `lib-${item.library_id}`
          }
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={renderEmptyState}
          onRefresh={handleRefresh}
          refreshing={refreshing}
          extraData={books.length + downloadedBooks.length}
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

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        visible={confirmDialogVisible}
        title="Delete Purchased Book"
        message={`Are you sure you want to delete "${bookToDelete?.title}" from your library?\n\nThis will permanently remove your access to this book.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        confirmColor="#FF4444"
      />

      {/* Confirm Delete Download Dialog */}
      <ConfirmDialog
        visible={deleteDownloadDialogVisible}
        title="Delete Downloaded Book"
        message={`Are you sure you want to delete "${bookToDeleteFromDownloads?.title}" from your device?\n\nThis will remove the offline copy but you can download it again anytime.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleConfirmDeleteDownload}
        onCancel={handleCancelDeleteDownload}
        confirmColor="#FF4444"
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
  coReadingButton: {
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
    gap: 6,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  freeBadge: {
    backgroundColor: '#4CAF50',
  },
  paidBadge: {
    backgroundColor: '#F3BD55',
  },
  downloadedBadge: {
    backgroundColor: '#2196F3',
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
  purchasedBookActions: {
    flexDirection: 'column',
    gap: 6,
    marginTop: 8,
  },
  topButtonRow: {
    flexDirection: 'row',
    gap: 6,
  },
  readButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3BD55',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  readButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  downloadButton: {
    width: '100%',
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#F3BD55',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  downloadButtonText: {
    color: '#F3BD55',
    fontSize: 12,
    fontWeight: '600',
  },
  downloadingButton: {
    width: '100%',
    backgroundColor: '#3A3A3A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  downloadingButtonText: {
    color: '#F3BD55',
    fontSize: 12,
    fontWeight: '600',
  },
  downloadInfo: {
    fontSize: 12,
    color: '#B0B0B0',
    marginBottom: 8,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#FF4444',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  deleteButtonText: {
    color: '#FF4444',
    fontSize: 12,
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
