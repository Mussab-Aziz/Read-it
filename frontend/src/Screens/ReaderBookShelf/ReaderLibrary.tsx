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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, BookOpen, Download } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../config/api';

const { width } = Dimensions.get('window');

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
}

export default function ReaderLibrary({ navigation }: { navigation: any }) {
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadLibrary();
  }, []);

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

  const handleRefresh = () => {
    setRefreshing(true);
    loadLibrary();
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

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <BookOpen size={80} color="#666" />
      <Text style={styles.emptyTitle}>Your Library is Empty</Text>
      <Text style={styles.emptyText}>
        Start exploring and add books to your library
      </Text>
      <TouchableOpacity 
        style={styles.exploreButton}
        onPress={() => navigation.navigate('ExplorePage')}
      >
        <Text style={styles.exploreButtonText}>Explore Books</Text>
      </TouchableOpacity>
    </View>
  );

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
        <Text style={styles.headerTitle}>My Library</Text>
        <View style={{ width: 28 }} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F3BD55" />
          <Text style={styles.loadingText}>Loading your library...</Text>
        </View>
      ) : (
        <FlatList
          data={books}
          renderItem={renderBookItem}
          keyExtractor={(item) => item.library_id.toString()}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={renderEmptyState}
          onRefresh={handleRefresh}
          refreshing={refreshing}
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
  readButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3BD55',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
  },
  readButtonText: {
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
