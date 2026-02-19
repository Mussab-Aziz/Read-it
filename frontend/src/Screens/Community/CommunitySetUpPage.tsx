import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Image,
  Switch,
  Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// FIX: Resolves the "Cannot find name 'width'" error from your earlier terminal logs
const { width } = Dimensions.get('window');

const SetupCommunity: React.FC = () => {
  const [isPrivate, setIsPrivate] = useState(true);
  const [isApprovedOnly, setIsApprovedOnly] = useState(true);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#2D2B2B" />

        {/* --- Header --- */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Icon name="chevron-left" size={30} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Setup Community</Text>
          <View style={{ width: 30 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* Community Details Section */}
          <Text style={styles.sectionLabel}>Community Details</Text>
          <View style={styles.detailsCard}>
            <Image
              source={{ uri: 'https://m.media-amazon.com/images/I/81bsw6fnUiL._AC_UF1000,1000_QL80_.jpg' }}
              style={styles.bookThumb}
            />
            <View style={styles.bookInfo}>
              <Text style={styles.infoLabel}>Community Name</Text>
              <Text style={styles.bookTitleText}>Rich Dad</Text>
              <Text style={styles.infoLabel}>Linked Books</Text>
              <View style={styles.authorRow}>
                <Icon name="book-open-variant" size={16} color="#FFD700" />
                <Text style={styles.authorName}>James Clear</Text>
              </View>
            </View>
          </View>
          <Text style={styles.noteText}>The community name is permanently linked to the book title</Text>

          {/* About This Group Section */}
          <Text style={styles.sectionLabelGold}>About This Group</Text>
          <View style={styles.inputCard}>
            <Text style={styles.cardTitle}>Chapter-wise Threads</Text>
            <TextInput
              style={styles.textArea}
              placeholder="What is this community about? e.g 'A place to discuss daily habits and progress...'"
              placeholderTextColor="#555"
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Settings Section */}
          <Text style={styles.sectionLabelGold}>Settings</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={styles.cardTitle}>Private Community</Text>
              <Text style={styles.settingSub}>Auto-create dedicated discussion channels for all 20 chapters.</Text>
            </View>
            <Switch
              trackColor={{ false: '#444', true: '#F3C15F' }}
              thumbColor={isPrivate ? '#FFF' : '#f4f3f4'}
              onValueChange={setIsPrivate}
              value={isPrivate}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={styles.settingSub}>Only approved members can view and post content.</Text>
            </View>
            <Switch
              trackColor={{ false: '#444', true: '#F3C15F' }}
              thumbColor={isApprovedOnly ? '#FFF' : '#f4f3f4'}
              onValueChange={setIsApprovedOnly}
              value={isApprovedOnly}
            />
          </View>

          {/* Launch Button */}
          <TouchableOpacity style={styles.launchButton}>
            <Text style={styles.launchButtonText}>launch Community</Text>
            <Icon name="rocket-launch" size={24} color="#000" style={styles.rocketIcon} />
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D2B2B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    height: 60,
    borderBottomWidth: 0.5,
    borderBottomColor: '#444',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  sectionLabel: {
    color: '#F3C15F',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  sectionLabelGold: {
    color: '#F3C15F',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 15,
  },
  detailsCard: {
    flexDirection: 'row',
    backgroundColor: '#383636',
    borderRadius: 15,
    padding: 20,
    borderWidth: 1,
    borderColor: '#444',
  },
  bookThumb: {
    width: 80,
    height: 110,
    borderRadius: 8,
  },
  bookInfo: {
    marginLeft: 20,
    justifyContent: 'center',
  },
  infoLabel: {
    color: '#666',
    fontSize: 12,
    marginBottom: 2,
  },
  bookTitleText: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorName: {
    color: '#F3C15F',
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  noteText: {
    color: '#444',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
  },
  inputCard: {
    backgroundColor: '#383636',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: '#444',
  },
  cardTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  textArea: {
    color: '#FFF',
    fontSize: 13,
    textAlignVertical: 'top',
    height: 80,
  },
  settingRow: {
    flexDirection: 'row',
    backgroundColor: '#383636',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: '#444',
    alignItems: 'center',
    marginBottom: 10,
  },
  settingText: {
    flex: 1,
    paddingRight: 10,
  },
  settingSub: {
    color: '#555',
    fontSize: 11,
  },
  launchButton: {
    backgroundColor: '#F3C15F',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: 15,
    marginTop: 30,
    marginBottom: 20,
  },
  launchButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 18,
  },
  rocketIcon: {
    marginLeft: 10,
  },
});

export default SetupCommunity;