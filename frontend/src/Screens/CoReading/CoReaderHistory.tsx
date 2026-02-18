import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// FIX: Define width to resolve the TS error you encountered earlier
const { width } = Dimensions.get('window');

// Interface for the session history cards
interface HistoryCardProps {
  title: string;
  subtitle: string;
  time: string;
  duration?: string;
  pagesRead?: string;
  isCompleted?: boolean;
}

const CoReadingHistory: React.FC = () => {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#222" />

        {/* --- Header --- */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Icon name="chevron-left" size={30} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Co Reading History</Text>
          <TouchableOpacity>
            <Icon name="magnify" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Ongoing/Recent Session */}
          <HistoryCard
            title="Rich Dad"
            subtitle="Strategy Masterclass"
            time="Today 2:30 PM"
            duration="45m Season"
            pagesRead="12 Pages Read"
          />

          {/* Completed Session */}
          <HistoryCard
            title="Rich Dad"
            subtitle="Strategy Masterclass"
            time="Yesterday"
            isCompleted={true}
          />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const HistoryCard: React.FC<HistoryCardProps> = ({
  title,
  subtitle,
  time,
  duration,
  pagesRead,
  isCompleted,
}) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <Text style={styles.bookTitle}>{title}</Text>
      <Text style={styles.timestamp}>{time}</Text>
    </View>

    <View style={styles.cardBody}>
      <Image
        source={{ uri: 'https://m.media-amazon.com/images/I/81bsw6fnUiL._AC_UF1000,1000_QL80_.jpg' }}
        style={styles.bookThumb}
      />
      <View style={styles.sessionInfo}>
        <Text style={styles.sessionTitle}>{subtitle}</Text>
        <View style={styles.participantRow}>
          <Image source={{ uri: 'https://randomuser.me/api/portraits/men/1.jpg' }} style={styles.avatar} />
          <Image source={{ uri: 'https://randomuser.me/api/portraits/women/2.jpg' }} style={styles.avatar} />
          <Image source={{ uri: 'https://randomuser.me/api/portraits/men/3.jpg' }} style={styles.avatar} />
          <Text style={styles.othersText}>+ others</Text>
        </View>
      </View>
    </View>

    <View style={styles.cardFooter}>
      {isCompleted ? (
        <View style={styles.footerStat}>
          <Icon name="trophy-outline" size={20} color="#FFD700" />
          <Text style={styles.footerText}>Completed</Text>
        </View>
      ) : (
        <>
          <View style={styles.footerStat}>
            <Icon name="fire" size={20} color="#FF6347" />
            <Text style={styles.footerText}>{duration}</Text>
          </View>
          <View style={styles.footerStat}>
            <Icon name="star" size={20} color="#FFD700" />
            <Text style={styles.footerText}>{pagesRead}</Text>
          </View>
        </>
      )}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#222',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 70,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    backgroundColor: '#333',
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    width: '100%',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  bookTitle: {
    color: '#FFD700',
    fontWeight: '700',
    fontSize: 14,
  },
  timestamp: {
    color: '#888',
    fontSize: 12,
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookThumb: {
    width: 50,
    height: 70,
    borderRadius: 5,
  },
  sessionInfo: {
    marginLeft: 15,
    flex: 1,
  },
  sessionTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    marginRight: -8, // Stacked effect
  },
  othersText: {
    color: '#FFD700',
    fontSize: 12,
    marginLeft: 15,
  },
  cardFooter: {
    flexDirection: 'row',
    marginTop: 15,
    borderTopWidth: 0.5,
    borderTopColor: '#444',
    paddingTop: 12,
  },
  footerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  footerText: {
    color: '#888',
    fontSize: 12,
    marginLeft: 8,
  },
});

export default CoReadingHistory;