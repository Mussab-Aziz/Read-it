import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, Image } from 'react-native';
import { useImagePickerNative } from '../hooks/useImagePickerNative';

const ImagePickerTest: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { pickImage } = useImagePickerNative();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [status, setStatus] = useState('Ready');

  useEffect(() => {
    console.log('[ImagePickerTest] Component mounted - auto-triggering picker');
    testPickImage();
  }, []);

  const testPickImage = async () => {
    try {
      setStatus('Opening image picker...');
      console.log('[ImagePickerTest] Calling pickImage()');
      const result = await pickImage();
      console.log('[ImagePickerTest] Result:', result);
      if (result) {
        setStatus(`Success! Image: ${result.uri}`);
        setSelectedImage(result.uri);
      } else {
        setStatus('Cancelled by user');
      }
    } catch (error) {
      console.log('[ImagePickerTest] Error:', error);
      setStatus(`Error: ${error}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Image Picker Test</Text>
      <Text style={styles.status}>{status}</Text>
      {selectedImage && (
        <Image
          source={{ uri: selectedImage }}
          style={styles.image}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  status: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  image: {
    width: 200,
    height: 200,
    marginTop: 20,
  },
});

export default ImagePickerTest;
