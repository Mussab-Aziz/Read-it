import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  StatusBar,
  Dimensions, // Added this to fix the 'width' error
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Fix for "Cannot find name 'width'"
const { width } = Dimensions.get('window');

interface StatCardProps {
  icon: string;
  value: string;
  label: string;
}

const CoReaderProgress: React.FC = () => {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#333" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => {}}>
            <Icon name="chevron-left" size={30} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Profile */}
        <View style={styles.profileContainer}>
          <View style={styles.imageWrapper}>
            <Image
              source={{ uri: 'https://randomuser.me/api/portraits/men/1.jpg' }}
              style={styles.profileImage}
            />
          </View>
          <Text style={styles.userName}>Jack Harper</Text>
          <Text style={styles.statusText}>Currently Reading</Text>
        </View>

        <View style={styles.divider} />

        {/* Stats Section */}
        <View style={styles.statsRow}>
          <StatCard icon="book-outline" value="14" label="Pages" />
          <StatCard icon="clock-outline" value="4H" label="Time" />
        </View>

        {/* Live Location Section */}
        <View style={styles.liveLocationContainer}>
          <Text style={styles.sectionTitle}>Live Location</Text>
          <View style={styles.bookCard}>
            <Image
              source={{ uri: 'https://m.media-amazon.com/images/I/81bsw6fnUiL._AC_UF1000,1000_QL80_.jpg' }}
              style={styles.bookThumb}
            />
            <View style={styles.bookInfo}>
              <Text style={styles.bookTitle}>Rich Dad</Text>
              <Text style={styles.bookChapter}>Chapter 7</Text>
              <Text style={styles.bookProgress}>Page 112 of 300</Text>
            </View>
          </View>
        </View>

        {/* Footer Action */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.removeButton}>
            <Text style={styles.removeButtonText}>Remove From Session</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const StatCard: React.FC<StatCardProps> = ({ icon, value, label }) => (
  <View style={styles.statCard}>
    <View style={styles.iconCircle}>
      <Icon name={icon} size={28} color="#FFD700" />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#333333',
  },
  header: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  profileContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  imageWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#555',
    overflow: 'hidden',
    marginBottom: 15,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  userName: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statusText: {
    color: '#00FF00',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#444',
    marginHorizontal: 20,
    marginVertical: 10,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingVertical: 20,
  },
  statCard: {
    backgroundColor: '#444',
    width: width * 0.35, // This is where the error was!
    paddingVertical: 20,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 5,
  },
  iconCircle: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    padding: 10,
    borderRadius: 20,
    marginBottom: 10,
  },
  statValue: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#AAA',
    fontSize: 14,
  },
  liveLocationContainer: {
    paddingHorizontal: 25,
    marginTop: 20,
  },
  sectionTitle: {
    color: '#888',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
  },
  bookCard: {
    backgroundColor: '#444',
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookThumb: {
    width: 50,
    height: 70,
    borderRadius: 5,
  },
  bookInfo: {
    marginLeft: 15,
  },
  bookTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bookChapter: {
    color: '#FFD700',
    fontSize: 13,
    marginVertical: 2,
  },
  bookProgress: {
    color: '#888',
    fontSize: 12,
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 40,
  },
  removeButton: {
    backgroundColor: '#F3C15F',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
  },
  removeButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default CoReaderProgress;