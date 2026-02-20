import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Platform,
  Modal,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CloudUpload,
  Check,
  Link2,
  BookOpen,
  Search,
  X,
  ChevronRight,
  Music,
  FileAudio,
  Trash2,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
} from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';
import { API_ENDPOINTS } from '../../config/api';
import { getBookCoverUrl, type Book } from '../../services/bookService';

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

interface AudioFile {
  name: string;
  uri: string;
  size?: number;
}

// ────────────────────────────────────────────────────────────
// Main Component
// ────────────────────────────────────────────────────────────

const AddAudioBook: React.FC<{ navigation?: any }> = ({ navigation }) => {
  // --- Linked ebook state ---
  const [linkedBook, setLinkedBook] = useState<Book | null>(null);
  const [showBookPicker, setShowBookPicker] = useState(false);
  const [myBooks, setMyBooks] = useState<Book[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [bookSearchQuery, setBookSearchQuery] = useState('');

  // --- Audio file state ---
  const [audioFile, setAudioFile] = useState<AudioFile | null>(null);



  // --- Fetch user's own books ---
  const fetchMyBooks = useCallback(async () => {
    setLoadingBooks(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(API_ENDPOINTS.BOOKS.MY_BOOKS, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (data.status === 'success' && data.data?.books) {
        setMyBooks(data.data.books);
      }
    } catch (error) {
      console.error('Failed to fetch books:', error);
    } finally {
      setLoadingBooks(false);
    }
  }, []);

  useEffect(() => {
    fetchMyBooks();
  }, [fetchMyBooks]);

  // --- Filtered books for search ---
  const filteredBooks = myBooks.filter((b) => {
    const q = bookSearchQuery.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.author_name.toLowerCase().includes(q)
    );
  });

  const handleSelectBook = (book: Book) => {
    setLinkedBook(book);
    setShowBookPicker(false);
    setBookSearchQuery('');
  };

  const handleRemoveLink = () => setLinkedBook(null);

  // TODO: integrate a real file picker (e.g. react-native-document-picker)
  const handlePickAudioFile = () => {
    // Placeholder — replace with actual document picker call
    setAudioFile({
      name: 'audiobook-sample.mp3',
      uri: 'file:///placeholder',
      size: 45_200_000,
    });
  };

  const handleRemoveAudioFile = () => setAudioFile(null);

  const canSubmit = !!linkedBook && !!audioFile;

  // ──────────────────────────────────────────────────────────
  // Render
  // ──────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

      <Header
        title="Add Audio Book"
        onBack={() => navigation?.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ─── Link Ebook Section ─── */}
        <Text style={styles.sectionTitle}>
          Link an Ebook<Text style={styles.requiredStar}> *</Text>
        </Text>
        <Text style={styles.sectionSubtitle}>
          Select one of your uploaded ebooks to create an audio version
        </Text>

        {linkedBook ? (
          <View style={styles.linkedBookCard}>
            <Image
              source={{ uri: getBookCoverUrl(linkedBook.cover_image_url) }}
              style={styles.linkedBookCover}
            />
            <View style={styles.linkedBookInfo}>
              <Text style={styles.linkedBookTitle} numberOfLines={2}>
                {linkedBook.title}
              </Text>
              <Text style={styles.linkedBookAuthor} numberOfLines={1}>
                {linkedBook.author_name}
              </Text>
              <View style={styles.linkedBadge}>
                <Link2 size={moderateScale(12)} color={colors.primary} />
                <Text style={styles.linkedBadgeText}>Linked</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.unlinkButton}
              onPress={handleRemoveLink}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={moderateScale(18)} color={colors.text.tertiary} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.selectBookButton}
            activeOpacity={0.7}
            onPress={() => setShowBookPicker(true)}
          >
            <View style={styles.selectBookIconCircle}>
              <BookOpen size={moderateScale(24)} color={colors.primary} />
            </View>
            <View style={styles.selectBookTextContainer}>
              <Text style={styles.selectBookLabel}>Choose from your books</Text>
              <Text style={styles.selectBookHint}>
                Only your uploaded ebooks will appear
              </Text>
            </View>
            <ChevronRight size={moderateScale(20)} color={colors.text.tertiary} />
          </TouchableOpacity>
        )}

        {/* ─── Audio Upload Section ─── */}
        <View style={styles.uploadSection}>
          <Text style={styles.sectionTitle}>
            Upload Audio File<Text style={styles.requiredStar}> *</Text>
          </Text>
          <Text style={styles.sectionSubtitle}>
            Supported formats: .mp3, .wav, .m4a, .aac, .ogg
          </Text>

          {audioFile ? (
            <View style={styles.audioFileCard}>
              <View style={styles.audioFileIconBg}>
                <FileAudio size={moderateScale(24)} color={colors.status.info} />
              </View>
              <View style={styles.audioFileInfo}>
                <Text style={styles.audioFileName} numberOfLines={1}>
                  {audioFile.name}
                </Text>
                {audioFile.size && (
                  <Text style={styles.audioFileSize}>
                    {(audioFile.size / 1_000_000).toFixed(1)} MB
                  </Text>
                )}
              </View>
              <TouchableOpacity
                style={styles.audioFileRemove}
                onPress={handleRemoveAudioFile}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Trash2 size={moderateScale(18)} color={colors.status.error} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.uploadBox}
              activeOpacity={0.7}
              onPress={handlePickAudioFile}
            >
              <View style={styles.uploadIconCircle}>
                <Music size={moderateScale(28)} color={colors.status.info} />
              </View>
              <Text style={styles.uploadText}>
                Tap to select an audio file
              </Text>
              <Text style={styles.uploadDivider}>OR</Text>
              <View style={styles.browseButton}>
                <CloudUpload size={moderateScale(14)} color={colors.status.info} />
                <Text style={styles.browseButtonText}>Browse files</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* ─── Submit ─── */}
        <TouchableOpacity
          style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
          activeOpacity={canSubmit ? 0.85 : 1}
          disabled={!canSubmit}
        >
          <Text style={[styles.submitText, !canSubmit && styles.submitTextDisabled]}>
            Submit
          </Text>
        </TouchableOpacity>

        <View style={{ height: spacing['3xl'] }} />
      </ScrollView>

      {/* ═══════════════════════════════════════════════════════ */}
      {/*  Book Picker Modal                                     */}
      {/* ═══════════════════════════════════════════════════════ */}
      <Modal
        visible={showBookPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowBookPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select an Ebook</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowBookPicker(false);
                  setBookSearchQuery('');
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={moderateScale(22)} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            {/* Search bar */}
            <View style={styles.searchBar}>
              <Search size={moderateScale(18)} color={colors.text.tertiary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by title or author..."
                placeholderTextColor={colors.text.tertiary}
                value={bookSearchQuery}
                onChangeText={setBookSearchQuery}
                autoFocus
              />
              {bookSearchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setBookSearchQuery('')}>
                  <X size={moderateScale(16)} color={colors.text.tertiary} />
                </TouchableOpacity>
              )}
            </View>

            {/* Book list */}
            {loadingBooks ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.loadingText}>Loading your books...</Text>
              </View>
            ) : filteredBooks.length === 0 ? (
              <View style={styles.emptyContainer}>
                <BookOpen size={moderateScale(48)} color={colors.text.tertiary} />
                <Text style={styles.emptyTitle}>
                  {bookSearchQuery ? 'No matching books' : 'No books uploaded'}
                </Text>
                <Text style={styles.emptySubtitle}>
                  {bookSearchQuery
                    ? 'Try a different search term'
                    : 'Upload an ebook first to link it here'}
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredBooks}
                keyExtractor={(item) => item.book_id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.bookList}
                renderItem={({ item }) => {
                  const isLinked = linkedBook?.book_id === item.book_id;
                  return (
                    <TouchableOpacity
                      style={[styles.bookItem, isLinked && styles.bookItemLinked]}
                      activeOpacity={0.7}
                      onPress={() => handleSelectBook(item)}
                    >
                      <Image
                        source={{ uri: getBookCoverUrl(item.cover_image_url) }}
                        style={styles.bookItemCover}
                      />
                      <View style={styles.bookItemInfo}>
                        <Text style={styles.bookItemTitle} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <Text style={styles.bookItemAuthor} numberOfLines={1}>
                          {item.author_name}
                        </Text>
                        <Text style={styles.bookItemMeta}>
                          {item.pricing_type === 'free' ? 'Free' : `$${item.selling_price}`}
                          {item.pages ? `  •  ${item.pages} pages` : ''}
                        </Text>
                      </View>
                      {isLinked && (
                        <View style={styles.bookItemCheck}>
                          <Check size={moderateScale(16)} color={colors.black} strokeWidth={3} />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

// ────────────────────────────────────────────────────────────
// Styles
// ────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing['4xl'],
  },

  // ─── Section helpers ───
  sectionTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.lg),
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.sm),
    marginBottom: spacing.lg,
  },
  requiredStar: {
    color: colors.status.error,
    fontSize: moderateScale(fontSize.lg),
  },

  // ─── Linked Book Card ───
  linkedBookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.25)',
    gap: spacing.md,
  },
  linkedBookCover: {
    width: moderateScale(56),
    height: moderateScale(80),
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background.tertiary,
  },
  linkedBookInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  linkedBookTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.bold,
  },
  linkedBookAuthor: {
    color: colors.text.secondary,
    fontSize: moderateScale(fontSize.sm),
  },
  linkedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  linkedBadgeText: {
    color: colors.primary,
    fontSize: moderateScale(fontSize.xs),
    fontWeight: fontWeight.semiBold,
  },
  unlinkButton: {
    padding: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: borderRadius.full,
  },

  // ─── Select Book Button ───
  selectBookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(243, 189, 85, 0.2)',
    gap: spacing.md,
  },
  selectBookIconCircle: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: 'rgba(243, 189, 85, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectBookTextContainer: {
    flex: 1,
  },
  selectBookLabel: {
    color: colors.primary,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.semiBold,
  },
  selectBookHint: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.xs),
    marginTop: 2,
  },

  // ─── Audio Upload ───
  uploadSection: {
    marginTop: spacing['2xl'],
  },
  uploadBox: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(59, 130, 246, 0.25)',
    gap: spacing.sm,
  },
  uploadIconCircle: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(28),
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  uploadText: {
    color: colors.text.secondary,
    fontSize: moderateScale(fontSize.sm),
    textAlign: 'center',
  },
  uploadDivider: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.xs),
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  browseButtonText: {
    color: colors.status.info,
    fontWeight: fontWeight.bold,
    fontSize: moderateScale(fontSize.sm),
  },

  // ─── Audio File Card ───
  audioFileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.25)',
    gap: spacing.md,
  },
  audioFileIconBg: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  audioFileInfo: {
    flex: 1,
    gap: 2,
  },
  audioFileName: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.semiBold,
  },
  audioFileSize: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.xs),
  },
  audioFileRemove: {
    padding: spacing.sm,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: borderRadius.full,
  },

  // ─── Submit ───
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: moderateScale(16),
    borderRadius: borderRadius.lg,
    marginTop: spacing['2xl'],
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  submitButtonDisabled: {
    backgroundColor: 'rgba(243, 189, 85, 0.3)',
    ...Platform.select({
      ios: { shadowOpacity: 0 },
      android: { elevation: 0 },
    }),
  },
  submitText: {
    color: colors.black,
    fontSize: moderateScale(fontSize.xl),
    fontWeight: fontWeight.bold,
    letterSpacing: 0.5,
  },
  submitTextDisabled: {
    opacity: 0.5,
  },

  // ─── Book Picker Modal ───
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '80%',
    paddingBottom: spacing['3xl'],
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  modalTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.xl),
    fontWeight: fontWeight.bold,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    marginHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    height: moderateScale(44),
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
    padding: 0,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: spacing['4xl'],
    gap: spacing.md,
  },
  loadingText: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.sm),
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing['4xl'],
    gap: spacing.md,
  },
  emptyTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.lg),
    fontWeight: fontWeight.bold,
  },
  emptySubtitle: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.sm),
    textAlign: 'center',
    paddingHorizontal: spacing['3xl'],
  },
  bookList: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  bookItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  bookItemLinked: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  bookItemCover: {
    width: moderateScale(44),
    height: moderateScale(62),
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background.tertiary,
  },
  bookItemInfo: {
    flex: 1,
    gap: 2,
  },
  bookItemTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.semiBold,
  },
  bookItemAuthor: {
    color: colors.text.secondary,
    fontSize: moderateScale(fontSize.sm),
  },
  bookItemMeta: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.xs),
    marginTop: 2,
  },
  bookItemCheck: {
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(14),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AddAudioBook;