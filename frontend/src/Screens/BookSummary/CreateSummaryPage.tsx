import React, { useState, useRef } from 'react';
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
  Animated,
} from 'react-native';
import { Book, ChevronDown } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, fontFamily } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';
import { SafeAreaView } from 'react-native-safe-area-context';

interface CreateSummaryProps {
  navigation?: any;
  onBack: () => void;
  onPublish: (pageTitle: string, summaryContent: string) => void;
  selectedBook?: {
    title: string;
    id: string;
  };
  onSelectBook?: () => void;
}

const CreateSummary: React.FC<CreateSummaryProps> = ({
  navigation,
  onBack,
  onPublish,
  selectedBook = { title: 'Lords Of the rings', id: '1' },
  onSelectBook,
}) => {
  const [pageTitle, setPageTitle] = useState('');
  const [summaryContent, setSummaryContent] = useState('');
  const { width } = useWindowDimensions();
  const contentInputRef = useRef<TextInput>(null);

  const styles = getResponsiveStyles(width);
  const canPublish = pageTitle.trim().length > 0 && summaryContent.trim().length > 0;

  const handlePublish = () => {
    if (canPublish) {
      onPublish(pageTitle, summaryContent);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Header */}
        <Header
          title="Create Summary"
          onBack={onBack ?? (() => navigation?.goBack())}
          style={{ backgroundColor: colors.background.secondary }}
          rightAction={
            <TouchableOpacity
              style={[
                styles.publishButton,
                !canPublish && styles.publishButtonDisabled,
              ]}
              onPress={handlePublish}
              disabled={!canPublish}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.publishButtonText,
                  !canPublish && styles.publishButtonTextDisabled,
                ]}
              >
                Publish
              </Text>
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
              onPress={onSelectBook}
              activeOpacity={0.7}
            >
              <Book size={moderateScale(20)} color={colors.primary} />
              <Text style={styles.bookTagText} numberOfLines={1}>
                {selectedBook.title}
              </Text>
              <ChevronDown size={moderateScale(16)} color={colors.primary} />
            </TouchableOpacity>

            <Text style={styles.bookTagLabel}>
              Tag the book this summary belongs to
            </Text>
          </View>

          {/* Summary Input Card */}
          <View style={styles.summaryCard}>
            <View style={styles.pageLabelRow}>
              <View style={styles.pageBadge}>
                <Text style={styles.pageBadgeText}>PAGE 1</Text>
              </View>
              <Text style={styles.charCount}>
                {summaryContent.length}/2000
              </Text>
            </View>

            <TextInput
              style={styles.pageTitleInput}
              placeholder="Page Title (e.g Introduction)"
              placeholderTextColor={colors.text.tertiary}
              value={pageTitle}
              onChangeText={setPageTitle}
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
              value={summaryContent}
              onChangeText={setSummaryContent}
              multiline
              textAlignVertical="top"
              returnKeyType="default"
              maxLength={2000}
            />
          </View>

          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>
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
  });
};

export default CreateSummary;
