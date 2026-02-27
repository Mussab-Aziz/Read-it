// API Configuration
// For Android Emulator use: http://10.0.2.2:3000/api
// For iOS Simulator use: http://localhost:3000/api
// For Physical Device use: http://YOUR_IP:3000/api
const API_BASE_URL = 'http://10.0.2.2:3000/api';

export const API_ENDPOINTS = {
  AUTH: {
    BASE: `${API_BASE_URL}/auth`,
    SIGNUP: `${API_BASE_URL}/auth/signup`,
    LOGIN: `${API_BASE_URL}/auth/login`,
    CHANGE_PASSWORD: `${API_BASE_URL}/auth/change-password`,
    SWITCH_ROLE: `${API_BASE_URL}/auth/switch-role`,
    FORGOT_PASSWORD: `${API_BASE_URL}/auth/forgot-password`,
    RESET_PASSWORD: `${API_BASE_URL}/auth/reset-password`,
    PROFILE: `${API_BASE_URL}/auth/profile`,
    UPDATE_PROFILE: `${API_BASE_URL}/auth/profile`,
    UPLOAD_PROFILE_IMAGE: `${API_BASE_URL}/auth/profile-image`,
    GENRES: `${API_BASE_URL}/auth/genres`,
    GENRE_PREFERENCES: `${API_BASE_URL}/auth/genre-preferences`,
    DEACTIVATE_ACCOUNT: `${API_BASE_URL}/auth/deactivate-account`,
    DELETE_ACCOUNT: `${API_BASE_URL}/auth/delete-account`,
    REACTIVATE_ACCOUNT: `${API_BASE_URL}/auth/reactivate-account`,
    SOCIAL_AUTH: `${API_BASE_URL}/auth/social/auth`,
    COMPLETE_PROFILE: `${API_BASE_URL}/auth/social/complete-profile`,
  },
  BOOKS: {
    CREATE: `${API_BASE_URL}/books/create`,
    MY_BOOKS: `${API_BASE_URL}/books/my-books`,
    MY_READER_UPLOADS: `${API_BASE_URL}/books/my-reader-uploads`,
    CREATE_READER_UPLOAD: `${API_BASE_URL}/books/create`,
    GET_BY_ID: (bookId: string) => `${API_BASE_URL}/books/${bookId}`,
    UPDATE: (bookId: string) => `${API_BASE_URL}/books/${bookId}`,
    UPLOAD_COVER: (bookId: string) => `${API_BASE_URL}/books/${bookId}/upload-cover`,
    UPLOAD_MANUSCRIPT: (bookId: string) => `${API_BASE_URL}/books/${bookId}/upload-manuscript`,
  },
  NOTIFICATIONS: {
    GET_ALL: `${API_BASE_URL}/notifications`,
    GET_UNREAD: `${API_BASE_URL}/notifications/unread`,
    GET_UNREAD_COUNT: `${API_BASE_URL}/notifications/unread-count`,
    MARK_AS_READ: (notificationId: string) => `${API_BASE_URL}/notifications/${notificationId}/read`,
    MARK_ALL_AS_READ: `${API_BASE_URL}/notifications/mark-all-read`,
  },
  SEARCH: {
    BOOKS: `${API_BASE_URL}/search/books`,
    BOOK_BY_ID: (bookId: string) => `${API_BASE_URL}/search/books/${bookId}`,
    POPULAR: `${API_BASE_URL}/search/popular`,
    BY_CATEGORY: (category: string) => `${API_BASE_URL}/search/category/${category}`,
    CATEGORIES: `${API_BASE_URL}/search/categories`,
    TAGS: `${API_BASE_URL}/search/tags`,
  },
  CART: {
    ADD: `${API_BASE_URL}/cart`,
    GET_ITEMS: `${API_BASE_URL}/cart`,
    REMOVE: (bookId: string) => `${API_BASE_URL}/cart/${bookId}`,
    CLEAR: `${API_BASE_URL}/cart`,
  },
  PAYMENTS: {
    CREATE_ORDER: `${API_BASE_URL}/payments/orders`,
    ORDER_HISTORY: `${API_BASE_URL}/payments/orders`,
    ORDER_BY_ID: (orderId: string) => `${API_BASE_URL}/payments/orders/${orderId}`,
    SAVE_PAYMENT_METHOD: `${API_BASE_URL}/payments/methods`,
    GET_PAYMENT_METHODS: `${API_BASE_URL}/payments/methods`,
    SET_DEFAULT_METHOD: (methodId: number) => `${API_BASE_URL}/payments/methods/${methodId}/default`,
    DELETE_METHOD: (methodId: number) => `${API_BASE_URL}/payments/methods/${methodId}`,
  },
  LIBRARY: {
    GET_BOOKS: `${API_BASE_URL}/library`,
    CHECK_ACCESS: (bookId: string) => `${API_BASE_URL}/library/access/${bookId}`,
    ADD_FREE_BOOK: `${API_BASE_URL}/library/add-free`,
  },
  BOOKSHELF: {
    SAVED_BOOKS: `${API_BASE_URL}/bookshelf/saved`,
    SAVE_BOOK: (bookId: string) => `${API_BASE_URL}/bookshelf/saved/${bookId}`,
    UNSAVE_BOOK: (bookId: string) => `${API_BASE_URL}/bookshelf/saved/${bookId}`,
  },
  SHORTS: {
    FEED: `${API_BASE_URL}/shorts/feed`,
    CREATE: `${API_BASE_URL}/shorts/create`,
    MY_SHORTS: `${API_BASE_URL}/shorts/my-shorts`,
    GET_BY_ID: (shortId: string) => `${API_BASE_URL}/shorts/${shortId}`,
    DELETE: (shortId: string) => `${API_BASE_URL}/shorts/${shortId}`,
    LIKE: (shortId: string) => `${API_BASE_URL}/shorts/${shortId}/like`,
    UNLIKE: (shortId: string) => `${API_BASE_URL}/shorts/${shortId}/like`,
    GET_COMMENTS: (shortId: string) => `${API_BASE_URL}/shorts/${shortId}/comments`,
    ADD_COMMENT: (shortId: string) => `${API_BASE_URL}/shorts/${shortId}/comments`,
    DELETE_COMMENT: (commentId: string) => `${API_BASE_URL}/shorts/comments/${commentId}`,
    SHARE: (shortId: string) => `${API_BASE_URL}/shorts/${shortId}/share`,
  },
  SUMMARIES: {
    FEED: `${API_BASE_URL}/summaries/feed`,
    CREATE: `${API_BASE_URL}/summaries/create`,
    MY_SUMMARIES: `${API_BASE_URL}/summaries/my-summaries`,
    MY_BOOKS: `${API_BASE_URL}/summaries/my-books`,
    GET_BY_ID: (summaryId: string) => `${API_BASE_URL}/summaries/${summaryId}`,
    DELETE: (summaryId: string) => `${API_BASE_URL}/summaries/${summaryId}`,
    ADD_PAGES: (summaryId: string) => `${API_BASE_URL}/summaries/${summaryId}/pages`,
    BY_BOOK: (bookId: string) => `${API_BASE_URL}/summaries/book/${bookId}`,
    BOOK_OWNERSHIP: (bookId: string) => `${API_BASE_URL}/summaries/book/${bookId}/ownership`,
  },
};

export const API_URL = API_BASE_URL.replace('/api', '');
export default API_BASE_URL;
