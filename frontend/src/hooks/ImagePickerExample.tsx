/**
 * Example: Using the Native Image Picker Module
 * 
 * This file shows how to integrate the native ImagePickerModule into your React Native screens.
 * Copy this pattern to update your UploadBook.tsx, EditProfile.tsx, and other screens.
 */

import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { useImagePickerNative } from '../hooks/useImagePickerNative';

/**
 * Example Screen Component Using Native Image Picker
 */
export const ExampleImagePickerScreen = () => {
  const { pickImage } = useImagePickerNative();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePickImage = async () => {
    setLoading(true);
    try {
      const result = await pickImage();
      
      if (result) {
        // Store the URI for use in your app
        setSelectedImage(result.uri);
        
        // Process the image further if needed
        console.log('Image selected:', {
          uri: result.uri,
          path: result.path,
        });

        // Example: Upload to server
        // await uploadImage(result.uri);
      } else {
        // User cancelled, no action needed
        console.log('Image picking cancelled');
      }
    } catch (error) {
      console.error('Unexpected error in pickImage:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      {/* Display selected image */}
      {selectedImage && (
        <Image
          source={{ uri: selectedImage }}
          style={{ width: 200, height: 200, marginBottom: 20, borderRadius: 10 }}
        />
      )}

      {/* Pick Image Button */}
      <TouchableOpacity
        onPress={handlePickImage}
        disabled={loading}
        style={{
          backgroundColor: loading ? '#ccc' : '#007AFF',
          paddingVertical: 12,
          paddingHorizontal: 30,
          borderRadius: 8,
          justifyContent: 'center',
          alignItems: 'center',
          minWidth: 150,
        }}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
            Pick Image
          </Text>
        )}
      </TouchableOpacity>

      {/* Instructions */}
      <Text
        style={{
          marginTop: 20,
          fontSize: 14,
          color: '#666',
          textAlign: 'center',
        }}
      >
        Tap the button above to select an image from your device.
        {'\n'}Works on all Android versions!
      </Text>
    </View>
  );
};

/**
 * Advanced: With Validation and Upload Example
 */
export const ImagePickerWithUpload = () => {
  const { pickImage } = useImagePickerNative();
  const [uploading, setUploading] = useState(false);

  const validateAndUploadImage = async () => {
    setUploading(true);
    try {
      // Step 1: Pick image
      const result = await pickImage();
      if (!result) {
        setUploading(false);
        return;
      }

      // Step 2: Validate image (optional)
      // Example: Check file size, dimensions, etc.
      console.log('Image URI:', result.uri);

      // Step 3: Upload to server
      const formData = new FormData();
      formData.append('image', {
        uri: result.uri,
        type: 'image/jpeg',
        name: `image-${Date.now()}.jpg`,
      } as any);

      // Example API call (replace with your endpoint)
      const response = await fetch('https://your-api.com/upload', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer YOUR_TOKEN',
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      console.log('Upload successful:', data);
      Alert.alert('Success', 'Image uploaded successfully!');

    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert('Upload Failed', error.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  return (
    <TouchableOpacity
      onPress={validateAndUploadImage}
      disabled={uploading}
    >
      <Text>{uploading ? 'Uploading...' : 'Pick and Upload Image'}</Text>
    </TouchableOpacity>
  );
};

/**
 * Migration Guide from Old to New Image Picker
 * 
 * Old approach (with react-native-image-picker):
 * ```
 * import { launchImageLibrary } from 'react-native-image-picker';
 * 
 * const result = await new Promise((resolve) => {
 *   launchImageLibrary({ mediaType: 'photo' }, resolve);
 * });
 * ```
 * 
 * New approach (native module):
 * ```
 * import { useImagePickerNative } from '../hooks/useImagePickerNative';
 * 
 * const { pickImage } = useImagePickerNative();
 * const result = await pickImage();
 * ```
 * 
 * Benefits:
 * - Works on all Android versions (13+ and older)
 * - No external dependencies
 * - Faster fallback mechanism
 * - Better error handling
 */

export default ExampleImagePickerScreen;
