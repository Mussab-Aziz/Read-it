import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');

interface Book {
  id: string;
  title: string;
  author: string;
  imageUrl: string;
}

const MyBooks = ({ onBack }: { onBack: () => void }) => {
  const [activeTab, setActiveTab] = useState('downloads');

  const books: Book[] = [
    {
      id: '1',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/74d7ec156362e603b67b8fc4ff9f1a27e43e3863?width=171',
    },
    {
      id: '2',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/74d7ec156362e603b67b8fc4ff9f1a27e43e3863?width=171',
    },
    {
      id: '3',
      title: 'Beş Çember Kitabı',
      author: 'Miyamoto Musashi',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/74d7ec156362e603b67b8fc4ff9f1a27e43e3863?width=171',
    },
  ];

  const renderBookItem = ({ item }: { item: Book }) => (
    <View style={styles.bookCard}>
      <Image
        source={{ uri: item.imageUrl }}
        style={styles.bookImage}
        resizeMode="cover"
      />
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        <Text style={styles.bookAuthor}>{item.author}</Text>
      </View>
    </View>
  );

  const tabs = [
    { id: 'saved', label: 'Saved' },
    { id: 'purchased', label: 'Purchased' },
    { id: 'downloads', label: 'Downloads' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#FDFCF7" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Books</Text>
      </View>

      <View style={styles.tabContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabButton}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.id && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
            {activeTab === tab.id && <View style={styles.tabUnderline} />}
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={books}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        scrollEnabled={true}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    marginRight: 12,
  },
  headerTitle: {
    color: '#FDFCF7',
    fontSize: 20,
    fontWeight: '500',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#3A3A3A',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.25)',
    paddingHorizontal: 16,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    position: 'relative',
  },
  tabLabel: {
    color: '#FDFCF7',
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: -0.24,
  },
  tabLabelActive: {
    color: '#F3BD55',
    fontWeight: '700',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    backgroundColor: '#F3BD55',
    width: '100%',
  },
  listContainer: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  bookCard: {
    flexDirection: 'row',
    backgroundColor: '#F3BD55',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#272828',
  },
  bookImage: {
    width: 86,
    height: 120,
    borderRadius: 4,
  },
  bookInfo: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  bookTitle: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  bookAuthor: {
    color: '#000',
    fontSize: 13,
    fontWeight: '400',
  },
});

export default MyBooks;
