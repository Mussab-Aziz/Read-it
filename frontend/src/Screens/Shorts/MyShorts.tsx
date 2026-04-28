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
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Trash2, Share2, Heart, Edit2 } from 'lucide-react-native';
import shortsService, { ShortData } from '../../services/shortsService';
import { Header } from '../../components';
import { colors, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';

const { width } = Dimensions.get('window');

export default function MyShorts({ navigation }: { navigation: any }) {
  const [shorts, setShorts] = useState<ShortData[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    loadMyShorts();
  }, []);

  const loadMyShorts = async () => {
    try {
      setLoading(true);
      const data = await shortsService.getMyShorts();
      setShorts(data);
    } catch (error) {
      console.error('Failed to load my shorts:', error);
      Alert.alert('Error', 'Failed to load your shorts');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteShort = (shortId: string) => {
    Alert.alert(
      'Delete Short',
      'Are you sure you want to delete this short?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              setDeleting(shortId);
              await shortsService.deleteShort(shortId);
              setShorts(shorts.filter(s => s.short_id !== shortId));
              Alert.alert('Success', 'Short deleted successfully');
            } catch (error) {
              console.error('Failed to delete short:', error);
              Alert.alert('Error', 'Failed to delete short');
            } finally {
              setDeleting(null);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const renderShortCard = ({ item }: { item: ShortData }) => (
    <View style={styles.shortCard}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.bookTitle} numberOfLines={1}>
            {item.book_title || item.custom_book_title || 'Untitled'}
          </Text>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('EditShorts', { shortId: item.short_id })}
          >
            <Edit2 size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteShort(item.short_id)}
            disabled={deleting === item.short_id}
          >
            {deleting === item.short_id ? (
              <ActivityIndicator size="small" color={colors.status.error} />
            ) : (
              <Trash2 size={20} color={colors.status.error} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Quote Text */}
      <Text style={styles.quoteText}>{item.quote_text}</Text>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Heart size={16} color={colors.primary} fill={colors.primary} />
          <Text style={styles.statText}>{item.likes_count || 0}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statText}>💬 {item.comments_count || 0}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statText}>� {item.shares_count || 0}</Text>
        </View>
      </View>

      {/* Date */}
      <Text style={styles.dateText}>
        {new Date(item.created_at).toLocaleDateString()}
      </Text>
    </View>
  );

  const emptyState = useMemo(
    () => (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No Shorts Yet</Text>
        <Text style={styles.emptySubtitle}>
          Create your first short to share quotes and engage with readers
        </Text>
      </View>
    ),
    []
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header
          title="My Shorts"
          onBackPress={() => navigation.goBack()}
        />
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
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Shorts ({shorts.length})</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* List */}
      {shorts.length === 0 ? (
        emptyState
      ) : (
        <FlatList
          data={shorts}
          renderItem={renderShortCard}
          keyExtractor={item => item.short_id}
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
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.secondary,
  },
  backButton: {
    padding: spacing.sm,
    marginLeft: -spacing.sm,
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: colors.text.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  shortCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  bookTitle: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  editButton: {
    padding: spacing.sm,
  },
  deleteButton: {
    padding: spacing.sm,
  },
  quoteText: {
    fontSize: moderateScale(15),
    color: colors.text.primary,
    fontStyle: 'italic',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.background.primary,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statText: {
    fontSize: moderateScale(13),
    color: colors.text.secondary,
  },
  dateText: {
    fontSize: moderateScale(12),
    color: colors.text.tertiary,
    marginTop: spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  emptySubtitle: {
    fontSize: moderateScale(14),
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
