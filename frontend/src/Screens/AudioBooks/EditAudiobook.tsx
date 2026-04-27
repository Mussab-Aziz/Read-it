import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Check,
  Link2,
  X,
  AlertCircle,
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
import { API_URL } from '../../config/api';
import { audiobookService, Audiobook } from '../../services/audiobookService';
import { getBookCoverUrl } from '../../services/bookService';

const EditAudiobook: React.FC<{ navigation?: any; route?: any }> = ({ navigation, route }) => {
  const isMountedRef = useRef(true);
  const audiobookId = route?.params?.audiobookId;

  // --- Audiobook data state ---
  const [audiobook, setAudiobook] = useState<Audiobook | null>(null);
  const [loading, setLoading] = useState(true);

  // --- Metadata state ---
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [narratorName, setNarratorName] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [pricingType, setPricingType] = useState<'free' | 'paid'>('free');

  // --- UI state ---
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- Fetch audiobook data ---
  useEffect(() => {
    const fetchAudiobook = async () => {
      if (!audiobookId) {
        Alert.alert('Error', 'No audiobook ID provided');
        navigation?.goBack();
        return;
      }

      try {
        setLoading(true);
        const data = await audiobookService.getAudiobook(audiobookId);
        if (isMountedRef.current) {
          setAudiobook(data);
          setTitle(data.title || '');
          setDescription(data.description || '');
          setNarratorName(data.narrator_name || '');
          setPricingType(data.pricing_type as 'free' | 'paid');
          setSellingPrice(data.selling_price ? String(data.selling_price) : '');
        }
      } catch (err: any) {
        console.error('Fetch audiobook error:', err);
        if (isMountedRef.current) {
          setError(err.message || 'Failed to load audiobook');
        }
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    };

    fetchAudiobook();
  }, [audiobookId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const validateForm = (): { valid: boolean; error?: string } => {
    if (!title.trim()) {
      return { valid: false, error: 'Title is required' };
    }
    if (!narratorName.trim()) {
      return { valid: false, error: 'Narrator name is required' };
    }
    if (pricingType === 'paid' && !sellingPrice.trim()) {
      return { valid: false, error: 'Price is required for paid audiobooks' };
    }
    if (pricingType === 'paid') {
      const price = parseFloat(sellingPrice);
      if (isNaN(price) || price < 0) {
        return { valid: false, error: 'Please enter a valid price' };
      }
    }
    return { valid: true };
  };

  const handleUpdateAudiobook = async () => {
    const validation = validateForm();
    if (!validation.valid) {
      Alert.alert('Validation Error', validation.error);
      return;
    }

    setIsUpdating(true);
    setError(null);

    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Please login to update audiobooks');
        return;
      }

      const updateData = {
        title: title.trim(),
        description: description.trim(),
        narrator_name: narratorName.trim(),
        pricing_type: pricingType,
        selling_price: pricingType === 'paid' ? parseFloat(sellingPrice) : 0,
        is_published: audiobook?.is_published || false,
      };

      const response = await fetch(`${API_URL}/api/audiobooks/${audiobookId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        Alert.alert(
          'Success',
          'Audiobook updated successfully!',
          [
            {
              text: 'OK',
              onPress: () => navigation?.goBack(),
            },
          ]
        );
      } else {
        const errorMsg = result.message || 'Failed to update audiobook';
        setError(errorMsg);
        Alert.alert('Error', errorMsg);
      }
    } catch (err: any) {
      console.error('Update error:', err);
      const errorMsg = err.message || 'Failed to update audiobook. Please try again.';
      setError(errorMsg);
      Alert.alert('Error', errorMsg);
    } finally {
      if (isMountedRef.current) {
        setIsUpdating(false);
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />
        <Header
          title="Edit Audiobook"
          onBack={() => navigation?.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading audiobook...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!audiobook) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />
        <Header
          title="Edit Audiobook"
          onBack={() => navigation?.goBack()}
        />
        <View style={styles.errorContainer}>
          <AlertCircle size={48} color={colors.danger} />
          <Text style={styles.errorText}>Failed to load audiobook</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => navigation?.goBack()}
          >
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

      <Header
        title="Edit Audiobook"
        onBack={() => navigation?.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {error && (
          <View style={styles.errorBanner}>
            <AlertCircle size={moderateScale(20)} color={colors.danger} />
            <Text style={styles.errorBannerText}>{error}</Text>
          </View>
        )}

        {/* ─── Linked Book Info (Read-only) ─── */}
        <Text style={styles.sectionTitle}>Linked Ebook</Text>
        {audiobook.book_id && (
          <View style={styles.linkedBookCard}>
            <Image
              source={{ uri: getBookCoverUrl(audiobook.cover_image_url || '') }}
              style={styles.linkedBookCover}
              onError={(error) => console.warn('Linked book image error:', error)}
            />
            <View style={styles.linkedBookInfo}>
              <Text style={styles.linkedBookTitle} numberOfLines={2}>
                {audiobook.title}
              </Text>
              <Text style={styles.linkedBookAuthor} numberOfLines={1}>
                {audiobook.narrator_name || 'Narrator'}
              </Text>
              <View style={styles.linkedBadge}>
                <Link2 size={moderateScale(12)} color={colors.primary} />
                <Text style={styles.linkedBadgeText}>Linked</Text>
              </View>
            </View>
          </View>
        )}

        {/* ─── Title ─── */}
        <Text style={styles.sectionTitle}>
          Title<Text style={styles.requiredStar}> *</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Enter audiobook title"
          placeholderTextColor={colors.text.tertiary}
          value={title}
          onChangeText={setTitle}
          editable={!isUpdating}
        />

        {/* ─── Description ─── */}
        <Text style={styles.sectionTitle}>Description</Text>
        <TextInput
          style={[styles.input, styles.descriptionInput]}
          placeholder="Enter audiobook description (optional)"
          placeholderTextColor={colors.text.tertiary}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          editable={!isUpdating}
        />

        {/* ─── Narrator Name ─── */}
        <Text style={styles.sectionTitle}>
          Narrator Name<Text style={styles.requiredStar}> *</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Enter narrator name"
          placeholderTextColor={colors.text.tertiary}
          value={narratorName}
          onChangeText={setNarratorName}
          editable={!isUpdating}
        />

        {/* ─── Pricing Section ─── */}
        <Text style={styles.sectionTitle}>Pricing</Text>

        {/* Pricing Type Toggle */}
        <View style={styles.pricingTypeContainer}>
          <TouchableOpacity
            style={[
              styles.pricingTypeButton,
              pricingType === 'free' && styles.pricingTypeButtonActive,
            ]}
            onPress={() => {
              setPricingType('free');
              setSellingPrice('');
            }}
            disabled={isUpdating}
          >
            <Text
              style={[
                styles.pricingTypeButtonText,
                pricingType === 'free' && styles.pricingTypeButtonTextActive,
              ]}
            >
              Free
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.pricingTypeButton,
              pricingType === 'paid' && styles.pricingTypeButtonActive,
            ]}
            onPress={() => setPricingType('paid')}
            disabled={isUpdating}
          >
            <Text
              style={[
                styles.pricingTypeButtonText,
                pricingType === 'paid' && styles.pricingTypeButtonTextActive,
              ]}
            >
              Paid
            </Text>
          </TouchableOpacity>
        </View>

        {/* Price Input */}
        {pricingType === 'paid' && (
          <View style={styles.priceInputContainer}>
            <Text style={styles.priceLabel}>Price (USD)</Text>
            <View style={styles.pricingInfo}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="0.00"
                placeholderTextColor={colors.text.tertiary}
                value={sellingPrice}
                onChangeText={setSellingPrice}
                keyboardType="decimal-pad"
                editable={!isUpdating}
              />
            </View>
          </View>
        )}

        {/* Status Info */}
        <View style={styles.statusInfo}>
          <Text style={styles.statusLabel}>Status:</Text>
          <Text style={[
            styles.statusBadge,
            audiobook.is_published ? styles.statusPublished : styles.statusDraft
          ]}>
            {audiobook.is_published ? '✓ Published' : '● Draft'}
          </Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isUpdating && styles.submitButtonDisabled]}
          onPress={handleUpdateAudiobook}
          disabled={isUpdating}
          activeOpacity={0.7}
        >
          {isUpdating ? (
            <ActivityIndicator size="small" color={colors.text.primary} />
          ) : (
            <>
              <Check size={moderateScale(20)} color={colors.text.primary} />
              <Text style={styles.submitButtonText}>Update Audiobook</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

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
    paddingVertical: spacing.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: fontSize.md,
    color: colors.text.secondary,
    fontWeight: fontWeight.semibold,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  errorText: {
    fontSize: fontSize.md,
    color: colors.danger,
    fontWeight: fontWeight.semibold,
    textAlign: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.danger + '20',
    borderLeftColor: colors.danger,
    borderLeftWidth: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  errorBannerText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.danger,
    fontWeight: fontWeight.medium,
  },
  retryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.sm,
  },
  retryButtonText: {
    fontSize: fontSize.md,
    color: colors.text.primary,
    fontWeight: fontWeight.semibold,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  requiredStar: {
    color: colors.danger,
  },
  linkedBookCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
    gap: spacing.md,
  },
  linkedBookCover: {
    width: moderateScale(60),
    height: moderateScale(90),
    borderRadius: borderRadius.sm,
  },
  linkedBookInfo: {
    flex: 1,
  },
  linkedBookTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  linkedBookAuthor: {
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  linkedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
    gap: spacing.xs,
  },
  linkedBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSize.md,
    color: colors.text.primary,
    marginBottom: spacing.md,
    fontWeight: fontWeight.medium,
  },
  descriptionInput: {
    paddingVertical: spacing.md,
    textAlignVertical: 'top',
    minHeight: moderateScale(100),
  },
  pricingTypeContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  pricingTypeButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pricingTypeButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '20',
  },
  pricingTypeButtonText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    color: colors.text.secondary,
  },
  pricingTypeButtonTextActive: {
    color: colors.primary,
  },
  priceInputContainer: {
    marginBottom: spacing.md,
  },
  priceLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  pricingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.sm,
    paddingLeft: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  currencySymbol: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
    marginRight: spacing.xs,
  },
  priceInput: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingRight: spacing.md,
    fontSize: fontSize.md,
    color: colors.text.primary,
    fontWeight: fontWeight.medium,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.sm,
    marginVertical: spacing.lg,
    gap: spacing.sm,
  },
  statusLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.text.secondary,
  },
  statusBadge: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.xs,
  },
  statusPublished: {
    backgroundColor: '#E8F5E9',
    color: '#2E7D32',
  },
  statusDraft: {
    backgroundColor: '#FFF3E0',
    color: '#E65100',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginVertical: spacing.lg,
    gap: spacing.sm,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.text.primary,
    letterSpacing: 0.5,
  },
  bottomSpacer: {
    height: spacing.xl,
  },
});

export default EditAudiobook;
