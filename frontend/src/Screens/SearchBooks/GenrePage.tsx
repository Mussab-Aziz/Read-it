import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';

// ============================================
// BOOK CARD COMPONENT
// ============================================

interface BookCardProps {
  imageUrl: string;
  title: string;
  author: string;
  description: string;
  listenTime?: string;
  readTime?: string;
}

const BookCard: React.FC<BookCardProps> = ({
  imageUrl,
  title,
  author,
  description,
  listenTime,
  readTime,
}) => {
  const cardWidth = (Dimensions.get('window').width - 32) / 2;
  const imageHeight = (cardWidth / 175) * 254;

  return (
    <View style={styles.container}>
      <View style={[styles.imageContainer, { width: cardWidth, height: imageHeight }]}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      </View>

      <View style={[styles.contentContainer, { width: cardWidth }]}>
        <View style={styles.textSection}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.author} numberOfLines={1}>
            {author}
          </Text>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>

        <View style={styles.badgesContainer}>
          {listenTime && (
            <View style={styles.listenBadge}>
              <Text style={styles.badgeIcon}>🎧</Text>
              <Text style={styles.badgeText}>{listenTime}</Text>
            </View>
          )}

          {readTime && (
            <View style={styles.readBadge}>
              <Text style={styles.badgeIcon}>📖</Text>
              <Text style={styles.badgeText}>{readTime}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

// ============================================
// GENRE PAGE COMPONENT
// ============================================

interface Book {
  id: number;
  title: string;
  author: string;
  description: string;
  imageUrl: string;
  listenTime: string;
  readTime: string;
}

const BOOKS: Book[] = [
  {
    id: 1,
    title: 'The good guy',
    author: 'Mark mcallister',
    description: 'A story about a guy who was very good until the very end when',
    imageUrl:
      'https://api.builder.io/api/v1/image/assets/TEMP/58c95efceea21acab30aacaedb750480a83d0e3b?width=350',
    listenTime: '5m',
    readTime: '8m',
  },
  {
    id: 2,
    title: 'The good guy',
    author: 'Mark mcallister',
    description: 'A story about a guy who was very good until the very end when',
    imageUrl:
      'https://api.builder.io/api/v1/image/assets/TEMP/6e7ceab1074ce25f22780edf4f71590a064d1958?width=350',
    listenTime: '5m',
    readTime: '8m',
  },
  {
    id: 3,
    title: 'The good guy',
    author: 'Mark mcallister',
    description: 'A story about a guy who was very good until the very end when',
    imageUrl:
      'https://api.builder.io/api/v1/image/assets/TEMP/486246b6bf47cc30d8cfb7cfe8bc68c2836c174e?width=350',
    listenTime: '5m',
    readTime: '8m',
  },
  {
    id: 4,
    title: 'The good guy',
    author: 'Mark mcallister',
    description: 'A story about a guy who was very good until the very end when',
    imageUrl:
      'https://api.builder.io/api/v1/image/assets/TEMP/f625e4bb8fcf764f3f10578e90a5a5fafcb2eb97?width=350',
    listenTime: '5m',
    readTime: '8m',
  },
  {
    id: 5,
    title: 'The good guy',
    author: 'Mark mcallister',
    description: 'A story about a guy who was very good until the very end when',
    imageUrl:
      'https://api.builder.io/api/v1/image/assets/TEMP/34324cc2ecdc3be0b7a16ec284518d8a62c9fa89?width=350',
    listenTime: '5m',
    readTime: '8m',
  },
  {
    id: 6,
    title: 'The good guy',
    author: 'Mark mcallister',
    description: 'A story about a guy who was very good until the very end when',
    imageUrl:
      'https://api.builder.io/api/v1/image/assets/TEMP/cabd5ad3f97a8d9e5b7192b18dc3ca15c7576077?width=350',
    listenTime: '5m',
    readTime: '8m',
  },
];

interface GenrePageProps {
  genreTitle?: string;
  onBack?: () => void;
}

const GenrePage: React.FC<GenrePageProps> = ({
  genreTitle = 'Fiction',
  onBack,
}) => {
  const renderItem = ({ item }: { item: Book }) => (
    <View style={pageStyles.cardWrapper}>
      <BookCard
        imageUrl={item.imageUrl}
        title={item.title}
        author={item.author}
        description={item.description}
        listenTime={item.listenTime}
        readTime={item.readTime}
      />
    </View>
  );

  return (
    <SafeAreaView style={pageStyles.container}>
      <View style={pageStyles.header}>
        <TouchableOpacity onPress={onBack} style={pageStyles.backButton}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={pageStyles.headerTitle}>Explore</Text>
      </View>

      <ScrollView style={pageStyles.scrollContent}>
        <Text style={pageStyles.title}>{genreTitle}</Text>

        <View style={pageStyles.gridContainer}>
          <FlatList
            data={BOOKS}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={pageStyles.row}
            contentContainerStyle={pageStyles.gridContent}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  // BookCard styles
  container: {
    flex: 1,
    marginBottom: 8,
  },
  imageContainer: {
    borderRadius: 4,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 12,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  contentContainer: {
    gap: 8,
  },
  textSection: {
    gap: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#EAF4F4',
  },
  author: {
    fontSize: 12,
    fontWeight: '400',
    color: '#EAF4F4',
  },
  description: {
    fontSize: 10,
    fontWeight: '400',
    color: '#EAF4F4',
    height: 24,
  },
  badgesContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  listenBadge: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F3BD55',
    alignItems: 'center',
    gap: 4,
  },
  readBadge: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#C4CCCC',
    alignItems: 'center',
    gap: 4,
  },
  badgeIcon: {
    fontSize: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '400',
    color: '#3A3A3A',
  },
});

const pageStyles = StyleSheet.create({
  // GenrePage styles
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(58, 58, 58, 0.95)',
  },
  backButton: {
    marginRight: 8,
  },
  backIcon: {
    fontSize: 24,
    color: '#EAF4F4',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#EAF4F4',
  },
  scrollContent: {
    flex: 1,
  },
  title: {
    fontSize: 36,
    fontWeight: '500',
    color: '#F3BD55',
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 24,
  },
  gridContainer: {
    paddingHorizontal: 8,
    paddingBottom: 24,
  },
  gridContent: {
    justifyContent: 'space-between',
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardWrapper: {
    width: '48%',
  },
});

export default GenrePage;