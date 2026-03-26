import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  Platform,
  PermissionsAndroid,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, X } from 'lucide-react-native';
import Icon from '../../components/Icon';
import { colors } from '../../theme';
import { useImagePickerNative } from '../../hooks/useImagePickerNative';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../config/api';
import FilePicker from '../../components/FilePicker';

interface UploadBookReaderProps {
  navigation?: any;
}

const UploadBookReader: React.FC<UploadBookReaderProps> = ({ navigation }) => {
  const [bookTitle, setBookTitle] = useState('');
  const [pages, setPages] = useState('');
  const [bookCover, setBookCover] = useState<string | null>(null);
  const [manuscriptFile, setManuscriptFile] = useState<{name: string; uri: string; type?: string; data?: string} | null>(null);
  const [showFilePicker, setShowFilePicker] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Use native image picker hook
  const { pickImage } = useImagePickerNative();

  const { width } = useWindowDimensions();
  const isSmallScreen = width < 380;

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        if (Platform.Version >= 33) {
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
    return true;
  };

  const handlePickCover = async () => {
    const hasPermission = await requestStoragePermission();
    
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Storage permission is required to select images');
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
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleManuscriptPicked = (file: {name: string; uri: string; type: string; data: string}) => {
    setManuscriptFile(file);
    setShowFilePicker(false);
  };

  const validateForm = () => {
    if (!bookTitle.trim()) {
      Alert.alert('Validation Error', 'Please enter a book title');
      return false;
    }
    if (!manuscriptFile) {
      Alert.alert('Validation Error', 'Please select a manuscript file (EPUB or PDF)');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setUploading(true);
      const token = await AsyncStorage.getItem('token');
      
      if (!token) {
        Alert.alert('Error', 'Please login to upload books');
        return;
      }

      // Prepare book data
      const bookData = {
        title: bookTitle,
        pages: pages ? parseInt(pages) : undefined,
        is_reader_upload: true,
      };

      // Create book record
      const createResponse = await fetch(API_ENDPOINTS.BOOKS.CREATE_READER_UPLOAD, {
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

        await fetch(API_ENDPOINTS.BOOKS.UPLOAD_COVER(bookId), {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: coverFormData,
        });
      }

      // Upload manuscript
      if (manuscriptFile) {
        const manuscriptFormData = new FormData();
        manuscriptFormData.append('manuscript', {
          uri: manuscriptFile.uri,
          type: manuscriptFile.type || 'application/epub+zip',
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

      Alert.alert('Success', 'Book uploaded successfully!', [
        {
          text: 'OK',
          onPress: () => {
            // Navigate to MyUploads to see the newly uploaded book
            navigation.navigate('MyUploads' as any);
          },
        },
      ]);
    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert('Error', error.message || 'Failed to upload book');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload Book</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Book Cover Picker */}
        <TouchableOpacity style={styles.bookCoverPlaceholder} onPress={handlePickCover}>
          {bookCover ? (
            <Image source={{ uri: bookCover }} style={styles.bookCoverImage} />
          ) : (
            <>
              <Icon name="Image" size={40} color="#999" />
              <Text style={styles.bookCoverText}>Tap to select Book Cover</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Book Information Section */}
        <View style={styles.formSection}>
          <FormField
            label="Book Title *"
            value={bookTitle}
            onChangeText={setBookTitle}
            placeholder="Enter book title"
          />
          <FormField
            label="Pages"
            value={pages}
            onChangeText={setPages}
            keyboardType="numeric"
            placeholder="Number of pages (optional)"
          />
        </View>

        {/* Upload Manuscript Section */}
        <View style={styles.uploadSection}>
          <View style={styles.uploadHeader}>
            <Text style={styles.uploadTitle}>Upload Manuscript *</Text>
            <Text style={styles.uploadSubtitle}>
              Supported formats: EPUB, PDF
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.uploadBox}
            onPress={() => setShowFilePicker(true)}
          >
            <Text style={styles.uploadIcon}>📁</Text>
            {manuscriptFile ? (
              <>
                <Text style={styles.uploadText}>Selected: {manuscriptFile.name}</Text>
                <TouchableOpacity 
                  style={styles.removeFileButton}
                  onPress={() => setManuscriptFile(null)}
                >
                  <X size={20} color="#FF4444" />
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.uploadText}>Tap to select your file</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, uploading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={uploading}
        >
          {uploading ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <Text style={styles.submitButtonText}>Upload Book</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* File Picker Modal */}
      {showFilePicker && (
        <FilePicker
          visible={showFilePicker}
          onFilePicked={handleManuscriptPicked}
          onClose={() => setShowFilePicker(false)}
          accept=".epub,.pdf,application/epub+zip,application/pdf"
        />
      )}
    </SafeAreaView>
  );
};

// Form Field Component
interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric';
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
}) => (
  <View style={styles.formField}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#666"
      keyboardType={keyboardType}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#272828',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#272828',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FDFCF7',
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  bookCoverPlaceholder: {
    width: '100%',
    height: 240,
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#3A3A3A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  bookCoverImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bookCoverText: {
    marginTop: 12,
    fontSize: 14,
    color: '#999',
  },
  formSection: {
    marginBottom: 24,
  },
  formField: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FDFCF7',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1E1E1E',
    borderRadius: 8,
    padding: 14,
    fontSize: 15,
    color: '#FDFCF7',
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  uploadSection: {
    marginBottom: 24,
  },
  uploadHeader: {
    marginBottom: 12,
  },
  uploadTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FDFCF7',
    marginBottom: 4,
  },
  uploadSubtitle: {
    fontSize: 12,
    color: '#999',
  },
  uploadBox: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#3A3A3A',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  uploadText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  removeFileButton: {
    marginTop: 12,
    padding: 8,
  },
  submitButton: {
    backgroundColor: '#D4AF37',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#666',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#272828',
  },
});

export default UploadBookReader;
