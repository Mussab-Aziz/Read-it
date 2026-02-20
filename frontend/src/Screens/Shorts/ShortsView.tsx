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
import { colors } from '../../theme';
import BottomNav from '../../components/BottomNav';

// --- Types for your Props ---
interface ActionButtonProps {
  icon: string;
}

const QuoteScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />
        
        {/* Top Tag: Book Title */}
        <View style={styles.header}>
          <View style={styles.bookTag}>
            <Icon name="book-open-variant" size={18} color={colors.primary} />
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

        <BottomNav
          activeTab="Shorts"
          mode="reader"
          onNavigate={(screen, animation) => navigation.navigate(screen as never, { animation } as never)}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// --- Sub-components with Types ---

const ActionButton: React.FC<ActionButtonProps> = ({ icon }) => (
  <TouchableOpacity style={styles.actionCircle} activeOpacity={0.7}>
    <Icon name={icon} size={28} color={colors.primary} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    alignItems: 'center',
    marginTop: 15,
  },
  bookTag: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: colors.border.primary,
  },
  bookTagText: {
    color: colors.text.primary,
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
    color: colors.primary,
    fontSize: 50,
    fontWeight: 'bold',
    marginBottom: -10,
    marginLeft: -5,
  },
  quoteText: {
    color: colors.text.primary,
    fontSize: 24,
    lineHeight: 34,
    fontWeight: '700',
  },
  authorText: {
    color: colors.primary,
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
    color: colors.text.muted,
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
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },
});

export default QuoteScreen;