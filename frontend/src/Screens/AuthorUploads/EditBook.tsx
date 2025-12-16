import React, { useState, useEffect } from 'react';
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
import Ionicons from 'react-native-vector-icons/Ionicons';
import { launchImageLibrary, ImageLibraryOptions, Asset } from 'react-native-image-picker';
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
// EDIT BOOK PAGE COMPONENT
// ============================================

interface EditBookPageProps {
  route: any;
  navigation: any;
}

const EditBookPage: React.FC<EditBookPageProps> = ({ route, navigation }) => {
  const { bookId } = route.params;
  const [loading, setLoading] = useState(true);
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

  const [categories, setCategories] = useState<Category[]>([
    { id: '1', name: 'Action', selected: false },
    { id: '2', name: 'Horror', selected: false },
    { id: '3', name: 'Sci-Fi', selected: false },
    { id: '4', name: 'Comedy', selected: false },
    { id: '5', name: 'Business & Finance', selected: false },
    { id: '6', name: 'Motivational', selected: false },
    { id: '7', name: 'Self-Help', selected: false },
  ]);

  const [tags, setTags] = useState<Tag[]>([
    { id: '1', name: 'Business & Finance', selected: false },
    { id: '2', name: 'Motivational', selected: false },
    { id: '3', name: 'Self-Help', selected: false },
    { id: '4', name: 'Money Making', selected: false },
  ]);

  // Load book data
  useEffect(() => {
    loadBookData();
  }, []);

  const loadBookData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Please login to edit books');
        navigation.goBack();
        return;
      }

      const response = await fetch(API_ENDPOINTS.BOOKS.GET_BY_ID(bookId), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (result.status === 'success') {
        const book = result.data.book;
        setBookTitle(book.title || '');
        setAuthorName(book.author_name || '');
        setDescription(book.description || '');
        setPages(book.pages?.toString() || '');
        setPublisher(book.publisher || '');
        setLanguage(book.language || '');
        setPricingType(book.pricing_type || 'paid');
        setSellingPrice(book.selling_price?.toString() || '');
        if (book.cover_image_url) {
          setBookCover(`http://10.0.2.2:3000${book.cover_image_url}`);
        }
      } else {
        Alert.alert('Error', result.message || 'Failed to load book');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Load book error:', error);
      Alert.alert('Error', 'Failed to load book data');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  // Calculate platform fee as 20% of selling price
  const calculatePlatformFee = (price: string) => {
    const priceNum = parseFloat(price) || 0;
    return (priceNum * 0.2).toFixed(2);
  };
  
  const platformFee = calculatePlatformFee(sellingPrice);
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

    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 1,
    };

    try {
      const result = await launchImageLibrary(options);
      
      if (result.didCancel) {
        console.log('User cancelled image picker');
      } else if (result.errorCode) {
        Alert.alert('Error', 'Failed to pick image: ' + result.errorMessage);
      } else if (result.assets && result.assets[0]) {
        setBookCover(result.assets[0].uri || null);
      }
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

  const handleSubmit = async () => {
    // Validation
    if (!bookTitle.trim()) {
      Alert.alert('Error', 'Please enter book title');
      return;
    }
    if (!authorName.trim()) {
      Alert.alert('Error', 'Please enter author name');
      return;
    }
    if (pricingType === 'paid' && (!sellingPrice || parseFloat(sellingPrice) <= 0)) {
      Alert.alert('Error', 'Please enter a valid selling price');
      return;
    }

    try {
      // Get auth token
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Please login to update books');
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

      // Update book record
      const updateResponse = await fetch(API_ENDPOINTS.BOOKS.UPDATE(bookId), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(bookData),
      });

      const updateResult = await updateResponse.json();

      if (!updateResponse.ok) {
        throw new Error(updateResult.message || 'Failed to update book');
      }

      // Upload cover image if it was changed (and doesn't start with http, meaning it's a new local file)
      if (bookCover && !bookCover.startsWith('http')) {
        const coverFormData = new FormData();
        coverFormData.append('cover', {
          uri: bookCover,
          type: 'image/jpeg',
          name: 'cover.jpg',
        } as any);

        await fetch(API_ENDPOINTS.BOOKS.UPLOAD_COVER(bookId), {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: coverFormData,
        });
      }

      // Upload manuscript if selected
      if (manuscriptFile) {
        const manuscriptFormData = new FormData();
        manuscriptFormData.append('manuscript', {
          uri: manuscriptFile.uri,
          type: manuscriptFile.type || 'application/pdf',
          name: manuscriptFile.name,
        } as any);

        await fetch(API_ENDPOINTS.BOOKS.UPLOAD_MANUSCRIPT(bookId), {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: manuscriptFormData,
        });
      }

      Alert.alert('Success', 'Book updated successfully!', [
        {
          text: 'OK',
          onPress: () => {
            navigation.goBack();
            setPages('');
            setPublisher('');
            setLanguage('');
            setSellingPrice('');
            setBookCover(null);
            setManuscriptFile(null);
            setPricingType('paid');
          },
        },
      ]);
    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert('Error', error.message || 'Failed to upload book');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D9D9D9" />
          <Text style={styles.loadingText}>Loading book details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header onBack={() => navigation.goBack()} title="Edit Book" />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Book Cover Picker */}
        <TouchableOpacity style={styles.bookCoverPlaceholder} onPress={handlePickCover}>
          {bookCover ? (
            <Image source={{ uri: bookCover }} style={styles.bookCoverImage} />
          ) : (
            <>
              <Ionicons name="image" size={40} color="#888" />
              <Text style={styles.bookCoverText}>Tap to select Book Cover</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Book Information Section */}
        <View style={styles.formSection}>
          <FormField
            label="Book Title"
            value={bookTitle}
            onChangeText={setBookTitle}
          />
          <FormField
            label="Author Name"
            value={authorName}
            onChangeText={setAuthorName}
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
          <View style={styles.tagsGrid}>
            {tags.map((tag) => (
              <TagBadge
                key={tag.id}
                name={tag.name}
                selected={tag.selected}
                onPress={() => toggleTag(tag.id)}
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
              }}
              keyboardType="decimal-pad"
              containerStyle={styles.priceField}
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
          style={styles.submitButton}
          onPress={handleSubmit}
          activeOpacity={0.8}
        >
          <Text style={styles.submitButtonText}>Submit</Text>
        </TouchableOpacity>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Bottom Navigation - Author (3 buttons) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation?.navigate('HomepageAuthor')}
        >
          <Ionicons name="home" size={28} color="#F3BD55" />
          <Text style={styles.navLabel}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="add-circle" size={28} color="#F3BD55" />
          <Text style={styles.navLabel}>Upload</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation?.navigate('ProfilePageForAuthor')}
        >
          <Ionicons name="person-circle" size={28} color="#F3BD55" />
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>

      {/* File Picker Modal */}
      <FilePicker
        visible={showFilePicker}
        onClose={() => setShowFilePicker(false)}
        onFilePicked={handleFilePicked}
        accept=".pdf,.epub,application/pdf,application/epub+zip,text/html"
      />
    </SafeAreaView>
  );
};

// ============================================
// HEADER COMPONENT
// ============================================

interface HeaderProps {
  onBack?: () => void;
  title?: string;
}

const Header: React.FC<HeaderProps> = ({ onBack, title = 'Edit Book' }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Text style={styles.backIcon}>‹</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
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
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  containerStyle,
  editable = true,
}) => {
  return (
    <View style={containerStyle || styles.formField}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholderTextColor="#919191"
        editable={editable}
      />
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
  name: string;
  selected: boolean;
  onPress: () => void;
}

const TagBadge: React.FC<TagBadgeProps> = ({ name, selected, onPress }) => {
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
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 50,
    backgroundColor: '#E0E0E0',
    marginBottom: 8,
  },
  tagSelected: {
    backgroundColor: '#F3BD55',
  },
  tagText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#272828',
    marginLeft: 4,
  },
  tagTextSelected: {
    color: '#272828',
  },
  checkmark: {
    fontSize: 16,
    color: '#3A3A3A',
    marginRight: 4,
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
  submitButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3A3A3A',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: '#D9D9D9',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#3A3A3A',
    borderTopWidth: 1,
    borderTopColor: '#555',
    paddingVertical: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  navLabel: {
    color: '#F3BD55',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
});

export default EditBookPage;