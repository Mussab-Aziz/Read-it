import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
  Image,
  Platform,
  PermissionsAndroid,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNav from '../../components/BottomNav';
import UploadOptionsModal from '../../components/UploadOptionsModal';
import ErrorModal from '../../components/ErrorModal';
import Icon from '../../components/Icon';
import { colors } from '../../theme';
import { Asset } from 'react-native-image-picker';
import { useImagePickerNative } from '../../hooks/useImagePickerNative';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../config/api';
import FilePicker from '../../components/FilePicker';

// ============================================
// TYPES
// ============================================

interface Category {
  id: string;
  name: string;
  selected: boolean;
}

interface Tag {
  id: string;
  name: string;
  selected: boolean;
}

// ============================================
// ADD BOOK PAGE COMPONENT
// ============================================

interface AddBookPageProps {
  onBack?: () => void;
  onSubmit?: (bookData: any) => void;
  navigation?: any;
}

const AddBookPage: React.FC<AddBookPageProps> = ({ onBack, onSubmit, navigation }) => {
  const [bookTitle, setBookTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [description, setDescription] = useState('');
  const [pages, setPages] = useState('');
  const [publisher, setPublisher] = useState('');
  const [language, setLanguage] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [bookCover, setBookCover] = useState<string | null>(null);
  const [pricingType, setPricingType] = useState<'free' | 'paid'>('paid');
  const [manuscriptFile, setManuscriptFile] = useState<{name: string; uri: string; type?: string; data?: string} | null>(null);
  const [showFilePicker, setShowFilePicker] = useState(false);
  const [showUploadOptions, setShowUploadOptions] = useState(false);

  // Error modal state
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorTitle, setErrorTitle] = useState('Error');
  const [errorMessage, setErrorMessage] = useState('');

  // Use native image picker hook
  const { pickImage } = useImagePickerNative();

  // Error states
  const [bookTitleError, setBookTitleError] = useState('');
  const [authorNameError, setAuthorNameError] = useState('');
  const [sellingPriceError, setSellingPriceError] = useState('');

  // Loading state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate platform fee as 20% of selling price
  const calculatePlatformFee = (price: string) => {
    const priceNum = parseFloat(price) || 0;
    return (priceNum * 0.2).toFixed(2);
  };
  
  const platformFee = calculatePlatformFee(sellingPrice);

  const [categories, setCategories] = useState<Category[]>([
    { id: '1', name: 'Action', selected: false },
    { id: '2', name: 'Horror', selected: false },
    { id: '3', name: 'Sci-Fi', selected: false },
    { id: '4', name: 'Comedy', selected: false },
    { id: '5', name: 'Business & Finance', selected: true },
    { id: '6', name: 'Motivational', selected: false },
    { id: '7', name: 'Self-Help', selected: false },
  ]);

  const [tags, setTags] = useState<Tag[]>([
    { id: '1', name: 'Business & Finance', selected: true },
    { id: '2', name: 'Motivational', selected: false },
    { id: '3', name: 'Self-Help', selected: true },
    { id: '4', name: 'Money Making', selected: true },
  ]);
  
  const [customTagInput, setCustomTagInput] = useState('');

  const earnings = Math.max(0, (parseFloat(sellingPrice) || 0) - (parseFloat(platformFee) || 0));

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        if (Platform.Version >= 33) {
          // Android 13+ uses READ_MEDIA_IMAGES
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
            {
              title: 'Storage Permission',
              message: 'App needs access to your photos to upload book covers',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            }
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        } else {
          // Android 12 and below
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            {
              title: 'Storage Permission',
              message: 'App needs access to your storage to upload files',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            }
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true; // iOS doesn't need runtime permission
  };

  const handlePickCover = async () => {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Storage permission is required to pick images');
      return;
    }

    try {
      const result = await pickImage();
      
      if (result) {
        // Successfully picked image
        setBookCover(result.uri);
      }
      // If result is null, user cancelled - no action needed
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to open image picker');
    }
  };

  const handlePickManuscript = () => {
    setShowFilePicker(true);
  };

  const handleFilePicked = (file: { name: string; uri: string; type: string; data: string }) => {
    console.log('File picked:', file.name, file.type);
    setManuscriptFile(file);
    Alert.alert('✓ Success', `Manuscript selected: ${file.name}`);
  };

  const toggleCategory = (id: string) => {
    setCategories(
      categories.map((cat) =>
        cat.id === id ? { ...cat, selected: !cat.selected } : cat
      )
    );
  };

  const toggleTag = (id: string) => {
    setTags(
      tags.map((tag) =>
        tag.id === id ? { ...tag, selected: !tag.selected } : tag
      )
    );
  };

  const handleAddCustomTag = () => {
    const trimmedInput = customTagInput.trim();
    if (!trimmedInput) {
      Alert.alert('Error', 'Please enter a tag name');
      return;
    }

    // Check if tag already exists (case-insensitive)
    const tagExists = tags.some((tag) => tag.name.toLowerCase() === trimmedInput.toLowerCase());
    if (tagExists) {
      Alert.alert('Error', 'This tag already exists');
      return;
    }

    // Add new custom tag
    const newTag: Tag = {
      id: Date.now().toString(),
      name: trimmedInput,
      selected: true,
    };

    setTags([...tags, newTag]);
    setCustomTagInput('');
  };

  const handleRemoveTag = (id: string) => {
    setTags(tags.filter((tag) => tag.id !== id));
  };

  const handleSubmit = async () => {
    // Reset errors
    setBookTitleError('');
    setAuthorNameError('');
    setSellingPriceError('');

    // Validation
    let isValid = true;

    if (!bookTitle.trim()) {
      setBookTitleError('Book title is required');
      isValid = false;
    }
    
    if (!authorName.trim()) {
      setAuthorNameError('Author name is required');
      isValid = false;
    }
    
    if (pricingType === 'paid') {
      if (!sellingPrice || parseFloat(sellingPrice) <= 0) {
        setSellingPriceError('Please enter a valid selling price');
        isValid = false;
      }
    }

    if (!isValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Get auth token
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Please login to upload books');
        return;
      }

      // Prepare book data
      const bookData = {
        title: bookTitle,
        author_name: authorName,
        description,
        pages: pages ? parseInt(pages) : undefined,
        publisher,
        language,
        pricing_type: pricingType,
        selling_price: pricingType === 'paid' ? parseFloat(sellingPrice) : 0,
        categories: categories.filter((c) => c.selected).map((c) => c.name),
        tags: tags.filter((t) => t.selected).map((t) => t.name),
      };

      // Create book record
      const createResponse = await fetch(API_ENDPOINTS.BOOKS.CREATE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(bookData),
      });

      const createResult = await createResponse.json();

      if (!createResponse.ok) {
        throw new Error(createResult.message || 'Failed to create book');
      }

      const bookId = createResult.data.book.book_id;

      // Upload cover image if selected
      if (bookCover) {
        const coverFormData = new FormData();
        coverFormData.append('cover', {
          uri: bookCover,
          type: 'image/jpeg',
          name: 'cover.jpg',
        } as any);

        const coverResponse = await fetch(API_ENDPOINTS.BOOKS.UPLOAD_COVER(bookId), {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: coverFormData,
        });

        if (!coverResponse.ok) {
          const coverError = await coverResponse.json();
          throw new Error(coverError.message || 'Failed to upload cover image');
        }
      }

      // Upload manuscript if selected
      if (manuscriptFile) {
        const manuscriptFormData = new FormData();
        manuscriptFormData.append('manuscript', {
          uri: manuscriptFile.uri,
          type: manuscriptFile.type || 'application/pdf',
          name: manuscriptFile.name,
        } as any);

        const manuscriptResponse = await fetch(API_ENDPOINTS.BOOKS.UPLOAD_MANUSCRIPT(bookId), {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: manuscriptFormData,
        });

        if (!manuscriptResponse.ok) {
          const manuscriptError = await manuscriptResponse.json();
          
          // Delete the book if manuscript upload fails (to prevent incomplete entries)
          try {
            await fetch(API_ENDPOINTS.BOOKS.DELETE(bookId), {
              method: 'DELETE',
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            });
          } catch (deleteErr) {
            console.log('Warning: Could not delete book after failed manuscript upload');
          }
          
          // Handle duplicate manuscript error (409 Conflict)
          if (manuscriptResponse.status === 409) {
            throw new Error(
              `${manuscriptError.message}\n\n` +
              `Conflicting book: "${manuscriptError.conflictingBookId ? 'See existing entry' : ''}"\n\n` +
              'To protect copyright, the same manuscript cannot be uploaded to multiple books.'
            );
          }
          
          throw new Error(manuscriptError.message || 'Failed to upload manuscript');
        }
      }

      Alert.alert('Success', 'Book uploaded successfully!', [
        {
          text: 'OK',
          onPress: () => {
            // Reset form
            setBookTitle('');
            setAuthorName('');
            setDescription('');
            setPages('');
            setPublisher('');
            setLanguage('');
            setSellingPrice('');
            setBookCover(null);
            setManuscriptFile(null);
            setPricingType('paid');
            // Navigate to MyUploads to see the newly uploaded book
            // Use replace to prevent back button going to upload page
            navigation.replace('MyUploads' as any);
          },
        },
      ]);
    } catch (error: any) {
      // Show styled error modal instead of native Alert
      const errorMsg = error.message || 'Failed to upload book';
      
      // Determine if this is a duplicate manuscript error
      const isDuplicateError = error.message?.includes('already been uploaded');
      
      setErrorTitle(isDuplicateError ? 'Duplicate Manuscript' : 'Upload Error');
      setErrorMessage(errorMsg);
      setErrorModalVisible(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header onBack={() => {
        if (onBack) {
          onBack();
        } else if (navigation) {
          navigation.navigate('HomepageAuthor');
        }
      }} />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Book Cover Picker */}
        <TouchableOpacity style={styles.bookCoverPlaceholder} onPress={handlePickCover}>
          {bookCover ? (
            <Image source={{ uri: bookCover }} style={styles.bookCoverImage} />
          ) : (
            <>
              <Icon name="Image" size={40} color={colors.text.tertiary} />
              <Text style={styles.bookCoverText}>Tap to select Book Cover</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Book Information Section */}
        <View style={styles.formSection}>
          <FormField
            label="Book Title"
            value={bookTitle}
            onChangeText={(text) => {
              setBookTitle(text);
              setBookTitleError('');
            }}
            required
            error={bookTitleError}
          />
          <FormField
            label="Author Name"
            value={authorName}
            onChangeText={(text) => {
              setAuthorName(text);
              setAuthorNameError('');
            }}
            required
            error={authorNameError}
          />
          <FormField
            label="Pages"
            value={pages}
            onChangeText={setPages}
            keyboardType="numeric"
          />
          <FormField
            label="Publisher"
            value={publisher}
            onChangeText={setPublisher}
          />
          <FormField
            label="Language"
            value={language}
            onChangeText={setLanguage}
          />
        </View>

        {/* Description Field */}
        <View style={styles.formSection}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.descriptionInput}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            placeholder="Write a compelling description of your book..."
            placeholderTextColor="#919191"
            textAlignVertical="top"
          />
        </View>

        {/* Upload Manuscript Section */}
        <View style={styles.uploadSection}>
          <View style={styles.uploadHeader}>
            <Text style={styles.uploadTitle}>Upload Manuscript</Text>
            <Text style={styles.uploadSubtitle}>
              Supported file types: .epub, .html or .pdf
            </Text>
          </View>

          <View style={styles.uploadBox}>
            <Text style={styles.uploadIcon}>📁</Text>
            {manuscriptFile ? (
              <Text style={styles.uploadText}>Selected: {manuscriptFile.name}</Text>
            ) : (
              <>
                <Text style={styles.uploadText}>Select your file to start uploading</Text>
                <Text style={styles.uploadDivider}>OR</Text>
                <TouchableOpacity 
                  style={styles.browseButton} 
                  onPress={() => {
                    console.log('🔘 Browse files button pressed');
                    handlePickManuscript();
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.browseButtonText}>Browse files</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <View style={styles.tagsGrid}>
            {categories.map((cat) => (
              <CategoryTag
                key={cat.id}
                name={cat.name}
                selected={cat.selected}
                onPress={() => toggleCategory(cat.id)}
              />
            ))}
          </View>
        </View>

        {/* Tags Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Tags</Text>
          
          {/* Custom Tag Input */}
          <View style={styles.customTagContainer}>
            <TextInput
              style={styles.customTagInput}
              placeholder="Add custom tag"
              placeholderTextColor="#919191"
              value={customTagInput}
              onChangeText={setCustomTagInput}
              onSubmitEditing={handleAddCustomTag}
            />
            <TouchableOpacity
              style={styles.addTagButton}
              onPress={handleAddCustomTag}
              activeOpacity={0.7}
            >
              <Text style={styles.addTagButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {/* Tags Grid */}
          <View style={styles.tagsGrid}>
            {tags.map((tag) => (
              <TagBadge
                key={tag.id}
                id={tag.id}
                name={tag.name}
                selected={tag.selected}
                onPress={() => toggleTag(tag.id)}
                onRemove={() => handleRemoveTag(tag.id)}
              />
            ))}
          </View>
        </View>

        {/* Pricing Type Toggle */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Pricing</Text>
          <View style={styles.pricingTypeContainer}>
            <TouchableOpacity
              style={[styles.pricingTypeButton, pricingType === 'free' && styles.pricingTypeButtonActive]}
              onPress={() => setPricingType('free')}
            >
              <Text style={[styles.pricingTypeText, pricingType === 'free' && styles.pricingTypeTextActive]}>
                Free
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.pricingTypeButton, pricingType === 'paid' && styles.pricingTypeButtonActive]}
              onPress={() => setPricingType('paid')}
            >
              <Text style={[styles.pricingTypeText, pricingType === 'paid' && styles.pricingTypeTextActive]}>
                Paid
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Pricing Section - Only show if Paid */}
        {pricingType === 'paid' && (
        <View style={styles.formSection}>
          <View style={styles.priceRow}>
            <FormField
              label="Selling Price"
              value={sellingPrice}
              onChangeText={(text) => {
                setSellingPrice(text);
                setSellingPriceError('');
              }}
              keyboardType="decimal-pad"
              containerStyle={styles.priceField}
              required
              error={sellingPriceError}
            />
            <FormField
              label="Platform fee (20%)"
              value={platformFee}
              onChangeText={() => {}} 
              keyboardType="decimal-pad"
              containerStyle={styles.priceField}
              editable={false}
            />
          </View>

          {/* Earnings Box */}
          <View style={styles.earningsBox}>
            <Text style={styles.earningsLabel}>Your earnings</Text>
            <Text style={styles.earningsAmount}>${earnings.toFixed(2)}</Text>
          </View>
        </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          activeOpacity={0.8}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <Text style={styles.submitButtonText}>Submit</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 80 }} />
      </ScrollView>

      <BottomNav
        activeTab="Upload"
        mode="author"
        onNavigate={(screen) => navigation?.navigate(screen)}
        onUploadPress={() => setShowUploadOptions(true)}
      />

      <UploadOptionsModal
        visible={showUploadOptions}
        onClose={() => setShowUploadOptions(false)}
        onSelectOption={(screen) => navigation?.navigate(screen)}
      />

      {/* File Picker Modal */}
      <FilePicker
        visible={showFilePicker}
        onClose={() => setShowFilePicker(false)}
        onFilePicked={handleFilePicked}
        accept=".pdf,.epub,application/pdf,application/epub+zip,text/html"
      />

      {/* Error Modal */}
      <ErrorModal
        visible={errorModalVisible}
        title={errorTitle}
        message={errorMessage}
        onClose={() => setErrorModalVisible(false)}
      />
    </SafeAreaView>
  );
};

// ============================================
// HEADER COMPONENT
// ============================================

interface HeaderProps {
  onBack?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onBack }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.7}>
        <Icon name="ArrowLeft" size={28} color={colors.text.primary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Add Book</Text>
    </View>
  );
};

// ============================================
// FORM FIELD COMPONENT
// ============================================

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad' | 'email-address';
  containerStyle?: any;
  editable?: boolean;
  required?: boolean;
  error?: string;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  containerStyle,
  editable = true,
  required = false,
  error,
}) => {
  return (
    <View style={containerStyle || styles.formField}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.requiredAsterisk}> *</Text>}
      </Text>
      <TextInput
        style={[styles.input, error && styles.inputError]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholderTextColor="#919191"
        editable={editable}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

// ============================================
// CATEGORY TAG COMPONENT
// ============================================

interface CategoryTagProps {
  name: string;
  selected: boolean;
  onPress: () => void;
}

const CategoryTag: React.FC<CategoryTagProps> = ({ name, selected, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.tag, selected && styles.tagSelected]}
      onPress={onPress}
    >
      {selected && <Text style={styles.checkmark}>✓</Text>}
      <Text style={[styles.tagText, selected && styles.tagTextSelected]}>
        {name}
      </Text>
    </TouchableOpacity>
  );
};

// ============================================
// TAG BADGE COMPONENT
// ============================================

interface TagBadgeProps {
  id: string;
  name: string;
  selected: boolean;
  onPress: () => void;
  onRemove: () => void;
}

const TagBadge: React.FC<TagBadgeProps> = ({ id, name, selected, onPress, onRemove }) => {
  return (
    <View style={[styles.tag, selected && styles.tagSelected]}>
      {selected && <Text style={styles.checkmark}>✓</Text>}
      <Text style={[styles.tagText, selected && styles.tagTextSelected]}>
        {name}
      </Text>
      <TouchableOpacity
        style={styles.tagRemoveButton}
        onPress={onRemove}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.tagRemoveIcon}>✕</Text>
      </TouchableOpacity>
    </View>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#3A3A3A',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    marginRight: 8,
    padding: 8,
  },
  backIcon: {
    fontSize: 28,
    color: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  bookCoverPlaceholder: {
    width: '100%',
    aspectRatio: 0.67,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  bookCoverImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bookCoverText: {
    fontSize: 16,
    color: '#888',
    marginTop: 8,
  },
  formSection: {
    marginBottom: 24,
  },
  formField: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '400',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 4,
    backgroundColor: '#272828',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#FFFFFF',
  },
  inputError: {
    borderColor: '#FF6B6B',
    borderWidth: 2,
  },
  errorText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginTop: 4,
    marginLeft: 4,
  },
  requiredAsterisk: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '700',
  },
  descriptionInput: {
    borderWidth: 1,
    borderColor: '#919191',
    borderRadius: 4,
    backgroundColor: '#272828',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#919191',
    minHeight: 100,
  },
  descriptionHint: {
    fontSize: 12,
    color: '#919191',
    marginTop: 8,
    lineHeight: 18,
  },
  uploadSection: {
    marginBottom: 24,
  },
  uploadHeader: {
    marginBottom: 16,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  uploadSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#FFFFFF',
  },
  uploadBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#272828',
    borderRadius: 8,
    backgroundColor: '#272828',
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  uploadIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  uploadText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  uploadDivider: {
    fontSize: 12,
    fontWeight: '400',
    color: '#FFFFFF',
    marginVertical: 8,
  },
  browseButton: {
    borderWidth: 1,
    borderColor: '#1849D6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    marginTop: 8,
  },
  browseButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1849D6',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  customTagContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  customTagInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 4,
    backgroundColor: '#272828',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#FFFFFF',
  },
  addTagButton: {
    backgroundColor: '#F3BD55',
    borderRadius: 4,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addTagButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3A3A3A',
  },
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    marginBottom: 8,
  },
  tagSelected: {
    backgroundColor: '#F3BD55',
  },
  tagText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#272828',
  },
  tagTextSelected: {
    color: '#272828',
  },
  checkmark: {
    fontSize: 14,
    color: '#3A3A3A',
    marginRight: 6,
    fontWeight: '600',
  },
  tagRemoveButton: {
    marginLeft: 6,
    padding: 2,
  },
  tagRemoveIcon: {
    fontSize: 12,
    color: '#3A3A3A',
    fontWeight: 'bold',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  priceField: {
    flex: 1,
  },
  pricingTypeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  pricingTypeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#272828',
    alignItems: 'center',
  },
  pricingTypeButtonActive: {
    backgroundColor: '#F3BD55',
    borderColor: '#F3BD55',
  },
  pricingTypeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pricingTypeTextActive: {
    color: '#3A3A3A',
  },
  earningsBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F3BD55',
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginTop: 16,
  },
  earningsLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#272828',
  },
  earningsAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#272828',
  },
  submitButton: {
    backgroundColor: '#F3BD55',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  submitButtonDisabled: {
    backgroundColor: '#cccccc',
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3A3A3A',
  },
});

export default AddBookPage;