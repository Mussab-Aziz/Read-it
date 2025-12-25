import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  StatusBar,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, RotateCcw } from 'lucide-react-native';

export default function AuthorNotificationScreen() {
  // --- STATE MANAGEMENT ---
  
  // Master Toggle
  const [muteAll, setMuteAll] = useState(false);
  
  // Moderation & Compliance
  const [contentFlagged, setContentFlagged] = useState(true);
  const [policyUpdate, setPolicyUpdate] = useState(true);

  // Sales & Earnings Notifications
  const [royaltyUpdates, setRoyaltyUpdates] = useState(true);
  const [bookSale, setBookSale] = useState(true);

  // Community Notifications
  const [booksFavorited, setBooksFavorited] = useState(true);
  const [newComments, setNewComments] = useState(true);
  const [bookReviews, setBookReviews] = useState(true);
  const [bookRatings, setBookRatings] = useState(true);

  // --- REUSABLE COMPONENTS ---

  const SettingRow = ({ label, value, onValueChange, isLast = false }: { label: string, value: boolean, onValueChange: (val: boolean) => void, isLast?: boolean }) => (
    <View style={[styles.row, !isLast && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        trackColor={{ false: "#555", true: "#FDBA36" }} // Gold color from image
        thumbColor={value ? "#FFFFFF" : "#f4f3f4"}
        ios_backgroundColor="#3e3e3e"
        onValueChange={onValueChange}
        value={value}
        style={styles.switch}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2C2C2C" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification</Text>
        <View style={{ width: 28 }} /> 
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Mute All Section */}
        <View style={styles.card}>
          <SettingRow 
            label="Mute All Notification" 
            value={muteAll} 
            onValueChange={setMuteAll} 
            isLast={true}
          />
        </View>

        {/* Moderation & Compliance Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Moderation & Compliance</Text>
          <SettingRow 
            label="My Content Flagged" 
            value={contentFlagged} 
            onValueChange={setContentFlagged} 
          />
          <SettingRow 
            label="Policy Update" 
            value={policyUpdate} 
            onValueChange={setPolicyUpdate} 
            isLast={true}
          />
        </View>

        {/* Sales & Earnings Notifications Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Sales & Earnings Notifications</Text>
          <SettingRow 
            label="Royalty/Payout Updates" 
            value={royaltyUpdates} 
            onValueChange={setRoyaltyUpdates} 
          />
          <SettingRow 
            label="Book Sale" 
            value={bookSale} 
            onValueChange={setBookSale} 
            isLast={true}
          />
        </View>

        {/* Community Notifications Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Community Notifications</Text>
          <SettingRow 
            label="Books Added to Favorites" 
            value={booksFavorited} 
            onValueChange={setBooksFavorited} 
          />
          <SettingRow 
            label="New Comments Books" 
            value={newComments} 
            onValueChange={setNewComments} 
          />
          <SettingRow 
            label="Book Reviews" 
            value={bookReviews} 
            onValueChange={setBookReviews} 
          />
          <SettingRow 
            label="Book Ratings" 
            value={bookRatings} 
            onValueChange={setBookRatings} 
            isLast={true}
          />
        </View>

        {/* Reset Button */}
        <TouchableOpacity style={[styles.card, styles.resetButton]} activeOpacity={0.7}>
          <Text style={styles.resetText}>Reset to Default</Text>
          <RotateCcw size={20} color="#FDBA36" />
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#333333', // Dark gray background matching Author View
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#333333',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold', 
    color: '#E5E5E5',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    letterSpacing: 0.5,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#222222', // Darker card background
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  rowBorder: {
    // Optional border if you want distinct lines
    // borderBottomWidth: 1,
    // borderBottomColor: '#2A2A2A',
  },
  rowLabel: {
    color: '#E5E5E5',
    fontSize: 15,
    flex: 1,
  },
  switch: {
    transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingVertical: 18,
  },
  resetText: {
    color: '#E5E5E5',
    fontSize: 16,
    fontWeight: '500',
  },
});