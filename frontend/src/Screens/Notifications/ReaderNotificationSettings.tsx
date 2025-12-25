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

export default function NotificationScreen() {
  // State for all toggles
  const [muteAll, setMuteAll] = useState(false);
  
  // Community & Social
  const [newComments, setNewComments] = useState(true);
  const [mentions, setMentions] = useState(true);

  // Reading & Discovery
  const [newChapter, setNewChapter] = useState(true);
  const [newShorts, setNewShorts] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(true);
  const [wishlistSale, setWishlistSale] = useState(true);

  // Gamification
  const [achievement, setAchievement] = useState(true);
  const [streakUpdate, setStreakUpdate] = useState(true);

  // Reusable Row Component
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

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Mute All Section */}
        <View style={styles.card}>
          <SettingRow 
            label="Mute All Notification" 
            value={muteAll} 
            onValueChange={setMuteAll} 
            isLast={true}
          />
        </View>

        {/* Community & Social Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Community & Social</Text>
          <SettingRow 
            label="New Comments" 
            value={newComments} 
            onValueChange={setNewComments} 
          />
          <SettingRow 
            label="Mentions (@username)" 
            value={mentions} 
            onValueChange={setMentions} 
            isLast={true}
          />
        </View>

        {/* Reading & Discovery Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Reading & Discovery</Text>
          <SettingRow 
            label="New Chapter" 
            value={newChapter} 
            onValueChange={setNewChapter} 
          />
          <SettingRow 
            label="New Shorts" 
            value={newShorts} 
            onValueChange={setNewShorts} 
          />
          <SettingRow 
            label="Reading(Daily Reminder)" 
            value={dailyReminder} 
            onValueChange={setDailyReminder} 
          />
          <SettingRow 
            label="Wishlist on Sale" 
            value={wishlistSale} 
            onValueChange={setWishlistSale} 
            isLast={true}
          />
        </View>

        {/* Gamification Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Gamification</Text>
          <SettingRow 
            label="Achievement Unlocked" 
            value={achievement} 
            onValueChange={setAchievement} 
          />
          <SettingRow 
            label="Streak Update" 
            value={streakUpdate} 
            onValueChange={setStreakUpdate} 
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
    backgroundColor: '#333333', // Dark gray background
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
    fontWeight: 'bold', // Heavier weight like serif font in image
    color: '#E5E5E5',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif', // Trying to match the serif look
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
    // Optional: Add separator if needed, image doesn't show clear separators but good for UX
    // borderBottomWidth: 1,
    // borderBottomColor: '#333',
  },
  rowLabel: {
    color: '#E5E5E5',
    fontSize: 15,
    flex: 1,
  },
  switch: {
    transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }], // Slightly adjust size if needed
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