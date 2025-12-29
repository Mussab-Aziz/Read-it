import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  StatusBar,
  Platform,
  Dimensions,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ArrowLeft, 
  User, 
  Bell, 
  BookOpen, 
  Clock, 
  Trash2, 
  LogOut, 
  ChevronRight,
  Home,
  Plus,
  Coins,
  Smartphone,
  FileBarChart2
} from 'lucide-react-native';
import authService, { User as UserType } from '../../../services/authService';

const { width } = Dimensions.get('window');

export default function AuthorProfileScreen({ navigation }: { navigation: any }) {
  // Default to true since this is the Author View
  const [isAuthorMode, setIsAuthorMode] = useState(true);
  const [user, setUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [switchingRole, setSwitchingRole] = useState(false);

  useEffect(() => {
    loadUserData();

    // Reload profile data when screen comes into focus
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserData();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    // Sync author mode with user role
    if (user) {
      setIsAuthorMode(user.role === 'author');
    }
  }, [user]);

  const loadUserData = async () => {
    try {
      // Always fetch fresh profile data from server
      const userData = await authService.getProfile();
      if (userData) {
        setUser(userData);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      // Fallback to stored user data if fetch fails
      const storedUser = await authService.getUser();
      if (storedUser) {
        setUser(storedUser);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigation.reset({
        index: 0,
        routes: [{ name: 'LoginPage' }],
      });
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleRoleSwitch = async (value: boolean) => {
    const newRole = value ? 'author' : 'reader';
    
    setSwitchingRole(true);
    try {
      const result = await authService.switchRole(newRole);
      
      if (result.status === 'success') {
        // Update local user state
        setUser(result.data.user);
        setIsAuthorMode(newRole === 'author');
        
        Alert.alert('Success', result.message, [
          {
            text: 'OK',
            onPress: () => {
              // Navigate to appropriate home screen based on role
              if (newRole === 'reader') {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'HomepageReader' }],
                });
              } else {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'HomepageAuthor' }],
                });
              }
            },
          },
        ]);
      }
    } catch (error: any) {
      console.error('Role switch error:', error);
      Alert.alert('Error', error.message || 'Failed to switch role');
      // Revert switch state on error
      setIsAuthorMode(!isAuthorMode);
    } finally {
      setSwitchingRole(false);
    }
  };

  // Reusable Menu Item Component
  const MenuItem = ({ icon: Icon, label, hasDivider = false, color = "#E5E5E5", onPress }: { icon: any, label: string, hasDivider?: boolean, color?: string, onPress?: () => void }) => (
    <View>
      <TouchableOpacity activeOpacity={0.7} style={styles.menuItem} onPress={onPress}>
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
      <StatusBar barStyle="light-content" backgroundColor="#3A3A3A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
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
              {user?.profile_image_url ? (
                <Image 
                  source={{ uri: `http://10.0.2.2:3000${user.profile_image_url}` }} 
                  style={styles.avatarImage}
                />
              ) : (
                <User size={50} color="#D4AF37" strokeWidth={1} />
              )}
            </View>
          </View>
          
          {loading ? (
            <ActivityIndicator size="small" color="#F3BD55" style={{ marginVertical: 10 }} />
          ) : (
            <>
              <Text style={styles.userName}>{user?.name || 'User Name'}</Text>
              <Text style={styles.userEmail}>{user?.email || 'user@email.com'}</Text>
            </>
          )}
          
          <TouchableOpacity 
            style={styles.editButton} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('EditProfile')}
          >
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
            onValueChange={handleRoleSwitch}
            value={isAuthorMode}
            disabled={switchingRole}
          />
        </View>

        {/* Menu Items - Author Specific */}
        <View style={styles.menuContainer}>
          {/* Section 1 */}
          <MenuItem icon={Coins} label="Earning" />
          <MenuItem icon={Bell} label="Notification" onPress={() => navigation.navigate('NotificationPage')} hasDivider />
          
          {/* Section 2 */}
          <MenuItem icon={Smartphone} label="Shorts" />
          <MenuItem icon={FileBarChart2} label="Summaries" />
          <MenuItem icon={BookOpen} label="Books Uploaded" onPress={() => navigation.navigate('MyUploads')} hasDivider />
          
          {/* Section 3 - Standard Account Actions */}
          <MenuItem icon={Clock} label="Deactivate Account" onPress={() => navigation.navigate('DeactivateAccount')} />
          <MenuItem icon={Trash2} label="Delete Account" onPress={() => navigation.navigate('DeleteAccount')} />
          <MenuItem icon={LogOut} label="Log Out" onPress={handleLogout} />
        </View>
        
        {/* Spacer for Bottom Nav */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation Bar - Author (3 buttons) */}
      <View style={styles.bottomNav}>
        <NavButton icon={Home} label="Home" onPress={() => navigation.navigate('HomepageAuthor')} />
        <NavButton icon={Plus} label="Upload" onPress={() => navigation.navigate('UploadBook')} />
        <NavButton icon={User} label="Profile" active onPress={() => {}} />
      </View>
    </SafeAreaView>
  );
}

const NavButton = ({ icon: Icon, label, active = false, onPress }: { icon: any, label: string, active?: boolean, onPress?: () => void }) => (
  <TouchableOpacity style={styles.navItem} activeOpacity={0.7} onPress={onPress}>
    <Icon 
      size={28} 
      color={active ? "#D4AF37" : "#D4AF37"} 
      strokeWidth={active ? 2.5 : 2}
    />
    <Text style={[
      styles.navLabel, 
      { color: active ? "#D4AF37" : "#D4AF37" }
    ]}>
      {label}
    </Text>
  </TouchableOpacity>
);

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
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FDFCF7',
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
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FDFCF7',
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
    color: '#FDFCF7',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(253, 252, 247, 0.2)',
    marginHorizontal: 12,
    marginVertical: 4,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#3A3A3A',
    borderTopWidth: 1,
    borderTopColor: '#555',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navLabel: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
    color: '#D4AF37',
  },
});