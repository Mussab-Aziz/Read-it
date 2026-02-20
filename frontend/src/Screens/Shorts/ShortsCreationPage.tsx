import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BookOpen,
  Hash,
  ChevronDown,
} from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';

const MAX_CHARS = 500;

const CreateShortScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const [quote, setQuote] = useState('');
  const [tags, setTags] = useState('');

  const charsRemaining = MAX_CHARS - quote.length;
  const canPost = quote.trim().length > 0;

  const handlePost = () => {
    if (canPost) {
      // Handle post logic
      console.log('Posting short:', { quote, tags });
    }
  };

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
              disabled={!canPost}
              activeOpacity={0.8}
            >
              <Text style={[styles.postButtonText, !canPost && styles.postButtonTextDisabled]}>
                Post
              </Text>
            </TouchableOpacity>
          }
        />

        {/* Content Area */}
        <View style={styles.content}>
          {/* Book Tag */}
          <View style={styles.bookTagContainer}>
            <TouchableOpacity style={styles.bookTag} activeOpacity={0.7}>
              <BookOpen size={moderateScale(16)} color={colors.primary} />
              <Text style={styles.bookTagText} numberOfLines={1}>
                Lords Of the rings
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
              onChangeText={(text) => {
                if (text.length <= MAX_CHARS) setQuote(text);
              }}
              maxLength={MAX_CHARS}
              textAlignVertical="center"
            />
          </View>

          {/* Tags Input Area */}
          <View style={styles.tagsWrapper}>
            <View style={styles.tagsInputBox}>
              <Hash size={moderateScale(18)} color={colors.primary} strokeWidth={2.5} />
              <TextInput
                style={styles.tagInput}
                placeholder="Add tags (e.g. #wisdom #strategy)"
                placeholderTextColor={colors.text.tertiary}
                value={tags}
                onChangeText={setTags}
              />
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

});

export default CreateShortScreen;