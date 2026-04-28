import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, AlertCircle, Share2, Heart, MoreVertical, BookOpen, CheckCircle, Headphones } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../config/api';
import authService from '../../services/authService';
import * as authApi from '../../features/auth/api/authApi';
import { getBookCoverUrl, formatPrice, addFreeBookToLibrary, getBookById, SummaryWithPages, getAuthorInfo } from '../../services/bookService';
import { audiobookService, Audiobook } from '../../services/audiobookService';
import savedBooksService from '../../services/savedBooksService';
import { addToCart } from '../../features/cart/api/cartApi';
import Toast from '../../components/Toast';
import ReportBookSheet from '../BookDisputes/ReportBookSheet';

const { width } = Dimensions.get('window');

interface Book {
  book_id: string;
  title: string;
  author_name: string;
  description?: string;
  pages?: number;
  publisher?: string;
  language?: string;
  cover_image_url?: string;
  manuscript_url?: string;
  pricing_type: 'free' | 'paid';
  selling_price: number;
  genres?: string[];
  author_id: string;
}

interface RouteParams {
  book?: Book;
  bookId?: string;
}

export default function BookDetailsScreen({ navigation, route }: { navigation: any; route: any }) {
  const params = route.params as RouteParams;
  const [activeTab, setActiveTab] = useState('about');
  const [book, setBook] = useState<Book | null>(params?.book || null);
  const [summaries, setSummaries] = useState<SummaryWithPages[]>([]);
  const [audiobook, setAudiobook] = useState<Audiobook | null>(null);
  const [authorInfo, setAuthorInfo] = useState<{ publishedBooksCount: number } | null>(null);
  const [loading, setLoading] = useState(!params?.book);
  const [isSaved, setIsSaved] = useState(false);
  const [isAddingToLibrary, setIsAddingToLibrary] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  const [reportSheetVisible, setReportSheetVisible] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState<'reader' | 'author' | null>(null);

  useEffect(() => {
    loadBook();
    checkIfSaved();
    syncCurrentUserRole();
  }, []);

  const syncCurrentUserRole = async () => {
    try {
      const user = await authService.getUser();
      setCurrentUserRole(user?.role || null);
    } catch (error) {
      console.error('Error loading current user role:', error);
      setCurrentUserRole(null);
    }
  };

  const loadBook = async () => {
    try {
      // If book is already passed, no need to fetch
      if (params?.book) {
        setBook(params.book);
        // Still fetch summaries, audiobook and author info for the book
        await Promise.all([
          fetchSummaries(params.book.book_id),
          fetchAudiobook(params.book.book_id),
          fetchAuthorInfo(params.book.author_id)
        ]);
        setLoading(false);
        return;
      }

      // If only bookId is passed, fetch the book details with summaries
      if (params?.bookId) {
        try {
          const { book: fetchedBook, summaries: fetchedSummaries } = await getBookById(params.bookId);
          setBook(fetchedBook);
          setSummaries(fetchedSummaries);
          // Fetch audiobook and author info
          await Promise.all([
            fetchAudiobook(fetchedBook.book_id),
            fetchAuthorInfo(fetchedBook.author_id)
          ]);
        } catch (error) {
          console.error('Error fetching book with summaries:', error);
          // Fallback to direct fetch
          const token = await AsyncStorage.getItem('token');
          const response = await fetch(`${API_URL}/api/books/${params.bookId}`, {
            headers: token ? {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            } : {
              'Content-Type': 'application/json',
            },
          });

          const data = await response.json();
          if (data.status === 'success') {
            setBook(data.data.book);
            setSummaries(data.data.summaries || []);
            await Promise.all([
              fetchAudiobook(data.data.book.book_id),
              fetchAuthorInfo(data.data.book.author_id)
            ]);
          } else {
            Alert.alert('Error', 'Failed to load book details');
          }
        }
      }
    } catch (error) {
      console.error('Error loading book:', error);
      Alert.alert('Error', 'Failed to load book details');
    } finally {
      setLoading(false);
    }
  };

  const fetchSummaries = async (bookId: string) => {
    try {
      const { summaries: fetchedSummaries } = await getBookById(bookId);
      setSummaries(fetchedSummaries);
    } catch (error) {
      console.error('Error fetching summaries:', error);
      setSummaries([]);
    }
  };

  const fetchAudiobook = async (bookId: string) => {
    try {
      const fetchedAudiobook = await audiobookService.getAudiobookByBook(bookId);
      if (fetchedAudiobook && fetchedAudiobook.is_published) {
        setAudiobook(fetchedAudiobook);
      }
    } catch (error) {
      console.error('Error fetching audiobook:', error);
      setAudiobook(null);
    }
  };

  const fetchAuthorInfo = async (authorId: string) => {
    try {
      const info = await getAuthorInfo(authorId);
      setAuthorInfo(info);
    } catch (error) {
      console.error('Error fetching author info:', error);
      setAuthorInfo(null);
    }
  };

  const checkIfSaved = async () => {
    try {
      const bookId = params?.book?.book_id || params?.bookId;
      if (bookId) {
        const saved = await savedBooksService.isBookSaved(bookId);
        setIsSaved(saved);
      }
    } catch (error) {
      console.error('Error checking if saved:', error);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const promptReaderModeSwitch = (continueAction: () => Promise<void>) => {
    Alert.alert(
      'Switch to Reader Mode',
      'You are currently in Author Mode. Switch to Reader Mode to view, add, or purchase this book, then continue here.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Switch & Continue',
          onPress: async () => {
            try {
              setIsAddingToLibrary(true);
              const result = await authService.switchRole('reader');
              if (result?.status === 'success' && result.data?.user) {
                await authService.storeUser(result.data.user);
                await authApi.storeUser(result.data.user);
                // Update local role state to reflect the change
                setCurrentUserRole('reader');
                await continueAction();
                // After book is added, navigate to HomepageReader with reset to clear stack
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'HomepageReader' }],
                });
              } else {
                throw new Error(result?.message || 'Failed to switch to reader mode');
              }
            } catch (error: any) {
              console.error('Role switch error:', error);
              showToast(error?.message || 'Failed to switch to reader mode', 'error');
            } finally {
              setIsAddingToLibrary(false);
            }
          },
        },
      ]
    );
  };

  const handleGetBookAction = async (skipRoleCheck = false) => {
    if (!book) return;

    const user = await authService.getUser();
    if (!skipRoleCheck && user?.role === 'author') {
      promptReaderModeSwitch(handleGetBookAction);
      return;
    }

    if (book.pricing_type === 'free') {
      setIsAddingToLibrary(true);
      try {
        const success = await addFreeBookToLibrary(book.book_id);

        if (success) {
          showToast('Book added to your library!', 'success');
        } else {
          showToast('This book is already in your library!', 'info');
        }
      } catch (error) {
        console.error('Error adding book to library:', error);
        showToast('Failed to add book to library', 'error');
      } finally {
        setIsAddingToLibrary(false);
      }
    } else {
      setIsAddingToLibrary(true);
      try {
        await addToCart(book.book_id);
        showToast('Book added to cart!', 'success');

        setTimeout(() => {
          navigation.navigate('CartPage');
        }, 1500);
      } catch (error) {
        console.error('Error adding to cart:', error);
        showToast('Failed to add to cart', 'error');
      } finally {
        setIsAddingToLibrary(false);
      }
    }
  };

  const getCtaLabel = () => {
    if (currentUserRole === 'author') {
      return 'Switch to Reader Mode';
    }

    return book.pricing_type === 'free' ? 'Get this Book' : 'Add to Cart';
  };

  const handleToggleSave = async () => {
    if (!book) return;
    
    try {
      if (isSaved) {
        await savedBooksService.unsaveBook(book.book_id);
        setIsSaved(false);
        showToast('Book removed from saved', 'success');
      } else {
        // Cast to the full Book type needed by saveBook
        await savedBooksService.saveBook(book as any);
        setIsSaved(true);
        showToast('Book saved!', 'success');
      }
    } catch (error) {
      console.error('Error toggling save:', error);
      showToast('Failed to save book', 'error');
    }
  };

  const handleGetBook = async () => {
    await handleGetBookAction();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.container, styles.centerContent]}>
          <ActivityIndicator size="large" color="#F3BD55" />
          <Text style={styles.loadingText}>Loading book details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!book) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.container, styles.centerContent]}>
          <Text style={styles.errorText}>Book not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header with Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: getBookCoverUrl(book.cover_image_url) }}
            style={styles.bookImage}
            resizeMode="cover"
          />
          
          {/* Navigation Buttons */}
          <View style={styles.headerButtons}>
            <TouchableOpacity 
              style={styles.iconButton}
              onPress={() => navigation.goBack()}
            >
              <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
            </TouchableOpacity>
            
            <View style={styles.centerButtons}>
              <TouchableOpacity 
                style={styles.iconButton}
                onPress={handleToggleSave}
              >
                <Heart 
                  size={24} 
                  color="#FDFCF7" 
                  fill={isSaved ? "#FDFCF7" : "none"}
                  strokeWidth={2} 
                />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.iconButton}
                onPress={() => setReportSheetVisible(true)}
              >
                <AlertCircle size={24} color="#FDFCF7" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Book Info */}
        <View style={styles.bookInfo}>
          <View style={styles.titleSection}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bookTitle}>{book.title}</Text>
              <Text style={styles.authorName}>{book.author_name}</Text>
            </View>
            <Text style={styles.priceTag}>{formatPrice(book.selling_price)}</Text>
          </View>
        </View>

        {/* Summary Indicator */}
        {summaries && summaries.length > 0 ? (
          <TouchableOpacity 
            style={styles.summaryIndicator}
            onPress={() => navigation.navigate('ReadSummaryPage', { 
              summaryId: summaries[0]?.summary_id
            })}
          >
            <View style={styles.summaryContent}>
              <CheckCircle size={20} color="#4CAF50" strokeWidth={2} />
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>Free Summary Available</Text>
                <Text style={styles.summarySubtitle}>
                  {summaries.length} summary{summaries.length > 1 ? 'ies' : ''} • Tap to read
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.summaryIndicatorEmpty}>
            <View style={styles.summaryContent}>
              <BookOpen size={20} color="#9E9E9E" strokeWidth={2} />
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>No Summary Available</Text>
                <Text style={styles.summarySubtitle}>
                  No preview summaries for this book yet
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Audiobook Indicator */}
        {audiobook ? (
          <TouchableOpacity 
            style={[styles.summaryIndicator, styles.audiobookIndicator]}
            onPress={() => navigation.navigate('AudioBooksView', { 
              audiobookId: audiobook.audiobook_id, 
              bookId: audiobook.book_id 
            })}
            activeOpacity={0.75}
          >
            <View style={styles.summaryContent}>
              <Headphones size={20} color="#FF9800" strokeWidth={2} />
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>
                  {audiobook.pricing_type === 'free' ? 'Free Audiobook Available' : 'Paid Audiobook Available'}
                </Text>
                <Text style={styles.summarySubtitle}>
                  {audiobook.pricing_type === 'paid' ? `$${audiobook.selling_price}` : 'Included with book'} • Tap to listen
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={[styles.summaryIndicatorEmpty, styles.audiobookIndicatorEmpty]}>
            <View style={styles.summaryContent}>
              <Headphones size={20} color="#9E9E9E" strokeWidth={2} />
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>No Audiobook Available</Text>
                <Text style={styles.summarySubtitle}>
                  No audiobook for this book yet
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'about' && styles.activeTab]}
            onPress={() => setActiveTab('about')}
          >
            <Text style={[styles.tabText, activeTab === 'about' && styles.activeTabText]}>
              About Book
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'owner' && styles.activeTab]}
            onPress={() => setActiveTab('owner')}
          >
            <Text style={[styles.tabText, activeTab === 'owner' && styles.activeTabText]}>
              Owner's Info
            </Text>
          </TouchableOpacity>
          
          {/* Tab Indicator */}
          <View
            style={[
              styles.tabIndicator,
              { left: activeTab === 'about' ? 0 : width / 2 },
            ]}
          />
        </View>

        {/* Tab Content */}
        {activeTab === 'about' && (
          <View style={styles.content}>
            {book.pages && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Pages</Text>
                <Text style={styles.value}>{book.pages}</Text>
              </View>
            )}
            {book.publisher && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Publisher</Text>
                <Text style={styles.value}>{book.publisher}</Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Text style={styles.label}>Author</Text>
              <Text style={styles.value}>{book.author_name}</Text>
            </View>
            {book.language && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Language</Text>
                <Text style={styles.value}>{book.language}</Text>
              </View>
            )}

            {/* Genre Tags */}
            {book.genres && book.genres.length > 0 && (
              <View style={styles.genreSection}>
                <Text style={styles.label}>Genre</Text>
                <View style={styles.genreTags}>
                  {book.genres.map((genre, index) => (
                    <View key={index} style={styles.genreTag}>
                      <Text style={styles.genreText}>{genre}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Description */}
            {book.description && (
              <View style={styles.descriptionSection}>
                <Text style={styles.label}>Description</Text>
                <Text style={styles.descriptionText}>
                  {book.description}
                </Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'owner' && (
          <View style={styles.content}>
            {authorInfo && authorInfo.userName ? (
              <View style={styles.ownerInfoCard}>
                <Text style={styles.ownerTitle}>Publisher Information</Text>
                
                <View style={styles.ownerDetailRow}>
                  <Text style={styles.ownerLabel}>Name</Text>
                  <Text style={styles.ownerValue}>{authorInfo.userName}</Text>
                </View>
                
                <View style={styles.ownerDetailRow}>
                  <Text style={styles.ownerLabel}>Books Published</Text>
                  <Text style={styles.ownerValue}>
                    {authorInfo.publishedBooksCount ?? 0}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.ownerInfoCard}>
                <Text style={styles.ownerNotFoundText}>Owner Information Not Found</Text>
              </View>
            )}
          </View>
        )}

        {/* CTA Button */}
        <TouchableOpacity 
          style={[styles.ctaButton, isAddingToLibrary && styles.ctaButtonDisabled]}
          onPress={handleGetBook}
          disabled={isAddingToLibrary}
        >
          {isAddingToLibrary ? (
            <ActivityIndicator color="#272828" />
          ) : (
            <Text style={styles.ctaButtonText}>{getCtaLabel()}</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
      
      <Toast
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onDismiss={() => setToastVisible(false)}
      />
      {book && (
        <ReportBookSheet
          visible={reportSheetVisible}
          bookId={book.book_id}
          bookTitle={book.title}
          onClose={() => setReportSheetVisible(false)}
          onSuccess={() => {
            setReportSheetVisible(false);
            setToastMessage('Report submitted. We\'ll review it shortly.');
            setToastType('success');
            setToastVisible(true);
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    width: '100%',
    height: 360,
    position: 'relative',
    marginBottom: 20,
  },
  bookImage: {
    width: '100%',
    height: '100%',
  },
  headerButtons: {
    position: 'absolute',
    top: 16,
    left: 18,
    right: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  centerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(39, 40, 40, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookInfo: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  titleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFF',
  },
  priceTag: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F3BD55',
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#272828',
    position: 'relative',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  activeTab: {},
  tabText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#FFF',
  },
  activeTabText: {
    color: '#F3BD55',
    fontWeight: '700',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -3,
    width: width / 2,
    height: 3,
    backgroundColor: '#F3BD55',
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 19,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFF',
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFF',
  },
  genreSection: {
    marginTop: 14,
    marginBottom: 40,
  },
  genreTags: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  genreTag: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 24,
    backgroundColor: '#F3BD55',
    borderWidth: 1,
    borderColor: '#272828',
  },
  genreText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#272828',
  },
  descriptionSection: {
    marginBottom: 40,
  },
  descriptionText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#FFF',
    lineHeight: 19.2,
    marginTop: 12,
  },
  placeholderText: {
    fontSize: 16,
    color: '#FFF',
    textAlign: 'center',
  },
  ctaButton: {
    marginHorizontal: 27,
    marginBottom: 20,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#F3BD55',
    alignItems: 'center',
  },
  ctaButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#272828',
  },
  ctaButtonDisabled: {
    opacity: 0.6,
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
  errorText: {
    fontSize: 18,
    color: '#FDFCF7',
    marginBottom: 20,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#F3BD55',
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#272828',
  },
  summaryIndicator: {
    marginHorizontal: 16,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#2A5F2A',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  summaryIndicatorEmpty: {
    marginHorizontal: 16,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#424242',
    borderWidth: 1,
    borderColor: '#616161',
  },
  audiobookIndicator: {
    backgroundColor: '#E8F5E9',
    borderColor: '#FF9800',
  },
  audiobookIndicatorEmpty: {
    backgroundColor: '#424242',
    borderColor: '#616161',
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryText: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 2,
  },
  summarySubtitle: {
    fontSize: 12,
    fontWeight: '400',
    color: '#B0BEC5',
  },
  ownerInfoCard: {
    backgroundColor: '#272828',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  ownerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 20,
  },
  ownerDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
  },
  ownerLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#B0BEC5',
  },
  ownerValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  ownerNotFoundText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#B0BEC5',
    textAlign: 'center',
    paddingVertical: 20,
  },
});

