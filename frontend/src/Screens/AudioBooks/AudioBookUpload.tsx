import React, { useState, useEffect, useCallback, useMemo, memo, useRef } from 'react';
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
  Alert,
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
import { API_ENDPOINTS } from '../../config/api';
import { getBookCoverUrl, type Book } from '../../services/bookService';
import { audiobookService } from '../../services/audiobookService';
import FilePicker from '../../components/FilePicker';

// ────────────────────────────────────────────────────────────
// Audio Format Constants
// ────────────────────────────────────────────────────────────

const VALID_AUDIO_EXTENSIONS = ['.mp3', '.wav', '.flac', '.ogg', '.aac', '.m4a', '.mp4', '.webm'];
const VALID_AUDIO_MIME_TYPES = [
  'audio/mpeg',     // .mp3
  'audio/wav',      // .wav
  'audio/x-wav',    // .wav (alternative)
  'audio/flac',     // .flac
  'audio/ogg',      // .ogg
  'audio/aac',      // .aac
  'audio/mp4',      // .m4a, .mp4
  'audio/x-m4a',    // .m4a (alternative)
  'audio/webm',     // .webm
  'application/octet-stream', // fallback for unknown types
];
const MAX_AUDIO_FILE_SIZE = 500 * 1024 * 1024; // 500MB

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

interface AudioFile {
  name: string;
  uri: string;
  size?: number;
  type?: string;
  // Don't store base64 data in state - causes memory leaks
  // Use URI directly for file operations
}

// ────────────────────────────────────────────────────────────
// Audio File Validation
// ────────────────────────────────────────────────────────────

const validateAudioFile = (file: AudioFile): { valid: boolean; error?: string } => {
  // Check if file exists
  if (!file || !file.name) {
    return { valid: false, error: 'No file selected' };
  }

  // Check file extension
  const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
  if (!VALID_AUDIO_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Invalid audio format: ${ext}\n\nSupported formats: ${VALID_AUDIO_EXTENSIONS.join(', ')}`,
    };
  }

  return { valid: true };
};

// ────────────────────────────────────────────────────────────
// Memoized Book Item Component (prevents unnecessary re-renders)
// ────────────────────────────────────────────────────────────

interface BookItemProps {
  item: Book;
  isLinked: boolean;
  onSelect: (book: Book) => void;
}

const BookItem = memo(({ item, isLinked, onSelect }: BookItemProps) => (
  <TouchableOpacity
    style={[styles.bookItem, isLinked && styles.bookItemLinked]}
    activeOpacity={0.7}
    onPress={() => onSelect(item)}
  >
    <Image
      source={{ uri: getBookCoverUrl(item.cover_image_url) }}
      style={styles.bookItemCover}
      onError={(error) => console.warn('Image load error:', error)}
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
));

BookItem.displayName = 'BookItem';

// ────────────────────────────────────────────────────────────
// Main Component
// ────────────────────────────────────────────────────────────

const AddAudioBook: React.FC<{ navigation?: any; route?: any }> = ({ navigation, route }) => {
  // Track if component is still mounted to prevent state updates after unmount
  const isMountedRef = useRef(true);
  
  // Check if we're in edit mode
  const audiobookId = route?.params?.audiobookId;
  const isEditMode = !!audiobookId;

  // --- Linked ebook state ---
  const [linkedBook, setLinkedBook] = useState<Book | null>(null);
  const [showBookPicker, setShowBookPicker] = useState(false);
  const [myBooks, setMyBooks] = useState<Book[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [bookSearchQuery, setBookSearchQuery] = useState('');

  // --- Audio file state ---
  const [audioFile, setAudioFile] = useState<AudioFile | null>(null);
  const [showFilePicker, setShowFilePicker] = useState(false);

  // --- Metadata state ---
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [narratorName, setNarratorName] = useState('');
  const [pricingType, setPricingType] = useState<'free' | 'paid'>('free');
  const [sellingPrice, setSellingPrice] = useState('');

  // --- UI state ---
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(isEditMode);



  // --- Fetch user's own books ---
  const fetchMyBooks = useCallback(async () => {
    // Create abort controller for cleanup
    const abortController = new AbortController();
    
    setLoadingBooks(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(API_ENDPOINTS.BOOKS.MY_BOOKS, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        signal: abortController.signal,
      });
      const data = await response.json();
      if (data.status === 'success' && data.data?.books) {
        setMyBooks(data.data.books);
      }
    } catch (error: any) {
      // Don't log abort errors - they're expected during cleanup
      if (error.name !== 'AbortError') {
        console.error('Failed to fetch books:', error);
      }
    } finally {
      setLoadingBooks(false);
    }

    // Store abort controller for cleanup
    return () => abortController.abort();
  }, []);

  useEffect(() => {
    // Skip fetching books in edit mode
    if (isEditMode) return;

    let cleanup: (() => void) | undefined;
    
    const initBooks = async () => {
      cleanup = await fetchMyBooks();
    };
    
    initBooks();

    // Cleanup on unmount
    return () => {
      cleanup?.();
    };
  }, [isEditMode, fetchMyBooks]);

  // Cleanup on unmount - prevent state updates after unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // --- Load audiobook data in edit mode ---
  useEffect(() => {
    if (!isEditMode || !audiobookId) return;

    const loadAudiobook = async () => {
      try {
        setIsLoading(true);
        const audiobook = await audiobookService.getAudiobook(audiobookId);
        if (isMountedRef.current) {
          setTitle(audiobook.title || '');
          setDescription(audiobook.description || '');
          setNarratorName(audiobook.narrator_name || '');
          setPricingType(audiobook.pricing_type as 'free' | 'paid');
          setSellingPrice(audiobook.selling_price ? String(audiobook.selling_price) : '');
        }
      } catch (err: any) {
        console.error('Failed to load audiobook:', err);
        if (isMountedRef.current) {
          setError('Failed to load audiobook details');
        }
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    };

    loadAudiobook();
  }, [isEditMode, audiobookId]);

  // --- Filtered books for search (memoized) ---
  const filteredBooks = useMemo(() => {
    return myBooks.filter((b) => {
      const q = bookSearchQuery.toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.author_name.toLowerCase().includes(q)
      );
    });
  }, [myBooks, bookSearchQuery]);

  const handleSelectBook = useCallback((book: Book) => {
    setLinkedBook(book);
    setShowBookPicker(false);
    setBookSearchQuery('');
    
    // Auto-sync audiobook pricing with ebook pricing
    if (book.pricing_type === 'free') {
      setPricingType('free');
      setSellingPrice('');
    } else {
      setPricingType('paid');
      setSellingPrice(book.selling_price?.toString() || '');
    }
  }, []);

  const handleRemoveLink = () => {
    setLinkedBook(null);
    // Reset pricing when book is unlinked
    setPricingType('free');
    setSellingPrice('');
  };

  // Open file picker for audio files
  const handlePickAudioFile = () => {
    setShowFilePicker(true);
  };

  // Handle selected audio file from FilePicker
  const handleAudioFilePicked = (file: { name: string; uri: string; type: string; data: string }) => {
    // Return early if component unmounted
    if (!isMountedRef.current) return;

    try {
      console.log('Audio file picked:', file.name, file.type);
      
      // Validate file extension and type only - don't store base64 data
      const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      if (!VALID_AUDIO_EXTENSIONS.includes(ext)) {
        if (isMountedRef.current) {
          setError(`Unsupported format: ${ext}\n\nSupported: ${VALID_AUDIO_EXTENSIONS.join(', ')}`);
        }
        return;
      }
      
      if (file.type && !VALID_AUDIO_MIME_TYPES.includes(file.type)) {
        console.warn(`Unexpected MIME type: ${file.type}`);
      }
      
      // Store only URI and metadata - NOT base64 data
      const audioFileData: AudioFile = {
        name: file.name,
        uri: file.uri,
        type: file.type || 'audio/mpeg',
        // Don't store data - it causes memory leaks for large files
      };
      
      if (isMountedRef.current) {
        setAudioFile(audioFileData);
        setError(null);
        console.log('✓ Audio file selected: ' + file.name);
      }
    } catch (error) {
      console.error('Error in handleAudioFilePicked:', error);
      if (isMountedRef.current) {
        setError('Failed to process audio file. Please try again.');
      }
    }
  };

  const handleRemoveAudioFile = () => {
    setAudioFile(null);
    setError(null);
  };

  // Submit audiobook upload or update
  const handleSubmit = async () => {
    if (isEditMode) {
      // Edit mode: only need metadata
      if (!title.trim() || !narratorName.trim()) {
        if (isMountedRef.current) {
          setError('Title and narrator name are required');
        }
        return;
      }

      if (!isMountedRef.current) return;
      
      setIsUploading(true);
      setError(null);

      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) {
          if (isMountedRef.current) {
            setError('Please login to update audiobooks');
          }
          return;
        }

        const updateData = {
          title: title.trim(),
          description: description.trim(),
          narrator_name: narratorName.trim(),
          pricing_type: pricingType,
          selling_price: pricingType === 'paid' ? parseFloat(sellingPrice) : 0,
        };

        const { API_URL } = require('../../config/api');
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
          if (isMountedRef.current) {
            setIsUploading(false);
            // Delay alert to ensure activity is ready on Android
            setTimeout(() => {
              if (isMountedRef.current) {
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
              }
            }, 300);
          }
        } else {
          const errorMsg = result.message || 'Failed to update audiobook';
          if (isMountedRef.current) {
            setError(errorMsg);
          }
        }
      } catch (err: any) {
        console.error('Update error:', err);
        if (isMountedRef.current) {
          setError(err.message || 'Failed to update audiobook. Please try again.');
        }
      } finally {
        if (isMountedRef.current) {
          setIsUploading(false);
        }
      }
    } else {
      // Upload mode: need book and audio file
      if (!linkedBook || !audioFile) {
        if (isMountedRef.current) {
          setError('Please select a book and audio file');
        }
        return;
      }

      if (!isMountedRef.current) return;
      
      setIsUploading(true);
      setError(null);
      setUploadProgress(0);

      try {
        // Validate metadata
        const uploadMetadata = {
          title: linkedBook.title,
          narrator_name: narratorName.trim() || 'Unknown Narrator',
          description: description.trim() || linkedBook.description || '',
          pricing_type: pricingType,
          selling_price:
            pricingType === 'paid' && sellingPrice
              ? parseFloat(sellingPrice)
              : 0,
        };

        // Call backend upload service
        const response = await audiobookService.uploadAudiobook(
          linkedBook.book_id,
          audioFile,
          uploadMetadata
        );

        if (response && isMountedRef.current) {
          // Only update state if component is still mounted
          // Reset form on success
          setLinkedBook(null);
          setAudioFile(null);
          setTitle('');
          setDescription('');
          setNarratorName('');
          setPricingType('free');
          setSellingPrice('');
          setIsUploading(false);

          // Show success message and navigate back (with delay for Android)
          setTimeout(() => {
            if (isMountedRef.current) {
              Alert.alert(
                'Success',
                'Audiobook uploaded successfully!',
                [
                  {
                    text: 'OK',
                    onPress: () => navigation?.goBack(),
                  },
                ]
              );
            }
          }, 300);
        }
      } catch (err: any) {
        console.error('Upload error:', err);
        if (isMountedRef.current) {
          setError(err.message || 'Failed to upload audiobook. Please try again.');
        }
      } finally {
        if (isMountedRef.current) {
          setIsUploading(false);
          setUploadProgress(0);
        }
      }
    }
  };

  const canSubmit = isEditMode 
    ? title.trim().length > 0 && narratorName.trim().length > 0
    : !!linkedBook && !!audioFile && narratorName.trim().length > 0;
  
  // Pricing is locked to the linked ebook's pricing (only in upload mode)
  const pricingLocked = !!linkedBook && !isEditMode;

  // ──────────────────────────────────────────────────────────
  // Render
  // ──────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

      <Header
        title={isEditMode ? "Edit Audio Book" : "Add Audio Book"}
        onBack={() => navigation?.goBack()}
      />

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading audiobook...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        {/* ─── Link Ebook Section (only in upload mode) ─── */}
        {!isEditMode && (
          <>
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
              onError={(error) => console.warn('Linked book image error:', error)}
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
          </>
        )}

        {/* ─── Audio Upload Section (only in upload mode) ─── */}
        {!isEditMode && (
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
        )}

        {/* ─── Metadata Section ─── */}
        <View style={styles.metadataSection}>
            <Text style={styles.sectionTitle}>
              Audiobook Details<Text style={styles.requiredStar}> *</Text>
            </Text>

            {/* Narrator Name */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Narrator Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter narrator name"
                placeholderTextColor={colors.text.tertiary}
                value={narratorName}
                onChangeText={setNarratorName}
                editable={!isUploading}
              />
            </View>

            {/* Description */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description (Optional)</Text>
              <TextInput
                style={[styles.textInput, styles.textAreaInput]}
                placeholder="Add details about this audio version..."
                placeholderTextColor={colors.text.tertiary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                editable={!isUploading}
              />
            </View>

            {/* Pricing - Configure Audiobook Pricing */}
            {linkedBook && (
            <View style={styles.formGroup}>
              <View style={styles.pricingHeader}>
                <Text style={styles.formLabel}>Audiobook Pricing</Text>
              </View>
              
              <View style={styles.pricingInfo}>
                <Text style={styles.pricingInfoLabel}>Linked Ebook Price:</Text>
                <Text style={styles.pricingInfoValue}>
                  {linkedBook?.pricing_type === 'free' 
                    ? 'Free' 
                    : `$${linkedBook?.selling_price}`}
                </Text>
              </View>
              
              <Text style={styles.pricingNote}>
                Choose whether to include the audiobook free with the ebook, or create a paid audiobook bundle.
              </Text>
              
              <View style={styles.pricingOptions}>
                <TouchableOpacity
                  style={[
                    styles.priceOption,
                    pricingType === 'free' && styles.priceOptionSelected,
                  ]}
                  onPress={() => {
                    setPricingType('free');
                    setSellingPrice('');
                  }}
                  disabled={isUploading}
                >
                  <View style={styles.radioButton}>
                    {pricingType === 'free' && <View style={styles.radioButtonDot} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.priceOptionText}>Free Audiobook</Text>
                    <Text style={styles.priceOptionSubtext}>Included with ebook purchase</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.priceOption,
                    pricingType === 'paid' && styles.priceOptionSelected,
                  ]}
                  onPress={() => setPricingType('paid')}
                  disabled={isUploading}
                >
                  <View style={styles.radioButton}>
                    {pricingType === 'paid' && <View style={styles.radioButtonDot} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.priceOptionText}>Paid Audiobook</Text>
                    <Text style={styles.priceOptionSubtext}>Create bundle package</Text>
                  </View>
                </TouchableOpacity>
              </View>

              {pricingType === 'paid' && (
                <View style={styles.priceInputContainer}>
                  <Text style={styles.priceInputLabel}>Audiobook Price</Text>
                  <View style={styles.priceInputWrapper}>
                    <Text style={styles.currencySymbol}>$</Text>
                    <TextInput
                      style={[styles.textInput, styles.priceInput]}
                      placeholder="0.00"
                      placeholderTextColor={colors.text.tertiary}
                      value={sellingPrice}
                      onChangeText={setSellingPrice}
                      keyboardType="decimal-pad"
                      editable={!isUploading}
                    />
                  </View>
                  <Text style={styles.bundleInfo}>
                    A package will be created: "Ebook + Audiobook" for ${String(linkedBook?.selling_price || '0')} + ${sellingPrice || '0'} = ${linkedBook?.pricing_type === 'free' ? (parseFloat(sellingPrice) || 0).toFixed(2) : (parseFloat(String(linkedBook?.selling_price || '0')) + parseFloat(sellingPrice || '0')).toFixed(2)}
                  </Text>
                </View>
              )}
            </View>
            )}
        </View>

        {/* ─── Error Message ─── */}
        {error && (
          <View style={styles.errorBanner}>
            <AlertCircle size={moderateScale(18)} color={colors.status.error} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              onPress={() => setError(null)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={moderateScale(18)} color={colors.status.error} />
            </TouchableOpacity>
          </View>
        )}

        {/* ─── Submit ─── */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!canSubmit || isUploading) && styles.submitButtonDisabled,
          ]}
          activeOpacity={canSubmit && !isUploading ? 0.85 : 1}
          disabled={!canSubmit || isUploading}
          onPress={handleSubmit}
        >
          {isUploading ? (
            <>
              <ActivityIndicator size="small" color={colors.black} />
              <Text style={styles.submitText}>
                Uploading... {uploadProgress > 0 && `${uploadProgress}%`}
              </Text>
            </>
          ) : (
            <Text style={[styles.submitText, !canSubmit && styles.submitTextDisabled]}>
              Upload Audiobook
            </Text>
          )}
        </TouchableOpacity>

        <View style={{ height: spacing['3xl'] }} />
      </ScrollView>
      )}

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
                renderItem={({ item }) => (
                  <BookItem
                    item={item}
                    isLinked={linkedBook?.book_id === item.book_id}
                    onSelect={handleSelectBook}
                  />
                )}
                maxToRenderPerBatch={10}
                updateCellsBatchingPeriod={50}
                removeClippedSubviews={true}
                initialNumToRender={10}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* File Picker Modal */}
      <FilePicker
        visible={showFilePicker}
        onClose={() => setShowFilePicker(false)}
        onFilePicked={handleAudioFilePicked}
        accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac,.webm,.mp4"
        validExtensions={VALID_AUDIO_EXTENSIONS}
        validMimeTypes={VALID_AUDIO_MIME_TYPES}
        maxFileSize={MAX_AUDIO_FILE_SIZE}
      />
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

  // ─── Metadata Section ───
  metadataSection: {
    marginTop: spacing['2xl'],
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },

  // ─── Form Groups ───
  formGroup: {
    marginBottom: spacing.lg,
  },
  formLabel: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.semiBold,
    marginBottom: spacing.sm,
  },
  textInput: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: spacing.md,
    paddingVertical: moderateScale(12),
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
  },
  textAreaInput: {
    paddingVertical: spacing.md,
    textAlignVertical: 'top',
  },

  // ─── Pricing Options ───
  pricingOptions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  priceOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: spacing.md,
    paddingVertical: moderateScale(12),
    gap: spacing.sm,
  },
  priceOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(243, 189, 85, 0.08)',
  },
  radioButton: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonDot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    backgroundColor: colors.primary,
  },
  priceOptionText: {
    color: colors.text.primary,
    fontSize: moderateScale(fontSize.md),
    fontWeight: fontWeight.semiBold,
  },
  priceInput: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },

  // ─── Pricing Header & Lock Badge ───
  pricingHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  lockedBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
  },
  lockedBadgeText: {
    color: '#4CAF50',
    fontSize: moderateScale(fontSize.xs),
    fontWeight: fontWeight.semiBold,
  },
  pricingInfo: {
    backgroundColor: 'rgba(33, 150, 243, 0.08)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  pricingInfoLabel: {
    color: colors.text.secondary,
    fontSize: moderateScale(fontSize.sm),
    fontWeight: fontWeight.semiBold,
    marginBottom: spacing.xs,
  },
  pricingInfoValue: {
    color: colors.primary,
    fontSize: moderateScale(fontSize.lg),
    fontWeight: fontWeight.bold,
  },
  pricingNote: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.xs),
    marginBottom: spacing.md,
    lineHeight: 18,
    fontStyle: 'italic' as const,
  },
  priceOptionDisabled: {
    opacity: 0.6,
  },
  priceOptionTextDisabled: {
    opacity: 0.8,
  },
  priceInputContainer: {
    marginTop: spacing.md,
  },
  priceInputLabel: {
    color: colors.text.secondary,
    fontSize: moderateScale(fontSize.sm),
    fontWeight: fontWeight.semiBold,
    marginBottom: spacing.xs,
  },
  priceInputWrapper: {
    flexDirection: 'row' as const,
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  currencySymbol: {
    color: colors.text.secondary,
    fontSize: moderateScale(fontSize.lg),
    fontWeight: fontWeight.bold,
    marginRight: spacing.xs,
  },
  priceInputDisabled: {
    opacity: 0.6,
    flex: 1,
  },
  priceOptionSubtext: {
    color: colors.text.tertiary,
    fontSize: moderateScale(fontSize.xs),
    marginTop: spacing.xs,
    fontStyle: 'italic' as const,
  },
  bundleInfo: {
    color: colors.primary,
    fontSize: moderateScale(fontSize.xs),
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: 'rgba(243, 189, 85, 0.1)',
    borderRadius: borderRadius.md,
    fontWeight: fontWeight.semiBold,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: colors.status.error,
    gap: spacing.sm,
  },
  errorText: {
    flex: 1,
    color: colors.status.error,
    fontSize: moderateScale(fontSize.sm),
  },
});

export default AddAudioBook;