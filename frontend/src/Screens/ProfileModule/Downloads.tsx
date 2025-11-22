mport React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StyleSheet,
  Dimensions,
  Platform, // Import Platform for safe font selection
} from 'react-native';
// Ensure 'react-native-feather' is installed: 
// npm install react-native-feather react-native-svg
import { ChevronLeft } from 'react-native-feather';

// Define the shape of the book data
interface Book {
  id: string;
  title: string;
  author: string;
  price: string;
  image: string;
}

// Define the possible tab states
type TabType = 'Saved' | 'Purchased' | 'Downloads';

const DownloadsScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('Downloads');

  const books: Book[] = [
    {
      id: '1',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      price: '$10',
      image: 'https://api.builder.io/api/v1/image/assets/TEMP/38e6cb3e21c41e299296659d7cce61a1b3cb74d6?width=171',
    },
    {
      id: '2',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      price: '$10',
      image: 'https://api.builder.io/api/v1/image/assets/TEMP/38e6cb3e21c41e299296659d7cce61a1b3cb74d6?width=171',
    },
    {
      id: '3',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      price: '$10',
      image: 'https://api.builder.io/api/v1/image/assets/TEMP/38e6cb3e21c41e299296659d7cce61a1b3cb74d6?width=171',
    },
  ];

  const tabs: TabType[] = ['Saved', 'Purchased', 'Downloads'];

  // Calculate indicator width dynamically to align with the active tab (Optional refinement for CLI)
  const getIndicatorStyle = () => {
    const windowWidth = Dimensions.get('window').width;
    const padding = 16 * 2; // Total horizontal padding
    const tabWidth = (windowWidth - padding) / tabs.length;
    const tabIndex = tabs.indexOf(activeTab);
    
    return {
      width: tabWidth,
      transform: [{ translateX: tabIndex * tabWidth }],
    };
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          {/* Feather icon component remains the same */}
          <ChevronLeft width={24} height={24} color="#FDFCF7" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Books</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab]} // Removed activeTab style here to move underline to separate indicator
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Dynamic Indicator Bar */}
      <View style={[styles.indicatorBar, getIndicatorStyle()]} />

      <ScrollView
        style={styles.booksContainer}
        showsVerticalScrollIndicator={false}
      >
        {books.map((book) => (
          <View key={book.id} style={styles.bookCard}>
            <Image
              source={{ uri: book.image }}
              style={styles.bookImage}
            />
            <View style={styles.bookInfo}>
              <Text style={styles.bookTitle}>{book.title}</Text>
              <Text style={styles.bookAuthor}>{book.author}</Text>
              <Text style={styles.bookPrice}>{book.price}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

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
    backgroundColor: '#3A3A3A',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FDFCF7',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
    backgroundColor: '#3A3A3A',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  // The original 'activeTab' style is now handled by the separate 'indicatorBar'
  activeTab: { 
    // borderBottomWidth: 3, 
    // borderBottomColor: '#F3BD55', 
  },
  tabText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#FDFCF7',
  },
  activeTabText: {
    fontWeight: '700',
    color: '#F3BD55',
  },
  // New style for the sliding indicator
  indicatorBar: { 
    height: 3,
    backgroundColor: '#F3BD55',
    position: 'absolute',
    bottom: 0, // Aligns it to the bottom of the tabs section
    zIndex: 1,
    left: 16, // Matches the padding of the tabsContainer
    // The width and translateX transform are applied dynamically in the component
  },
  // The original 'indicator' style was a simple block, replaced by indicatorBar for better dynamic alignment
  indicator: {
    // Original style was:
    // height: 3,
    // backgroundColor: '#F3BD55',
    // marginLeft: 16,
    // width: Dimensions.get('window').width * 0.25,
  },
  booksContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  bookCard: {
    flexDirection: 'row',
    backgroundColor: '#F3BD55',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#272828',
  },
  bookImage: {
    width: 86,
    height: 120,
    borderRadius: 4,
    marginRight: 12,
  },
  bookInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 13,
    fontWeight: '400',
    color: '#919191',
    marginBottom: 8,
  },
  bookPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#121212',
  },
});

export default DownloadsScreen;