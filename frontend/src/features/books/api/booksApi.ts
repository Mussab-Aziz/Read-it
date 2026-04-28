/**
 * Books Feature - API Layer
 * All book-related API calls.
 */

import { API_CONFIG } from '../../../constants/config';
import { getToken } from '../../auth/api/authApi';

const API_BASE_URL = API_CONFIG.BASE_URL;

// Types
export interface Book {
  book_id: string;
  title: string;
  author_name: string;
  description?: string;
  pages?: number;
  publisher?: string;
  language?: string;
  pricing_type: 'free' | 'paid';
  selling_price: number;
  cover_image_url?: string;
  manuscript_url?: string;
  categories: string[];
  tags: string[];
  author_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateBookData {
  title: string;
  author_name: string;
  description?: string;
  pages?: number;
  publisher?: string;
  language?: string;
  pricing_type: 'free' | 'paid';
  selling_price?: number;
  categories?: string[];
  tags?: string[];
}

// API Endpoints
export const BOOKS_ENDPOINTS = {
  CREATE: `${API_BASE_URL}/books/create`,
  MY_BOOKS: `${API_BASE_URL}/books/my-books`,
  GET_BY_ID: (bookId: string) => `${API_BASE_URL}/books/${bookId}`,
  UPDATE: (bookId: string) => `${API_BASE_URL}/books/${bookId}`,
  UPLOAD_COVER: (bookId: string) => `${API_BASE_URL}/books/${bookId}/upload-cover`,
  UPLOAD_MANUSCRIPT: (bookId: string) => `${API_BASE_URL}/books/${bookId}/upload-manuscript`,
};

export const SEARCH_ENDPOINTS = {
  BOOKS: `${API_BASE_URL}/search/books`,
  BOOK_BY_ID: (bookId: string) => `${API_BASE_URL}/search/books/${bookId}`,
  POPULAR: `${API_BASE_URL}/search/popular`,
  BY_CATEGORY: (category: string) => `${API_BASE_URL}/search/category/${category}`,
  CATEGORIES: `${API_BASE_URL}/search/categories`,
  TAGS: `${API_BASE_URL}/search/tags`,
};

export const LIBRARY_ENDPOINTS = {
  GET_BOOKS: `${API_BASE_URL}/library`,
  CHECK_ACCESS: (bookId: string) => `${API_BASE_URL}/library/access/${bookId}`,
  ADD_FREE_BOOK: `${API_BASE_URL}/library/add-free`,
};

/**
 * Parse JSON response
 */
const parseJson = async (response: Response): Promise<any> => {
  let data: any = null;
  try {
    data = await response.json();
  } catch (e) {}
  if (!response.ok) {
    const message = (data && (data.message || data.error)) || `HTTP error! status: ${response.status}`;
    throw new Error(message);
  }
  return data;
};

/**
 * Get authorization headers
 */
const getAuthHeaders = async () => {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};

/**
 * Create a new book
 */
export const createBook = async (bookData: CreateBookData): Promise<Book> => {
  const headers = await getAuthHeaders();
  const response = await fetch(BOOKS_ENDPOINTS.CREATE, {
    method: 'POST',
    headers,
    body: JSON.stringify(bookData),
  });
  const data = await parseJson(response);
  return data.data.book;
};

/**
 * Get author's books
 */
export const getMyBooks = async (): Promise<Book[]> => {
  const headers = await getAuthHeaders();
  const response = await fetch(BOOKS_ENDPOINTS.MY_BOOKS, { headers });
  const data = await parseJson(response);
  return data.data.books || [];
};

/**
 * Get book by ID
 */
export const getBookById = async (bookId: string): Promise<Book> => {
  const headers = await getAuthHeaders();
  const response = await fetch(BOOKS_ENDPOINTS.GET_BY_ID(bookId), { headers });
  const data = await parseJson(response);
  return data.data.book;
};

/**
 * Update book
 */
export const updateBook = async (bookId: string, bookData: Partial<CreateBookData>): Promise<Book> => {
  const headers = await getAuthHeaders();
  const response = await fetch(BOOKS_ENDPOINTS.UPDATE(bookId), {
    method: 'PUT',
    headers,
    body: JSON.stringify(bookData),
  });
  const data = await parseJson(response);
  return data.data.book;
};

/**
 * Upload book cover image
 */
export const uploadBookCover = async (bookId: string, imageUri: string): Promise<void> => {
  const token = await getToken();
  const formData = new FormData();
  formData.append('cover', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'cover.jpg',
  } as any);

  await fetch(BOOKS_ENDPOINTS.UPLOAD_COVER(bookId), {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData,
  });
};

/**
 * Upload book manuscript
 */
export const uploadBookManuscript = async (
  bookId: string, 
  file: { uri: string; type?: string; name: string }
): Promise<{ manuscriptUrl: string; contentHash: string }> => {
  const token = await getToken();
  const formData = new FormData();
  formData.append('manuscript', {
    uri: file.uri,
    type: file.type || 'application/pdf',
    name: file.name,
  } as any);

  const response = await fetch(BOOKS_ENDPOINTS.UPLOAD_MANUSCRIPT(bookId), {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    // Handle duplicate manuscript error with helpful message
    if (response.status === 409) {
      const errorMsg = data.message || 'This manuscript has already been uploaded';
      throw new Error(
        `${errorMsg}\n\n` +
        'To protect copyright, the same manuscript cannot be uploaded to multiple books.'
      );
    }
    throw new Error(data.message || 'Failed to upload manuscript');
  }

  return data.data;
};

/**
 * Search books
 */
export const searchBooks = async (params?: {
  query?: string;
  categories?: string;
  tags?: string;
  page?: number;
  limit?: number;
}): Promise<{ books: Book[]; total: number }> => {
  const searchParams = new URLSearchParams();
  if (params?.query) searchParams.append('query', params.query);
  if (params?.categories) searchParams.append('categories', params.categories);
  if (params?.tags) searchParams.append('tags', params.tags);
  if (params?.page) searchParams.append('page', String(params.page));
  if (params?.limit) searchParams.append('limit', String(params.limit));

  const url = searchParams.toString()
    ? `${SEARCH_ENDPOINTS.BOOKS}?${searchParams}`
    : SEARCH_ENDPOINTS.BOOKS;

  const response = await fetch(url);
  const data = await parseJson(response);
  return {
    books: data.data.books || [],
    total: data.data.total || 0,
  };
};

/**
 * Get popular books
 */
export const getPopularBooks = async (): Promise<Book[]> => {
  const response = await fetch(SEARCH_ENDPOINTS.POPULAR);
  const data = await parseJson(response);
  return data.data.books || [];
};

/**
 * Get all categories
 */
export const getCategories = async (): Promise<string[]> => {
  const response = await fetch(SEARCH_ENDPOINTS.CATEGORIES);
  const data = await parseJson(response);
  return data.data || [];
};

/**
 * Get all tags
 */
export const getTags = async (): Promise<string[]> => {
  const response = await fetch(SEARCH_ENDPOINTS.TAGS);
  const data = await parseJson(response);
  return data.data || [];
};

/**
 * Get user's library
 */
export const getLibrary = async (): Promise<Book[]> => {
  const headers = await getAuthHeaders();
  const response = await fetch(LIBRARY_ENDPOINTS.GET_BOOKS, { headers });
  const data = await parseJson(response);
  return data.data.books || [];
};

/**
 * Add free book to library
 */
export const addFreeBookToLibrary = async (bookId: string): Promise<void> => {
  const headers = await getAuthHeaders();
  await fetch(LIBRARY_ENDPOINTS.ADD_FREE_BOOK, {
    method: 'POST',
    headers,
    body: JSON.stringify({ bookId }),
  });
};
