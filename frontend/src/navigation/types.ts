/**
 * Navigation Types
 * Centralized type definitions for all navigation.
 */

import { NavigationProp, RouteProp } from '@react-navigation/native';

/**
 * Root Stack - Contains all screens in the app
 */
export type RootStackParamList = {
  // Auth screens
  SignupOptions: undefined;
  LoginPage: undefined;
  SignupForReader: undefined;
  SignupForAuthor: undefined;
  GenrePreferences: undefined;
  ForgotPassword: undefined;
  ResetPasswordPage: { token?: string };
  ChangePasswordPage: undefined;

  // Reader Home
  HomepageReader: undefined;
  
  // Author Home
  HomepageAuthor: undefined;

  // Profile screens
  ProfilePageForReader: undefined;
  ProfilePageForAuthor: undefined;
  ReaderEditProfile: undefined;
  EditProfile: undefined; // Author edit profile
  GenrePreferencesEdit: undefined;

  // Book screens
  UploadBook: undefined;
  MyUploads: undefined;
  EditBook: { bookId?: string };
  ExplorePage: undefined;
  BookReaderScreen: { bookId: string; title?: string };
  BookDetailForFreeBooks: { book?: any; bookId?: string };
  BookDetailForPaidBooks: { book?: any; bookId?: string };
  
  // Cart & Payment
  CartPage: undefined;
  PaymentMethodPage: undefined;
  AddNewCard: undefined;

  // Library
  ReaderLibrary: undefined;

  // Notifications
  NotificationPage: undefined;

  // Account management
  DeactivateAccount: undefined;
  DeleteAccount: undefined;

  // Earnings (Author)
  EarningAuthor: undefined;
  PayoutHistoryScreen: undefined;
  PayoutDetailScreen: { payoutId?: string };

  // Content Creation
  CreateSummary: undefined;
  CreateShort: undefined;
  AddAudioBook: { audiobookId?: string };

  // Community
  CommunityPage: undefined;
  CommunitySetUpPage: undefined;
  CommunityFeed: {
    communityId: string;
    communityName?: string;
    bookTitle?: string;
    threadId?: string;
    threadTitle?: string;
  };

  // Messages
  MessagesHome: undefined;
  FindUsers: undefined;
  ChatScreen: { 
    conversationId?: string;
    contactId?: string;
    contactName?: string; 
    contactAvatar?: string; 
    lastSeen?: string; 
  };

  // Gamification
  GamificationHub: undefined;
  ReadingStreaks: undefined;
  BadgesScreen: undefined;
  ReadingChallenges: undefined;
};

/**
 * Navigation prop type for screens
 */
export type AppNavigationProp = NavigationProp<RootStackParamList>;

/**
 * Generic screen props type
 */
export type ScreenProps<T extends keyof RootStackParamList> = {
  navigation: NavigationProp<RootStackParamList, T>;
  route: RouteProp<RootStackParamList, T>;
};

/**
 * Auth Stack - for auth-related screens only
 */
export type AuthStackParamList = {
  SignupOptions: undefined;
  LoginPage: undefined;
  SignupForReader: undefined;
  SignupForAuthor: undefined;
  GenrePreferences: undefined;
  ForgotPassword: undefined;
  ResetPasswordPage: { token?: string };
  ChangePasswordPage: undefined;
};

/**
 * Main Stack - for authenticated users
 */
export type MainStackParamList = {
  HomepageReader: undefined;
  HomepageAuthor: undefined;
  ProfilePageForReader: undefined;
  ProfilePageForAuthor: undefined;
  ReaderEditProfile: undefined;
  EditProfile: undefined;
  GenrePreferencesEdit: undefined;
  UploadBook: undefined;
  MyUploads: undefined;
  MyAudiobooks: undefined;
  EditBook: { bookId?: string };
  ExplorePage: undefined;
  BookDetailForFreeBooks: { book?: any; bookId?: string };
  BookDetailForPaidBooks: { book?: any; bookId?: string };
  CartPage: undefined;
  PaymentMethodPage: undefined;
  AddNewCard: undefined;
  ReaderLibrary: undefined;
  NotificationPage: undefined;
  DeactivateAccount: undefined;
  DeleteAccount: undefined;
  EarningAuthor: undefined;
  PayoutHistoryScreen: undefined;
  PayoutDetailScreen: { payoutId?: string };
  CreateSummary: undefined;
  CreateShort: undefined;
  AddAudioBook: undefined;
  EditAudiobook: { audiobookId: string };
  CommunityPage: undefined;
  CommunitySetUpPage: undefined;
  CommunityFeed: {
    communityId: string;
    communityName?: string;
    bookTitle?: string;
    threadId?: string;
    threadTitle?: string;
  };
};

/**
 * User roles
 */
export type UserRole = 'reader' | 'author';

/**
 * Screen names as constants for type-safe navigation
 */
export const SCREENS = {
  // Auth
  SIGNUP_OPTIONS: 'SignupOptions',
  LOGIN: 'LoginPage',
  SIGNUP_READER: 'SignupForReader',
  SIGNUP_AUTHOR: 'SignupForAuthor',
  GENRE_PREFERENCES: 'GenrePreferences',
  FORGOT_PASSWORD: 'ForgotPassword',
  RESET_PASSWORD: 'ResetPasswordPage',
  CHANGE_PASSWORD: 'ChangePasswordPage',

  // Home
  HOME_READER: 'HomepageReader',
  HOME_AUTHOR: 'HomepageAuthor',

  // Profile
  PROFILE_READER: 'ProfilePageForReader',
  PROFILE_AUTHOR: 'ProfilePageForAuthor',
  EDIT_PROFILE_READER: 'ReaderEditProfile',
  EDIT_PROFILE_AUTHOR: 'EditProfile',
  GENRE_PREFERENCES_EDIT: 'GenrePreferencesEdit',

  // Books
  UPLOAD_BOOK: 'UploadBook',
  MY_UPLOADS: 'MyUploads',
  MY_AUDIOBOOKS: 'MyAudiobooks',
  EDIT_BOOK: 'EditBook',
  EXPLORE: 'ExplorePage',

  // Cart & Payment
  CART: 'CartPage',
  PAYMENT_METHOD: 'PaymentMethodPage',
  ADD_NEW_CARD: 'AddNewCard',

  // Library
  LIBRARY: 'ReaderLibrary',

  // Notifications
  NOTIFICATIONS: 'NotificationPage',

  // Account
  DEACTIVATE_ACCOUNT: 'DeactivateAccount',
  DELETE_ACCOUNT: 'DeleteAccount',

  // Earnings
  EARNINGS: 'EarningAuthor',
  PAYOUT_HISTORY: 'PayoutHistoryScreen',
  PAYOUT_DETAIL: 'PayoutDetailScreen',

  // Content Creation
  CREATE_SUMMARY: 'CreateSummary',
  CREATE_SHORT: 'CreateShort',
  ADD_AUDIOBOOK: 'AddAudioBook',

  // Community
  COMMUNITY: 'CommunityPage',
  COMMUNITY_SETUP: 'CommunitySetUpPage',
  COMMUNITY_FEED: 'CommunityFeed',

  // Gamification
  GAMIFICATION_HUB: 'GamificationHub',
  READING_STREAKS: 'ReadingStreaks',
  BADGES: 'BadgesScreen',
  READING_CHALLENGES: 'ReadingChallenges',
} as const;

export type ScreenName = typeof SCREENS[keyof typeof SCREENS];
