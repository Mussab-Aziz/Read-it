import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// --- Types for your Props ---
interface ActionButtonProps {
  icon: string;
}

interface NavItemProps {
  icon: string;
  label: string;
  active?: boolean; // The '?' makes it optional, fixing your TS error
}

const QuoteScreen: React.FC = () => {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#222" />
        
        {/* Top Tag: Book Title */}
        <View style={styles.header}>
          <View style={styles.bookTag}>
            <Icon name="book-open-variant" size={18} color="#FFD700" />
            <Text style={styles.bookTagText}>Lords Of the rings</Text>
          </View>
        </View>

        {/* Main Content Area */}
        <View style={styles.contentContainer}>
          <View style={styles.quoteWrapper}>
            <Text style={styles.quoteIcon}>“</Text>
            <Text style={styles.quoteText}>
              There is nothing outside of yourself that can ever enable you to get
              better, stronger, richer, quicker, or smarter. Everything is within.
              Everything exists. Seek nothing outside of yourself.
            </Text>
            <Text style={styles.authorText}>— Miyamoto Musashi</Text>
            
            <View style={styles.hashtagContainer}>
              <Text style={styles.hashtag}>#discipline</Text>
              <Text style={styles.hashtag}>#warrior</Text>
              <Text style={styles.hashtag}>#mindset</Text>
            </View>
          </View>

          {/* Right Side Floating Actions */}
          <View style={styles.sideActions}>
            <ActionButton icon="heart-outline" />
            <ActionButton icon="comment-text-multiple-outline" />
            <ActionButton icon="share-variant-outline" />
            <ActionButton icon="dots-horizontal" />
          </View>
        </View>

        {/* Bottom Navigation Bar */}
        <View style={styles.bottomNav}>
          <NavItem icon="book-outline" label="Reading" />
          <NavItem icon="timer-outline" label="Shorts" active />
          <NavItem icon="home-outline" label="Home" />
          <NavItem icon="cart-outline" label="Cart" />
          <NavItem icon="account-circle-outline" label="Profile" />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// --- Sub-components with Types ---

const ActionButton: React.FC<ActionButtonProps> = ({ icon }) => (
  <TouchableOpacity style={styles.actionCircle} activeOpacity={0.7}>
    <Icon name={icon} size={28} color="#FFD700" />
  </TouchableOpacity>
);

const NavItem: React.FC<NavItemProps> = ({ icon, label, active = false }) => (
  <TouchableOpacity style={styles.navItem} activeOpacity={0.8}>
    <Icon name={icon} size={24} color={active ? '#FFD700' : '#888'} />
    <Text style={[styles.navLabel, active && { color: '#FFD700' }]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#222',
  },
  header: {
    alignItems: 'center',
    marginTop: 15,
  },
  bookTag: {
    flexDirection: 'row',
    backgroundColor: '#2a2a2a',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#444',
  },
  bookTagText: {
    color: '#FFF',
    marginLeft: 10,
    fontWeight: '600',
    fontSize: 14,
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 25,
    alignItems: 'center',
  },
  quoteWrapper: {
    flex: 1,
    paddingRight: 15,
  },
  quoteIcon: {
    color: '#FFD700',
    fontSize: 50,
    fontWeight: 'bold',
    marginBottom: -10,
    marginLeft: -5,
  },
  quoteText: {
    color: '#FFF',
    fontSize: 24,
    lineHeight: 34,
    fontWeight: '700',
  },
  authorText: {
    color: '#FFD700',
    fontSize: 18,
    marginTop: 25,
    fontWeight: '500',
    fontStyle: 'italic',
  },
  hashtagContainer: {
    flexDirection: 'row',
    marginTop: 20,
  },
  hashtag: {
    color: '#777',
    marginRight: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  sideActions: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#333',
    backgroundColor: '#1a1a1a',
  },
  navItem: {
    alignItems: 'center',
    minWidth: 60,
  },
  navLabel: {
    color: '#888',
    fontSize: 11,
    marginTop: 6,
    fontWeight: '500',
  },
});

export default QuoteScreen;