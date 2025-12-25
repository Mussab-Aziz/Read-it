import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  FlatList,
  Platform,
  Dimensions
} from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// --- Types ---
type Tab = 'Saved' | 'Purchased' | 'Downloads';

interface Book {
  id: string;
  title: string;
  author: string;
  price?: string; // Optional because the middle card in your image didn't show a price
  coverUrl: string;
}

// --- Mock Data ---
// In a real app, this would come from your backend
const BOOKS_DATA: Book[] = [
  {
    id: '1',
    title: 'Beş Çember Kitabı',
    author: 'Miyamoto Musashi',
    price: '$10',
    coverUrl: 'https://m.media-amazon.com/images/I/71WF4+7+bOL._AC_UF1000,1000_QL80_.jpg', // Placeholder for the book cover
  },
  {
    id: '2',
    title: 'Beş Çember Kitabı',
    author: 'Miyamoto Musashi',
    // No price for this one, mirroring the screenshot
    coverUrl: 'https://m.media-amazon.com/images/I/71WF4+7+bOL._AC_UF1000,1000_QL80_.jpg',
  },
  {
    id: '3',
    title: 'Beş Çember Kitabı',
    author: 'Miyamoto Musashi',
    price: '$10',
    coverUrl: 'https://m.media-amazon.com/images/I/71WF4+7+bOL._AC_UF1000,1000_QL80_.jpg',
  },
];

export default function MyBooksScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('Saved');

  // --- Components ---

  const TabButton = ({ title, isActive, onPress }: { title: Tab; isActive: boolean; onPress: () => void }) => (
    <TouchableOpacity 
      style={[styles.tabButton, isActive && styles.tabButtonActive]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const BookCard = ({ item }: { item: Book }) => (
    <View style={styles.card}>
      {/* Book Cover */}
      <View style={styles.coverContainer}>
        <Image 
          source={{ uri: item.coverUrl }} 
          style={styles.coverImage} 
          resizeMode="cover" 
        />
      </View>

      {/* Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.bookAuthor}>{item.author}</Text>
        {item.price && <Text style={styles.bookPrice}>{item.price}</Text>}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2C2C2C" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Books</Text>
        <View style={{ width: 28 }} /> 
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TabButton 
          title="Saved" 
          isActive={activeTab === 'Saved'} 
          onPress={() => setActiveTab('Saved')} 
        />
        <TabButton 
          title="Purchased" 
          isActive={activeTab === 'Purchased'} 
          onPress={() => setActiveTab('Purchased')} 
        />
        <TabButton 
          title="Downloads" 
          isActive={activeTab === 'Downloads'} 
          onPress={() => setActiveTab('Downloads')} 
        />
      </View>

      {/* Content List */}
      <FlatList
        data={BOOKS_DATA}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <BookCard item={item} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#333333', // Dark background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#333333',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  // --- Tabs Styles ---
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#F3C155', // Gold underline
  },
  tabText: {
    fontSize: 15,
    color: '#AAA', // Inactive text color
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#F3C155', // Gold active text
    fontWeight: '700',
  },
  // --- List & Card Styles ---
  listContent: {
    padding: 16,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#F3C155', // The main gold card background
    borderRadius: 6,
    padding: 12,
    marginBottom: 16,
    height: 140, // Fixed height to match look
    // Shadow for depth
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  coverContainer: {
    width: 80,
    height: '100%',
    marginRight: 16,
    // Add a slight shadow to the book cover itself to make it pop off the card
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  coverImage: {
    width: '100%',
    height: '100%',
    borderRadius: 2,
  },
  detailsContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 4,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111', // Dark text on gold background
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  bookPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#000',
    marginTop: 'auto', // Pushes price to the bottom if needed, or just below author
    paddingBottom: 4,
  },
});