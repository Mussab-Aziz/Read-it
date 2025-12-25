import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, Headphones, BookOpen } from 'lucide-react-native';
import { API_ENDPOINTS } from '../../config/api';

const TOPICS = [
  'Personal growth',
  'Culture & Society',
  'Fiction',
  'Mind & Philosophy',
  'Health & Fitness',
  'Biographies',
  'Education',
  'History',
  'Future',
  'Technology',
  'Life style',
];

const FICTION_BOOKS = [
  {
    id: '1',
    title: 'The good guy',
    author: 'Mark mcallister',
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/acc5eb9c62f750c9124296dcc5dd0c0b47a295c5?width=256',
    listenTime: '5m',
    readTime: '8m',
  },
  {
    id: '2',
    title: 'Futurama',
    author: 'Michael Douglas jr.',
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/b86a44b5939d8804ab5323cb792d1f8df810e904?width=256',
    listenTime: '5m',
    readTime: '8m',
  },
  {
    id: '3',
    title: 'Explore your create mind to positivity',
    author: 'Royryan Mercado',
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/e1c51f7eed8ddba44a7d2622a373f147db836714?width=256',
    listenTime: '5m',
    readTime: '8m',
  },
];

const CULTURE_BOOKS = [
  {
    id: '1',
    title: 'Norse mythology',
    author: 'Neil Gaiman',
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/eafee7da95ff6afbdc23976d89bb8d25cf94cf84?width=256',
    listenTime: '5m',
    readTime: '8m',
  },
  {
    id: '2',
    title: 'Explore your create mind to positivity',
    author: 'Royryan Mercado',
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/b3bc0e9ca1895b68f827ffb6cea7567e91672cfd?width=256',
    listenTime: '5m',
    readTime: '8m',
  },
  {
    id: '3',
    title: 'Futurama',
    author: 'Michael Douglas jr.',
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/015b74f0969dde0a209dfbccc89e86c62dfeb025?width=256',
    listenTime: '5m',
    readTime: '8m',
  },
];

interface BookCardProps {
  book: typeof FICTION_BOOKS[0];
}

const BookCard: React.FC<BookCardProps> = ({ book }) => (
  <View style={styles.bookCard}>
    <Image source={{ uri: book.image }} style={styles.bookCover} />
    <View style={styles.bookInfo}>
      <Text style={styles.bookTitle} numberOfLines={1}>
        {book.title}
      </Text>
      <Text style={styles.bookAuthor} numberOfLines={1}>
        {book.author}
      </Text>
    </View>
    <View style={styles.durationContainer}>
      <View style={styles.listenBadge}>
        <Headphones size={16} color="#3A3A3A" />
        <Text style={styles.badgeText}>{book.listenTime}</Text>
      </View>
      <View style={styles.readBadge}>
        <BookOpen size={16} color="#3A3A3A" />
        <Text style={styles.badgeText}>{book.readTime}</Text>
      </View>
    </View>
  </View>
);

export default function ExploreScreen({ navigation }: { navigation: any }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [books, setBooks] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      // Fetch categories
      const catResponse = await fetch(API_ENDPOINTS.SEARCH.CATEGORIES);
      const catData = await catResponse.json();
      if (catData.status === 'success') {
        setCategories(catData.data);
      }

      // Fetch popular books initially
      await searchBooks();
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const searchBooks = async (query?: string, category?: string) => {
    try {
      setLoading(true);
      let url = API_ENDPOINTS.SEARCH.BOOKS;
      const params = new URLSearchParams();
      
      if (query) params.append('query', query);
      if (category) params.append('categories', category);
      
      if (params.toString()) {
        url += '?' + params.toString();
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'success') {
        setBooks(data.data.books);
      }
    } catch (error) {
      console.error('Error searching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    searchBooks(searchQuery, selectedTopic || undefined);
  };

  const handleCategorySelect = (category: string) => {
    const newTopic = selectedTopic === category ? null : category;
    setSelectedTopic(newTopic);
    searchBooks(searchQuery, newTopic || undefined);
  };

  const renderBookItem = ({ item }: { item: any }) => (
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
        <Text style={styles.bookTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>
          {item.author_name}
        </Text>
        <Text style={styles.bookPrice}>
          {item.pricing_type === 'free' ? 'Free' : `$${item.selling_price}`}
        </Text>
      </View>
    </View>
  );

  const renderTopicItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={[
        styles.topicPill,
        selectedTopic === item && styles.topicPillActive,
      ]}
      onPress={() => handleCategorySelect(item)}
    >
      <Text style={styles.topicText}>{item}</Text>
    </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Explore</Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Page Title */}
        <View style={styles.pageTitleContainer}>
          <Text style={styles.pageTitle}>Explore</Text>
          <View style={styles.titleUnderline} />
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={16} color="#FFF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Title, author or keyword"
            placeholderTextColor="#FFF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
        </View>

        {/* Topics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Topics</Text>
          <FlatList
            data={categories}
            renderItem={renderTopicItem}
            keyExtractor={(item) => item}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.topicsList}
            style={styles.topicsRow}
          />
        </View>

        {/* Books Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {selectedTopic ? `${selectedTopic} Books` : 'All Books'}
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color="#F3BD55" style={{ marginTop: 40 }} />
          ) : books.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No books found</Text>
              <Text style={styles.emptySubtext}>Try different search terms or browse all books</Text>
            </View>
          ) : (
            <FlatList
              data={books}
              renderItem={renderBookItem}
              keyExtractor={(item) => item.book_id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.booksList}
            />
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 8,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#EAF4F4',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  pageTitleContainer: {
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 4,
  },
  titleUnderline: {
    height: 2,
    width: 90,
    backgroundColor: '#F3BD55',
    borderRadius: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#272828',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F3BD55',
    gap: 10,
    marginBottom: 24,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#FFF',
    padding: 0,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 16,
  },
  topicsList: {
    gap: 8,
  },
  topicsRow: {
    flexGrow: 0,
  },
  topicPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#272828',
    borderRadius: 8,
  },
  topicPillActive: {
    backgroundColor: '#F3BD55',
  },
  topicText: {
    fontSize: 12,
    color: '#FFF',
    fontFamily: 'Gotham',
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F3BD55',
  },
  showAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  showAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F3BD55',
  },
  chevronCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#F3BD55',
    alignItems: 'center',
    justifyContent: 'center',
  },
  booksList: {
    gap: 8,
  },
  bookCard: {
    width: 128,
  },
  bookCover: {
    width: 128,
    height: 184,
    borderRadius: 4,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookInfo: {
    marginBottom: 8,
  },
  bookTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFF',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 10,
    fontWeight: '400',
    color: '#FFF',
  },
  durationContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  listenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
    paddingVertical: 4,
    backgroundColor: '#F3BD55',
    borderRadius: 8,
  },
  readBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
    paddingVertical: 4,
    backgroundColor: '#C4CCCC',
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '400',
    color: '#3A3A3A',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#C4CCCC',
    textAlign: 'center',
  },
  bookPrice: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F3BD55',
    marginTop: 4,
  },
});