import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  StatusBar,
  Platform,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ChevronLeft, 
  User, 
  Bell, 
  BookOpen, 
  Clock, 
  Trash2, 
  LogOut, 
  ChevronRight,
  Home,
  ShoppingCart,
  Timer,
  Coins,
  Smartphone,
  FileBarChart2
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function AuthorProfileScreen() {
  // Default to true since this is the Author View
  const [isAuthorMode, setIsAuthorMode] = useState(true);

  // Reusable Menu Item Component
  const MenuItem = ({ icon: Icon, label, hasDivider = false, color = "#E5E5E5" }: { icon: any, label: string, hasDivider?: boolean, color?: string }) => (
    <View>
      <TouchableOpacity activeOpacity={0.7} style={styles.menuItem}>
        <View style={styles.menuItemLeft}>
          {/* Fixed width container for icons to ensure perfect alignment */}
          <View style={styles.iconContainer}>
            <Icon size={22} color={color} strokeWidth={1.5} />
          </View>
          <Text style={styles.menuItemText}>{label}</Text>
        </View>
        <ChevronRight size={20} color="#666" />
      </TouchableOpacity>
      {hasDivider && <View style={styles.divider} />}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ChevronLeft size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <View style={{ width: 28 }} /> 
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Info Section */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarCircle}>
              <User size={50} color="#D4AF37" strokeWidth={1} />
            </View>
          </View>
          
          <Text style={styles.userName}>Sabrina Aryan</Text>
          <Text style={styles.userEmail}>SabrinaAry208@gmail.com</Text>
          
          <TouchableOpacity style={styles.editButton} activeOpacity={0.8}>
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Author Mode Switch (Active State) */}
        <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>Author Mode</Text>
          <Switch
            trackColor={{ false: "#767577", true: "#D4AF37" }} // Gold track when true
            thumbColor={isAuthorMode ? "#FFFFFF" : "#f4f3f4"}
            ios_backgroundColor="#3e3e3e"
            onValueChange={setIsAuthorMode}
            value={isAuthorMode}
          />
        </View>

        {/* Menu Items - Author Specific */}
        <View style={styles.menuContainer}>
          {/* Section 1 */}
          <MenuItem icon={Coins} label="Earning" />
          <MenuItem icon={Bell} label="Notification" hasDivider />
          
          {/* Section 2 */}
          <MenuItem icon={Smartphone} label="Shorts" />
          <MenuItem icon={FileBarChart2} label="Summaries" />
          <MenuItem icon={BookOpen} label="Books Uploaded" hasDivider />
          
          {/* Section 3 - Standard Account Actions */}
          <MenuItem icon={Clock} label="Deactivate Account" />
          <MenuItem icon={Trash2} label="Delete Account" />
          <MenuItem icon={LogOut} label="Log Out" />
        </View>
        
        {/* Spacer for Bottom Nav */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation Bar */}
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
      color={active ? "#D4AF37" : "#888"} 
      strokeWidth={active ? 2.5 : 2}
    />
    <Text style={[
      styles.navLabel, 
      { color: active ? "#D4AF37" : "#888" }
    ]}>
      {label}
    </Text>
  </TouchableOpacity>
);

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
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  profileSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#252525',
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#999',
    marginBottom: 16,
  },
  editButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 8,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  editButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 24,
  },
  switchLabel: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
  menuContainer: {
    paddingHorizontal: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 30, // Fixed width to ensure text aligns perfectly vertically even if icon widths vary
    alignItems: 'flex-start',
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 15,
    color: '#E5E5E5',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#333',
    marginHorizontal: 12,
    marginVertical: 4,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#252525',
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
});