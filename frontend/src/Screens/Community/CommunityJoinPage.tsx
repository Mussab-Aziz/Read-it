import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// FIX: Declare width to resolve the TS error from your terminal
const { width } = Dimensions.get('window');

const JoinCommunity: React.FC = () => {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#2D2B2B" />

        {/* --- Header --- */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Icon name="chevron-left" size={30} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* --- Book Cover & Title --- */}
        <View style={styles.content}>
          <View style={styles.coverWrapper}>
            <Image
              source={{ uri: 'https://m.media-amazon.com/images/I/81bsw6fnUiL._AC_UF1000,1000_QL80_.jpg' }}
              style={styles.bookCover}
            />
          </View>

          <Text style={styles.bookTitle}>Rich Dad Poor Dad</Text>
          <Text style={styles.bookAuthor}>By James Clear</Text>

          {/* --- Stats Section --- */}
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Icon name="account-group-outline" size={28} color="#FFD700" />
              <Text style={styles.statValue}>12.5k</Text>
              <Text style={styles.statLabel}>Members</Text>
            </View>
            
            <View style={styles.dividerVertical} />

            <View style={styles.statBox}>
              <Icon name="post-outline" size={28} color="#FFD700" />
              <Text style={styles.statValue}>143</Text>
              <Text style={styles.statLabel}>Posts Today</Text>
            </View>
          </View>

          {/* --- About Community Section --- */}
          <View style={styles.aboutSection}>
            <View style={styles.aboutHeader}>
              <View style={styles.accentLine} />
              <Text style={styles.aboutTitle}>ABOUT COMMUNITY</Text>
            </View>
            <Text style={styles.aboutDescription}>
              The official community for Miyamoto Musashi's masterpiece. 
              We discuss strategy, discipline, and applying the Way of 
              the Warrior to modern life. Trending Now
            </Text>
          </View>

          {/* --- Join Button --- */}
          <TouchableOpacity style={styles.joinButton}>
            <Text style={styles.joinButtonText}>Join Community</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D2B2B', // Charcoal background from your design
  },
  header: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 25,
  },
  coverWrapper: {
    width: width * 0.45,
    height: width * 0.65,
    borderRadius: 10,
    elevation: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    marginBottom: 25,
    marginTop: 10,
  },
  bookCover: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  bookTitle: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  bookAuthor: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#383636',
    borderRadius: 15,
    marginTop: 30,
    paddingVertical: 15,
    width: '100%',
    borderWidth: 1,
    borderColor: '#444',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 5,
  },
  statLabel: {
    color: '#666',
    fontSize: 12,
  },
  dividerVertical: {
    width: 1,
    backgroundColor: '#444',
    height: '80%',
    alignSelf: 'center',
  },
  aboutSection: {
    marginTop: 40,
    width: '100%',
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  accentLine: {
    width: 4,
    height: 30,
    backgroundColor: '#FFD700',
    marginRight: 10,
  },
  aboutTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  aboutDescription: {
    color: '#888',
    fontSize: 14,
    lineHeight: 22,
  },
  joinButton: {
    backgroundColor: '#F3C15F',
    width: '100%',
    paddingVertical: 15,
    borderRadius: 15,
    marginTop: 40,
    alignItems: 'center',
  },
  joinButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default JoinCommunity;