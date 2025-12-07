import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Menu,
  Search,
  MessageCircle,
  ChevronRight,
  Bookmark,
} from 'lucide-react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const BOOK_DATA = [
  {
    id: '1',
    title: 'Rich Dad Poor Dad',
    author: 'Robert Kiyosaki',
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/9f93a3acf71d8bd49c17bf9f18083682843e41a0?width=283',
  },
  {
    id: '2',
    title: 'Rich Dad Poor Dad',
    author: 'Robert Kiyosaki',
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/9f93a3acf71d8bd49c17bf9f18083682843e41a0?width=283',
  },
  {
    id: '3',
    title: 'Rich Dad Poor Dad',
    author: 'Robert Kiyosaki',
    image: 'https://api.builder.io/api/v1/image/assets/TEMP/49189f3f4521592b0fb4b2a628f5ad4b72d51ac5?width=283',
  },
];

const FEATURED_BOOK = {
  title: 'Die With Zero',
  subtitle: 'A common-sense guide to living rich instead of dying rich',
  category: 'Personal Finance, Personal Growth',
  image: 'https://api.builder.io/api/v1/image/assets/TEMP/14f4068a97059184c0b9714a6c47491e5af2b550?width=236',
};

interface BookCardProps {
  book: typeof BOOK_DATA[0];
  showBookmark?: boolean;
}

const BookCard: React.FC<BookCardProps> = ({ book, showBookmark = true }) => (
  <View style={styles.bookCard}>
    <Image source={{ uri: book.image }} style={styles.bookImage} />
    <View style={styles.bookInfo}>
      <Text style={styles.bookTitle}>{book.title}</Text>
      <Text style={styles.bookAuthor}>{book.author}</Text>
      {showBookmark && (
        <TouchableOpacity style={styles.bookmarkButton}>
          <Bookmark size={13} color="#FDFCF7" />
        </TouchableOpacity>
      )}
    </View>
  </View>
);

function HomeScreen({ navigation }: { navigation: any }) {
  const renderBookItem = ({ item }: { item: typeof BOOK_DATA[0] }) => (
    <BookCard book={item} />
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton}>
          <Menu size={24} color="#FDFCF7" />
        </TouchableOpacity>

        <Text style={styles.logo}>Read-it</Text>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Search size={28} color="#FDFCF7" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <MessageCircle size={28} color="#FDFCF7" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Recommendations Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommendations</Text>
            <TouchableOpacity>
              <ChevronRight size={29} color="#FDFCF7" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={BOOK_DATA}
            renderItem={renderBookItem}
            keyExtractor={(item) => `rec-${item.id}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bookList}
          />
        </View>

        {/* Popular This Week Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Popular this Week</Text>
            <TouchableOpacity>
              <ChevronRight size={29} color="#FDFCF7" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={BOOK_DATA}
            renderItem={renderBookItem}
            keyExtractor={(item) => `pop-${item.id}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bookList}
          />
        </View>

        {/* Book of the Day */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Book of the day</Text>

          <View style={styles.featuredCard}>
            <Image
              source={{ uri: FEATURED_BOOK.image }}
              style={styles.featuredImage}
            />
            <View style={styles.featuredContent}>
              <Text style={styles.featuredCategory}>
                {FEATURED_BOOK.category}
              </Text>
              <Text style={styles.featuredTitle}>{FEATURED_BOOK.title}</Text>
              <Text style={styles.featuredSubtitle}>
                {FEATURED_BOOK.subtitle}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation - Author (3 buttons) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home" size={28} color="#F3BD55" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('UploadBook')}>
          <Ionicons name="add-circle" size={28} color="#F3BD55" />
          <Text style={styles.navText}>Upload</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ProfilePageForAuthor')}>
          <Ionicons name="person-circle" size={28} color="#F3BD55" />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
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
  logo: {
    fontSize: 24,
    fontWeight: '400',
    color: '#FDFCF7',
    letterSpacing: 0.72,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    padding: 4,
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
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#3A3A3A',
    borderTopWidth: 1,
    borderTopColor: '#555',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F3BD55',
  },
});

export default function HomepageAuthor({ navigation }: { navigation: any }) {
  return <HomeScreen navigation={navigation} />;
}