import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Platform
} from 'react-native';
import { 
  ArrowLeft, 
  Calendar,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Mock Data
const HISTORY_DATA = [
  { id: '1', date: 'Oct 30, 2023', amount: '$3,120.50', status: 'Paid', ref: 'TXN-8823' },
  { id: '2', date: 'Sep 30, 2023', amount: '$2,980.00', status: 'Paid', ref: 'TXN-7412' },
  { id: '3', date: 'Aug 30, 2023', amount: '$3,400.00', status: 'Paid', ref: 'TXN-6120' },
  { id: '4', date: 'Jul 30, 2023', amount: '$2,100.25', status: 'Paid', ref: 'TXN-5591' },
  { id: '5', date: 'Jun 30, 2023', amount: '$2,850.00', status: 'Paid', ref: 'TXN-4022' },
  { id: '6', date: 'May 30, 2023', amount: '$1,900.00', status: 'Paid', ref: 'TXN-3110' },
];

export default function PayoutHistoryScreen() {

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.historyCard} activeOpacity={0.7}>
      <View style={styles.cardLeft}>
        <View style={styles.iconBox}>
          <ArrowUpRight size={20} color="#000" />
        </View>
        <View>
          <Text style={styles.itemDate}>{item.date}</Text>
          <Text style={styles.itemRef}>{item.ref}</Text>
        </View>
      </View>
      
      <View style={styles.cardRight}>
        <Text style={styles.itemAmount}>{item.amount}</Text>
        <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payout History</Text>
        <View style={{width: 28}} />
      </View>

      {/* Filter Section */}
      <View style={styles.filterContainer}>
        <Text style={styles.totalLabel}>Total Earned (2023)</Text>
        <View style={styles.yearSelector}>
          <Text style={styles.yearText}>2023</Text>
          <Calendar size={16} color="#FDBA36" style={{marginLeft: 8}}/>
        </View>
      </View>
      
      <Text style={styles.bigTotal}>$16,350.75</Text>

      {/* History List */}
      <FlatList
        data={HISTORY_DATA}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#1A1A1A',
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFF',
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  // Filter & Total
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
    alignItems: 'center',
  },
  totalLabel: {
    color: '#888',
    fontSize: 14,
    fontWeight: '500',
  },
  yearSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  yearText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  bigTotal: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FDBA36', // Gold Accent
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 24,
  },
  // List
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  historyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FDBA36', // Gold background for icon
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemDate: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  itemRef: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  itemAmount: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ADE80', // Green for Paid
    marginRight: 6,
  },
  statusText: {
    color: '#4ADE80',
    fontSize: 10,
    fontWeight: '600',
  },
});