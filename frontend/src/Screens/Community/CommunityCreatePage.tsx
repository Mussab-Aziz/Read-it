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
  Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// FIX: Resolves the "Cannot find name 'width'" error
const { width } = Dimensions.get('window');

interface BookItemProps {
  title: string;
  author: string;
  isAvailable: boolean;
}

const CreateCommunity: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#2D2B2B" />

        {/* --- Header --- */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Icon name="chevron-left" size={30} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Community</Text>
          <View style={{ width: 30 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.instructionText}>Select a book to Create community</Text>
          <Text style={styles.subInstruction}>Note only one community can exist per book</Text>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Icon name="magnify" size={24} color="#666" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search For Book....."
              placeholderTextColor="#666"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Book List - Matching your design layout */}
          <BookItem title="Rich Dad" author="Miyamoto Musashi" isAvailable={false} />
          <BookItem title="Rich Dad" author="Miyamoto Musashi" isAvailable={false} />
          <BookItem title="Rich Dad" author="Miyamoto Musashi" isAvailable={true} />
          <BookItem title="Rich Dad" author="Miyamoto Musashi" isAvailable={true} />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const BookItem: React.FC<BookItemProps> = ({ title, author, isAvailable }) => (
  <TouchableOpacity style={styles.bookCard}>
    <Image
      source={{ uri: 'https://m.media-amazon.com/images/I/81bsw6fnUiL._AC_UF1000,1000_QL80_.jpg' }}
      style={styles.bookImage}
    />
    <View style={styles.bookDetails}>
      <Text style={styles.bookTitle}>{title}</Text>
      <Text style={styles.bookAuthor}>{author}</Text>
      
      <View style={[styles.statusBadge, isAvailable ? styles.availableBg : styles.existsBg]}>
        <Icon 
          name={isAvailable ? "check-circle" : "account-group"} 
          size={16} 
          color={isAvailable ? "#FFF" : "#888"} 
        />
        <Text style={[styles.statusText, isAvailable ? { color: '#FFF' } : { color: '#888' }]}>
          {isAvailable ? "Available" : "Community exists"}
        </Text>
      </View>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D2B2B', // Matches your "Create Community" screenshot
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    height: 60,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  instructionText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 10,
  },
  subInstruction: {
    color: '#666',
    fontSize: 12,
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: '#333',
    borderRadius: 25,
    paddingHorizontal: 15,
    alignItems: 'center',
    height: 45,
    marginBottom: 25,
    borderWidth: 0.5,
    borderColor: '#444',
  },
  searchInput: {
    flex: 1,
    color: '#FFF',
    marginLeft: 10,
  },
  bookCard: {
    flexDirection: 'row',
    backgroundColor: '#383636',
    borderRadius: 15,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#444',
  },
  bookImage: {
    width: 60,
    height: 85,
    borderRadius: 8,
  },
  bookDetails: {
    marginLeft: 15,
    justifyContent: 'center',
  },
  bookTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bookAuthor: {
    color: '#888',
    fontSize: 13,
    marginBottom: 10,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 15,
    alignSelf: 'flex-start',
  },
  availableBg: {
    backgroundColor: '#3D5C11', // Greenish tint from your design
  },
  existsBg: {
    backgroundColor: '#444',
  },
  statusText: {
    fontSize: 11,
    marginLeft: 5,
    fontWeight: '600',
  },
});

export default CreateCommunity;