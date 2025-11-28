import React, { useState, useEffect, useRef, ComponentProps } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  SafeAreaView,
  Alert,
} from 'react-native';
// Using the same icon library that works in your Reader page
import Ionicons from 'react-native-vector-icons/Ionicons';

// 1. Define Settings Interface
interface AuthorNotificationSettings {
  muteAll: boolean;
  contentFlagged: boolean;
  policyUpdate: boolean;
  royaltyUpdates: boolean;
  bookSale: boolean;
  booksToFavorites: boolean;
  newComments: boolean;
  bookReviews: boolean;
  bookRatings: boolean;
}

// 2. The Toggle Component
// Note: We use 'useNativeDriver: false' to match your working Reader page animations
const NotificationToggle = ({
  value,
  onPress,
}: {
  value: boolean;
  onPress: () => void;
}) => {
  const animValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animValue, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: false, // Keep false for layout animations (width/colors)
    }).start();
  }, [value]);

  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [3, 29], // Thumb movement range
  });

  return (
    <TouchableOpacity
      style={[
        styles.toggleContainer,
        { backgroundColor: value ? '#F3BD55' : '#666666' },
      ]}
          onPress={() => {
            try {
              onPress();
            } catch (e) {
              // eslint-disable-next-line no-console
              console.error('NotificationToggle onPress error', e);
              Alert.alert('Error', String(e));
            }
          }}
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

function AuthorNotificationScreen() {
  // 3. Initialize State
  const [settings, setSettings] = useState<AuthorNotificationSettings>({
    muteAll: false,
    contentFlagged: true,
    policyUpdate: true,
    royaltyUpdates: true,
    bookSale: true,
    booksToFavorites: true,
    newComments: true,
    bookReviews: true,
    bookRatings: true,
  });

  // 4. Toggle Handler
  const toggleSetting = (key: keyof AuthorNotificationSettings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const resetToDefault = () => {
    setSettings({
      muteAll: false,
      contentFlagged: true,
      policyUpdate: true,
      royaltyUpdates: true,
      bookSale: true,
      booksToFavorites: true,
      newComments: true,
      bookReviews: true,
      bookRatings: true,
    });
  };

  // Helper to render rows cleanly and make the WHOLE row clickable
  const renderRow = (label: string, key: keyof AuthorNotificationSettings, borderTop = false) => (
    <TouchableOpacity
      style={[styles.row, borderTop && { borderTopWidth: 1, borderTopColor: '#3A3A3A' }]}
      onPress={() => {
        try {
          toggleSetting(key);
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error('renderRow onPress error', e);
          Alert.alert('Error', String(e));
        }
      }}
      activeOpacity={0.7}
    >
      <Text style={styles.rowText}>{label}</Text>
      <NotificationToggle
        value={settings[key]}
        onPress={() => toggleSetting(key)}
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Ionicons name="chevron-back" size={30} color="#D9D9D9" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Mute All Section */}
        <View style={styles.section}>
          {renderRow('Mute All Notification', 'muteAll')}
        </View>

        {/* Moderation & Compliance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Moderation & Compliance</Text>
          {renderRow('My Content Flagged', 'contentFlagged')}
          {renderRow('Policy Update', 'policyUpdate', true)}
        </View>

        {/* Sales & Earnings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sales & Earnings</Text>
          {renderRow('Royalty/Payout Updates', 'royaltyUpdates')}
          {renderRow('Book Sale', 'bookSale', true)}
        </View>

        {/* Community Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Community Notifications</Text>
          {renderRow('Books Added to Favorites', 'booksToFavorites')}
          {renderRow('New Comments', 'newComments', true)}
          {renderRow('Book Reviews', 'bookReviews', true)}
          {renderRow('Book Ratings', 'bookRatings', true)}
        </View>

        {/* Reset Button */}
        <TouchableOpacity
          style={styles.section}
          onPress={() => {
            try {
              resetToDefault();
            } catch (e) {
              // eslint-disable-next-line no-console
              console.error('resetToDefault error', e);
              Alert.alert('Error', String(e));
            }
          }}
          activeOpacity={0.7}
        >
          <View style={styles.row}>
            <Text style={styles.rowText}>Reset to Default</Text>
            <Ionicons name="refresh" size={36} color="#F3BD55" />
          </View>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// 5. Styles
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
    paddingTop: 10,
    paddingBottom: 20,
  },
  section: {
    backgroundColor: '#272828',
    borderRadius: 5,
    marginVertical: 8,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 20,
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
    fontSize: 18,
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
});

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: any }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, info: any) {
    // eslint-disable-next-line no-console
    console.error('Author ErrorBoundary caught an error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
          <Text style={{ color: '#fff', fontSize: 16, marginBottom: 8 }}>An unexpected error occurred.</Text>
          <Text style={{ color: '#fff', fontSize: 12 }}>{String(this.state.error)}</Text>
        </SafeAreaView>
      );
    }
    return this.props.children as any;
  }
}

export default function AuthorNotificationSettingsWrapper() {
  return (
    <ErrorBoundary>
      <AuthorNotificationScreen />
    </ErrorBoundary>
  );
}