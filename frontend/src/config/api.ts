// API Configuration
// For Android Emulator use: http://10.0.2.2:3000/api
// For iOS Simulator use: http://localhost:3000/api
// For Physical Device use: http://YOUR_IP:3000/api
const API_BASE_URL = 'http://10.0.2.2:3000/api';

export const API_ENDPOINTS = {
  AUTH: {
    SIGNUP: `${API_BASE_URL}/auth/signup`,
    LOGIN: `${API_BASE_URL}/auth/login`,
    CHANGE_PASSWORD: `${API_BASE_URL}/auth/change-password`,
    FORGOT_PASSWORD: `${API_BASE_URL}/auth/forgot-password`,
    RESET_PASSWORD: `${API_BASE_URL}/auth/reset-password`,
    PROFILE: `${API_BASE_URL}/auth/profile`,
    GENRES: `${API_BASE_URL}/auth/genres`,
    GENRE_PREFERENCES: `${API_BASE_URL}/auth/genre-preferences`,
    DEACTIVATE_ACCOUNT: `${API_BASE_URL}/auth/deactivate-account`,
    DELETE_ACCOUNT: `${API_BASE_URL}/auth/delete-account`,
    REACTIVATE_ACCOUNT: `${API_BASE_URL}/auth/reactivate-account`,
  },
  BOOKS: {
    CREATE: `${API_BASE_URL}/books/create`,
    UPLOAD_COVER: (bookId: string) => `${API_BASE_URL}/books/${bookId}/upload-cover`,
    UPLOAD_MANUSCRIPT: (bookId: string) => `${API_BASE_URL}/books/${bookId}/upload-manuscript`,
    MY_BOOKS: `${API_BASE_URL}/books/my-books`,
  },
};

export default API_BASE_URL;
