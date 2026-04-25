import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  FlatList,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme/colors';
import { createCoReadingSession } from '../../services/coReadingService';
import { getLibraryBooks } from '../../services/bookService';
import { getFriends, Friend } from '../../services/friendService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

interface SelectionBoxProps {
  label: string;
  subLabel: string;
  icon: string;
  onPress: () => void;
}

interface Book {
  book_id: string;
  title: string;
  author_name: string;
  cover_image_url?: string;
}

const CreateCoReadingPage: React.FC = ({ navigation }: any) => {
  const [sessionName, setSessionName] = useState('');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedFriends, setSelectedFriends] = useState<Friend[]>([]);
  const [showBookModal, setShowBookModal] = useState(false);
  const [showFriendModal, setShowFriendModal] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadBooks();
    loadFriends();
  }, []);

  const loadBooks = async () => {
    try {
      setLoading(true);
      const libraryBooks = await getLibraryBooks();
      setBooks(libraryBooks);
    } catch (error) {
      console.error('Error loading books:', error);
      Alert.alert('Error', 'Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const loadFriends = async () => {
    try {
      const data = await getFriends();
      setFriends(data);
    } catch (error) {
      console.error('Error loading friends:', error);
    }
  };

  const handleLaunchSession = async () => {
    if (!sessionName || !selectedBook || selectedFriends.length === 0) {
      Alert.alert('Missing Information', 'Please fill all fields');
      return;
    }

    try {
      setSubmitting(true);
      const session = await createCoReadingSession({
        session_name: sessionName,
        book_id: selectedBook.book_id,
        participant_ids: selectedFriends.map(f => f.user_id),
      });

      // Navigate to active session
      navigation.navigate('ActiveCoReadingSession', {
        sessionId: session.session_id,
        sessionName: session.session_name,
        book: selectedBook,
      });
    } catch (error: any) {
      console.error('Error creating session:', error);
      Alert.alert('Error', error.response?.data?.error || 'Failed to create session');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background.tertiary} />

        {/* --- Header --- */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="chevron-left" size={30} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Co-Reading Session</Text>
          <View style={{ width: 30 }} />
        </View>

        <View style={styles.content}>
          {/* 1. Session Name Input */}
          <Text style={styles.inputLabel}>Session Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter session name (e.g., 'Evening Book Club')"
            placeholderTextColor={colors.text.tertiary}
            value={sessionName}
            onChangeText={setSessionName}
          />

          {/* 2. Select a Book */}
          <Text style={styles.sectionStep}>1. Select a Book</Text>
          <SelectionBox 
            label={selectedBook ? selectedBook.title : "Choose Book"}
            subLabel={selectedBook ? selectedBook.author_name : "Pick A Book From Library"} 
            icon="book-outline" 
            onPress={() => setShowBookModal(true)}
          />

          {/* 3. Select Co-Readers */}
          <Text style={styles.sectionStep}>2. Select Co-Readers</Text>
          <SelectionBox 
            label={selectedFriends.length > 0 ? `${selectedFriends.length} Friend(s) Selected` : "Choose Friends"}
            subLabel="Pick Friends from Friend List" 
            icon="account-multiple-outline" 
            onPress={() => setShowFriendModal(true)}
          />

          {/* Selected Friends Display */}
          {selectedFriends.length > 0 && (
            <View style={styles.selectedFriendsContainer}>
              {selectedFriends.map((friend) => (
                <View key={friend.user_id} style={styles.friendChip}>
                  <Text style={styles.friendChipText}>{friend.name}</Text>
                  <TouchableOpacity
                    onPress={() => setSelectedFriends(selectedFriends.filter(f => f.user_id !== friend.user_id))}
                  >
                    <Icon name="close-circle" size={18} color={colors.text.tertiary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* --- Launch Button --- */}
        <View style={styles.footer}>
          <TouchableOpacity 
            style={[
              styles.launchButton, 
              (!sessionName || !selectedBook || selectedFriends.length === 0 || submitting) && styles.launchButtonDisabled
            ]}
            onPress={handleLaunchSession}
            disabled={!sessionName || !selectedBook || selectedFriends.length === 0 || submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.text.dark} />
            ) : (
              <Text style={styles.launchButtonText}>Launch Session</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Book Selection Modal */}
        <Modal visible={showBookModal} transparent animationType="slide">
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Book</Text>
                <TouchableOpacity onPress={() => setShowBookModal(false)}>
                  <Icon name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
              {loading ? (
                <View style={styles.modalLoading}>
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              ) : (
                <FlatList
                  data={books}
                  keyExtractor={(item) => item.book_id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.modalItem}
                      onPress={() => {
                        setSelectedBook(item);
                        setShowBookModal(false);
                      }}
                    >
                      <Icon name="book" size={24} color={colors.primary} />
                      <View style={styles.modalItemText}>
                        <Text style={styles.modalItemTitle}>{item.title}</Text>
                        <Text style={styles.modalItemSubtitle}>{item.author_name}</Text>
                      </View>
                      {selectedBook?.book_id === item.book_id && (
                        <Icon name="check-circle" size={24} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  )}
                  ListEmptyComponent={
                    <Text style={styles.emptyText}>No books in your library</Text>
                  }
                />
              )}
            </View>
          </View>
        </Modal>

        {/* Friend Selection Modal */}
        <Modal visible={showFriendModal} transparent animationType="slide">
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Friends</Text>
                <TouchableOpacity onPress={() => setShowFriendModal(false)}>
                  <Icon name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
              <FlatList
                data={friends}
                keyExtractor={(item) => item.user_id}
                renderItem={({ item }) => {
                  const isSelected = selectedFriends.some(f => f.user_id === item.user_id);
                  return (
                    <TouchableOpacity
                      style={styles.modalItem}
                      onPress={() => {
                        if (isSelected) {
                          setSelectedFriends(selectedFriends.filter(f => f.user_id !== item.user_id));
                        } else {
                          setSelectedFriends([...selectedFriends, item]);
                        }
                      }}
                    >
                      <Icon name="account-circle" size={24} color={colors.primary} />
                      <View style={styles.modalItemText}>
                        <Text style={styles.modalItemTitle}>{item.name}</Text>
                      </View>
                      {isSelected && (
                        <Icon name="check-circle" size={24} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  );
                }}
                ListEmptyComponent={
                  <View style={{ padding: 24, alignItems: 'center', gap: 8 }}>
                    <Icon name="account-group-outline" size={48} color={colors.text.tertiary} />
                    <Text style={{ color: colors.text.secondary, fontSize: 15, fontWeight: '600' }}>No friends yet</Text>
                    <Text style={{ color: colors.text.tertiary, fontSize: 13, textAlign: 'center' }}>
                      Go to Profile → Friends to add people
                    </Text>
                  </View>
                }
              />
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// Reusable Selection Component
const SelectionBox: React.FC<SelectionBoxProps> = ({ label, subLabel, icon, onPress }) => (
  <TouchableOpacity style={styles.selectionCard} onPress={onPress}>
    <View style={styles.iconBackground}>
      <Icon name={icon} size={30} color={colors.primary} />
    </View>
    <View style={styles.selectionTextContainer}>
      <Text style={styles.selectionLabel}>{label}</Text>
      <Text style={styles.selectionSubLabel}>{subLabel}</Text>
    </View>
    <Icon name="chevron-right" size={24} color={colors.text.primary} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    height: 60,
    backgroundColor: colors.background.secondary,
  },
  headerTitle: {
    color: colors.text.primary,
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  inputLabel: {
    color: colors.text.secondary,
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  textInput: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    color: colors.text.primary,
    borderWidth: 1.5,
    borderColor: colors.primary,
    marginBottom: 24,
    fontSize: 15,
  },
  sectionStep: {
    color: colors.text.tertiary,
    fontSize: 15,
    marginBottom: 12,
    fontWeight: '500',
  },
  selectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.primary,
    marginBottom: 20,
  },
  iconBackground: {
    backgroundColor: `${colors.primary}20`,
    padding: 12,
    borderRadius: 10,
  },
  selectionTextContainer: {
    flex: 1,
    marginLeft: 14,
  },
  selectionLabel: {
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  selectionSubLabel: {
    color: colors.text.tertiary,
    fontSize: 13,
    marginTop: 2,
  },
  selectedFriendsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: -10,
    marginBottom: 10,
  },
  friendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  friendChipText: {
    color: colors.text.primary,
    fontSize: 13,
    marginRight: 6,
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  launchButton: {
    backgroundColor: colors.primary,
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  launchButtonDisabled: {
    backgroundColor: colors.button.disabled,
    elevation: 0,
    shadowOpacity: 0,
  },
  launchButtonText: {
    color: colors.text.dark,
    fontWeight: '700',
    fontSize: 17,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  modalTitle: {
    color: colors.text.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: `${colors.border.primary}50`,
  },
  modalItemText: {
    flex: 1,
    marginLeft: 14,
  },
  modalItemTitle: {
    color: colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  modalItemSubtitle: {
    color: colors.text.tertiary,
    fontSize: 13,
    marginTop: 2,
  },
  modalLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: colors.text.tertiary,
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 40,
  },
});

export default CreateCoReadingPage;