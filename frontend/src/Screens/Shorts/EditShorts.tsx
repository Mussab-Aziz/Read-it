import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Save } from 'lucide-react-native';
import shortsService, { ShortData } from '../../services/shortsService';
import { colors, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';

export default function EditShorts({ navigation, route }: { navigation: any; route: any }) {
  const { shortId } = route.params;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  const [customBookTitle, setCustomBookTitle] = useState('');
  const [short, setShort] = useState<ShortData | null>(null);

  useEffect(() => {
    loadShort();
  }, [shortId]);

  const loadShort = async () => {
    try {
      setLoading(true);
      const data = await shortsService.getShortById(shortId);
      setShort(data);
      setQuoteText(data.quote_text);
      setCustomBookTitle(data.custom_book_title || '');
    } catch (error) {
      console.error('Failed to load short:', error);
      Alert.alert('Error', 'Failed to load short');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!quoteText.trim()) {
      Alert.alert('Error', 'Quote text cannot be empty');
      return;
    }

    try {
      setSaving(true);
      await shortsService.updateShort(shortId, {
        quote_text: quoteText.trim(),
        custom_book_title: customBookTitle.trim() || undefined,
      });
      Alert.alert('Success', 'Short updated successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Failed to update short:', error);
      Alert.alert('Error', 'Failed to update short');
    } finally {
      setSaving(false);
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
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Short</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={styles.saveButton}
        >
          {saving ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Save size={24} color={colors.primary} />
          )}
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Book Title Section */}
        <View style={styles.section}>
          <Text style={styles.label}>Book</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter book title (optional)"
            placeholderTextColor={colors.text.placeholder}
            value={customBookTitle}
            onChangeText={setCustomBookTitle}
            editable={!saving}
          />
          <Text style={styles.hint}>
            {short?.book_title || (customBookTitle ? 'Custom book title' : 'No book selected')}
          </Text>
        </View>

        {/* Quote Section */}
        <View style={styles.section}>
          <Text style={styles.label}>Quote</Text>
          <TextInput
            style={[styles.input, styles.quoteInput]}
            placeholder="Enter your quote"
            placeholderTextColor={colors.text.placeholder}
            value={quoteText}
            onChangeText={setQuoteText}
            multiline
            maxLength={500}
            editable={!saving}
          />
          <Text style={styles.charCount}>
            {quoteText.length} / 500
          </Text>
        </View>

        {/* Preview */}
        <View style={styles.section}>
          <Text style={styles.label}>Preview</Text>
          <View style={styles.preview}>
            <Text style={styles.previewBook}>
              {short?.book_title || customBookTitle || 'Untitled'}
            </Text>
            <Text style={styles.previewQuote}>{quoteText || 'Your quote will appear here...'}</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.background.secondary,
  },
  backButton: {
    padding: spacing.sm,
    marginLeft: -spacing.sm,
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: colors.text.primary,
  },
  saveButton: {
    padding: spacing.sm,
    marginRight: -spacing.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text.primary,
    fontSize: moderateScale(14),
    borderWidth: 1,
    borderColor: colors.background.tertiary,
    marginBottom: spacing.sm,
  },
  quoteInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: moderateScale(12),
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  charCount: {
    fontSize: moderateScale(12),
    color: colors.text.tertiary,
    textAlign: 'right',
  },
  preview: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.lg,
  },
  previewBook: {
    fontSize: moderateScale(13),
    fontWeight: '500',
    color: colors.primary,
    marginBottom: spacing.md,
  },
  previewQuote: {
    fontSize: moderateScale(14),
    color: colors.text.primary,
    fontStyle: 'italic',
    lineHeight: 20,
  },
});
