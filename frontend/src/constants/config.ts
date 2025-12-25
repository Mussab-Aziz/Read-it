/**
 * Application Constants
 * App-wide configuration values.
 */

// API Configuration
export const API_CONFIG = {
  // For Android Emulator use: http://10.0.2.2:3000/api
  // For iOS Simulator use: http://localhost:3000/api
  // For Physical Device use: http://YOUR_IP:3000/api
  BASE_URL: 'http://10.0.2.2:3000/api',
  TIMEOUT: 30000, // 30 seconds
};

// Stripe Configuration
export const STRIPE_CONFIG = {
  PUBLISHABLE_KEY: 'pk_test_51SgVZeL6VrL3eYjcapYnwHmTbGqaqEtSgsvMX2HpRZM0OtqlL3pUMiirdL7xacoEyf9cZdGUgqpIHMeK94HkufG300xR0A5SDF',
};

// Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  ONBOARDED: 'onboarded',
} as const;

// Platform Fee
export const PLATFORM_FEE_PERCENTAGE = 0.2; // 20%

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 50,
};

// File Limits
export const FILE_LIMITS = {
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_MANUSCRIPT_SIZE: 50 * 1024 * 1024, // 50MB
  SUPPORTED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif'],
  SUPPORTED_MANUSCRIPT_TYPES: ['.epub', '.html', '.pdf'],
};

// Animation Durations
export const ANIMATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
};

export default {
  API_CONFIG,
  STRIPE_CONFIG,
  STORAGE_KEYS,
  PLATFORM_FEE_PERCENTAGE,
  PAGINATION,
  FILE_LIMITS,
  ANIMATION,
};
