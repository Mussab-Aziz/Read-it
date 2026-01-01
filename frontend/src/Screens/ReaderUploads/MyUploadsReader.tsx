import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, Plus, BookOpen, Trash2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../config/api';
import Toast from '../../components/Toast';
import { getBookCoverUrl } from '../../services/bookService';

interface UploadedBook {
  book_id: string;
  title: string;
  author_name: string;
  cover_image_url: string | null;
  description: string;
  pages: number | null;
  created_at: string;
}

const MyUploadsReader = ({ navigation }: { navigation: any }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadedBooks, setUploadedBooks] = useState<UploadedBook[]>([]);
  const [loading, setLoading] = useState(true);
  const { width } = useWindowDimensions();
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const isSmallScreen = width < 380;

  useEffect(() => {
    fetchMyBooks();

    // Add focus listener to refresh when returning from upload screen
    const unsubscribe = navigation.addListener('focus', () => {
      fetchMyBooks();
    });

    return unsubscribe;
  }, [navigation]);

  const fetchMyBooks = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      
      if (!token) {
        Alert.alert('Error', 'Please login to view your books');
        return;
      }

      const response = await fetch(API_ENDPOINTS.BOOKS.MY_READER_UPLOADS, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (result.status === 'success') {
        setUploadedBooks(result.data.books);
      } else {
        Alert.alert('Error', result.message || 'Failed to fetch books');
      }
    } catch (error) {
      console.error('Fetch books error:', error);
      Alert.alert('Error', 'Failed to load your books');
    } finally {
      setLoading(false);
    }
  };

  const filteredBooks = uploadedBooks.filter(
    (book) =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBookPress = (book: UploadedBook) => {
    // Navigate to reading screen with the book
    navigation.navigate('BookReaderScreen', { 
      book: book
    });
  };

  const handleDeleteBook = async (bookId: string, bookTitle: string) => {
    Alert.alert(
      'Delete Book',
      `Are you sure you want to delete "${bookTitle}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              if (!token) {
                setToastMessage('Please login to delete books');
                setToastType('error');
                setToastVisible(true);
                return;
              }

              const response = await fetch(API_ENDPOINTS.BOOKS.GET_BY_ID(bookId), {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
              });

              const result = await response.json();

              if (response.ok && result.status === 'success') {
                setToastMessage(`"${bookTitle}" deleted successfully`);
                setToastType('success');
                setToastVisible(true);
                // Refresh the list after deletion
                fetchMyBooks();
              } else {
                setToastMessage(result.message || 'Failed to delete book');
                setToastType('error');
                setToastVisible(true);
              }
            } catch (error) {
              console.error('Delete book error:', error);
              setToastMessage('Failed to delete book');
              setToastType('error');
              setToastVisible(true);
            }
          }
        }
      ]
    );
  };

  const renderBookItem = ({ item }: { item: UploadedBook }) => {
    const isSmallScreen = width < 360;
    const imageUrl = getBookCoverUrl(item.cover_image_url ?? undefined);

    return (
      <View style={getResponsiveStyles(width).bookCardContainer}>
        <View style={getResponsiveStyles(width).bookCardContent}>
          <Image
            source={{ uri: imageUrl }}
            style={getResponsiveStyles(width).bookImage}
            resizeMode="cover"
          />

          <View style={getResponsiveStyles(width).bookInfoContainer}>
            <Text
              style={getResponsiveStyles(width).bookTitle}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            {item.pages && (
              <Text style={getResponsiveStyles(width).bookPages}>
                {item.pages} pages
              </Text>
            )}
            
            <View style={getResponsiveStyles(width).bookActions}>
              <TouchableOpacity 
                style={getResponsiveStyles(width).readButton}
                onPress={() => handleBookPress(item)}
              >
                <BookOpen size={16} color="#272828" strokeWidth={2} />
                <Text style={getResponsiveStyles(width).readButtonText}>Read</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={getResponsiveStyles(width).deleteButton}
                onPress={() => handleDeleteBook(item.book_id, item.title)}
              >
                <Trash2 size={16} color="#FFFFFF" strokeWidth={2} />
                <Text style={getResponsiveStyles(width).deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={getResponsiveStyles(width).container}>
      <View style={getResponsiveStyles(width).header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft
            size={28}
            color="#FDFCF7"
            strokeWidth={2}
          />
        </TouchableOpacity>
        <Text style={getResponsiveStyles(width).headerTitle}>My Uploads</Text>
        <TouchableOpacity 
          style={getResponsiveStyles(width).addButton}
          onPress={() => navigation.navigate('UploadBookReader')}
        >
          <Plus size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <View style={getResponsiveStyles(width).searchContainer}>
        <TextInput
          style={getResponsiveStyles(width).searchInput}
          placeholder="Search your books"
          placeholderTextColor="#666"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Search
          size={isSmallScreen ? 24 : 30}
          color="#666"
          strokeWidth={2}
          style={getResponsiveStyles(width).searchIcon}
        />
      </View>

      {loading ? (
        <View style={getResponsiveStyles(width).loadingContainer}>
          <ActivityIndicator size="large" color="#D4AF37" />
          <Text style={getResponsiveStyles(width).loadingText}>Loading your books...</Text>
        </View>
      ) : filteredBooks.length === 0 ? (
        <View style={getResponsiveStyles(width).emptyContainer}>
          <BookOpen size={64} color="#D4AF37" strokeWidth={1.5} />
          <Text style={getResponsiveStyles(width).emptyText}>
            {searchQuery ? 'No books found matching your search' : 'No books uploaded yet'}
          </Text>
          <Text style={getResponsiveStyles(width).emptySubtext}>
            Tap the + button to upload your first book
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredBooks}
          renderItem={renderBookItem}
          keyExtractor={(item) => item.book_id}
          scrollEnabled={true}
          contentContainerStyle={getResponsiveStyles(width).listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
      
      <Toast
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onDismiss={() => setToastVisible(false)}
      />
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;
  const isMedium = width >= 380 && width < 480;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#272828',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: isSmall ? 16 : 20,
      paddingVertical: isSmall ? 12 : 16,
      backgroundColor: '#272828',
    },
    headerTitle: {
      fontSize: isSmall ? 18 : isMedium ? 20 : 22,
      fontWeight: '700',
      color: '#FDFCF7',
      flex: 1,
      textAlign: 'center',
    },
    addButton: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#FDFCF7',
      borderRadius: 12,
      marginHorizontal: isSmall ? 16 : 20,
      marginBottom: isSmall ? 16 : 20,
      paddingHorizontal: 16,
      height: isSmall ? 48 : 54,
    },
    searchInput: {
      flex: 1,
      fontSize: isSmall ? 14 : 16,
      color: '#272828',
      paddingVertical: 0,
    },
    searchIcon: {
      marginLeft: 8,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 40,
    },
    loadingText: {
      marginTop: 16,
      fontSize: isSmall ? 14 : 16,
      color: '#FDFCF7',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
      paddingVertical: 40,
    },
    emptyText: {
      marginTop: 16,
      fontSize: isSmall ? 16 : 18,
      fontWeight: '600',
      color: '#FDFCF7',
      textAlign: 'center',
    },
    emptySubtext: {
      marginTop: 8,
      fontSize: isSmall ? 13 : 14,
      color: '#999',
      textAlign: 'center',
    },
    listContainer: {
      paddingHorizontal: isSmall ? 16 : 20,
      paddingBottom: 24,
    },
    bookCardContainer: {
      backgroundColor: '#1E1E1E',
      borderRadius: 12,
      marginBottom: isSmall ? 12 : 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: '#3A3A3A',
    },
    bookCardContent: {
      flexDirection: 'row',
      padding: isSmall ? 12 : 16,
      alignItems: 'flex-start',
    },
    bookImage: {
      width: isSmall ? 80 : 100,
      height: isSmall ? 120 : 150,
      borderRadius: 8,
      backgroundColor: '#3A3A3A',
      marginRight: isSmall ? 12 : 16,
    },
    bookInfoContainer: {
      flex: 1,
      justifyContent: 'space-between',
    },
    bookTitle: {
      fontSize: isSmall ? 15 : 16,
      fontWeight: '600',
      color: '#FDFCF7',
      marginBottom: 6,
    },
    bookAuthor: {
      fontSize: isSmall ? 13 : 14,
      color: '#999',
      marginBottom: 4,
    },
    bookPages: {
      fontSize: isSmall ? 12 : 13,
      color: '#D4AF37',
      marginBottom: 12,
    },
    bookActions: {
      flexDirection: 'row',
      gap: 8,
    },
    readButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#D4AF37',
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 8,
      gap: 6,
    },
    readButtonText: {
      color: '#272828',
      fontSize: 14,
      fontWeight: '600',
    },
    deleteButton: {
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
    deleteButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
    },
  });
};

export default MyUploadsReader;
