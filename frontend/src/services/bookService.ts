import axios from 'axios';
import { API_URL, API_ENDPOINTS } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Book {
  book_id: string;
  author_id: string;
  title: string;
  author_name: string;
  description?: string;
  pages?: number;
  publisher?: string;
  language?: string;
  cover_image_url?: string;
  manuscript_url?: string;
  pricing_type: 'free' | 'paid';
  selling_price: number;
  platform_fee: number;
  created_at: string;
  updated_at: string;
  is_published: boolean;
}

interface BooksResponse {
  status: string;
  data: {
    books: Book[];
  };
}

interface BookResponse {
  status: string;
  data: {
    book: Book;
    summaries?: SummaryWithPages[];
  };
}

export interface SummaryPage {
  page_id: string;
  summary_id: string;
  page_number: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface SummaryWithPages {
  summary_id: string;
  user_id: string;
  book_id: string | null;
  custom_book_title: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  book_title: string;
  book_cover_image_url?: string;
  author_name: string;
  user_name: string;
  user_pen_name?: string;
  user_profile_image_url?: string;
  pages: SummaryPage[];
}

export const getPublishedBooks = async (limit?: number): Promise<Book[]> => {
  try {
    const url = limit 
      ? `${API_URL}/api/books/published?limit=${limit}`
      : `${API_URL}/api/books/published`;
    
    console.log('📡 Fetching books from:', url);
    const response = await axios.get<BooksResponse>(url);
    console.log('✅ Response received:', response.data);
    return response.data.data.books;
  } catch (error) {
    console.error('Error fetching published books:', error);
    throw error;
  }
};

export const getBookOfTheDay = async (): Promise<Book | null> => {
  try {
    const response = await axios.get<BookResponse>(`${API_URL}/api/books/book-of-the-day`);
    return response.data.data.book;
  } catch (error) {
    console.error('Error fetching book of the day:', error);
    return null;
  }
};

export const getBookCoverUrl = (coverImageUrl?: string): string => {
  if (!coverImageUrl) {
    return 'https://via.placeholder.com/400x600/1B1B1B/FDFCF7?text=No+Cover';
  }
  
  if (coverImageUrl.startsWith('http')) {
    return coverImageUrl;
  }
  
  // If it's just a filename, prepend the uploads/covers path
  if (!coverImageUrl.startsWith('/')) {
    return `${API_URL}/uploads/covers/${coverImageUrl}`;
  }
  
  return `${API_URL}${coverImageUrl}`;
};

export const formatPrice = (price: number | string): string => {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  return numPrice === 0 ? 'FREE' : `$${numPrice.toFixed(2)}`;
};

export const addFreeBookToLibrary = async (bookId: string): Promise<boolean> => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      console.log('⚠️ No token found, user not logged in');
      return false;
    }

    const response = await axios.post(
      API_ENDPOINTS.LIBRARY.ADD_FREE_BOOK,
      { book_id: bookId },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('✅ Free book added to library:', response.data);
    return true;
  } catch (error: any) {
    // If the error is "Book already in library", that's fine
    if (error.response?.data?.message?.includes('already')) {
      console.log('📚 Book already in library');
      return true;
    }
    console.error('❌ Error adding free book to library:', error.response?.data || error.message);
    return false;
  }
};

export const getLibraryBooks = async (): Promise<Book[]> => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      console.log('⚠️ No token found, user not logged in');
      return [];
    }

    const response = await axios.get<{ status: string; data: { books: Book[] } }>(
      `${API_URL}/api/library`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    const books = response.data?.data?.books || [];
    console.log('✅ Library books loaded:', books.length);
    return books;
  } catch (error: any) {
    console.error('❌ Error loading library books:', error.response?.data || error.message);
    throw error;
  }
};

export const getBookById = async (bookId: string): Promise<{ book: Book; summaries: SummaryWithPages[] }> => {
  try {
    const token = await AsyncStorage.getItem('token');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

    const response = await axios.get<BookResponse>(
      `${API_URL}/api/books/${bookId}`,
      { headers }
    );

    const book = response.data?.data?.book;
    const summaries = response.data?.data?.summaries || [];

    if (!book) {
      throw new Error('Book not found');
    }

    console.log(`✅ Book loaded with ${summaries.length} summaries`);
    return { book, summaries };
  } catch (error: any) {
    console.error('❌ Error loading book:', error.response?.data || error.message);
    throw error;
  }
};

export const getAuthorInfo = async (authorId: string): Promise<{ userName: string | null; publishedBooksCount: number }> => {
  try {
    const response = await axios.get<{
      status: string;
      data: { userName: string | null; publishedBooksCount: number };
    }>(
      `${API_URL}/api/books/author/${authorId}/info`
    );

    const { userName, publishedBooksCount } = response.data?.data || { userName: null, publishedBooksCount: 0 };
    console.log(`✅ Author info loaded: ${userName} - ${publishedBooksCount} books`);
    return { userName, publishedBooksCount };
  } catch (error: any) {
    console.error('❌ Error loading author info:', error.response?.data || error.message);
    throw error;
  }
};
