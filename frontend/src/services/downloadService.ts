import AsyncStorage from '@react-native-async-storage/async-storage';

const DOWNLOADS_KEY = '@downloaded_books';

export interface DownloadedBook {
  book_id: string;
  title: string;
  author_name: string;
  cover_image_url?: string;
  local_file_path: string;
  downloaded_at: string;
  file_size: number;
  selling_price?: number;
}

class DownloadService {
  async getDownloadedBooks(): Promise<DownloadedBook[]> {
    try {
      const data = await AsyncStorage.getItem(DOWNLOADS_KEY);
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
      // Simulate download progress
      for (let i = 0; i <= 100; i += 20) {
        await new Promise<void>(resolve => setTimeout(resolve, 200));
        if (onProgress) {
          onProgress(i);
        }
      }

      // Create download record (simplified - tracking as downloaded)
      const downloadedBook: DownloadedBook = {
        book_id: bookId,
        title,
        author_name: authorName,
        cover_image_url: coverImageUrl,
        local_file_path: manuscriptUrl, // Store the URL for now
        downloaded_at: new Date().toISOString(),
        file_size: 1024 * 1024 * 2, // Simulate 2MB file
        selling_price: sellingPrice,
      };

      // Save to storage
      const downloads = await this.getDownloadedBooks();
      // Remove if already exists
      const filteredDownloads = downloads.filter(book => book.book_id !== bookId);
      filteredDownloads.push(downloadedBook);
      await AsyncStorage.setItem(DOWNLOADS_KEY, JSON.stringify(filteredDownloads));

      return downloadedBook;
    } catch (error) {
      console.error('Error downloading book:', error);
      throw error;
    }
  }

  async deleteDownload(bookId: string): Promise<void> {
    try {
      const downloads = await this.getDownloadedBooks();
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
}

export default new DownloadService();
