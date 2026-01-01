import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { Platform, PermissionsAndroid } from 'react-native';

const DOWNLOADS_KEY_PREFIX = '@downloaded_books_user_';

export interface DownloadedBook {
  book_id: string;
  title: string;
  author_name: string;
  cover_image_url?: string;
  local_file_path: string;
  downloaded_at: string;
  file_size: number;
  selling_price?: number;
  user_id: string; // Add user_id to track ownership
}

class DownloadService {
  // Get current user ID from storage
  private async getCurrentUserId(): Promise<string | null> {
    try {
      const userJson = await AsyncStorage.getItem('user');
      if (userJson) {
        const user = JSON.parse(userJson);
        return user.user_id || null;
      }
      return null;
    } catch (error) {
      console.error('Error getting current user ID:', error);
      return null;
    }
  }

  // Get storage key for current user
  private async getDownloadsKey(): Promise<string | null> {
    const userId = await this.getCurrentUserId();
    if (!userId) {
      console.warn('No user logged in');
      return null;
    }
    return `${DOWNLOADS_KEY_PREFIX}${userId}`;
  }

  private getDownloadDirectory(): string {
    // Use internal app storage - no permissions needed
    if (Platform.OS === 'android') {
      // Use internal app directory which doesn't require permission
      return `${ReactNativeBlobUtil.fs.dirs.CacheDir}/ReaditBooks`;
    } else {
      return `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/ReaditBooks`;
    }
  }

  private sanitizeFilename(filename: string): string {
    // Remove invalid characters from filename
    return filename.replace(/[^a-z0-9_\-\.]/gi, '_');
  }

  async requestStoragePermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'Read-it needs access to your storage to download books',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn('Permission error:', err);
        return false;
      }
    }
    return true; // iOS doesn't need explicit permission for app documents
  }

  async getDownloadedBooks(): Promise<DownloadedBook[]> {
    try {
      const key = await this.getDownloadsKey();
      if (!key) {
        return [];
      }
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting downloaded books:', error);
      return [];
    }
  }

  async isBookDownloaded(bookId: string): Promise<boolean> {
    try {
      const downloads = await this.getDownloadedBooks();
      return downloads.some(book => book.book_id === bookId);
    } catch (error) {
      console.error('Error checking if book is downloaded:', error);
      return false;
    }
  }

  async downloadBook(
    bookId: string,
    title: string,
    authorName: string,
    manuscriptUrl: string,
    coverImageUrl?: string,
    sellingPrice?: number,
    onProgress?: (progress: number) => void
  ): Promise<DownloadedBook> {
    try {
      console.log('📥 Starting real download for:', title);
      // No permission needed for app's internal cache directory
      
      // Ensure download directory exists
      const downloadDir = this.getDownloadDirectory();
      const dirExists = await ReactNativeBlobUtil.fs.exists(downloadDir);
      if (!dirExists) {
        await ReactNativeBlobUtil.fs.mkdir(downloadDir);
        console.log('📁 Created download directory:', downloadDir);
      }

      // Create filename
      const sanitizedTitle = this.sanitizeFilename(title);
      const filename = `${sanitizedTitle}_${bookId}.epub`;
      const filePath = `${downloadDir}/${filename}`;

      // Check if file already exists
      const fileExists = await ReactNativeBlobUtil.fs.exists(filePath);
      if (fileExists) {
        console.log('📄 File already exists, using cached version');
        const fileStats = await ReactNativeBlobUtil.fs.stat(filePath);
        
        const downloadedBook: DownloadedBook = {
          book_id: bookId,
          title,
          author_name: authorName,
          cover_image_url: coverImageUrl,
          local_file_path: filePath,
          downloaded_at: new Date().toISOString(),
          file_size: Number(fileStats.size),
          selling_price: sellingPrice,
          user_id: (await this.getCurrentUserId()) || '',
        };

        // Save to storage
        const downloads = await this.getDownloadedBooks();
        const filteredDownloads = downloads.filter(book => book.book_id !== bookId);
        filteredDownloads.push(downloadedBook);
        
        const key = await this.getDownloadsKey();
        if (key) {
          await AsyncStorage.setItem(key, JSON.stringify(filteredDownloads));
        }

        if (onProgress) onProgress(100);
        return downloadedBook;
      }

      // Construct full URL
      const fullUrl = manuscriptUrl.startsWith('http') 
        ? manuscriptUrl 
        : `http://10.0.2.2:3000${manuscriptUrl}`;

      console.log('🌐 Downloading from:', fullUrl);

      // Download the file with progress tracking
      const response = await ReactNativeBlobUtil.config({
        path: filePath,
        fileCache: true,
      })
      .fetch('GET', fullUrl)
      .progress((received, total) => {
        const progress = Math.floor((Number(received) / Number(total)) * 100);
        console.log('📊 Download progress:', progress, '%');
        if (onProgress) {
          onProgress(progress);
        }
      });

      console.log('✅ Download completed');

      // Get file stats
      const fileStats = await ReactNativeBlobUtil.fs.stat(filePath);
      console.log('📊 File size:', fileStats.size, 'bytes');

      // Create download record
      const downloadedBook: DownloadedBook = {
        book_id: bookId,
        title,
        author_name: authorName,
        cover_image_url: coverImageUrl,
        local_file_path: filePath,
        downloaded_at: new Date().toISOString(),
        file_size: Number(fileStats.size),
        selling_price: sellingPrice,
        user_id: (await this.getCurrentUserId()) || '',
      };

      // Save to storage
      const downloads = await this.getDownloadedBooks();
      // Remove if already exists
      const filteredDownloads = downloads.filter(book => book.book_id !== bookId);
      filteredDownloads.push(downloadedBook);
      
      const key = await this.getDownloadsKey();
      if (key) {
        await AsyncStorage.setItem(key, JSON.stringify(filteredDownloads));
      }

      return downloadedBook;
    } catch (error) {
      console.error('❌ Error downloading book:', error);
      throw error;
    }
  }

  async deleteDownload(bookId: string): Promise<void> {
    try {
      const downloads = await this.getDownloadedBooks();
      const bookToDelete = downloads.find(book => book.book_id === bookId);
      
      if (bookToDelete) {
        // Delete the actual file from filesystem
        const fileExists = await ReactNativeBlobUtil.fs.exists(bookToDelete.local_file_path);
        if (fileExists) {
          await ReactNativeBlobUtil.fs.unlink(bookToDelete.local_file_path);
          console.log('🗑️ Deleted file:', bookToDelete.local_file_path);
        }
      }

      // Remove from storage
      const updatedDownloads = downloads.filter(book => book.book_id !== bookId);
      await AsyncStorage.setItem(DOWNLOADS_KEY, JSON.stringify(updatedDownloads));
    } catch (error) {
      console.error('Error deleting download:', error);
      throw error;
    }
  }

  async getDownloadedBook(bookId: string): Promise<DownloadedBook | null> {
    try {
      const downloads = await this.getDownloadedBooks();
      return downloads.find(book => book.book_id === bookId) || null;
    } catch (error) {
      console.error('Error getting downloaded book:', error);
      return null;
    }
  }

  async getTotalDownloadSize(): Promise<number> {
    try {
      const downloads = await this.getDownloadedBooks();
      return downloads.reduce((total, book) => total + book.file_size, 0);
    } catch (error) {
      console.error('Error getting total download size:', error);
      return 0;
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }

  async listDownloadedFiles(): Promise<void> {
    try {
      const downloadDir = this.getDownloadDirectory();
      const dirExists = await ReactNativeBlobUtil.fs.exists(downloadDir);
      
      if (!dirExists) {
        console.log('📁 Download directory does not exist yet');
        return;
      }

      const files = await ReactNativeBlobUtil.fs.ls(downloadDir);
      console.log('📂 Downloaded files in', downloadDir, ':');
      console.log('📂 Total files:', files.length);
      
      for (const file of files) {
        const filePath = `${downloadDir}/${file}`;
        const stats = await ReactNativeBlobUtil.fs.stat(filePath);
        console.log(`  - ${file} (${this.formatFileSize(Number(stats.size))})`);
      }
    } catch (error) {
      console.error('Error listing files:', error);
    }
  }
  // Clear all downloads for current user (call on logout)
  async clearUserDownloads(): Promise<void> {
    try {
      const key = await this.getDownloadsKey();
      if (key) {
        await AsyncStorage.removeItem(key);
        console.log('✅ Cleared downloaded books for current user');
      }
    } catch (error) {
      console.error('Error clearing user downloads:', error);
    }
  }}

export default new DownloadService();
