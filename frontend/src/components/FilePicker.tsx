import React, { useRef } from 'react';
import { Modal, View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';

interface FilePickerProps {
  visible: boolean;
  onClose: () => void;
  onFilePicked: (file: { name: string; uri: string; type: string; data: string }) => void;
  accept?: string;
}

const FilePicker: React.FC<FilePickerProps> = ({ visible, onClose, onFilePicked, accept = '*/*' }) => {
  const webViewRef = useRef<WebView>(null);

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
        }
        .status {
          color: #666;
          margin-top: 10px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Select File</h2>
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
        function handleFileSelect(event) {
          const file = event.target.files[0];
          if (!file) return;
          
          document.getElementById('status').textContent = 'Reading file...';
          document.getElementById('fileInfo').style.display = 'block';
          document.getElementById('fileInfo').textContent = 'File: ' + file.name + ' (' + (file.size / 1024).toFixed(2) + ' KB)';
          
          const reader = new FileReader();
          reader.onload = function(e) {
            const base64Data = e.target.result.split(',')[1];
            const result = {
              name: file.name,
              type: file.type || 'application/octet-stream',
              size: file.size,
              data: base64Data
            };
            
            window.ReactNativeWebView.postMessage(JSON.stringify(result));
            document.getElementById('status').textContent = 'File selected successfully!';
          };
          
          reader.onerror = function() {
            document.getElementById('status').textContent = 'Error reading file';
            window.ReactNativeWebView.postMessage(JSON.stringify({ error: 'Failed to read file' }));
          };
          
          reader.readAsDataURL(file);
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
      
      // Convert base64 to file URI
      const uri = `data:${data.type};base64,${data.data}`;
      
      onFilePicked({
        name: data.name,
        uri: uri,
        type: data.type,
        data: data.data,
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
        <WebView
          ref={webViewRef}
          source={{ html: htmlContent }}
          onMessage={handleMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          style={styles.webview}
        />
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
