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
import { ArrowLeft, Search, Pencil, BookOpen, Trash2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../config/api';

interface UploadedBook {
  book_id: string;
  title: string;
  author_name: string;
  selling_price: number;
  pricing_type: 'free' | 'paid';
  cover_image_url: string | null;
  description: string;
  pages: number | null;
  is_published: boolean;
}

const MyUploads = ({ navigation }: { navigation: any }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadedBooks, setUploadedBooks] = useState<UploadedBook[]>([]);
  const [loading, setLoading] = useState(true);
  const { width } = useWindowDimensions();

  const isSmallScreen = width < 380;
  const isMediumScreen = width >= 380 && width < 480;

  useEffect(() => {
    fetchMyBooks();

    // Add focus listener to refresh when returning from edit screen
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

      const response = await fetch(API_ENDPOINTS.BOOKS.MY_BOOKS, {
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
                Alert.alert('Error', 'Please login to delete books');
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
                Alert.alert('Success', `"${bookTitle}" deleted successfully`);
                // Refresh the list after deletion
                fetchMyBooks();
              } else {
                Alert.alert('Error', result.message || 'Failed to delete book');
              }
            } catch (error) {
              console.error('Delete book error:', error);
              Alert.alert('Error', 'Failed to delete book');
            }
          },
        },
      ]
    );
  };

  const renderBookItem = ({ item }: { item: UploadedBook }) => {
    const imageUrl = item.cover_image_url 
      ? `http://10.0.2.2:3000${item.cover_image_url}`
      : 'https://via.placeholder.com/134x200?text=No+Cover';
    
    const price = item.selling_price ? Number(item.selling_price) : 0;
    const displayPrice = item.pricing_type === 'free' 
      ? 'Free' 
      : `$${price.toFixed(2)}`;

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
            <Text style={getResponsiveStyles(width).bookAuthor}>
              {item.author_name}
            </Text>
            <Text style={getResponsiveStyles(width).bookPrice}>
              {displayPrice}
          </Text>
        </View>

        <View style={getResponsiveStyles(width).buttonsContainer}>
          <TouchableOpacity
            style={getResponsiveStyles(width).editButton}
            onPress={() => navigation.navigate('EditBook', { bookId: item.book_id })}
          >
            <Pencil
              size={isSmallScreen ? 16 : 18}
              color="#272828"
              strokeWidth={2}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={getResponsiveStyles(width).deleteButton}
            onPress={() => handleDeleteBook(item.book_id, item.title)}
          >
            <Trash2
              size={isSmallScreen ? 16 : 18}
              color="#E74C3C"
              strokeWidth={2}
            />
          </TouchableOpacity>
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
      </View>

      <View style={getResponsiveStyles(width).searchContainer}>
        <TextInput
          style={getResponsiveStyles(width).searchInput}
          placeholder="Search"
          placeholderTextColor="#000"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Search
          size={isSmallScreen ? 24 : 30}
          color="#000"
          strokeWidth={2}
          style={getResponsiveStyles(width).searchIcon}
        />
      </View>

      {loading ? (
        <View style={getResponsiveStyles(width).loadingContainer}>
          <ActivityIndicator size="large" color="#D9D9D9" />
          <Text style={getResponsiveStyles(width).loadingText}>Loading your books...</Text>
        </View>
      ) : filteredBooks.length === 0 ? (
        <View style={getResponsiveStyles(width).emptyContainer}>
          <BookOpen size={64} color="#D9D9D9" strokeWidth={1.5} />
          <Text style={getResponsiveStyles(width).emptyText}>
            {searchQuery ? 'No books found matching your search' : 'No books uploaded yet'}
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
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;
  const isMedium = width >= 380 && width < 480;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#3A3A3A',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 12 : 16,
      gap: 8,
    },
    headerTitle: {
      color: '#D9D9D9',
      fontSize: isSmall ? 20 : 24,
      fontWeight: '700',
      letterSpacing: 0.72,
      flex: 1,
      textAlign: 'center',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: isSmall ? 10 : 27,
      marginVertical: isSmall ? 12 : 16,
      paddingHorizontal: isSmall ? 12 : 16,
      borderRadius: 10,
      backgroundColor: '#F3BD55',
      borderWidth: 1,
      borderColor: '#272828',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    searchInput: {
      flex: 1,
      height: isSmall ? 48 : 58,
      fontSize: isSmall ? 18 : 24,
      fontWeight: '600',
      color: '#000',
    },
    searchIcon: {
      marginLeft: 8,
    },
    listContainer: {
      paddingHorizontal: isSmall ? 12 : 22,
      paddingVertical: isSmall ? 12 : 16,
      gap: isSmall ? 10 : 12,
      paddingBottom: 20,
    },
    bookCardContainer: {
      backgroundColor: '#272828',
      borderRadius: 5,
      padding: isSmall ? 8 : 10,
      marginBottom: 4,
    },
    bookCardContent: {
      flexDirection: 'row',
      gap: isSmall ? 10 : 12,
      alignItems: 'flex-start',
      backgroundColor: '#FDFCF7',
      borderRadius: 5,
      padding: isSmall ? 10 : 12,
      justifyContent: 'space-between',
    },
    bookImage: {
      width: isSmall ? 55 : 67,
      height: isSmall ? 70 : 95,
      borderRadius: 4,
    },
    bookInfoContainer: {
      flex: 1,
      justifyContent: 'space-between',
      paddingVertical: isSmall ? 2 : 4,
    },
    bookTitle: {
      color: '#000',
      fontSize: isSmall ? 16 : 20,
      fontWeight: '700',
      letterSpacing: 0.6,
      marginBottom: isSmall ? 4 : 6,
    },
    bookAuthor: {
      color: '#000',
      fontSize: isSmall ? 13 : 16,
      fontWeight: '700',
      letterSpacing: 0.48,
      marginBottom: isSmall ? 4 : 8,
    },
    bookPrice: {
      color: '#000',
      fontSize: isSmall ? 13 : 16,
      fontWeight: '700',
      letterSpacing: 0.48,
    },
    buttonsContainer: {
      flexDirection: 'row',
      gap: isSmall ? 6 : 8,
      alignItems: 'flex-start',
    },
    editButton: {
      width: isSmall ? 28 : 32,
      height: isSmall ? 28 : 32,
      borderRadius: 4,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'transparent',
    },
    deleteButton: {
      width: isSmall ? 28 : 32,
      height: isSmall ? 28 : 32,
      borderRadius: 4,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'transparent',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 16,
    },
    loadingText: {
      color: '#D9D9D9',
      fontSize: 16,
      fontWeight: '600',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 16,
      paddingHorizontal: 32,
    },
    emptyText: {
      color: '#D9D9D9',
      fontSize: 16,
      fontWeight: '600',
      textAlign: 'center',
    },
  });
};

export default MyUploads;
