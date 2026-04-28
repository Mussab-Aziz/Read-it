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
  ActivityIndicator,
  Alert,
} from 'react-native';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, fontFamily } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';
import { SafeAreaView } from 'react-native-safe-area-context';
import summaryService, { SummaryPage } from '../../services/summaryService';

interface PageDraft {
  page_id?: string;
  title: string;
  content: string;
}

const EditSummary: React.FC<{ navigation?: any; route?: any }> = ({ navigation, route }) => {
  const summaryId = route?.params?.summaryId;
  const [pages, setPages] = useState<PageDraft[]>([{ title: '', content: '' }]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [bookTitle, setBookTitle] = useState('');
  const [customBookTitle, setCustomBookTitle] = useState('');
  const { width } = useWindowDimensions();
  const contentInputRef = useRef<TextInput>(null);
  const pageTabsRef = useRef<ScrollView>(null);

  const styles = getResponsiveStyles(width);

  const currentPage = pages[activePageIndex];
  const hasContent = pages.some(p => p.title.trim().length > 0 && p.content.trim().length > 0);
  const canSave = hasContent;

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    try {
      setLoading(true);
      if (!summaryId) {
        Alert.alert('Error', 'No summary found');
        navigation?.goBack();
        return;
      }
      const summary = await summaryService.getSummaryById(summaryId);
      setBookTitle(summary.custom_book_title || summary.book_title);
      setCustomBookTitle(summary.custom_book_title || '');
      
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

  const handleSave = async () => {
    if (!canSave || updating) return;

    // Filter out empty pages and build payload
    const validPages = pages
      .map((p, i) => ({ page_number: i + 1, title: p.title.trim(), content: p.content.trim() }))
      .filter(p => p.title.length > 0 && p.content.length > 0);

    if (validPages.length === 0) {
      Alert.alert('Error', 'At least one page needs a title and content.');
      return;
    }

    setUpdating(true);
    try {
      await summaryService.updateSummary(summaryId, {
        custom_book_title: customBookTitle || undefined,
        pages: validPages,
      });
      Alert.alert('Success', 'Your summary has been updated!', [
        { text: 'OK', onPress: () => navigation?.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update summary');
    } finally {
      setUpdating(false);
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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Header */}
        <Header
          title="Edit Summary"
          onBack={() => navigation?.goBack()}
          style={{ backgroundColor: colors.background.secondary }}
          rightAction={
            <TouchableOpacity
              style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={!canSave || updating}
              activeOpacity={0.8}
            >
              {updating ? (
                <ActivityIndicator size="small" color={colors.black} />
              ) : (
                <Text
                  style={[
                    styles.saveButtonText,
                    !canSave && styles.saveButtonTextDisabled,
                  ]}
                >
                  Save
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
          {/* Book Title Display */}
          <View style={styles.bookSection}>
            <Text style={styles.bookLabel}>Book</Text>
            <Text style={styles.bookTitleText} numberOfLines={2}>
              {bookTitle}
            </Text>
          </View>

          {/* Page Tabs */}
          <View style={styles.tabsContainer}>
            <ScrollView
              ref={pageTabsRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              contentContainerStyle={styles.pageTabsScroll}
            >
              {pages.map((_, idx) => (
                <View key={`tab-${idx}`} style={styles.pageTabWrapper}>
                  <TouchableOpacity
                    style={[
                      styles.pageTab,
                      idx === activePageIndex && styles.pageTabActive,
                    ]}
                    onPress={() => goToPage(idx)}
                  >
                    <Text
                      style={[
                        styles.pageTabText,
                        idx === activePageIndex && styles.pageTabTextActive,
                      ]}
                      numberOfLines={1}
                    >
                      {pages[idx].title || `Page ${idx + 1}`}
                    </Text>
                  </TouchableOpacity>
                  {pages.length > 1 && (
                    <TouchableOpacity
                      style={styles.pageRemoveBtn}
                      onPress={() => removePage(idx)}
                    >
                      <Text style={styles.pageRemoveBtnText}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.addPageBtn} onPress={addNewPage}>
              <Plus size={moderateScale(16)} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Current Page Editor */}
          <View style={styles.editorSection}>
            <TextInput
              style={styles.titleInput}
              placeholder="Page Title"
              placeholderTextColor={colors.text.tertiary}
              value={currentPage.title}
              onChangeText={value => updateCurrentPage('title', value)}
              maxLength={100}
            />
            <Text style={styles.charCount}>{currentPage.title.length}/100</Text>

            <TextInput
              ref={contentInputRef}
              style={styles.contentInput}
              placeholder="Write your summary content here..."
              placeholderTextColor={colors.text.tertiary}
              value={currentPage.content}
              onChangeText={value => updateCurrentPage('content', value)}
              multiline
              textAlignVertical="top"
              maxLength={5000}
            />
            <Text style={styles.charCount}>{currentPage.content.length}/5000</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmallScreen = width < 380;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      paddingBottom: 100,
    },
    bookSection: {
      marginBottom: spacing.lg,
      backgroundColor: colors.background.secondary,
      padding: spacing.md,
      borderRadius: borderRadius.md,
    },
    bookLabel: {
      fontSize: fontSize.xs,
      color: colors.text.tertiary,
      marginBottom: spacing.xs,
      fontWeight: fontWeight.semibold,
    },
    bookTitleText: {
      fontSize: fontSize.lg,
      fontWeight: fontWeight.bold,
      color: colors.primary,
    },
    tabsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.lg,
      gap: spacing.sm,
    },
    pageTabsScroll: {
      paddingRight: spacing.md,
    },
    pageTabWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: spacing.xs,
    },
    pageTab: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.md,
      backgroundColor: colors.background.secondary,
      minWidth: isSmallScreen ? 60 : 80,
    },
    pageTabActive: {
      backgroundColor: colors.primary,
    },
    pageTabText: {
      fontSize: fontSize.sm,
      color: colors.text.primary,
      fontWeight: fontWeight.semibold,
    },
    pageTabTextActive: {
      color: colors.black,
    },
    pageRemoveBtn: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: colors.status.error,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: -8,
    },
    pageRemoveBtnText: {
      color: colors.white,
      fontSize: fontSize.md,
      fontWeight: fontWeight.bold,
      lineHeight: 20,
    },
    addPageBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    editorSection: {
      marginBottom: spacing.xl,
    },
    titleInput: {
      fontSize: fontSize.lg,
      fontWeight: fontWeight.bold,
      color: colors.text.primary,
      borderBottomWidth: 1,
      borderBottomColor: colors.background.secondary,
      paddingVertical: spacing.md,
      marginBottom: spacing.sm,
    },
    contentInput: {
      fontSize: fontSize.base,
      color: colors.text.primary,
      backgroundColor: colors.background.secondary,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      minHeight: 200,
      marginTop: spacing.md,
      marginBottom: spacing.sm,
    },
    charCount: {
      fontSize: fontSize.xs,
      color: colors.text.tertiary,
      textAlign: 'right',
      marginBottom: spacing.md,
    },
    saveButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.sm,
    },
    saveButtonDisabled: {
      opacity: 0.5,
    },
    saveButtonText: {
      color: colors.black,
      fontSize: fontSize.sm,
      fontWeight: fontWeight.bold,
    },
    saveButtonTextDisabled: {
      color: colors.text.tertiary,
    },
  });
};

export default EditSummary;
