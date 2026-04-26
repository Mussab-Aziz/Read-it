import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  Modal,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BookOpen,
  Hash,
  ChevronDown,
  Search,
  X,
  Plus,
} from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';
import shortsService, { BookOption } from '../../services/shortsService';

const MAX_CHARS = 500;
const MAX_TAGS = 5;

const CreateShortScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const [quote, setQuote] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [selectedBook, setSelectedBook] = useState<BookOption | null>(null);
  const [books, setBooks] = useState<BookOption[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<BookOption[]>([]);
  const [bookSearchQuery, setBookSearchQuery] = useState('');
  const [showBookPicker, setShowBookPicker] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customBookTitle, setCustomBookTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);

  const charsRemaining = MAX_CHARS - quote.length;
  const canPost = quote.trim().length > 0 && selectedBook !== null;

  useEffect(() => {
    loadBooks();
  }, []);

  useEffect(() => {
    if (bookSearchQuery.trim()) {
      const q = bookSearchQuery.toLowerCase();
      setFilteredBooks(
        books.filter(
          b =>
            b.title.toLowerCase().includes(q) ||
            b.author_name.toLowerCase().includes(q),
        ),
      );
    } else {
      setFilteredBooks(books);
    }
  }, [bookSearchQuery, books]);

  const loadBooks = async () => {
    setLoading(true);
    try {
      const publishedBooks = await shortsService.getPublishedBooks();
      setBooks(publishedBooks);
      setFilteredBooks(publishedBooks);
    } catch (error) {
      console.error('Failed to load books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTag = () => {
    const cleanTag = tagInput.replace(/^#/, '').trim().toLowerCase();
    if (!cleanTag) return;

    if (tags.length >= MAX_TAGS) {
      Alert.alert('Tag Limit', `You can add at most ${MAX_TAGS} tags per short.`);
      return;
    }

    if (tags.includes(cleanTag)) {
      Alert.alert('Duplicate Tag', 'This tag has already been added.');
      return;
    }

    if (cleanTag.length > 50) {
      Alert.alert('Tag Too Long', 'Each tag must be 50 characters or less.');
      return;
    }

    setTags(prev => [...prev, cleanTag]);
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(prev => prev.filter(t => t !== tagToRemove));
  };

  const handleAddCustomBook = () => {
    const trimmed = customBookTitle.trim();
    if (!trimmed) return;
    setSelectedBook({ title: trimmed, book_id: '', author_name: '', isCustom: true });
    setCustomBookTitle('');
    setShowCustomInput(false);
    setShowBookPicker(false);
  };

  const handlePost = async () => {
    if (!canPost || posting) return;

    setPosting(true);
    try {
      await shortsService.createShort({
        book_id: selectedBook!.isCustom ? undefined : selectedBook!.book_id,
        custom_book_title: selectedBook!.isCustom ? selectedBook!.title : undefined,
        quote_text: quote.trim(),
        tags: tags.length > 0 ? tags : undefined,
      });
      Alert.alert('Success', 'Your short has been posted!', [
        { text: 'OK', onPress: () => navigation?.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to post short');
    } finally {
      setPosting(false);
    }
  };

  const renderBookItem = ({ item }: { item: BookOption }) => (
    <TouchableOpacity
      style={styles.bookListItem}
      onPress={() => {
        setSelectedBook(item);
        setShowBookPicker(false);
        setBookSearchQuery('');
      }}
      activeOpacity={0.7}
    >
      <BookOpen size={moderateScale(18)} color={colors.primary} />
      <View style={styles.bookListItemInfo}>
        <Text style={styles.bookListItemTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.bookListItemAuthor} numberOfLines={1}>
          by {item.author_name}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.secondary} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <Header
          title="Create Short"
          onBack={() => navigation?.goBack()}
          style={{ backgroundColor: colors.background.secondary }}
          rightAction={
            <TouchableOpacity
              style={[styles.postButton, !canPost && styles.postButtonDisabled]}
              onPress={handlePost}
              disabled={!canPost || posting}
              activeOpacity={0.8}
            >
              {posting ? (
                <ActivityIndicator size="small" color={colors.black} />
              ) : (
                <Text style={[styles.postButtonText, !canPost && styles.postButtonTextDisabled]}>
                  Post
                </Text>
              )}
            </TouchableOpacity>
          }
        />

        {/* Content Area */}
        <View style={styles.content}>
          {/* Book Selector */}
          <View style={styles.bookTagContainer}>
            <TouchableOpacity
              style={styles.bookTag}
              activeOpacity={0.7}
              onPress={() => setShowBookPicker(true)}
            >
              <BookOpen size={moderateScale(16)} color={colors.primary} />
              <Text style={styles.bookTagText} numberOfLines={1}>
                {selectedBook ? selectedBook.title : 'Select a book'}
              </Text>
              <ChevronDown size={moderateScale(14)} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Quote Input */}
          <View style={styles.quoteArea}>
            <TextInput
              style={styles.quoteInput}
              placeholder={'"Type your quote or excerpt here..."'}
              placeholderTextColor="rgba(255,255,255,0.2)"
              multiline
              value={quote}
              onChangeText={text => {
                if (text.length <= MAX_CHARS) setQuote(text);
              }}
              maxLength={MAX_CHARS}
              textAlignVertical="center"
            />
          </View>

          {/* Tags Area */}
          <View style={styles.tagsWrapper}>
            {/* Existing Tags */}
            {tags.length > 0 && (
              <View style={styles.tagChipsContainer}>
                {tags.map(tag => (
                  <View key={tag} style={styles.tagChip}>
                    <Text style={styles.tagChipText}>#{tag}</Text>
                    <TouchableOpacity
                      onPress={() => handleRemoveTag(tag)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <X size={moderateScale(12)} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Tag Input */}
            <View style={styles.tagsInputBox}>
              <Hash size={moderateScale(18)} color={colors.primary} strokeWidth={2.5} />
              <TextInput
                style={styles.tagInput}
                placeholder={
                  tags.length >= MAX_TAGS
                    ? 'Max tags reached'
                    : `Add tags (${tags.length}/${MAX_TAGS})`
                }
                placeholderTextColor={colors.text.tertiary}
                value={tagInput}
                onChangeText={setTagInput}
                onSubmitEditing={handleAddTag}
                returnKeyType="done"
                editable={tags.length < MAX_TAGS}
              />
              {tagInput.trim().length > 0 && tags.length < MAX_TAGS && (
                <TouchableOpacity onPress={handleAddTag} style={styles.addTagButton}>
                  <Text style={styles.addTagButtonText}>Add</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text
              style={[
                styles.charCount,
                charsRemaining < 50 && styles.charCountWarning,
              ]}
            >
              {quote.length}/{MAX_CHARS}
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Book Picker Modal */}
      <Modal
        visible={showBookPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowBookPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Book</Text>
              <TouchableOpacity onPress={() => setShowBookPicker(false)}>
                <X size={moderateScale(22)} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            {/* Search */}
            <View style={styles.searchBox}>
              <Search size={moderateScale(18)} color={colors.text.tertiary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search books..."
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

            {!showCustomInput ? (
              <>
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                  </View>
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles.customBookButton}
                      onPress={() => setShowCustomInput(true)}
                      activeOpacity={0.7}
                    >
                      <Plus size={moderateScale(18)} color={colors.primary} />
                      <Text style={styles.customBookButtonText}>
                        Add a book not listed on Read-it
                      </Text>
                    </TouchableOpacity>
                    <FlatList
                      data={filteredBooks}
                      keyExtractor={item => item.book_id}
                      renderItem={renderBookItem}
                      style={styles.bookList}
                      ListEmptyComponent={
                        <Text style={styles.emptyText}>No books found</Text>
                      }
                      showsVerticalScrollIndicator={false}
                    />
                  </>
                )}
              </>
            ) : (
              <View style={styles.customInputRow}>
                <TextInput
                  style={styles.customBookInput}
                  placeholder="Enter book title..."
                  placeholderTextColor={colors.text.tertiary}
                  value={customBookTitle}
                  onChangeText={setCustomBookTitle}
                  autoFocus
                  maxLength={255}
                  onSubmitEditing={handleAddCustomBook}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  style={[
                    styles.customBookAddBtn,
                    !customBookTitle.trim() && styles.customBookAddBtnDisabled,
                  ]}
                  onPress={handleAddCustomBook}
                  disabled={!customBookTitle.trim()}
                >
                  <Text style={styles.customBookAddBtnText}>Add</Text>
                </TouchableOpacity>
              </View>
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
    backgroundColor: colors.background.secondary,
  },
  postButton: {
    backgroundColor: colors.primary,
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(18),
    borderRadius: borderRadius['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: moderateScale(60),
  },
  postButtonDisabled: {
    backgroundColor: 'rgba(243, 189, 85, 0.3)',
  },
  postButtonText: {
    color: colors.black,
    fontWeight: fontWeight.bold,
    fontSize: moderateScale(fontSize.sm),
    letterSpacing: 0.3,
  },
  postButtonTextDisabled: {
    color: 'rgba(0,0,0,0.4)',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  bookTagContainer: {
    alignItems: 'center',
    marginBottom: spacing['3xl'],
  },
  bookTag: {
    flexDirection: 'row',
    backgroundColor: 'rgba(243, 189, 85, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.3)',
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    borderRadius: borderRadius['2xl'],
    alignItems: 'center',
    gap: spacing.sm,
    maxWidth: '70%',
  },
  bookTagText: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.sm),
    fontWeight: fontWeight.semiBold,
    flex: 1,
  },
  quoteArea: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  quoteInput: {
    color: colors.text.primary,
    fontSize: moderateScale(22),
    textAlign: 'center',
    fontWeight: fontWeight.medium,
    lineHeight: moderateScale(34),
    minHeight: moderateScale(180),
    letterSpacing: 0.3,
  },
  tagsWrapper: {
    paddingBottom: spacing.md,
  },
  tagChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(243, 189, 85, 0.12)',
    borderRadius: borderRadius.xl,
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(12),
    gap: moderateScale(6),
  },
  tagChipText: {
    color: colors.primary,
    fontSize: moderateScale(fontSize.xs),
    fontWeight: fontWeight.semiBold,
  },
  tagsInputBox: {
    flexDirection: 'row',
    backgroundColor: colors.background.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: moderateScale(14),
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: spacing.sm,
  },
  tagInput: {
    color: colors.text.primary,
    flex: 1,
    fontSize: moderateScale(fontSize.md),
  },
  addTagButton: {
    backgroundColor: colors.primary,
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(12),
    borderRadius: borderRadius.lg,
  },
  addTagButtonText: {
    color: colors.black,
    fontSize: moderateScale(fontSize.xs),
    fontWeight: fontWeight.bold,
  },
  charCount: {
    color: colors.text.tertiary,
    textAlign: 'right',
    marginTop: spacing.sm,
    fontSize: moderateScale(fontSize.xs),
    fontWeight: fontWeight.medium,
  },
  charCountWarning: {
    color: colors.status.warning,
  },

  // ─── Modal Styles ──────────────────────────────────────────────────

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: borderRadius['2xl'],
    borderTopRightRadius: borderRadius['2xl'],
    maxHeight: '80%',
    paddingBottom: spacing['3xl'],
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  modalTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.lg),
    fontWeight: fontWeight.bold,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    marginHorizontal: spacing.xl,
    marginVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: moderateScale(10),
    borderRadius: borderRadius.xl,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
  },
  bookList: {
    paddingHorizontal: spacing.xl,
  },
  bookListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
    gap: spacing.md,
  },
  bookListItemInfo: {
    flex: 1,
  },
  bookListItemTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.semiBold,
  },
  bookListItemAuthor: {
    color: colors.text.secondary,
    fontSize: moderateScale(fontSize.xs),
    marginTop: 2,
  },
  loadingContainer: {
    padding: spacing['3xl'],
    alignItems: 'center',
  },
  emptyText: {
    color: colors.text.tertiary,
    textAlign: 'center',
    paddingVertical: spacing['3xl'],
    fontSize: moderateScale(fontSize.md),
  },
  customBookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(spacing.md),
    paddingVertical: moderateScale(spacing.sm),
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
    gap: moderateScale(spacing.sm),
  },
  customBookButtonText: {
    color: colors.primary,
    fontWeight: fontWeight.semiBold,
    fontSize: moderateScale(fontSize.sm),
    flex: 1,
  },
  customInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(spacing.md),
    paddingVertical: moderateScale(spacing.md),
    gap: moderateScale(spacing.sm),
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
  },
  customBookInput: {
    flex: 1,
    paddingHorizontal: moderateScale(spacing.sm),
    paddingVertical: moderateScale(spacing.xs),
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.primary,
    borderRadius: borderRadius.md,
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.sm),
  },
  customBookAddBtn: {
    paddingHorizontal: moderateScale(spacing.md),
    paddingVertical: moderateScale(spacing.xs),
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
  },
  customBookAddBtnDisabled: {
    backgroundColor: 'rgba(243, 189, 85, 0.3)',
  },
  customBookAddBtnText: {
    color: colors.black,
    fontWeight: fontWeight.semiBold,
    fontSize: moderateScale(fontSize.xs),
  },
});

export default CreateShortScreen;