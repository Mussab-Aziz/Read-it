import React, { useRef, useEffect, useState } from 'react';
import { Modal, View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';

interface FilePickerProps {
  visible: boolean;
  onClose: () => void;
  onFilePicked: (file: { name: string; uri: string; type: string; data: string }) => void;
  accept?: string;
  validExtensions?: string[];
  validMimeTypes?: string[];
  maxFileSize?: number;
}

const FilePicker: React.FC<FilePickerProps> = ({ 
  visible, 
  onClose, 
  onFilePicked, 
  accept = '*/*',
  validExtensions = [],
  validMimeTypes = [],
  maxFileSize = 500 * 1024 * 1024,
}) => {
  const webViewRef = useRef<WebView>(null);
  const [shouldRenderWebView, setShouldRenderWebView] = useState(false);

  // Delay WebView rendering to only when modal is actually visible
  useEffect(() => {
    if (visible) {
      setShouldRenderWebView(true);
    } else {
      // Cleanup WebView when modal closes
      setShouldRenderWebView(false);
      try {
        webViewRef.current?.goBack();
      } catch (error) {
        console.warn('Error cleaning up WebView:', error);
      }
    }
  }, [visible]);

  // Create validation script for WebView
  const validExtensionsJson = JSON.stringify(validExtensions);
  const validMimeTypesJson = JSON.stringify(validMimeTypes);

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          background: #f5f5f5;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          margin: 0;
        }
        .container {
          background: white;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          text-align: center;
          max-width: 400px;
          width: 100%;
        }
        h2 {
          color: #333;
          margin-bottom: 20px;
        }
        .file-input-wrapper {
          position: relative;
          overflow: hidden;
          display: inline-block;
          width: 100%;
          margin-bottom: 20px;
        }
        .file-input-wrapper input[type=file] {
          position: absolute;
          left: -9999px;
        }
        .file-input-label {
          background: #007AFF;
          color: white;
          padding: 15px 30px;
          border-radius: 8px;
          cursor: pointer;
          display: inline-block;
          font-size: 16px;
          width: 100%;
          box-sizing: border-box;
        }
        .file-input-label:hover {
          background: #0051D5;
        }
        .file-info {
          margin-top: 15px;
          padding: 10px;
          background: #f0f0f0;
          border-radius: 6px;
          word-break: break-all;
          text-align: left;
          font-size: 12px;
        }
        .status {
          color: #666;
          margin-top: 10px;
          font-size: 14px;
        }
        .status.error {
          color: #d32f2f;
          font-weight: bold;
        }
        .status.success {
          color: #388e3c;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Select Audio File</h2>
        <div class="file-input-wrapper">
          <input 
            type="file" 
            id="fileInput" 
            accept="${accept}"
            onchange="handleFileSelect(event)"
          />
          <label for="fileInput" class="file-input-label">
            Choose File
          </label>
        </div>
        <div id="fileInfo" class="file-info" style="display: none;"></div>
        <div id="status" class="status"></div>
      </div>
      
      <script>
        const VALID_EXTENSIONS = ${validExtensionsJson};
        const VALID_MIME_TYPES = ${validMimeTypesJson};
        const MAX_FILE_SIZE = ${maxFileSize};

        function getFileExtension(filename) {
          return filename.substring(filename.lastIndexOf('.')).toLowerCase();
        }

        function validateFile(file) {
          // Check extension
          if (VALID_EXTENSIONS.length > 0) {
            const ext = getFileExtension(file.name);
            if (!VALID_EXTENSIONS.includes(ext)) {
              return { valid: false, error: 'Invalid file format: ' + ext };
            }
          }

          // Check MIME type
          if (VALID_MIME_TYPES.length > 0 && file.type) {
            if (!VALID_MIME_TYPES.includes(file.type)) {
              console.warn('Unexpected MIME type: ' + file.type);
              // Don't reject - some devices report different MIME types
            }
          }

          // Check file size
          if (file.size > MAX_FILE_SIZE) {
            const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
            return { valid: false, error: 'File too large: ' + sizeMB + 'MB (max 500MB)' };
          }

          return { valid: true };
        }

        function handleFileSelect(event) {
          const file = event.target.files[0];
          if (!file) return;
          
          // Validate file
          const validation = validateFile(file);
          if (!validation.valid) {
            const statusEl = document.getElementById('status');
            statusEl.textContent = 'Error: ' + validation.error;
            statusEl.className = 'status error';
            document.getElementById('fileInfo').style.display = 'none';
            window.ReactNativeWebView.postMessage(JSON.stringify({ error: validation.error }));
            return;
          }
          
          document.getElementById('status').textContent = 'Reading file...';
          document.getElementById('fileInfo').style.display = 'block';
          document.getElementById('fileInfo').innerHTML = 
            '<strong>File:</strong> ' + file.name + 
            '<br><strong>Size:</strong> ' + (file.size / 1024 / 1024).toFixed(2) + ' MB' +
            '<br><strong>Type:</strong> ' + (file.type || 'unknown');
          
          try {
            const reader = new FileReader();
            let isLargeFile = file.size > 50 * 1024 * 1024; // Files larger than 50MB
            
            reader.onload = function(e) {
              try {
                let base64Data = null;
                
                // For very large files, only read a portion to verify it's valid
                if (isLargeFile) {
                  // For large files, we'll just get the first chunk as a sample
                  const chunk = e.target.result;
                  if (chunk && chunk.length > 1) {
                    base64Data = chunk.split(',')[1];
                    if (base64Data && base64Data.length > 100000) {
                      // Truncate to reasonable size for passing through postMessage
                      base64Data = base64Data.substring(0, 100000);
                    }
                  }
                } else {
                  base64Data = e.target.result.split(',')[1];
                }
                
                const result = {
                  name: file.name,
                  type: file.type || 'application/octet-stream',
                  size: file.size,
                  data: base64Data || ''
                };
                
                window.ReactNativeWebView.postMessage(JSON.stringify(result));
                const statusEl = document.getElementById('status');
                statusEl.textContent = 'File selected successfully!';
                statusEl.className = 'status success';
              } catch (err) {
                document.getElementById('status').textContent = 'Error processing file: ' + err.message;
                document.getElementById('status').className = 'status error';
                window.ReactNativeWebView.postMessage(JSON.stringify({ error: 'Failed to process file' }));
              }
            };
            
            reader.onerror = function(err) {
              console.error('FileReader error:', err);
              document.getElementById('status').textContent = 'Error reading file';
              document.getElementById('status').className = 'status error';
              window.ReactNativeWebView.postMessage(JSON.stringify({ error: 'Failed to read file' }));
            };
            
            // For large files, only read a small chunk
            if (isLargeFile) {
              const chunk = file.slice(0, 51200); // Read first 50KB
              reader.readAsDataURL(chunk);
            } else {
              reader.readAsDataURL(file);
            }
          } catch (err) {
            document.getElementById('status').textContent = 'Error: ' + err.toString();
            document.getElementById('status').className = 'status error';
            window.ReactNativeWebView.postMessage(JSON.stringify({ error: 'File picker error: ' + err.toString() }));
          }
        }
      </script>
    </body>
    </html>
  `;

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.error) {
        console.error('File picker error:', data.error);
        onClose();
        return;
      }
      
      // Create URI from base64 data
      const uri = data.data 
        ? `data:${data.type};base64,${data.data}`
        : '';
      
      // Return file info but DON'T include the large base64 data
      // This prevents memory leaks when storing in React state
      onFilePicked({
        name: data.name,
        uri: uri,
        type: data.type,
        data: '', // Empty - don't pass large base64 strings
      });
      onClose();
    } catch (error) {
      console.error('Error parsing file picker message:', error);
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
        {shouldRenderWebView && (
          <WebView
            ref={webViewRef}
            source={{ html: htmlContent }}
            onMessage={handleMessage}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            style={styles.webview}
            startInLoadingState={true}
            originWhitelist={['*']}
          />
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#f8f8f8',
  },
  closeButton: {
    alignSelf: 'flex-end',
  },
  closeButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  webview: {
    flex: 1,
  },
});

export default FilePicker;
