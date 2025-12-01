import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Platform, // Imported for potential use with safe area or text input adjustments
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// Note: This import path is correct for a standard React Native CLI setup 
// after running: npm install react-native-vector-icons && npx react-native link react-native-vector-icons
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

// Define the possible tab states
type TabType = 'saved' | 'purchased' | 'downloads';

// BookCard Component
interface BookCardProps {
  imageUrl: string;
  title: string;
  author: string;
  price: string;
}

const BookCard: React.FC<BookCardProps> = ({
  imageUrl,
  title,
  author,
  price,
}) => {
  return (
    <View style={styles.card}>
      <Image
        source={{ uri: imageUrl }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          {author}
        </Text>
        {/* Added justifyContent to push the price to the bottom-left */}
        <View style={{ flex: 1, justifyContent: 'flex-end' }}> 
           <Text style={styles.price}>{price}</Text>
        </View>
      </View>
    </View>
  );
};

// MyBooks Screen Component
const MyBooksScreen = () => {
  const [activeTab, setActiveTab] = useState<TabType>('purchased');

  // Dummy data for the purchased tab
  const purchasedBooks = [
    {
      id: '1',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/38e6cb3e21c41e299296659d7cce61a1b3cb74d6?width=171',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      price: '$10',
    },
    {
      id: '2',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/38e6cb3e21c41e299296659d7cce61a1b3cb74d6?width=171',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      price: '$10',
    },
    {
      id: '3',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/38e6cb3e21c41e299296659d7cce61a1b3cb74d6?width=171',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      price: '$10',
    },
    {
      id: '4',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/38e6cb3e21c41e299296659d7cce61a1b3cb74d6?width=171',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      price: '$10',
    },
  ];

  const renderBookCard = ({ item }: { item: typeof purchasedBooks[0] }) => (
    <BookCard
      imageUrl={item.imageUrl}
      title={item.title}
      author={item.author}
      price={item.price}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <MaterialIcons name="chevron-left" size={28} color="#FDFCF7" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Books</Text>
        {/* Placeholder to balance the header layout */}
        <View style={{ width: 28 }} /> 
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => setActiveTab('saved')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'saved' && styles.tabTextActive,
            ]}
          >
            Saved
          </Text>
          {activeTab === 'saved' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tab}
          onPress={() => setActiveTab('purchased')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'purchased' && styles.tabTextActive,
            ]}
          >
            Purchased
          </Text>
          {activeTab === 'purchased' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tab}
          onPress={() => setActiveTab('downloads')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'downloads' && styles.tabTextActive,
            ]}
          >
            Downloads
          </Text>
          {activeTab === 'downloads' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.contentScroll}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'purchased' && (
          <FlatList
            data={purchasedBooks}
            renderItem={renderBookCard}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
          />
        )}
        {activeTab === 'saved' && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No saved books yet</Text>
          </View>
        )}
        {activeTab === 'downloads' && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No downloaded books yet</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  header: {
    // Note: The fixed height of 88 might need adjustment based on how SafeAreaView is applied across platforms
    height: 88, 
    backgroundColor: '#3A3A3A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FDFCF7',
    textAlign: 'center',
    flex: 1,
    // Adjusting font family for CLI compatibility if a system font is needed
    fontFamily: Platform.select({ ios: 'System', android: 'sans-serif-medium' }),
  },
  backButton: {
    padding: 8,
  },
  tabsContainer: {
    height: 44,
    backgroundColor: '#3A3A3A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  tab: {
    alignItems: 'center',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#FDFCF7',
    marginBottom: 8,
  },
  tabTextActive: {
    fontWeight: '700',
    color: '#F3BD55',
  },
  tabIndicator: {
    width: 64,
    height: 3,
    backgroundColor: '#F3BD55',
    borderRadius: 1.5,
  },
  contentScroll: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 14,
    paddingVertical: 20,
    // Removed gap style from contentContainer and using ItemSeparatorComponent in FlatList instead
    // gap: 16, 
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#919191',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#F3BD55',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#272828',
    gap: 12,
  },
  image: {
    width: 86,
    height: 120,
    borderRadius: 4,
  },
  content: {
    flex: 1,
    // Changed to start justify-content to align title/author at the top
    justifyContent: 'flex-start', 
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  author: {
    fontSize: 13,
    fontWeight: '400',
    color: '#919191',
    marginBottom: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#121212',
  },
});

export default MyBooksScreen;