import React, { useState } from 'react';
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
} from 'react-native';
import { Book } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, fontFamily } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header, Button } from '../../components';
import { SafeAreaView } from 'react-native-safe-area-context';

interface CreateSummaryProps {
  onBack: () => void;
  onPublish: (pageTitle: string, summaryContent: string) => void;
  selectedBook?: {
    title: string;
    id: string;
  };
  onSelectBook?: () => void;
}

const CreateSummary: React.FC<CreateSummaryProps> = ({
  onBack,
  onPublish,
  selectedBook = { title: 'Lords Of the rings', id: '1' },
  onSelectBook,
}) => {
  const [pageTitle, setPageTitle] = useState('');
  const [summaryContent, setSummaryContent] = useState('');
  const { width } = useWindowDimensions();

  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;
  const isMediumScreen = width >= 380 && width < 480;

  const handlePublish = () => {
    if (pageTitle.trim() && summaryContent.trim()) {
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
          onBack={onBack}
          rightAction={
            <TouchableOpacity
              style={styles.publishButton}
              onPress={handlePublish}
            >
              <Text style={styles.publishButtonText}>Publish</Text>
            </TouchableOpacity>
          }
        />

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Book Tag Section */}
          <View style={styles.bookTagSection}>
            <TouchableOpacity
              style={styles.bookTag}
              onPress={onSelectBook}
            >
              <Book size={moderateScale(24)} color={colors.primary} />
              <Text style={styles.bookTagText}>{selectedBook.title}</Text>
            </TouchableOpacity>

            <Text style={styles.bookTagLabel}>
              Tag the book this summary belongs to
            </Text>
          </View>

          {/* Summary Input Card */}
          <View style={styles.summaryCard}>
            <Text style={styles.pageLabel}>PAGE 1</Text>

            <TextInput
              style={styles.pageTitleInput}
              placeholder="Page Title (e.g Introduction)"
              placeholderTextColor="#655E5E"
              value={pageTitle}
              onChangeText={setPageTitle}
              returnKeyType="next"
            />

            <View style={styles.divider} />

            <TextInput
              style={styles.summaryInput}
              placeholder="Start writing your summary here...."
              placeholderTextColor="#615A5A"
              value={summaryContent}
              onChangeText={setSummaryContent}
              multiline
              textAlignVertical="top"
              returnKeyType="default"
            />
          </View>

          <View style={{ height: 40 }} />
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
      backgroundColor: '#302C2C',
    },
    publishButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: moderateScale(18),
      paddingVertical: moderateScale(8),
      borderRadius: borderRadius.lg,
      minWidth: moderateScale(74),
      alignItems: 'center',
    },
    publishButtonText: {
      color: colors.black,
      fontSize: moderateScale(fontSize.md),
      fontWeight: fontWeight.bold,
    },
    content: {
      flex: 1,
      paddingHorizontal: spacing.lg,
    },
    bookTagSection: {
      marginTop: spacing['2xl'],
      marginBottom: spacing.xl,
    },
    bookTag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#474033',
      borderWidth: 1,
      borderColor: '#FFA800',
      borderRadius: borderRadius.lg,
      paddingHorizontal: moderateScale(17),
      paddingVertical: moderateScale(12),
      alignSelf: 'flex-start',
      gap: spacing.sm,
    },
    bookTagText: {
      color: colors.primary,
      fontSize: moderateScale(fontSize.md),
      fontWeight: fontWeight.extraBold,
      fontFamily: fontFamily.montserrat,
    },
    bookTagLabel: {
      color: colors.text.primary,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.regular,
      marginTop: spacing.sm,
    },
    summaryCard: {
      backgroundColor: '#343131',
      borderWidth: 1,
      borderColor: '#625454',
      borderRadius: borderRadius.lg,
      padding: spacing.xl,
      minHeight: moderateScale(isSmall ? 250 : 270),
    },
    pageLabel: {
      color: '#655E5E',
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.bold,
      marginBottom: spacing.sm,
    },
    pageTitleInput: {
      color: colors.text.primary,
      fontSize: moderateScale(fontSize.md),
      fontWeight: fontWeight.bold,
      padding: 0,
      marginBottom: spacing.md,
    },
    divider: {
      height: 1,
      backgroundColor: '#655E5E',
      marginBottom: spacing.md,
    },
    summaryInput: {
      color: colors.text.primary,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.regular,
      padding: 0,
      minHeight: moderateScale(isSmall ? 140 : 160),
    },
  });
};

export default CreateSummary;
