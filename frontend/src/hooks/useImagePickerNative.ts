import { useCallback } from 'react';
import { NativeModules, Platform, Alert } from 'react-native';

const { ImagePickerModule } = NativeModules;

interface ImagePickerResult {
  uri: string;
  path?: string;
}

/**
 * Custom hook for robust image picking with native fallback support.
 * 
 * Uses the native ImagePickerModule which handles:
 * - Modern ACTION_PICK_IMAGES (Android 13+)
 * - Fallback to ACTION_GET_CONTENT (most Android versions)
 * - Secondary fallback to ACTION_PICK (older versions)
 */
export const useImagePickerNative = () => {
  const pickImage = useCallback(
    async (): Promise<ImagePickerResult | null> => {
      try {
        console.log('[ImagePicker] pickImage called, Platform:', Platform.OS);
        
        if (Platform.OS !== 'android') {
          throw new Error('Native ImagePickerModule is only available on Android');
        }

        console.log('[ImagePicker] Android platform detected. ImagePickerModule:', !!ImagePickerModule);
        
        if (!ImagePickerModule) {
          throw new Error('ImagePickerModule is not available. Ensure you have built the Android app.');
        }

        console.log('[ImagePicker] Calling native ImagePickerModule.pickImage()');
        // Call the native module
        const result: ImagePickerResult = await ImagePickerModule.pickImage({});
        
        console.log('[ImagePicker] Result received:', result);
        return result;
      } catch (error: any) {
        console.log('[ImagePicker] Error caught:', error);
        const errorCode = error?.code || 'UNKNOWN';
        const errorMessage = error?.message || 'Failed to pick image';

        console.log('[ImagePicker] Error code:', errorCode, 'Message:', errorMessage);

        // Handle specific error codes
        switch (errorCode) {
          case 'E_PICKER_CANCELLED':
            console.log('[ImagePicker] User cancelled image picking');
            return null;

          case 'E_PICKER_UNAVAILABLE':
            console.error('[ImagePicker] No image picker available on this device');
            Alert.alert(
              'Image Picker Not Available',
              'Your device does not have a compatible image picker. Please update your system or contact support.'
            );
            break;

          case 'NO_ACTIVITY':
            console.error('[ImagePicker] No activity found for image picker');
            Alert.alert(
              'Error',
              'Failed to open image picker. Please try again.'
            );
            break;

          case 'E_NO_IMAGE_SELECTED':
          case 'E_RESULT_PARSE_ERROR':
            console.error('[ImagePicker] Image picker error:', errorMessage);
            Alert.alert('Error', 'Failed to select image. Please try again.');
            break;

          default:
            console.error('[ImagePicker] Image picker error:', errorMessage);
            Alert.alert('Error', `Image picker error: ${errorMessage}`);
        }

        return null;
      }
    },
    []
  );

  return { pickImage };
};

/**
 * For backwards compatibility or on iOS, use react-native-image-picker as fallback
 */
export const useImagePickerFallback = () => {
  // This would use the existing react-native-image-picker setup
  // You can import and use the existing useImagePicker hook from your codebase
  return {
    pickImage: async () => {
      throw new Error('Fallback image picker should be implemented separately');
    },
  };
};

/**
 * Main hook that uses native on Android, fallback on other platforms
 */
export const useImagePicker = () => {
  if (Platform.OS === 'android') {
    return useImagePickerNative();
  }
  
  // For iOS and web, use existing implementation
  return useImagePickerFallback();
};
