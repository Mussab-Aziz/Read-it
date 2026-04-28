import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, AlertTriangle, ChevronRight, Clock } from 'lucide-react-native';
import { getMyDisputes, DisputeSummary, DISPUTE_REASON_LABELS } from '../../services/disputeService';

interface Props {
  navigation: any;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  open:        { label: 'Open',        color: '#F3BD55', bg: 'rgba(243,189,85,0.15)' },
  in_progress: { label: 'In Progress', color: '#64B5F6', bg: 'rgba(100,181,246,0.15)' },
  resolved:    { label: 'Resolved',    color: '#81C784', bg: 'rgba(129,199,132,0.15)' },
  dismissed:   { label: 'Dismissed',   color: '#9E9E9E', bg: 'rgba(158,158,158,0.15)' },
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function MyDisputesScreen({ navigation }: Props) {
  const [disputes, setDisputes] = useState<DisputeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (resetPage = false) => {
    const p = resetPage ? 1 : page;
    try {
      const result = await getMyDisputes(p, 15);
      if (resetPage) {
        setDisputes(result.disputes);
        setPage(1);
      } else {
        setDisputes(prev => p === 1 ? result.disputes : [...prev, ...result.disputes]);
      }
      setTotalPages(result.totalPages);
    } catch (e: any) {
      setError(e.message || 'Failed to load disputes');
    }
  }, [page]);

  useEffect(() => {
    setLoading(true);
    load(true).finally(() => setLoading(false));
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError('');
    await load(true);
    setRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    setPage(p => p + 1);
    await load(false);
    setLoadingMore(false);
  };

  const renderItem = ({ item }: { item: DisputeSummary }) => {
    const statusCfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.open;
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.75}
        onPress={() => navigation.navigate('DisputeDetail', { disputeId: item.dispute_id })}
      >
        <View style={styles.cardTop}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.bookTitle} numberOfLines={1}>{item.book_title}</Text>
            <View style={[styles.badge, { backgroundColor: statusCfg.bg }]}>
              <Text style={[styles.badgeText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
            </View>
          </View>
          <Text style={styles.reason}>{DISPUTE_REASON_LABELS[item.reason]}</Text>
        </View>
        <View style={styles.cardBottom}>
          <View style={styles.dateRow}>
            <Clock size={12} color="#6B6B6B" strokeWidth={2} />
            <Text style={styles.dateText}>{formatDate(item.created_at)}</Text>
          </View>
          <View style={styles.cardArrow}>
            <Text style={styles.viewThread}>View Thread</Text>
            <ChevronRight size={16} color="#F3BD55" strokeWidth={2} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Disputes</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#F3BD55" />
          <Text style={styles.loadingText}>Loading disputes…</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <AlertTriangle size={40} color="#FF5252" strokeWidth={1.5} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => { setError(''); load(true); }}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : disputes.length === 0 ? (
        <View style={styles.center}>
          <AlertTriangle size={48} color="#4A4A4A" strokeWidth={1.5} />
          <Text style={styles.emptyTitle}>No Disputes Yet</Text>
          <Text style={styles.emptySubtitle}>
            When you report a book, your disputes will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={disputes}
          keyExtractor={item => item.dispute_id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#F3BD55"
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator color="#F3BD55" style={{ marginVertical: 16 }} />
            ) : null
          }
        />
      )}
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
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#272828',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#272828',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FDFCF7',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#272828',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: {
    marginBottom: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  bookTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FDFCF7',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  reason: {
    fontSize: 13,
    color: '#9E9E9E',
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#3A3A3A',
    paddingTop: 10,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#6B6B6B',
  },
  cardArrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewThread: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F3BD55',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#9E9E9E',
    marginTop: 8,
  },
  errorText: {
    fontSize: 15,
    color: '#FF5252',
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#F3BD55',
    borderRadius: 8,
  },
  retryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#272828',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FDFCF7',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9E9E9E',
    textAlign: 'center',
    lineHeight: 20,
  },
});
