import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform
} from 'react-native';
import { 
  ArrowLeft, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PayoutDetailScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payout Detail</Text>
        <TouchableOpacity style={styles.backButton}>
          <HelpCircle size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Status Banner */}
        <View style={styles.statusContainer}>
          <Text style={styles.statusLabel}>Status</Text>
          <View style={styles.statusBadge}>
            <AlertCircle size={16} color="#000" style={{marginRight: 6}} />
            <Text style={styles.statusText}>Processing</Text>
          </View>
        </View>

        {/* Main Amount */}
        <View style={styles.amountContainer}>
          <Text style={styles.amountLabel}>Total Payout Amount</Text>
          <Text style={styles.amountValue}>$3,450.00</Text>
          <Text style={styles.dateLabel}>Scheduled for Nov 30, 2023</Text>
        </View>

        {/* Payment Method Card */}
        <View style={styles.sectionTitleWrapper}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
        </View>
        
        <View style={[styles.card, styles.paymentMethodCard]}>
          <View style={styles.paymentIcon}>
            <CreditCard size={24} color="#FDBA36" />
          </View>
          <View style={{flex: 1}}>
            <Text style={styles.bankName}>Chase Bank</Text>
            <Text style={styles.accountNumber}>**** **** **** 4582</Text>
          </View>
          <TouchableOpacity style={styles.changeButton}>
            <Text style={styles.changeButtonText}>Change</Text>
          </TouchableOpacity>
        </View>

        {/* Breakdown Receipt */}
        <View style={styles.sectionTitleWrapper}>
          <Text style={styles.sectionTitle}>Summary</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Book Sales</Text>
            <Text style={styles.rowValue}>$2,800.00</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Shorts Revenue</Text>
            <Text style={styles.rowValue}>$450.00</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Bonus / Rewards</Text>
            <Text style={styles.rowValue}>$200.00</Text>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Service Fee (5%)</Text>
            <Text style={[styles.rowValue, styles.negative]}>-$172.50</Text>
          </View>
           <View style={styles.row}>
            <Text style={styles.rowLabel}>Tax Withholding</Text>
            <Text style={[styles.rowValue, styles.negative]}>-$27.50</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Net Payout</Text>
            <Text style={styles.totalValue}>$3,450.00</Text>
          </View>
        </View>

      </ScrollView>
      
      {/* Bottom Action */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.downloadButton}>
          <Text style={styles.downloadText}>Download Invoice</Text>
        </TouchableOpacity>
      </View>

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
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  // Status
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 10,
  },
  statusLabel: {
    color: '#888',
    fontSize: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDBA36', // Gold for Processing
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  statusText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },
  // Amount
  amountContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  amountLabel: {
    color: '#AAA',
    fontSize: 14,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amountValue: {
    color: '#FFF',
    fontSize: 42,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  dateLabel: {
    color: '#FDBA36',
    fontSize: 14,
    fontWeight: '500',
  },
  // Sections
  sectionTitleWrapper: {
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  card: {
    backgroundColor: '#2A2A2A',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  // Payment Method
  paymentMethodCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  bankName: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  accountNumber: {
    color: '#888',
    fontSize: 14,
  },
  changeButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#333',
    borderRadius: 8,
  },
  changeButtonText: {
    color: '#FDBA36',
    fontSize: 12,
    fontWeight: '600',
  },
  // Breakdown
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  rowLabel: {
    color: '#AAA',
    fontSize: 14,
  },
  rowValue: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  negative: {
    color: '#EF4444', // Red for deductions
  },
  divider: {
    height: 1,
    backgroundColor: '#444',
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  totalLabel: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    color: '#FDBA36',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // Footer
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#333',
    backgroundColor: '#1A1A1A',
  },
  downloadButton: {
    backgroundColor: '#FDBA36',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  downloadText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});