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
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ArrowLeft, 
  User, 
  Heart, 
  Upload, 
  Bell, 
  BookOpen, 
  CreditCard, 
  Clock, 
  Trash2, 
  LogOut, 
  ChevronRight,
  Home,
  ShoppingCart,
  Timer,
  Book
} from 'lucide-react-native';
import authService, { User as UserType } from '../../../services/authService';

const { width } = Dimensions.get('window');

export default function ProfileScreen({ navigation }: { navigation: any }) {
  const [isAuthorMode, setIsAuthorMode] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPenNameModal, setShowPenNameModal] = useState(false);
  const [penName, setPenName] = useState('');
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
      if (user.pen_name) {
        setPenName(user.pen_name);
      }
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
    
    // If switching to author and no pen name, show modal
    if (value && (!user?.pen_name || user.pen_name.trim() === '')) {
      setShowPenNameModal(true);
      return;
    }

    // Proceed with role switch
    await performRoleSwitch(newRole);
  };

  const performRoleSwitch = async (newRole: 'reader' | 'author', providedPenName?: string) => {
    setSwitchingRole(true);
    try {
      const result = await authService.switchRole(newRole, providedPenName);
      
      if (result.status === 'success') {
        // Update local user state
        setUser(result.data.user);
        setIsAuthorMode(newRole === 'author');
        
        Alert.alert('Success', result.message, [
          {
            text: 'OK',
            onPress: () => {
              // Navigate to appropriate home screen based on role
              if (newRole === 'author') {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'HomepageAuthor' }],
                });
              } else {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'HomepageReader' }],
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
      setShowPenNameModal(false);
    }
  };

  const handlePenNameSubmit = () => {
    if (!penName || penName.trim() === '') {
      Alert.alert('Error', 'Please enter a pen name');
      return;
    }

    performRoleSwitch('author', penName.trim());
  };

  // Reusable Menu Item Component
  const MenuItem = ({ icon: Icon, label, hasDivider = false, color = "#E5E5E5", onPress }: { icon: any, label: string, hasDivider?: boolean, color?: string, onPress?: () => void }) => (
    <View>
      <TouchableOpacity activeOpacity={0.7} style={styles.menuItem} onPress={onPress}>
        <View style={styles.menuItemLeft}>
          <Icon size={22} color={color} strokeWidth={1.5} />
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
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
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
            onPress={() => navigation.navigate('ReaderEditProfile')}
          >
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Author Mode Switch */}
        <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>Author Mode</Text>
          <Switch
            trackColor={{ false: "#767577", true: "#D4AF37" }}
            thumbColor={isAuthorMode ? "#FFFFFF" : "#f4f3f4"}
            ios_backgroundColor="#3e3e3e"
            onValueChange={handleRoleSwitch}
            value={isAuthorMode}
            disabled={switchingRole}
          />
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          <MenuItem icon={Heart} label="My Books" onPress={() => navigation.navigate('ReaderLibrary')} />
          <MenuItem icon={Upload} label="My Uploads" onPress={() => navigation.navigate('MyUploadsReader')} hasDivider />
          
          <MenuItem icon={Bell} label="Notification" onPress={() => navigation.navigate('NotificationPage')} />
          <MenuItem icon={Book} label="Genre Preferences" onPress={() => navigation.navigate('GenrePreferencesEdit')} />
          <MenuItem icon={CreditCard} label="Payment" onPress={() => navigation.navigate('PaymentMethodPage')} hasDivider />
          
          <MenuItem icon={Clock} label="Deactivate Account" onPress={() => navigation.navigate('DeactivateAccount')} />
          <MenuItem icon={Trash2} label="Delete Account" onPress={() => navigation.navigate('DeleteAccount')} />
          <MenuItem icon={LogOut} label="Log Out" onPress={handleLogout} />
        </View>
        
        {/* Bottom padding to ensure content isn't hidden behind nav bar */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        <NavButton icon={BookOpen} label="Reading" onPress={() => navigation.navigate('ReaderLibrary')} />
        <NavButton icon={Timer} label="Shorts" onPress={() => {}} />
        <NavButton icon={Home} label="Home" onPress={() => navigation.navigate('HomepageReader')} />
        <NavButton icon={ShoppingCart} label="Cart" onPress={() => navigation.navigate('CartPage')} />
        <NavButton icon={User} label="Profile" active onPress={() => {}} />
      </View>

      {/* Pen Name Modal */}
      <Modal
        visible={showPenNameModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setShowPenNameModal(false);
          setIsAuthorMode(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter Your Pen Name</Text>
            <Text style={styles.modalSubtitle}>
              A pen name is required to switch to author mode
            </Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder="Pen Name"
              placeholderTextColor="#999"
              value={penName}
              onChangeText={setPenName}
              autoCapitalize="words"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowPenNameModal(false);
                  setIsAuthorMode(false);
                }}
              >
                <Text style={styles.modalButtonTextCancel}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSubmit]}
                onPress={handlePenNameSubmit}
                disabled={switchingRole}
              >
                {switchingRole ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Text style={styles.modalButtonTextSubmit}>Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const NavButton = ({ icon: Icon, label, active = false, onPress }: { icon: any, label: string, active?: boolean, onPress?: () => void }) => (
  <TouchableOpacity style={styles.navItem} activeOpacity={0.7} onPress={onPress}>
    <Icon 
      size={24} 
      color={active ? "#F3BD55" : "#888"} 
      strokeWidth={active ? 2.5 : 2}
    />
    <Text style={[
      styles.navLabel, 
      { color: active ? "#F3BD55" : "#888" }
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
    backgroundColor: '#3B82F6', // Bright blue
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 8,
    shadowColor: '#3B82F6',
    shadowOffset: {
      width: 0,
      height: 4,
    },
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
    gap: 16, // Note: 'gap' works in newer RN versions, use marginLeft on Text for older
  },
  menuItemText: {
    fontSize: 15,
    color: '#FDFCF7',
    marginLeft: 16,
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
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: '#555',
    backgroundColor: '#3A3A3A',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navLabel: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '800',
    color: '#F3BD55',
    fontFamily: 'Montserrat',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#EAF4F4',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#C4CCCC',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    width: '100%',
    backgroundColor: '#3A3A3A',
    borderRadius: 8,
    padding: 12,
    color: '#EAF4F4',
    fontSize: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#555',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#555',
  },
  modalButtonSubmit: {
    backgroundColor: '#F3BD55',
  },
  modalButtonTextCancel: {
    color: '#EAF4F4',
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtonTextSubmit: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
});