import React, { useState, useEffect, useCallback } from 'react';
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
  FlatList,
  Modal,
  ActivityIndicator,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Rocket, Search, X } from 'lucide-react-native';
import Header from '../../components/Header';
import theme from '../../theme';
import { moderateScale } from '../../utils';
import { getAvailableBooks, createCommunity, AvailableBook } from '../../services/communityService';
import { getBookCoverUrl } from '../../services/bookService';

const SetupCommunity: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const [isPrivate, setIsPrivate] = useState(false);
  const [isApprovedOnly, setIsApprovedOnly] = useState(true);
  const [description, setDescription] = useState('');
  const [selectedBook, setSelectedBook] = useState<AvailableBook | null>(null);

  // Book picker modal state
  const [showBookPicker, setShowBookPicker] = useState(false);
  const [books, setBooks] = useState<AvailableBook[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [launching, setLaunching] = useState(false);

  const fetchBooks = useCallback(async (search?: string) => {
    setLoadingBooks(true);
    try {
      const result = await getAvailableBooks(search);
      setBooks(result);
    } catch (err) {
      console.error('Failed to load books:', err);
    } finally {
      setLoadingBooks(false);
    }
  }, []);

  useEffect(() => {
    if (showBookPicker) {
      fetchBooks();
    }
  }, [showBookPicker, fetchBooks]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (showBookPicker && searchQuery.length > 0) {
        fetchBooks(searchQuery);
      } else if (showBookPicker) {
        fetchBooks();
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, showBookPicker, fetchBooks]);

  const handleSelectBook = (book: AvailableBook) => {
    setSelectedBook(book);
    setShowBookPicker(false);
    setSearchQuery('');
  };

  const handleLaunch = async () => {
    if (!selectedBook) {
      Alert.alert('Select a Book', 'Please select a book to create a community for.');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Description Required', 'Please add a description for your community.');
      return;
    }

    setLaunching(true);
    try {
      const community = await createCommunity({
        book_id: selectedBook.book_id,
        name: selectedBook.title,
        description: description.trim(),
        is_private: isPrivate,
        approval_required: isApprovedOnly,
      });
      Alert.alert('Community Launched!', `"${community.name}" has been created successfully.`, [
        { text: 'OK', onPress: () => navigation?.goBack() },
      ]);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to create community';
      Alert.alert('Error', message);
    } finally {
      setLaunching(false);
    }
  };

  const renderBookItem = ({ item }: { item: AvailableBook }) => (
    <TouchableOpacity
      style={styles.bookPickerItem}
      onPress={() => handleSelectBook(item)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: getBookCoverUrl(item.cover_image_url) }}
        style={styles.bookPickerThumb}
      />
      <View style={styles.bookPickerInfo}>
        <Text style={styles.bookPickerTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.bookPickerAuthor} numberOfLines={1}>{item.author_name}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.primary} />

      <Header
        title="Setup Community"
        onBack={() => navigation?.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Community Details Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionLabel}>Community Details</Text>
          <TouchableOpacity
            style={styles.detailsCard}
            activeOpacity={0.85}
            onPress={() => setShowBookPicker(true)}
          >
            {selectedBook ? (
              <>
                <View style={styles.imageWrapper}>
                  <Image
                    source={{ uri: getBookCoverUrl(selectedBook.cover_image_url) }}
                    style={styles.bookThumb}
                  />
                </View>
                <View style={styles.bookInfo}>
                  <Text style={styles.infoLabel}>Community Name</Text>
                  <Text style={styles.bookTitleText}>{selectedBook.title}</Text>
                  <Text style={[styles.infoLabel, { marginTop: theme.spacing.sm }]}>Author</Text>
                  <Text style={styles.authorName}>{selectedBook.author_name}</Text>
                </View>
              </>
            ) : (
              <View style={styles.selectBookPlaceholder}>
                <Search size={moderateScale(24)} color={theme.colors.text.tertiary} />
                <Text style={styles.selectBookText}>Tap to select a book</Text>
                <Text style={styles.selectBookSubtext}>
                  Choose from published books on Read-it
                </Text>
              </View>
            )}
          </TouchableOpacity>
          <Text style={styles.noteText}>The community name is permanently linked to the book title</Text>
        </View>

        {/* About This Group Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionLabel}>About This Community</Text>
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={styles.textArea}
              placeholder="What is this community about? e.g 'A place to discuss daily habits and progress...'"
              placeholderTextColor={theme.colors.text.tertiary}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionLabel}>Community Settings</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={styles.cardTitle}>Private Community</Text>
              <Text style={styles.settingSub}>Only members can see posts and discussions.</Text>
            </View>
            <Switch
              trackColor={{ false: theme.colors.background.tertiary, true: theme.colors.primary }}
              thumbColor={isPrivate ? theme.colors.white : theme.colors.text.secondary}
              onValueChange={setIsPrivate}
              value={isPrivate}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={styles.cardTitle}>Approval Required</Text>
              <Text style={styles.settingSub}>New members need approval to view and post content.</Text>
            </View>
            <Switch
              trackColor={{ false: theme.colors.background.tertiary, true: theme.colors.primary }}
              thumbColor={isApprovedOnly ? theme.colors.white : theme.colors.text.secondary}
              onValueChange={setIsApprovedOnly}
              value={isApprovedOnly}
            />
          </View>
        </View>

        {/* Launch Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.launchButton, launching && styles.launchButtonDisabled]}
            activeOpacity={0.85}
            onPress={handleLaunch}
            disabled={launching}
          >
            {launching ? (
              <ActivityIndicator size="small" color="#000" style={styles.rocketIcon} />
            ) : (
              <Rocket size={moderateScale(20)} color="#000" style={styles.rocketIcon} />
            )}
            <Text style={styles.launchButtonText}>
              {launching ? 'Creating...' : 'Launch Community'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Book Picker Modal */}
      <Modal visible={showBookPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select a Book</Text>
              <TouchableOpacity onPress={() => { setShowBookPicker(false); setSearchQuery(''); }}>
                <X size={moderateScale(24)} color={theme.colors.text.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBar}>
              <Search size={moderateScale(18)} color={theme.colors.text.tertiary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search books..."
                placeholderTextColor={theme.colors.text.tertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
            </View>

            {loadingBooks ? (
              <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
            ) : books.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  {searchQuery ? 'No books found' : 'All books already have communities'}
                </Text>
              </View>
            ) : (
              <FlatList
                data={books}
                renderItem={renderBookItem}
                keyExtractor={(item) => item.book_id}
                contentContainerStyle={styles.bookList}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  content: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  sectionContainer: {
    marginBottom: theme.spacing.xl,
  },
  sectionLabel: {
    color: theme.colors.primary,
    fontSize: moderateScale(13),
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: theme.spacing.md,
    textTransform: 'uppercase',
  },
  /* Community Details Card */
  detailsCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: moderateScale(16),
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  imageWrapper: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
  bookThumb: {
    width: moderateScale(90),
    height: moderateScale(120),
    borderRadius: moderateScale(12),
  },
  bookInfo: {
    flex: 1,
    marginLeft: theme.spacing.lg,
    justifyContent: 'center',
  },
  infoLabel: {
    color: theme.colors.text.tertiary,
    fontSize: moderateScale(11),
    fontWeight: '500',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  bookTitleText: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(18),
    fontWeight: '700',
    marginBottom: theme.spacing.md,
    lineHeight: 24,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorName: {
    color: theme.colors.primary,
    fontSize: moderateScale(13),
    fontWeight: '600',
  },
  noteText: {
    color: theme.colors.text.tertiary,
    fontSize: moderateScale(12),
    textAlign: 'center',
    marginTop: theme.spacing.md,
    lineHeight: 16,
    fontWeight: '500',
  },
  /* Input Card */
  inputCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: moderateScale(16),
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  inputLabel: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(14),
    fontWeight: '600',
    marginBottom: theme.spacing.md,
  },
  textArea: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(13),
    textAlignVertical: 'top',
    height: moderateScale(100),
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.1)',
    fontFamily: theme.fontFamily.regular,
  },
  /* Settings Section */
  settingRow: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: moderateScale(16),
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.15)',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  settingText: {
    flex: 1,
    paddingRight: theme.spacing.md,
  },
  cardTitle: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(14),
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  settingSub: {
    color: theme.colors.text.tertiary,
    fontSize: moderateScale(12),
    lineHeight: 16,
    fontWeight: '500',
  },
  /* Launch Button */
  buttonContainer: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  launchButton: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(14),
    paddingHorizontal: theme.spacing.lg,
    borderRadius: moderateScale(14),
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  launchButtonDisabled: {
    opacity: 0.7,
  },
  launchButtonText: {
    color: '#000',
    fontWeight: '700',
    fontSize: moderateScale(16),
    marginLeft: theme.spacing.md,
    letterSpacing: 0.3,
  },
  rocketIcon: {
    marginRight: theme.spacing.sm,
  },
  /* Select Book Placeholder */
  selectBookPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.lg,
  },
  selectBookText: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(15),
    fontWeight: '600',
    marginTop: theme.spacing.md,
  },
  selectBookSubtext: {
    color: theme.colors.text.tertiary,
    fontSize: moderateScale(12),
    marginTop: theme.spacing.xs,
  },
  /* Book Picker Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.background.primary,
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    maxHeight: '80%',
    paddingBottom: theme.spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  modalTitle: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(18),
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.secondary,
    marginHorizontal: theme.spacing.lg,
    marginVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.15)',
  },
  searchInput: {
    flex: 1,
    color: theme.colors.text.primary,
    fontSize: moderateScale(14),
    paddingVertical: moderateScale(12),
    marginLeft: theme.spacing.sm,
  },
  bookList: {
    paddingHorizontal: theme.spacing.lg,
  },
  bookPickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  bookPickerThumb: {
    width: moderateScale(50),
    height: moderateScale(70),
    borderRadius: moderateScale(8),
  },
  bookPickerInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  bookPickerTitle: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  bookPickerAuthor: {
    color: theme.colors.text.tertiary,
    fontSize: moderateScale(12),
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: moderateScale(40),
  },
  emptyText: {
    color: theme.colors.text.tertiary,
    fontSize: moderateScale(14),
  },
});

export default SetupCommunity;