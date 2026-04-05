import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  TextInput,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Search,
  Play,
  Clock,
  Star,
  AlertCircle,
  BookOpen,
} from 'lucide-react-native';
import { audiobookService, Audiobook } from '../../services/audiobookService';
import { colors, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';

const AudioBooksLibrary: React.FC<{ route?: any; navigation?: any }> = ({
  navigation,
}) => {
  // --- State ---
  const [audiobooks, setAudiobooks] = useState<Audiobook[]>([]);
  const [filteredAudiobooks, setFilteredAudiobooks] = useState<Audiobook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'recently-played'>('all');

  // --- Fetch audiobooks ---
  const fetchAudiobooks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await audiobookService.getAllAudiobooks(50);
      setAudiobooks(data);
      setFilteredAudiobooks(data);
    } catch (error) {
      console.error('Failed to fetch audiobooks:', error);
      Alert.alert('Error', 'Failed to load audiobooks');
      setAudiobooks([]);
      setFilteredAudiobooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // --- Fetch recently played ---
  const fetchRecentlyPlayed = useCallback(async () => {
    try {
      setLoading(true);
      const histories = await audiobookService.getRecentlyPlayed(20);
      
      // Get audiobook details for each history
      const audiobookData: Audiobook[] = [];
      for (const history of histories) {
        try {
          const book = await audiobookService.getAudiobook(history.audiobook_id);
          audiobookData.push(book);
        } catch (err) {
          console.warn(`Failed to fetch audiobook ${history.audiobook_id}:`, err);
        }
      }
      
      setAudiobooks(audiobookData);
      setFilteredAudiobooks(audiobookData);
    } catch (error) {
      console.error('Failed to fetch recently played:', error);
      Alert.alert('Error', 'Failed to load recently played audiobooks');
      setAudiobooks([]);
      setFilteredAudiobooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // --- Initial load ---
  useEffect(() => {
    fetchAudiobooks();
  }, [fetchAudiobooks]);

  // --- Handle tab change ---
  const handleTabChange = (tab: 'all' | 'recently-played') => {
    setActiveTab(tab);
    if (tab === 'all') {
      fetchAudiobooks();
    } else {
      fetchRecentlyPlayed();
    }
  };

  // --- Filter audiobooks on search ---
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredAudiobooks(audiobooks);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = audiobooks.filter(
      (book) =>
        book.title.toLowerCase().includes(query) ||
        book.narrator_name?.toLowerCase().includes(query)
    );
    setFilteredAudiobooks(filtered);
  }, [searchQuery, audiobooks]);

  // --- Format time ---
  const formatDuration = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${(minutes % 60).toString().padStart(2, '0')}m`;
    }
    return `${minutes}m`;
  };

  // --- Handle play button ---
  const handlePlayAudiobook = (audiobook: Audiobook) => {
    navigation?.navigate('AudioBooksListen', {
      audiobookId: audiobook.audiobook_id,
      bookId: audiobook.book_id,
    });
  };

  // --- Render audiobook item ---
  const renderAudiobookItem = ({ item }: { item: Audiobook }) => (
    <TouchableOpacity
      style={styles.audiobookCard}
      activeOpacity={0.7}
      onPress={() => handlePlayAudiobook(item)}
    >
      {/* Cover Image */}
      <Image
        source={{
          uri: item.cover_image_url || 'https://via.placeholder.com/120x180/1B1B1B/FDFCF7?text=No+Cover',
        }}
        style={styles.coverImage}
        resizeMode="cover"
      />

      {/* Info */}
      <View style={styles.cardInfo}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.narrator} numberOfLines={1}>
          {item.narrator_name || 'Unknown Narrator'}
        </Text>

        {/* Duration & Status */}
        <View style={styles.meta}>
          <Clock size={moderateScale(12)} color={colors.text.tertiary} />
          <Text style={styles.metaText}>
            {formatDuration(item.duration_milliseconds)}
          </Text>

          {item.is_published && (
            <>
              <View style={styles.metaDot} />
              <Text style={styles.metaText} numberOfLines={1}>
                Published
              </Text>
            </>
          )}
        </View>

        {/* Pricing Badge */}
        {item.pricing_type === 'paid' && (
          <View style={styles.priceBadge}>
            <Text style={styles.priceBadgeText}>
              ${item.selling_price.toFixed(2)}
            </Text>
          </View>
        )}
      </View>

      {/* Play Button */}
      <View style={styles.playButtonContainer}>
        <TouchableOpacity
          style={styles.playButton}
          onPress={() => handlePlayAudiobook(item)}
        >
          <Play size={moderateScale(20)} color={colors.black} fill={colors.black} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  // --- Tab buttons ---
  const renderTabs = () => (
    <View style={styles.tabContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'all' && styles.tabActive]}
        onPress={() => handleTabChange('all')}
      >
        <BookOpen size={moderateScale(18)} color={activeTab === 'all' ? colors.primary : colors.text.secondary} />
        <Text style={[styles.tabText, activeTab === 'all' && styles.tabTextActive]}>
          All Audiobooks
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === 'recently-played' && styles.tabActive]}
        onPress={() => handleTabChange('recently-played')}
      >
        <Clock size={moderateScale(18)} color={activeTab === 'recently-played' ? colors.primary : colors.text.secondary} />
        <Text style={[styles.tabText, activeTab === 'recently-played' && styles.tabTextActive]}>
          Recently Played
        </Text>
      </TouchableOpacity>
    </View>
  );

  // --- Empty state ---
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <AlertCircle size={moderateScale(48)} color={colors.text.tertiary} />
      <Text style={styles.emptyTitle}>
        {searchQuery ? 'No audiobooks found' : 'No audiobooks available'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery
          ? 'Try a different search term'
          : 'Come back later to listen to audiobooks'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

      <Header
        title="Audiobooks"
        onBack={() => navigation?.goBack()}
      />

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={moderateScale(18)} color={colors.text.tertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search audiobooks..."
          placeholderTextColor={colors.text.tertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Text style={styles.clearButton}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      {renderTabs()}

      {/* Audiobooks List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading audiobooks...</Text>
        </View>
      ) : filteredAudiobooks.length > 0 ? (
        <FlatList
          data={filteredAudiobooks}
          keyExtractor={(item) => item.audiobook_id}
          renderItem={renderAudiobookItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          scrollIndicatorInsets={{ right: 1 }}
        />
      ) : (
        renderEmptyState()
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    color: colors.text.secondary,
    fontSize: moderateScale(14),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    height: moderateScale(44),
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.text.primary,
    fontSize: moderateScale(14),
    padding: 0,
  },
  clearButton: {
    fontSize: moderateScale(18),
    color: colors.text.tertiary,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.background.secondary,
    gap: spacing.sm,
  },
  tabActive: {
    backgroundColor: 'rgba(243, 189, 85, 0.15)',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  tabText: {
    color: colors.text.secondary,
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  tabTextActive: {
    color: colors.primary,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['3xl'],
    gap: spacing.md,
  },
  audiobookCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    overflow: 'hidden',
    gap: spacing.md,
  },
  coverImage: {
    width: moderateScale(100),
    height: moderateScale(150),
    backgroundColor: colors.background.tertiary,
  },
  cardInfo: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingRight: spacing.md,
    justifyContent: 'space-between',
  },
  title: {
    color: colors.text.primary,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  narrator: {
    color: colors.text.secondary,
    fontSize: moderateScale(12),
    marginTop: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  metaText: {
    color: colors.text.tertiary,
    fontSize: moderateScale(11),
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.text.tertiary,
  },
  priceBadge: {
    backgroundColor: 'rgba(243, 189, 85, 0.15)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
  },
  priceBadgeText: {
    color: colors.primary,
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
  playButtonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  playButton: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(18),
    fontWeight: '600',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: colors.text.tertiary,
    fontSize: moderateScale(14),
    textAlign: 'center',
  },
});

export default AudioBooksLibrary;
