import axios from 'axios';
import { API_URL } from '../config/api';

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
  };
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
