import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ChevronLeft, RotateCw, BookOpen, Clock, Home, MessageCircle, User } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

const Tab = createBottomTabNavigator();

// ===== TOGGLE COMPONENT =====
interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

function Toggle({ checked, onChange, label }: ToggleProps) {
  const translateX = useSharedValue(checked ? 29 : 3);

  React.useEffect(() => {
    translateX.value = withSpring(checked ? 29 : 3);
  }, [checked, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={styles.toggleContainer}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <TouchableOpacity
        style={[styles.toggle, checked ? styles.toggleOn : styles.toggleOff]}
        onPress={() => onChange(!checked)}
        activeOpacity={0.7}
      >
        <Animated.View style={[styles.knob, animatedStyle]} />
      </TouchableOpacity>
    </View>
  );
}

// ===== NOTIFICATION SCREEN =====
function NotificationScreen() {
  const [muteAll, setMuteAll] = useState(true);
  const [contentFlagged, setContentFlagged] = useState(true);
  const [policyUpdate, setPolicyUpdate] = useState(true);
  const [royaltyUpdates, setRoyaltyUpdates] = useState(true);
  const [bookSale, setBookSale] = useState(true);
  const [booksToFavorites, setBooksToFavorites] = useState(true);
  const [newComments, setNewComments] = useState(true);
  const [bookReviews, setBookReviews] = useState(true);
  const [bookRatings, setBookRatings] = useState(true);

  const resetToDefault = () => {
    setMuteAll(true);
    setContentFlagged(true);
    setPolicyUpdate(true);
    setRoyaltyUpdates(true);
    setBookSale(true);
    setBooksToFavorites(true);
    setNewComments(true);
    setBookReviews(true);
    setBookRatings(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ChevronLeft size={28} color="#D9D9D9" strokeWidth={3} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Toggle
            checked={muteAll}
            onChange={setMuteAll}
            label="Mute All Notification"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Moderation & Compliance</Text>
          <Toggle
            checked={contentFlagged}
            onChange={setContentFlagged}
            label="My Content Flagged"
          />
          <Toggle
            checked={policyUpdate}
            onChange={setPolicyUpdate}
            label="Policy Update"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sales & Earnings Notifications</Text>
          <Toggle
            checked={royaltyUpdates}
            onChange={setRoyaltyUpdates}
            label="Royalty/Payout Updates"
          />
          <Toggle
            checked={bookSale}
            onChange={setBookSale}
            label="Book Sale"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Community Notifications</Text>
          <Toggle
            checked={booksToFavorites}
            onChange={setBooksToFavorites}
            label="Books Added to Favorites"
          />
          <Toggle
            checked={newComments}
            onChange={setNewComments}
            label="New Comments Books"
          />
          <Toggle
            checked={bookReviews}
            onChange={setBookReviews}
            label="Book Reviews"
          />
          <Toggle
            checked={bookRatings}
            onChange={setBookRatings}
            label="Book Ratings"
          />
        </View>

        <TouchableOpacity
          style={styles.resetButton}
          onPress={resetToDefault}
          activeOpacity={0.7}
        >
          <Text style={styles.resetText}>Reset to Default</Text>
          <RotateCw size={36} color="#F3BD55" />
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ===== PLACEHOLDER SCREEN =====
function PlaceholderScreen({ title }: { title: string }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ width: 28 }} />
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 28 }} />
      </View>
      <View style={styles.placeholderContent}>
        <Text style={styles.placeholder}>This page is under construction</Text>
        <Text style={styles.subtext}>Continue prompting to add content</Text>
      </View>
    </SafeAreaView>
  );
}

// ===== SCREEN COMPONENTS =====
function ReadingScreen() {
  return <PlaceholderScreen title="Reading" />;
}

function ShortsScreen() {
  return <PlaceholderScreen title="Shorts" />;
}

function ChatsScreen() {
  return <PlaceholderScreen title="Chats" />;
}

function ProfileScreen() {
  return <PlaceholderScreen title="Profile" />;
}

// ===== MAIN APP (exported as a named screen component) =====
export default function AuthorNotificationSettings() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            tabBarStyle: {
              backgroundColor: '#3A3A3A',
              borderTopColor: '#555',
              borderTopWidth: 1,
              height: 75,
            },
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '800',
              color: '#F3BD55',
              marginTop: 4,
            },
            tabBarIconStyle: {
              marginTop: 4,
            },
            headerShown: false,
          }}
        >
          <Tab.Screen
            name="Reading"
            component={ReadingScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <BookOpen size={28} color={focused ? '#F3BD55' : '#999'} />
              ),
            }}
          />
          <Tab.Screen
            name="Shorts"
            component={ShortsScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <Clock size={28} color={focused ? '#F3BD55' : '#999'} />
              ),
            }}
          />
          <Tab.Screen
            name="Home"
            component={NotificationScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <Home size={28} color={focused ? '#F3BD55' : '#999'} />
              ),
            }}
          />
          <Tab.Screen
            name="Chats"
            component={ChatsScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <MessageCircle size={28} color={focused ? '#F3BD55' : '#999'} />
              ),
            }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{
              tabBarIcon: ({ focused }) => (
                <User size={28} color={focused ? '#F3BD55' : '#999'} />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

// ===== STYLES =====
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
    height: 80,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    color: '#D9D9D9',
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Inknut Antiqua',
    letterSpacing: 0.72,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 20,
  },
  section: {
    backgroundColor: '#272828',
    borderRadius: 5,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#FDFCF7',
    fontSize: 20,
    fontWeight: '400',
    fontFamily: 'Poppins',
    marginBottom: 16,
    letterSpacing: -0.408,
  },
  resetButton: {
    backgroundColor: '#272828',
    borderRadius: 5,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  resetText: {
    color: '#FDFCF7',
    fontSize: 20,
    fontWeight: '400',
    fontFamily: 'Poppins',
    letterSpacing: -0.408,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  toggleLabel: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '400',
    fontFamily: 'Poppins',
    flex: 1,
  },
  toggle: {
    width: 56,
    height: 31,
    borderRadius: 10,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleOn: {
    backgroundColor: '#F3BD55',
  },
  toggleOff: {
    backgroundColor: '#555555',
  },
  knob: {
    width: 23,
    height: 25,
    borderRadius: 12.4,
    backgroundColor: '#FFFFFF',
  },
  placeholderContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  placeholder: {
    color: '#D9D9D9',
    fontSize: 18,
    fontFamily: 'Poppins',
    marginBottom: 8,
  },
  subtext: {
    color: '#FDFCF7',
    fontSize: 16,
    fontFamily: 'Poppins',
  },
});
