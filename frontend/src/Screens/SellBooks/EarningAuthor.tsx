import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ChevronLeft, 
  Plus, 
  Wallet, 
  TrendingUp, 
  Clock, 
  ChevronRight,
  BookOpen,
  Timer,
  Home,
  ShoppingCart,
  User
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

// --- Custom Bar Chart Component ---
const CustomBarChart = () => {
  const data = [40, 65, 50, 80, 55, 90, 70]; // Percentage heights
  const labels = ['10 Aug', '11 Aug', '12 Aug', '13 Aug', '14 Aug', '15 Aug', '16 Aug'];

  return (
    <View style={styles.chartContainer}>
      <View style={styles.chartHeader}>
        <View>
          <Text style={styles.chartTitle}>Last week</Text>
          <Text style={styles.chartSubtitle}>+32.3 (9%)</Text>
        </View>
        <View style={styles.chartLegend}>
          <Text style={styles.legendText}>$500.00</Text>
        </View>
      </View>
      
      {/* Bars Area */}
      <View style={styles.barsContainer}>
        {data.map((height, index) => (
          <View key={index} style={styles.barWrapper}>
            <View style={styles.barTrack}>
              <View 
                style={[
                  styles.barFill, 
                  { height: `${height}%` },
                  // Highlight the highest bar or specific day
                  index === 5 && styles.activeBarFill 
                ]} 
              />
            </View>
            <Text style={styles.barLabel}>{labels[index].split(' ')[0]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default function EarningsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ChevronLeft size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Earnings</Text>
        <View style={{ width: 28 }} /> 
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Balance Section */}
        <View style={styles.balanceContainer}>
          <View>
            <Text style={styles.balanceLabel}>Balance</Text>
            <Text style={styles.balanceAmount}>$50,540.00</Text>
          </View>
          <TouchableOpacity style={styles.addButton}>
            <Plus size={24} color="#000" />
          </TouchableOpacity>
        </View>

        {/* Stats Cards (Gold & Black Theme) */}
        <View style={styles.statsRow}>
          {/* Card 1 - Gold */}
          <View style={[styles.statCard, styles.goldCard]}>
            <View style={styles.iconWrapperBlack}>
              <Wallet size={24} color="#FDBA36" />
            </View>
            <View>
              <Text style={styles.statLabelDark}>Currency</Text>
              <Text style={styles.statValueDark}>$20,321</Text>
            </View>
          </View>

          {/* Card 2 - Dark */}
          <View style={[styles.statCard, styles.darkCard]}>
            <View style={styles.iconWrapperGold}>
              <TrendingUp size={24} color="#000" />
            </View>
            <View>
              <Text style={styles.statLabelLight}>Shares</Text>
              <Text style={styles.statValueLight}>$15,500</Text>
            </View>
          </View>
        </View>

        {/* Charts Section */}
        <Text style={styles.sectionHeader}>Charts</Text>
        <CustomBarChart />

        {/* Payout Detail */}
        <View style={styles.infoCard}>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Payout Detail</Text>
            <Text style={styles.infoSubtitle}>Next Payout On : Nov 30 ,2023</Text>
          </View>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Update</Text>
          </TouchableOpacity>
        </View>

        {/* Payout History */}
        <View style={styles.infoCard}>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Payout History</Text>
          </View>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>History</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Nav (Consistent with previous screens) */}
      <View style={styles.bottomNav}>
        <NavButton icon={BookOpen} label="Reading" />
        <NavButton icon={Timer} label="Shorts" />
        <NavButton icon={Home} label="Home" />
        <NavButton icon={ShoppingCart} label="Cart" />
        <NavButton icon={User} label="Profile" active />
      </View>
    </SafeAreaView>
  );
}

const NavButton = ({ icon: Icon, label, active = false }: { icon: any, label: string, active?: boolean }) => (
  <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
    <Icon 
      size={24} 
      color={active ? "#FDBA36" : "#888"} 
      strokeWidth={active ? 2.5 : 2}
    />
    <Text style={[
      styles.navLabel, 
      { color: active ? "#FDBA36" : "#888" }
    ]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A', // Dark Theme Background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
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
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  // Balance Section
  balanceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 10,
  },
  balanceLabel: {
    color: '#AAA',
    fontSize: 14,
    marginBottom: 4,
  },
  balanceAmount: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FDBA36', // Gold
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Stats Cards
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    height: 110,
    justifyContent: 'space-between',
  },
  goldCard: {
    backgroundColor: '#FDBA36', // Gold Theme
  },
  darkCard: {
    backgroundColor: '#2A2A2A', // Dark Theme
    borderWidth: 1,
    borderColor: '#333',
  },
  iconWrapperBlack: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapperGold: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#FDBA36',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabelDark: {
    color: '#1A1A1A',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 12,
  },
  statValueDark: {
    color: '#1A1A1A',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statLabelLight: {
    color: '#AAA',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 12,
  },
  statValueLight: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // Chart Styles
  sectionHeader: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  chartContainer: {
    backgroundColor: '#2A2A2A',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  chartTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  chartSubtitle: {
    color: '#4ADE80', // Green for positive growth
    fontSize: 14,
    fontWeight: '500',
  },
  chartLegend: {
    backgroundColor: '#333',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  legendText: {
    color: '#FFF',
    fontSize: 12,
  },
  barsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingBottom: 4,
  },
  barWrapper: {
    alignItems: 'center',
    width: '12%',
  },
  barTrack: {
    width: 8,
    height: '100%',
    justifyContent: 'flex-end',
    borderRadius: 4,
    backgroundColor: '#333', // Track background
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#666', // Inactive bar color
    borderRadius: 4,
  },
  activeBarFill: {
    backgroundColor: '#FDBA36', // Gold for active/highest bar
  },
  barLabel: {
    color: '#888',
    fontSize: 10,
    marginTop: 8,
  },
  // Info Cards (Payout)
  infoCard: {
    backgroundColor: '#FFF', // White cards as per prototype, or could be dark. Prototype has white.
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  infoSubtitle: {
    color: '#666',
    fontSize: 12,
  },
  actionButton: {
    backgroundColor: '#1A1A1A', // Fixed: Removed duplicate key
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#FDBA36', // Gold text
    fontSize: 14,
    fontWeight: '600',
  },
  // Bottom Nav
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#1A1A1A',
    borderTopWidth: 1,
    borderTopColor: '#333',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '500',
  },
})