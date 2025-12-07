<<<<<<< Updated upstream
import React, { useState, ComponentProps } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  SafeAreaView,
} from 'react-native';
// This is the main change: importing from 'react-native-vector-icons'
import Ionicons from '@react-native-vector-icons/ionicons';

interface NotificationSettings {
  muteAll: boolean;
  newComments: boolean;
  mentions: boolean;
  newChapter: boolean;
  newShorts: boolean;
  readingReminder: boolean;
  wishlistSale: boolean;
  achievementUnlocked: boolean;
  streakUpdate: boolean;
}

const NotificationToggle = ({
  value,
  onValueChange,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
}) => {
  const animValue = React.useRef(new Animated.Value(value ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.timing(animValue, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [3, 29],
  });

  return (
    <TouchableOpacity
      style={[
        styles.toggleContainer,
        { backgroundColor: value ? '#F3BD55' : '#666666' },
      ]}
      onPress={() => onValueChange(!value)}
      activeOpacity={0.8}
    >
      <Animated.View
        style={[
          styles.toggleThumb,
          { transform: [{ translateX }] },
        ]}
      />
    </TouchableOpacity>
  );
};

// This type definition works perfectly with the new import
type IoniconName = ComponentProps<typeof Ionicons>['name'];

const BottomNavItem = ({ icon, label, onPress }: { icon: IoniconName; label: string; onPress?: () => void }) => (
  <TouchableOpacity style={styles.navItem} onPress={onPress}>
    <Ionicons name={icon} size={28} color="#F3BD55" />
    <Text style={styles.navLabel}>{label}</Text>
  </TouchableOpacity>
);

export default function NotificationScreen() {
  const [settings, setSettings] = useState<NotificationSettings>({
    muteAll: true,
    newComments: true,
    mentions: true,
    newChapter: true,
    newShorts: true,
    readingReminder: true,
    wishlistSale: true,
    achievementUnlocked: true,
    streakUpdate: true,
  });

  const toggleSetting = (key: keyof NotificationSettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetToDefault = () => {
    setSettings({
      muteAll: true,
      newComments: true,
      mentions: true,
      newChapter: true,
      newShorts: true,
      readingReminder: true,
      wishlistSale: true,
      achievementUnlocked: true,
      streakUpdate: true,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="chevron-back" size={30} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Mute All Notification */}
        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.rowText}>Mute All Notification</Text>
            <NotificationToggle
              value={settings.muteAll}
              onValueChange={() => toggleSetting('muteAll')}
            />
          </View>
        </View>

        {/* Community & Social */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Community & Social</Text>

          <View style={styles.row}>
            <Text style={styles.rowText}>New Comments</Text>
            <NotificationToggle
              value={settings.newComments}
              onValueChange={() => toggleSetting('newComments')}
            />
          </View>

          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: '#3A3A3A' }]}>
            <Text style={styles.rowText}>Mentions (@username)</Text>
            <NotificationToggle
              value={settings.mentions}
              onValueChange={() => toggleSetting('mentions')}
            />
          </View>
        </View>

        {/* Reading & Discovery */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reading & Discovery</Text>

          <View style={styles.row}>
            <Text style={styles.rowText}>New Chapter</Text>
            <NotificationToggle
              value={settings.newChapter}
              onValueChange={() => toggleSetting('newChapter')}
            />
          </View>

          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: '#3A3A3A' }]}>
            <Text style={styles.rowText}>New Shorts</Text>
            <NotificationToggle
              value={settings.newShorts}
              onValueChange={() => toggleSetting('newShorts')}
            />
          </View>

          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: '#3A3A3A' }]}>
            <Text style={styles.rowText}>Reading(Daily Reminder)</Text>
            <NotificationToggle
              value={settings.readingReminder}
              onValueChange={() => toggleSetting('readingReminder')}
            />
          </View>

          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: '#3A3A3A' }]}>
            <Text style={styles.rowText}>Wishlist on Sale</Text>
            <NotificationToggle
              value={settings.wishlistSale}
              onValueChange={() => toggleSetting('wishlistSale')}
            />
          </View>
        </View>

        {/* Gamification */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gamification</Text>

          <View style={styles.row}>
            <Text style={styles.rowText}>Achievement Unlocked</Text>
            <NotificationToggle
              value={settings.achievementUnlocked}
              onValueChange={() => toggleSetting('achievementUnlocked')}
            />
          </View>

          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: '#3A3A3A' }]}>
            <Text style={styles.rowText}>Streak Update</Text>
            <NotificationToggle
              value={settings.streakUpdate}
              onValueChange={() => toggleSetting('streakUpdate')}
            />
          </View>
        </View>

        {/* Reset to Default */}
        <TouchableOpacity
          style={styles.section}
          onPress={resetToDefault}
          activeOpacity={0.7}
        >
          <View style={styles.row}>
            <Text style={styles.rowText}>Reset to Default</Text>
            <Ionicons name="refresh" size={36} color="#F3BD55" />
          </View>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <BottomNavItem icon="book" label="Reading" />
        <BottomNavItem icon="time" label="Shorts" />
        <BottomNavItem icon="home" label="Home" />
        <BottomNavItem icon="chatbubbles-outline" label="Chats" />
        <BottomNavItem icon="person" label="Profile" />
      </View>
    </SafeAreaView>
=======
﻿import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Linking } from 'react-native';
import SignupOptions from './src/Screens/Login_Signup/SignupOptions';
import LoginPage from './src/Screens/Login_Signup/LoginPage';
import SignupForReader from './src/Screens/Login_Signup/SignupForReader';
import SignupForAuthor from './src/Screens/Login_Signup/SignupForAuthor';
import GenrePreferences from './src/Screens/Login_Signup/GenrePreferences';
import ForgotPassword from './src/Screens/Login_Signup/ForgotPassword';
import ResetPasswordPage from './src/Screens/Login_Signup/ResetPasswordPage';
import ChangePasswordPage from './src/Screens/Login_Signup/ChangePasswordPage';
import HomepageReader from './src/Screens/HomeScreens/HomepageReader';
import HomepageAuthor from './src/Screens/HomeScreens/HomepageAuthor';

const Stack = createNativeStackNavigator();

// Deep linking configuration
const linking = {
  prefixes: ['readit://', 'https://readit.app', 'http://localhost:3000'],
  config: {
    screens: {
      ResetPasswordPage: {
        path: 'reset-password',
        parse: {
          token: (token: string) => token,
        },
      },
      LoginPage: 'login',
      SignupOptions: 'signup',
      ForgotPassword: 'forgot-password',
    },
  },
};

export default function App() {
  console.log('🚀 App starting with full navigation and deep linking...');
  
  return (
    <NavigationContainer 
      linking={linking}
      fallback={<></>}
      onReady={() => {
        console.log('✅ Navigation ready with deep linking support');
      }}
    >
      <Stack.Navigator 
        initialRouteName="SignupOptions" 
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="SignupOptions" component={SignupOptions} />
        <Stack.Screen name="LoginPage" component={LoginPage} />
        <Stack.Screen name="SignupForReader" component={SignupForReader} />
        <Stack.Screen name="SignupForAuthor" component={SignupForAuthor} />
        <Stack.Screen name="GenrePreferences" component={GenrePreferences} />
        <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
        <Stack.Screen name="ResetPasswordPage" component={ResetPasswordPage} />
        <Stack.Screen name="ChangePasswordPage" component={ChangePasswordPage} />
        <Stack.Screen name="HomepageReader" component={HomepageReader} />
        <Stack.Screen name="HomepageAuthor" component={HomepageAuthor} />
      </Stack.Navigator>
    </NavigationContainer>
>>>>>>> Stashed changes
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
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#D9D9D9',
    letterSpacing: 0.72,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 11,
  },
  section: {
    backgroundColor: '#272828',
    borderRadius: 5,
    marginVertical: 8,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '400',
    color: '#FDFCF7',
    paddingHorizontal: 10,
    paddingTop: 10,
    marginBottom: 8,
    letterSpacing: -0.408,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  rowText: {
    fontSize: 24,
    fontWeight: '400',
    color: '#FFFFFF',
    letterSpacing: -0.408,
    flex: 1,
    paddingRight: 10,
  },
  toggleContainer: {
    width: 56,
    height: 31,
    borderRadius: 10,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleThumb: {
    width: 22,
    height: 25,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 5,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 75,
    backgroundColor: '#3A3A3A',
    borderTopWidth: 1,
    borderTopColor: '#555',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#F3BD55',
    marginTop: 4,
  },
});