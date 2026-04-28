import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Book, ChevronDown, Search, X, Plus, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, fontFamily } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';
import { SafeAreaView } from 'react-native-safe-area-context';
import summaryService, { BookOption } from '../../services/summaryService';

interface SelectedBook {
  title: string;
  id: string;
  isCustom: boolean;
}

interface PageDraft {
  page_id?: string;
  title: string;
  content: string;
}

const CreateSummary: React.FC<{ navigation?: any; route?: any }> = ({ navigation, route }) => {
  const summaryId = route?.params?.summaryId;
  const isEditMode = !!summaryId;
  const [pages, setPages] = useState<PageDraft[]>([{ title: '', content: '' }]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [selectedBook, setSelectedBook] = useState<SelectedBook | null>(null);
  const [books, setBooks] = useState<BookOption[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<BookOption[]>([]);
  const [bookSearchQuery, setBookSearchQuery] = useState('');
  const [showBookPicker, setShowBookPicker] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customBookTitle, setCustomBookTitle] = useState('');
  const [loading, setLoading] = useState(isEditMode);
  const [publishing, setPublishing] = useState(false);
  const { width } = useWindowDimensions();
  const contentInputRef = useRef<TextInput>(null);
  const pageTabsRef = useRef<ScrollView>(null);

  const styles = getResponsiveStyles(width);

  const currentPage = pages[activePageIndex];
  const hasContent = pages.some(p => p.title.trim().length > 0 && p.content.trim().length > 0);
  const canPublish = hasContent && selectedBook !== null;

  useEffect(() => {
    if (isEditMode) {
      loadSummary();
    } else {
      loadBooks();
    }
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
      const authorBooks = await summaryService.getAuthorBooks();
      setBooks(authorBooks);
      setFilteredBooks(authorBooks);
    } catch (error) {
      console.error('Failed to load books:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    try {
      setLoading(true);
      if (!summaryId) {
        Alert.alert('Error', 'No summary found');
        navigation?.goBack();
        return;
      }
      const summary = await summaryService.getSummaryById(summaryId);
      
      // Load the book info
      const authorBooks = await summaryService.getAuthorBooks();
      setBooks(authorBooks);
      setFilteredBooks(authorBooks);
      
      // Set the book title
      const bookTitle = summary.custom_book_title || summary.book_title;
      if (summary.custom_book_title) {
        setSelectedBook({
          title: summary.custom_book_title,
          id: '',
          isCustom: true,
        });
      } else {
        const book = authorBooks.find(b => b.title === summary.book_title);
        if (book) {
          setSelectedBook({
            title: book.title,
            id: book.book_id,
            isCustom: false,
          });
        }
      }
      
      // Convert pages to PageDraft format
      const pageDrafts = summary.pages.map(p => ({
        page_id: p.page_id,
        title: p.title,
        content: p.content,
      }));
      setPages(pageDrafts.length > 0 ? pageDrafts : [{ title: '', content: '' }]);
    } catch (error: any) {
      console.error('Failed to load summary:', error);
      Alert.alert('Error', error.message || 'Failed to load summary');
      navigation?.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!canPublish || publishing) return;

    // Filter out empty pages and build payload
    const validPages = pages
      .map((p, i) => ({ page_number: i + 1, title: p.title.trim(), content: p.content.trim() }))
      .filter(p => p.title.length > 0 && p.content.length > 0);

    if (validPages.length === 0) {
      Alert.alert('Error', 'At least one page needs a title and content.');
      return;
    }

    setPublishing(true);
    try {
      if (isEditMode) {
        await summaryService.updateSummary(summaryId, {
          book_id: selectedBook!.isCustom ? undefined : selectedBook!.id,
          custom_book_title: selectedBook!.isCustom ? selectedBook!.title : undefined,
          pages: validPages,
        });
        Alert.alert('Success', 'Your summary has been updated!', [
          { text: 'OK', onPress: () => navigation?.goBack() },
        ]);
      } else {
        await summaryService.createSummary({
          book_id: selectedBook!.isCustom ? undefined : selectedBook!.id,
          custom_book_title: selectedBook!.isCustom ? selectedBook!.title : undefined,
          pages: validPages,
        });
        Alert.alert('Success', 'Your summary has been published!', [
          { text: 'OK', onPress: () => navigation?.goBack() },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || (isEditMode ? 'Failed to update summary' : 'Failed to publish summary'));
    } finally {
      setPublishing(false);
    }
  };

  // ─── Page management ─────────────────────────────────────────────────

  const updateCurrentPage = (field: 'title' | 'content', value: string) => {
    setPages(prev => {
      const updated = [...prev];
      updated[activePageIndex] = { ...updated[activePageIndex], [field]: value };
      return updated;
    });
  };

  const addNewPage = () => {
    const newPages = [...pages, { title: '', content: '' }];
    setPages(newPages);
    setActivePageIndex(newPages.length - 1);
    // Scroll tabs to end after a tick
    setTimeout(() => pageTabsRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const removePage = (index: number) => {
    if (pages.length <= 1) return;
    Alert.alert('Remove Page', `Delete page ${index + 1}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          const newPages = pages.filter((_, i) => i !== index);
          setPages(newPages);
          if (activePageIndex >= newPages.length) {
            setActivePageIndex(newPages.length - 1);
          } else if (activePageIndex > index) {
            setActivePageIndex(activePageIndex - 1);
          }
        },
      },
    ]);
  };

  const goToPage = (index: number) => {
    if (index >= 0 && index < pages.length) {
      setActivePageIndex(index);
    }
  };

  const handleAddCustomBook = () => {
    const trimmed = customBookTitle.trim();
    if (!trimmed) return;
    setSelectedBook({ title: trimmed, id: '', isCustom: true });
    setCustomBookTitle('');
    setShowCustomInput(false);
    setShowBookPicker(false);
    setBookSearchQuery('');
  };

  const renderBookItem = ({ item }: { item: BookOption }) => (
    <TouchableOpacity
      style={styles.bookListItem}
      onPress={() => {
        setSelectedBook({ title: item.title, id: item.book_id, isCustom: false });
        setShowBookPicker(false);
        setBookSearchQuery('');
      }}
      activeOpacity={0.7}
    >
      <Book size={moderateScale(18)} color={colors.primary} />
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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Header */}
        <Header
          title={isEditMode ? 'Edit Summary' : 'Create Summary'}
          onBack={() => navigation?.goBack()}
          style={{ backgroundColor: colors.background.secondary }}
          rightAction={
            <TouchableOpacity
              style={[
                styles.publishButton,
                !canPublish && styles.publishButtonDisabled,
              ]}
              onPress={handlePublish}
              disabled={!canPublish || publishing}
              activeOpacity={0.8}
            >
              {publishing ? (
                <ActivityIndicator size="small" color={colors.black} />
              ) : (
                <Text
                  style={[
                    styles.publishButtonText,
                    !canPublish && styles.publishButtonTextDisabled,
                  ]}
                >
                  {isEditMode ? 'Save' : 'Publish'}
                </Text>
              )}
            </TouchableOpacity>
          }
        />

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Book Tag Section */}
          <View style={styles.bookTagSection}>
            <TouchableOpacity
              style={styles.bookTag}
              onPress={() => setShowBookPicker(true)}
              activeOpacity={0.7}
            >
              <Book size={moderateScale(20)} color={colors.primary} />
              <Text style={styles.bookTagText} numberOfLines={1}>
                {selectedBook ? selectedBook.title : 'Select a book'}
              </Text>
              <ChevronDown size={moderateScale(16)} color={colors.primary} />
            </TouchableOpacity>

            <Text style={styles.bookTagLabel}>
              Tag the book this summary belongs to
            </Text>
          </View>

          {/* Page Tabs */}
          <View style={styles.pageTabsContainer}>
            <ScrollView
              ref={pageTabsRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pageTabsContent}
            >
              {pages.map((p, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.pageTab,
                    index === activePageIndex && styles.pageTabActive,
                  ]}
                  onPress={() => goToPage(index)}
                  onLongPress={() => removePage(index)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.pageTabText,
                      index === activePageIndex && styles.pageTabTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {p.title.trim() || `Page ${index + 1}`}
                  </Text>
                  {pages.length > 1 && index === activePageIndex && (
                    <TouchableOpacity
                      onPress={() => removePage(index)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <X size={moderateScale(14)} color={index === activePageIndex ? colors.primary : colors.text.tertiary} />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={styles.addPageTab}
                onPress={addNewPage}
                activeOpacity={0.7}
              >
                <Plus size={moderateScale(16)} color={colors.primary} />
                <Text style={styles.addPageTabText}>Add Page</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Summary Input Card */}
          <View style={styles.summaryCard}>
            <View style={styles.pageLabelRow}>
              <View style={styles.pageBadge}>
                <Text style={styles.pageBadgeText}>
                  PAGE {activePageIndex + 1} OF {pages.length}
                </Text>
              </View>
              <Text style={styles.charCount}>
                {currentPage.content.length}/2000
              </Text>
            </View>

            <TextInput
              style={styles.pageTitleInput}
              placeholder="Page Title (e.g Introduction)"
              placeholderTextColor={colors.text.tertiary}
              value={currentPage.title}
              onChangeText={text => updateCurrentPage('title', text)}
              returnKeyType="next"
              onSubmitEditing={() => contentInputRef.current?.focus()}
              blurOnSubmit={false}
            />

            <View style={styles.divider} />

            <TextInput
              ref={contentInputRef}
              style={styles.summaryInput}
              placeholder="Start writing your summary here..."
              placeholderTextColor="rgba(255,255,255,0.25)"
              value={currentPage.content}
              onChangeText={text => updateCurrentPage('content', text)}
              multiline
              textAlignVertical="top"
              returnKeyType="default"
              maxLength={2000}
            />
          </View>

          {/* Page Navigation */}
          <View style={styles.pageNavRow}>
            <TouchableOpacity
              style={[styles.pageNavButton, activePageIndex === 0 && styles.pageNavButtonDisabled]}
              onPress={() => goToPage(activePageIndex - 1)}
              disabled={activePageIndex === 0}
              activeOpacity={0.7}
            >
              <ChevronLeft
                size={moderateScale(18)}
                color={activePageIndex === 0 ? 'rgba(255,255,255,0.2)' : colors.text.primary}
              />
              <Text style={[styles.pageNavText, activePageIndex === 0 && styles.pageNavTextDisabled]}>
                Previous
              </Text>
            </TouchableOpacity>

            {activePageIndex === pages.length - 1 ? (
              <TouchableOpacity
                style={styles.addNextPageButton}
                onPress={addNewPage}
                activeOpacity={0.7}
              >
                <Plus size={moderateScale(16)} color={colors.primary} />
                <Text style={styles.addNextPageText}>Next Page</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.pageNavButton}
                onPress={() => goToPage(activePageIndex + 1)}
                activeOpacity={0.7}
              >
                <Text style={styles.pageNavText}>Next</Text>
                <ChevronRight size={moderateScale(18)} color={colors.text.primary} />
              </TouchableOpacity>
            )}
          </View>

          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Book Picker Modal */}
      <Modal
        visible={showBookPicker}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setShowBookPicker(false);
          setShowCustomInput(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Book</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowBookPicker(false);
                  setShowCustomInput(false);
                }}
              >
                <X size={moderateScale(22)} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            {/* Search */}
            <View style={styles.searchBox}>
              <Search size={moderateScale(18)} color={colors.text.tertiary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search your books..."
                placeholderTextColor={colors.text.tertiary}
                value={bookSearchQuery}
                onChangeText={setBookSearchQuery}
              />
              {bookSearchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setBookSearchQuery('')}>
                  <X size={moderateScale(16)} color={colors.text.tertiary} />
                </TouchableOpacity>
              )}
            </View>

            {/* Custom book input toggle */}
            {!showCustomInput ? (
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

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : (
              <FlatList
                data={filteredBooks}
                keyExtractor={item => item.book_id}
                renderItem={renderBookItem}
                style={styles.bookList}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>
                    {books.length === 0
                      ? 'No published books found. Use "Add a book not listed" above.'
                      : 'No books match your search'}
                  </Text>
                }
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.secondary,
    },
    publishButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: moderateScale(18),
      paddingVertical: moderateScale(8),
      borderRadius: borderRadius['2xl'],
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: moderateScale(70),
    },
    publishButtonDisabled: {
      backgroundColor: 'rgba(243, 189, 85, 0.3)',
    },
    publishButtonText: {
      color: colors.black,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.bold,
      letterSpacing: 0.3,
    },
    publishButtonTextDisabled: {
      color: 'rgba(0,0,0,0.4)',
    },
    content: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
    },
    bookTagSection: {
      marginTop: spacing['2xl'],
      marginBottom: spacing.xl,
    },
    bookTag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(243, 189, 85, 0.1)',
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: borderRadius['2xl'],
      paddingHorizontal: moderateScale(16),
      paddingVertical: moderateScale(10),
      alignSelf: 'flex-start',
      gap: spacing.sm,
      maxWidth: '80%',
    },
    bookTagText: {
      color: colors.primary,
      fontSize: moderateScale(fontSize.md),
      fontWeight: fontWeight.bold,
      fontFamily: fontFamily.montserrat,
      flex: 1,
    },
    bookTagLabel: {
      color: colors.text.tertiary,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.regular,
      marginTop: spacing.sm,
      marginLeft: spacing.xs,
    },
    summaryCard: {
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.08)',
      borderRadius: borderRadius.xl,
      padding: spacing.xl,
      minHeight: moderateScale(isSmall ? 280 : 320),
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
        },
        android: {
          elevation: 4,
        },
      }),
    },
    pageLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    pageBadge: {
      backgroundColor: 'rgba(255,255,255,0.06)',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: borderRadius.md,
    },
    pageBadgeText: {
      color: colors.text.tertiary,
      fontSize: moderateScale(fontSize.xs),
      fontWeight: fontWeight.bold,
      letterSpacing: 1.5,
    },
    charCount: {
      color: colors.text.tertiary,
      fontSize: moderateScale(fontSize.xs),
      fontWeight: fontWeight.medium,
    },
    pageTitleInput: {
      color: colors.text.primary,
      fontSize: moderateScale(fontSize.xl),
      fontWeight: fontWeight.bold,
      padding: 0,
      marginBottom: spacing.md,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: 'rgba(255,255,255,0.12)',
      marginBottom: spacing.lg,
    },
    summaryInput: {
      color: colors.text.primary,
      fontSize: moderateScale(fontSize.md),
      fontWeight: fontWeight.regular,
      padding: 0,
      minHeight: moderateScale(isSmall ? 160 : 200),
      lineHeight: moderateScale(22),
    },

    // ─── Page Tabs ─────────────────────────────────────────────────────

    pageTabsContainer: {
      marginBottom: spacing.md,
    },
    pageTabsContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingRight: spacing.md,
    },
    pageTab: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.06)',
      paddingHorizontal: moderateScale(14),
      paddingVertical: moderateScale(8),
      borderRadius: borderRadius.xl,
      gap: spacing.xs,
      maxWidth: moderateScale(140),
    },
    pageTabActive: {
      backgroundColor: 'rgba(243, 189, 85, 0.15)',
      borderWidth: 1,
      borderColor: colors.primary,
    },
    pageTabText: {
      color: colors.text.tertiary,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.medium,
      flexShrink: 1,
    },
    pageTabTextActive: {
      color: colors.primary,
      fontWeight: fontWeight.bold,
    },
    addPageTab: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: moderateScale(14),
      paddingVertical: moderateScale(8),
      borderRadius: borderRadius.xl,
      borderWidth: 1,
      borderColor: 'rgba(243, 189, 85, 0.3)',
      borderStyle: 'dashed',
      gap: spacing.xs,
    },
    addPageTabText: {
      color: colors.primary,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.semiBold,
    },

    // ─── Page Navigation ───────────────────────────────────────────────

    pageNavRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.lg,
      marginBottom: spacing.md,
    },
    pageNavButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: moderateScale(8),
      paddingHorizontal: moderateScale(12),
      borderRadius: borderRadius.lg,
      backgroundColor: 'rgba(255,255,255,0.06)',
      gap: spacing.xs,
    },
    pageNavButtonDisabled: {
      opacity: 0.4,
    },
    pageNavText: {
      color: colors.text.primary,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.medium,
    },
    pageNavTextDisabled: {
      color: 'rgba(255,255,255,0.2)',
    },
    addNextPageButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: moderateScale(8),
      paddingHorizontal: moderateScale(14),
      borderRadius: borderRadius.lg,
      backgroundColor: 'rgba(243, 189, 85, 0.15)',
      borderWidth: 1,
      borderColor: colors.primary,
      gap: spacing.xs,
    },
    addNextPageText: {
      color: colors.primary,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.bold,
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
      marginTop: spacing.md,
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
    customBookButton: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: spacing.xl,
      marginTop: spacing.md,
      paddingVertical: moderateScale(12),
      paddingHorizontal: spacing.lg,
      backgroundColor: 'rgba(243, 189, 85, 0.08)',
      borderWidth: 1,
      borderColor: 'rgba(243, 189, 85, 0.25)',
      borderRadius: borderRadius.xl,
      borderStyle: 'dashed',
      gap: spacing.sm,
    },
    customBookButtonText: {
      color: colors.primary,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.semiBold,
    },
    customInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: spacing.xl,
      marginTop: spacing.md,
      gap: spacing.sm,
    },
    customBookInput: {
      flex: 1,
      backgroundColor: colors.background.primary,
      color: colors.text.primary,
      fontSize: moderateScale(fontSize.md),
      paddingHorizontal: spacing.lg,
      paddingVertical: moderateScale(10),
      borderRadius: borderRadius.xl,
      borderWidth: 1,
      borderColor: 'rgba(243, 189, 85, 0.3)',
    },
    customBookAddBtn: {
      backgroundColor: colors.primary,
      paddingVertical: moderateScale(10),
      paddingHorizontal: moderateScale(16),
      borderRadius: borderRadius.xl,
    },
    customBookAddBtnDisabled: {
      backgroundColor: 'rgba(243, 189, 85, 0.3)',
    },
    customBookAddBtnText: {
      color: colors.black,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.bold,
    },
    bookList: {
      paddingHorizontal: spacing.xl,
      marginTop: spacing.sm,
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
  });
};

export default CreateSummary;
