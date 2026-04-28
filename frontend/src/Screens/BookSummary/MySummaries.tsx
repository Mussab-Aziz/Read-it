import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Alert,
  Image,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Trash2, Eye, Edit2, Book } from 'lucide-react-native';
import summaryService, { SummaryData } from '../../services/summaryService';
import { getBookCoverUrl } from '../../services/bookService';
import { colors, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';

export default function MySummaries({ navigation }: { navigation: any }) {
  const [summaries, setSummaries] = useState<SummaryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    loadMySummaries();
  }, []);

  const loadMySummaries = async () => {
    try {
      setLoading(true);
      const data = await summaryService.getMySummaries();
      setSummaries(data);
    } catch (error) {
      console.error('Failed to load my summaries:', error);
      Alert.alert('Error', 'Failed to load your summaries');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSummary = (summaryId: string) => {
    Alert.alert(
      'Delete Summary',
      'Are you sure you want to delete this summary?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              setDeleting(summaryId);
              await summaryService.deleteSummary(summaryId);
              setSummaries(summaries.filter(s => s.summary_id !== summaryId));
              Alert.alert('Success', 'Summary deleted successfully');
            } catch (error) {
              console.error('Failed to delete summary:', error);
              Alert.alert('Error', 'Failed to delete summary');
            } finally {
              setDeleting(null);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const renderSummaryCard = ({ item }: { item: SummaryData }) => {
    const pageCount = item.pages?.length || 0;
    const summaryTitle = item.custom_book_title || item.book_title || 'Untitled';

    return (
      <View style={styles.summaryCard}>
        {/* Card Container */}
        <View style={styles.cardContent}>
          {/* Book Cover Section */}
          <View style={styles.coverSection}>
            {item.book_cover_image_url ? (
              <Image
                source={{ uri: getBookCoverUrl(item.book_cover_image_url) }}
                style={styles.coverImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.coverPlaceholder}>
                <Book size={32} color={colors.primary} />
              </View>
            )}
          </View>

          {/* Content Section */}
          <View style={styles.contentSection}>
            {/* Title and Author */}
            <View style={styles.titleGroup}>
              <Text style={styles.bookTitle} numberOfLines={2}>
                {summaryTitle}
              </Text>
              <Text style={styles.author} numberOfLines={1}>
                {item.author_name || 'Unknown Author'}
              </Text>
            </View>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Pages</Text>
                <Text style={styles.statValue}>{pageCount}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Created</Text>
                <Text style={styles.statValue}>
                  {new Date(item.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.readButton}
                onPress={() =>
                  navigation.navigate('ReadSummaryPage', {
                    summaryId: item.summary_id,
                  })
                }
              >
                <Eye size={16} color={colors.black} />
                <Text style={styles.readButtonText}>Read</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.editActionButton}
                onPress={() =>
                  navigation.navigate('CreateSummary', {
                    summaryId: item.summary_id,
                  })
                }
              >
                <Edit2 size={16} color={colors.primary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteActionButton}
                onPress={() => handleDeleteSummary(item.summary_id)}
                disabled={deleting === item.summary_id}
              >
                {deleting === item.summary_id ? (
                  <ActivityIndicator size="small" color={colors.status.error} />
                ) : (
                  <Trash2 size={16} color={colors.status.error} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const emptyState = useMemo(
    () => (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No Summaries Yet</Text>
        <Text style={styles.emptySubtitle}>
          Create your first summary to share insights with readers
        </Text>
      </View>
    ),
    []
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Summaries</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Summaries ({summaries.length})</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* List */}
      {summaries.length === 0 ? (
        emptyState
      ) : (
        <FlatList
          data={summaries}
          renderItem={renderSummaryCard}
          keyExtractor={item => item.summary_id}
          contentContainerStyle={styles.listContent}
          scrollIndicatorInsets={{ right: 1 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  backButton: {
    padding: spacing.sm,
    marginLeft: -spacing.sm,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(243, 189, 85, 0.1)',
  },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: '700',
    color: colors.text.primary,
    letterSpacing: 0.5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  summaryCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: spacing.lg,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.1)',
  },
  cardContent: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.md,
  },
  coverSection: {
    justifyContent: 'flex-start',
  },
  coverImage: {
    width: 90,
    height: 130,
    borderRadius: 12,
    backgroundColor: colors.background.tertiary,
  },
  coverPlaceholder: {
    width: 90,
    height: 130,
    borderRadius: 12,
    backgroundColor: 'rgba(243, 189, 85, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.3)',
  },
  contentSection: {
    flex: 1,
    justifyContent: 'space-between',
  },
  titleGroup: {
    marginBottom: spacing.md,
  },
  bookTitle: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
    lineHeight: 20,
  },
  author: {
    fontSize: moderateScale(11),
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(243, 189, 85, 0.08)',
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: moderateScale(10),
    color: colors.text.tertiary,
    fontWeight: '500',
    marginBottom: 2,
  },
  statValue: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: colors.primary,
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(243, 189, 85, 0.2)',
    marginHorizontal: spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  readButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  readButtonText: {
    fontSize: moderateScale(12),
    fontWeight: '700',
    color: colors.black,
  },
  editActionButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(243, 189, 85, 0.15)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.3)',
  },
  deleteActionButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(244, 67, 54, 0.12)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.2)',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    fontSize: moderateScale(20),
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  emptySubtitle: {
    fontSize: moderateScale(14),
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
});
