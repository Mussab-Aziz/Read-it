import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import { ArrowLeft, Share2, User, Book, Mail } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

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
    console.error('AuthorInfoPage ErrorBoundary caught an error', error, info);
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

function OwnerInfoScreen() {
  // Mock Data based on your requirements
  const ownerData = {
    name: "Miyamoto Musashi",
    penName: "The Ronin",
    email: "musashi.official@dojo.com",
    booksPublished: 12,
    bio: "Legendary swordsman and philosopher. Author of The Book of Five Rings. Dedicated to the way of strategy and discipline.",
    avatar: null // Set to a URL string if you have an image, otherwise shows Icon
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Owner Info</Text>
        <TouchableOpacity style={styles.iconButton}>
          <Share2 size={24} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        
        {/* Avatar Section */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            {ownerData.avatar ? (
              <Image source={{ uri: ownerData.avatar }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <User size={60} color="#FDBA36" strokeWidth={1.5} />
              </View>
            )}
            {/* Online Status Dot */}
            <View style={styles.onlineBadge} />
          </View>
          
          <Text style={styles.ownerName}>{ownerData.name}</Text>
          <Text style={styles.penName}>@{ownerData.penName}</Text>
        </View>

        {/* Stats Card - Specifically requested "No of Books Published" */}
        <View style={styles.statsCard}>
            <View style={styles.statItem}>
                <View style={styles.statIconContainer}>
                    <Book size={24} color="#000" strokeWidth={2} />
                </View>
                <View>
                    <Text style={styles.statValue}>{ownerData.booksPublished}</Text>
                    <Text style={styles.statLabel}>Books Published</Text>
                </View>
            </View>
        </View>

        {/* Details Section */}
        <View style={styles.detailsContainer}>
            
            {/* Email Row */}
            <View style={styles.detailRow}>
                <View style={styles.detailIconWrapper}>
                    <Mail size={20} color="#FDBA36" strokeWidth={2} />
                </View>
                <View style={styles.detailTextWrapper}>
                    <Text style={styles.detailLabel}>Email Address</Text>
                    <Text style={styles.detailValue}>{ownerData.email}</Text>
                </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Bio Row (Optional but good for context) */}
            <View style={styles.detailRow}>
                <View style={styles.detailIconWrapper}>
                    <User size={20} color="#FDBA36" strokeWidth={2} />
                </View>
                <View style={styles.detailTextWrapper}>
                    <Text style={styles.detailLabel}>About Author</Text>
                    <Text style={styles.detailValue} numberOfLines={3}>
                        {ownerData.bio}
                    </Text>
                </View>
            </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.contactButton}
          activeOpacity={0.8}
          onPress={() => {
            try {
              // Handle contact action
              Alert.alert('Contact', 'Contact feature coming soon');
            } catch (e) {
              // eslint-disable-next-line no-console
              console.error('Contact button error', e);
              Alert.alert('Error', String(e));
            }
          }}
        >
            <Ionicons name="chatbubble" size={20} color="#000" style={{ marginRight: 8 }} />
            <Text style={styles.contactButtonText}>Contact Owner</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A', // Dark Theme Background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFF',
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  iconButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: 'center',
    paddingTop: 20,
  },
  // Profile Header
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#FDBA36', // Gold Border
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#252525',
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#FDBA36',
  },
  onlineBadge: {
    width: 20,
    height: 20,
    backgroundColor: '#4ADE80', // Green dot
    borderRadius: 10,
    position: 'absolute',
    bottom: 5,
    right: 5,
    borderWidth: 3,
    borderColor: '#1A1A1A',
  },
  ownerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  penName: {
    fontSize: 16,
    color: '#FDBA36', // Gold Accent
    fontWeight: '500',
  },
  // Stats Card
  statsCard: {
    width: '100%',
    backgroundColor: '#FDBA36', // Gold Background for primary stat
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#FDBA36",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A', // Dark text on Gold
  },
  statLabel: {
    fontSize: 14,
    color: '#1A1A1A',
    opacity: 0.8,
    fontWeight: '600',
  },
  // Details Section
  detailsContainer: {
    width: '100%',
    backgroundColor: '#252525', // Lighter dark for card
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#333',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start', // Align top for multi-line bio
  },
  detailIconWrapper: {
    marginTop: 2,
    marginRight: 16,
  },
  detailTextWrapper: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  detailValue: {
    fontSize: 16,
    color: '#FFF',
    fontWeight: '500',
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 16,
  },
  // Action Button
  contactButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 16,
    borderRadius: 12,
  },
  contactButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default function AuthorInfoPageWrapper() {
  return (
    <ErrorBoundary>
      <OwnerInfoScreen />
    </ErrorBoundary>
  );
}
