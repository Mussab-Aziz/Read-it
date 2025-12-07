import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Switch,
  Dimensions,
  useWindowDimensions,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface MenuItemProps {
  icon: string;
  label: string;
  onPress: () => void;
  showDivider?: boolean;
}

interface MyProfileProps {
  onBack: () => void;
  onEditProfile: () => void;
  onNavigate: (screen: string) => void;
}
const MyProfile: React.FC<MyProfileProps> = ({ onBack, onEditProfile, onNavigate }) => {
  const [authorMode, setAuthorMode] = useState(true);
  const { width, height } = useWindowDimensions();

  const isSmallScreen = width < 380;
  const isMediumScreen = width >= 380 && width < 480;
  const isLargeScreen = width >= 480;

  const styles = getResponsiveStyles(width);
  const iconSize = isSmallScreen ? 20 : 24;
  const chevronSize = isSmallScreen ? 16 : 18;

  const MenuItem: React.FC<MenuItemProps> = ({
    icon,
    label,
    onPress,
    showDivider = false,
  }) => (
    <>
      <TouchableOpacity style={styles.menuItem} onPress={onPress}>
        <Ionicons name={icon} size={iconSize} color="#FDFCF7" />
        <Text style={styles.menuLabel}>{label}</Text>
        <Ionicons
          name="chevron-forward"
          size={chevronSize}
          color="#FDFCF7"
          style={styles.chevron}
        />
      </TouchableOpacity>
      {showDivider && <View style={styles.divider} />}
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="chevron-back" size={isSmallScreen ? 22 : 24} color="#FDFCF7" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileSection}>
          <View style={styles.profileCircle}>
            <Ionicons name="person" size={isSmallScreen ? 40 : 50} color="#F3BD55" />
          </View>

          <Text style={styles.userName}>Sabrina Aryan</Text>
          <Text style={styles.userEmail}>SabrinaAry208@gmailcom</Text>

          <TouchableOpacity
            style={styles.editButton}
            onPress={onEditProfile}
          >
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.authorModeSection}>
          <Text style={styles.authorModeLabel}>Author Mode</Text>
          <Switch
            value={authorMode}
            onValueChange={setAuthorMode}
            trackColor={{ false: '#956200', true: '#F3BD55' }}
            thumbColor="#F3BD55"
          />
        </View>

        <View style={styles.menuSection}>
          <MenuItem
            icon="cash"
            label="Earning"
            onPress={() => onNavigate('earning')}
          />
          <MenuItem
            icon="notifications"
            label="Notification"
            onPress={() => onNavigate('notification')}
            showDivider={true}
          />

          <MenuItem
            icon="book"
            label="Shorts"
            onPress={() => onNavigate('shorts')}
          />
          <MenuItem
            icon="search"
            label="Summaries"
            onPress={() => onNavigate('summaries')}
          />
          <MenuItem
            icon="book"
            label="Books Uploaded"
            onPress={() => onNavigate('booksUploaded')}
            showDivider={true}
          />

          <MenuItem
            icon="time"
            label="Deactivate Account"
            onPress={() => onNavigate('deactivate')}
          />
          <MenuItem
            icon="trash"
            label="Delete Account"
            onPress={() => onNavigate('delete')}
          />
          <MenuItem
            icon="log-out"
            label="Log Out"
            onPress={() => onNavigate('logout')}
            showDivider={true}
          />
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => onNavigate('home')}
        >
          <Ionicons name="home" size={isSmallScreen ? 24 : 28} color="#F3BD55" />
          <Text style={styles.navLabel}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => onNavigate('upload')}
        >
          <Ionicons name="add-circle" size={isSmallScreen ? 24 : 28} color="#F3BD55" />
          <Text style={styles.navLabel}>Upload</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => onNavigate('profile')}
        >
          <Ionicons name="person-circle" size={isSmallScreen ? 24 : 28} color="#F3BD55" />
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;
  const isMedium = width >= 380 && width < 480;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#3A3A3A',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: 12,
      gap: 8,
    },
    headerTitle: {
      color: '#FDFCF7',
      fontSize: isSmall ? 18 : 20,
      fontWeight: '500',
      flex: 1,
      textAlign: 'center',
    },
    content: {
      flex: 1,
    },
    profileSection: {
      alignItems: 'center',
      paddingVertical: isSmall ? 16 : 24,
      paddingHorizontal: isSmall ? 12 : 16,
    },
    profileCircle: {
      width: isSmall ? 70 : 84,
      height: isSmall ? 70 : 84,
      borderRadius: isSmall ? 35 : 42,
      borderWidth: 3,
      borderColor: '#F3BD55',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: isSmall ? 12 : 16,
    },
    userName: {
      color: '#FDFCF7',
      fontSize: isSmall ? 20 : 25,
      fontWeight: '500',
      marginBottom: 4,
      textAlign: 'center',
    },
    userEmail: {
      color: '#FDFCF7',
      fontSize: isSmall ? 13 : 15,
      fontWeight: '500',
      marginBottom: isSmall ? 12 : 16,
      textAlign: 'center',
    },
    editButton: {
      backgroundColor: '#2196F3',
      paddingHorizontal: isSmall ? 16 : 24,
      paddingVertical: isSmall ? 6 : 8,
      borderRadius: 5,
    },
    editButtonText: {
      color: '#FFF',
      fontSize: isSmall ? 13 : 15,
      fontWeight: '500',
    },
    authorModeSection: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginHorizontal: isSmall ? 10 : 16,
      marginVertical: isSmall ? 8 : 12,
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 12 : 14,
      backgroundColor: '#FDFCF7',
      borderRadius: 4,
    },
    authorModeLabel: {
      color: '#000',
      fontSize: isSmall ? 16 : 18,
      fontWeight: '600',
    },
    menuSection: {
      marginVertical: isSmall ? 8 : 16,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 12 : 16,
      gap: 10,
    },
    menuLabel: {
      color: '#FDFCF7',
      fontSize: isSmall ? 13 : 15,
      fontWeight: '500',
      flex: 1,
    },
    chevron: {
      marginLeft: 4,
    },
    divider: {
      height: 1,
      backgroundColor: 'rgba(253, 252, 247, 0.2)',
      marginHorizontal: isSmall ? 12 : 16,
    },
    bottomNav: {
      flexDirection: 'row',
      backgroundColor: '#3A3A3A',
      borderTopWidth: 1,
      borderTopColor: '#555',
      paddingBottom: isSmall ? 4 : 8,
      paddingTop: isSmall ? 4 : 8,
    },
    navItem: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: isSmall ? 6 : 8,
    },
    navLabel: {
      color: '#F3BD55',
      fontSize: isSmall ? 10 : 12,
      fontWeight: '800',
      marginTop: 2,
      fontFamily: 'Montserrat',
    },
  });
};

// Wrapper component for navigation
export default function HomepageAuthor() {
  const handleBack = () => {
    console.log('Back pressed');
  };

  const handleEditProfile = () => {
    console.log('Edit profile pressed');
  };

  const handleNavigate = (screen: string) => {
    console.log('Navigate to:', screen);
  };

  return (
    <MyProfile 
      onBack={handleBack}
      onEditProfile={handleEditProfile}
      onNavigate={handleNavigate}
    />
  );
}
