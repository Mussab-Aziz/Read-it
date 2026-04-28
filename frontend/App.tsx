import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StripeProvider } from '@stripe/stripe-react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SignupOptions from './src/Screens/Login_Signup/SignupOptions';
import LoginPage from './src/Screens/Login_Signup/LoginPage';
import SignupForReader from './src/Screens/Login_Signup/SignupForReader';
import SignupForAuthor from './src/Screens/Login_Signup/SignupForAuthor';
import CompleteProfile from './src/Screens/Login_Signup/CompleteProfile';
import GenrePreferences from './src/Screens/Login_Signup/GenrePreferences';
import ForgotPassword from './src/Screens/Login_Signup/ForgotPassword';
import ResetPasswordPage from './src/Screens/Login_Signup/ResetPasswordPage';
import ChangePasswordPage from './src/Screens/Login_Signup/ChangePasswordPage';
import HomepageReader from './src/Screens/HomeScreens/HomepageReader';
import HomepageAuthor from './src/Screens/HomeScreens/HomepageAuthor';
import ProfilePageForReader from './src/Screens/Account/Reader/ProfilePageForReader';
import ProfilePageForAuthor from './src/Screens/Account/Author/ProfilePageForAuthor';
import ReaderEditProfile from './src/Screens/Account/Reader/ReaderEditProfilePage';
import UploadBook from './src/Screens/AuthorUploads/UploadBook';
import MyUploads from './src/Screens/AuthorUploads/MyUploads';
import MyAudiobooks from './src/Screens/AuthorUploads/MyAudiobooks';
import EditBook from './src/Screens/AuthorUploads/EditBook';
import NotificationPage from './src/Screens/Notifications/NotificationPage';
import EditProfile from './src/Screens/Account/Author/EditProfile';
import DeactivateAccount from './src/Screens/AccountClosure/DeactivateAccount';
import DeleteAccount from './src/Screens/AccountClosure/DeleteAccount';
import ExplorePage from './src/Screens/SearchBooks/ExplorePage';
import CartPage from './src/Screens/PurchaseBook/CartPage';
import PaymentMethodPage from './src/Screens/PurchaseBook/PaymentMethodPage';
import ReaderLibrary from './src/Screens/ReaderBookShelf/ReaderLibrary';
import GenrePreferencesEdit from './src/Screens/Account/Reader/GenrePreferencesEdit';
import AddNewCard from './src/Screens/PurchaseBook/AddNewCard';
import BookReaderScreen from './src/Screens/BookReader/BookReaderScreen';
import MyUploadsReader from './src/Screens/ReaderUploads/MyUploadsReader';
import UploadBookReader from './src/Screens/ReaderUploads/UploadBookReader';
import BookDetailForFreeBooks from './src/Screens/SearchBooks/BookDetailForFreeBooks';
import OrderCompletionPage from './src/Screens/PurchaseBook/OrderCompletionPage';
import CreateSummary from './src/Screens/BookSummary/CreateSummaryPage';
import CreateShortScreen from './src/Screens/Shorts/ShortsCreationPage';
import ShortsView from './src/Screens/Shorts/ShortsFeed';
import MyShorts from './src/Screens/Shorts/MyShorts';
import EditShorts from './src/Screens/Shorts/EditShorts';
import AddAudioBook from './src/Screens/AudioBooks/AudioBookUpload';
import AudioBooksLibrary from './src/Screens/AudioBooks/AudioBooksLibrary';
import AudioBooksView from './src/Screens/AudioBooks/AudioBooksListen';
import ReadSummaryPage from './src/Screens/BookSummary/ReadSummary';
import MySummaries from './src/Screens/BookSummary/MySummaries';
import SummaryFeed from './src/Screens/BookSummary/SummaryFeed';
import CoReaderCreationPage from './src/Screens/CoReading/CoReaderCreationPage';
import ActiveCoReadingSession from './src/Screens/CoReading/ActiveCoReadingSession';
import CoReadingSessionsList from './src/Screens/CoReading/CoReadingSessionsList';
import FriendsPage from './src/Screens/Friends/FriendsPage';
import MessagesHome from './src/Screens/Messages/MessagesHome';
import ChatScreen from './src/Screens/Messages/Chatting';
import FindUsers from './src/Screens/Messages/FindUsers';
import CommunityPage from './src/Screens/Community/CommunityPage';
import CommunitySetUpPage from './src/Screens/Community/CommunitySetUpPage';
import CommunityFeed from './src/Screens/Community/CommunityFeed';
import CommunityJoinPage from './src/Screens/Community/CommunityJoinPage';
import CommunityManagePage from './src/Screens/Community/CommunityManagePage';
import GamificationHub from './src/Screens/Gamification/GamificationHub';
import ReadingStreaksScreen from './src/Screens/Gamification/ReadingStreaks';
import BadgesScreen from './src/Screens/Gamification/BadgesScreen';
import ReadingChallengesScreen from './src/Screens/Gamification/ReadingChallenges';
import MyDisputesScreen from './src/Screens/BookDisputes/MyDisputesScreen';
import DisputeDetailScreen from './src/Screens/BookDisputes/DisputeDetailScreen';

export type RootStackParamList = {
  SignupOptions: undefined;
  LoginPage: undefined;
  SignupForReader: undefined;
  SignupForAuthor: undefined;
  CompleteProfile: { tempUserId: string; missingFields: string[]; userData: any; role: 'reader' | 'author' };
  GenrePreferences: { userId?: string };
  ForgotPassword: undefined;
  ResetPasswordPage: { email: string };
  ChangePasswordPage: undefined;
  HomepageReader: undefined;
  HomepageAuthor: undefined;
  ProfilePageForReader: undefined;
  ProfilePageForAuthor: undefined;
  ReaderEditProfile: undefined;
  UploadBook: undefined;
  MyUploads: undefined;
  MyAudiobooks: undefined;
  EditBook: { bookId: number };
  NotificationPage: undefined;
  EditProfile: undefined;
  DeactivateAccount: undefined;
  DeleteAccount: undefined;
  ExplorePage: undefined;
  CartPage: undefined;
  PaymentMethodPage: undefined;
  GenrePreferencesEdit: undefined;
  ReaderLibrary: undefined;
  AddNewCard: undefined;
  BookDetailForFreeBooks: { bookId: number };
  BookReaderScreen: { bookId: number; title: string };
  OrderCompletionPage: undefined;
  MyUploadsReader: undefined;
  UploadBookReader: undefined;
  CreateSummary: { summaryId?: string };
  CreateShort: undefined;
  ShortsView: { shortId?: string };
  MyShorts: undefined;
  EditShorts: { shortId: string };
  AddAudioBook: { audiobookId?: string };
  AudioBooksLibrary: undefined;
  AudioBooksView: { audiobookId: string; bookId?: string };
  SummaryFeed: undefined;
  MySummaries: undefined;
  ReadSummaryPage: { summaryId: string };
  CoReaderCreationPage: undefined;
  ActiveCoReadingSession: {
    sessionName: string;
    book: { title: string; author_name: string };
    friends?: any[];
  };
  CoReadingSessionsList: undefined;
  FriendsPage: undefined;
  MessagesHome: undefined;
  FindUsers: undefined;
  ChatScreen: { 
    conversationId?: string;
    contactId?: string;
    contactName?: string; 
    contactAvatar?: string; 
    lastSeen?: string; 
  };
  CommunityPage: undefined;
  CommunitySetUpPage: undefined;
  CommunityFeed: { communityName?: string; bookTitle?: string; chapterTitle?: string };
  CommunityJoinPage: {
    communityId: string;
    communityName?: string;
    authorName?: string;
    coverImageUrl?: string;
    memberCount?: number;
    postsTodayCount?: number;
    description?: string;
  };
  CommunityManagePage: {
    communityId: string;
    communityName?: string;
  };
  GamificationHub: undefined;
  ReadingStreaks: undefined;
  BadgesScreen: undefined;
  ReadingChallenges: undefined;
  MyDisputesScreen: undefined;
  DisputeDetail: { disputeId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const STRIPE_PUBLISHABLE_KEY = 'pk_test_51SgVZeL6VrL3eYjcapYnwHmTbGqaqEtSgsvMX2HpRZM0OtqlL3pUMiirdL7xacoEyf9cZdGUgqpIHMeK94HkufG300xR0A5SDF';

// Deep Linking Configuration
const linking = {
  prefixes: ['read-it://', 'https://readit.app'],
  config: {
    screens: {
      ReadSummaryPage: 'summary/:summaryId',
      ShortsView: 'short/:shortId',
    },
  },
};

export default function App() {
  useEffect(() => {
    // Social auth initialization removed (Google Auth removed)
  }, []);

  return (
    <SafeAreaProvider>
      <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
        <NavigationContainer linking={linking}>
          <Stack.Navigator 
            initialRouteName="SignupOptions" 
            screenOptions={({ route }) => ({
              headerShown: false,
              animation: (route.params as any)?.animation || 'default',
            })}
          >
            <Stack.Screen name="SignupOptions" component={SignupOptions} />
            <Stack.Screen name="LoginPage" component={LoginPage} />
            <Stack.Screen name="SignupForReader" component={SignupForReader} />
            <Stack.Screen name="SignupForAuthor" component={SignupForAuthor} />
            <Stack.Screen name="GenrePreferences" component={GenrePreferences} />
            <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
            <Stack.Screen name="ResetPasswordPage" component={ResetPasswordPage} />
            <Stack.Screen name="ChangePasswordPage" component={ChangePasswordPage} />
            <Stack.Screen name="HomepageReader" component={HomepageReader} />
            <Stack.Screen name="HomepageAuthor" component={HomepageAuthor} />
            <Stack.Screen name="ProfilePageForReader" component={ProfilePageForReader} />
            <Stack.Screen name="ProfilePageForAuthor" component={ProfilePageForAuthor} />
            <Stack.Screen name="ReaderEditProfile" component={ReaderEditProfile} />
            <Stack.Screen name="UploadBook" component={UploadBook} />
            <Stack.Screen name="MyUploads" component={MyUploads} />
            <Stack.Screen name="MyAudiobooks" component={MyAudiobooks} />
            <Stack.Screen name="EditBook" component={EditBook} />
            <Stack.Screen name="NotificationPage" component={NotificationPage} />
            <Stack.Screen name="EditProfile" component={EditProfile} />
            <Stack.Screen name="DeactivateAccount" component={DeactivateAccount} />
            <Stack.Screen name="DeleteAccount" component={DeleteAccount} />
            <Stack.Screen name="ExplorePage" component={ExplorePage} />
            <Stack.Screen name="CartPage" component={CartPage} />
            <Stack.Screen name="PaymentMethodPage" component={PaymentMethodPage} />
            <Stack.Screen name="GenrePreferencesEdit" component={GenrePreferencesEdit} />
            <Stack.Screen name="ReaderLibrary" component={ReaderLibrary} />
            <Stack.Screen name="AddNewCard" component={AddNewCard} />
            <Stack.Screen name="BookDetailForFreeBooks" component={BookDetailForFreeBooks} />
            <Stack.Screen name="BookReaderScreen" component={BookReaderScreen} />
            <Stack.Screen name="OrderCompletionPage" component={OrderCompletionPage} />
            <Stack.Screen name="MyUploadsReader" component={MyUploadsReader} />
            <Stack.Screen name="UploadBookReader" component={UploadBookReader} />
            <Stack.Screen name="CreateSummary" component={CreateSummary} />
            <Stack.Screen name="CreateShort" component={CreateShortScreen} />
            <Stack.Screen name="ShortsView" component={ShortsView} />
            <Stack.Screen name="MyShorts" component={MyShorts} />
            <Stack.Screen name="EditShorts" component={EditShorts} />
            <Stack.Screen name="AddAudioBook" component={AddAudioBook} />
            <Stack.Screen name="AudioBooksLibrary" component={AudioBooksLibrary} />
            <Stack.Screen name="AudioBooksView" component={AudioBooksView} />
            <Stack.Screen name="SummaryFeed" component={SummaryFeed} />
            <Stack.Screen name="MySummaries" component={MySummaries} />
            <Stack.Screen name="ReadSummaryPage" component={ReadSummaryPage} />
            <Stack.Screen name="CoReaderCreationPage" component={CoReaderCreationPage} />
            <Stack.Screen name="ActiveCoReadingSession" component={ActiveCoReadingSession} />
            <Stack.Screen name="CoReadingSessionsList" component={CoReadingSessionsList} />
            <Stack.Screen name="FriendsPage" component={FriendsPage} />
            <Stack.Screen name="MessagesHome" component={MessagesHome} />
            <Stack.Screen name="FindUsers" component={FindUsers} />
            <Stack.Screen name="ChatScreen" component={ChatScreen} />
            <Stack.Screen
              name="CommunityPage"
              component={CommunityPage}
              options={{ animation: 'slide_from_left' }}
            />
            <Stack.Screen
              name="CommunitySetUpPage"
              component={CommunitySetUpPage}
            />
            <Stack.Screen
              name="CommunityFeed"
              component={CommunityFeed}
            />
            <Stack.Screen
              name="CommunityJoinPage"
              component={CommunityJoinPage}
            />
            <Stack.Screen
              name="CommunityManagePage"
              component={CommunityManagePage}
            />
            <Stack.Screen name="GamificationHub" component={GamificationHub} />
            <Stack.Screen name="ReadingStreaks" component={ReadingStreaksScreen} />
            <Stack.Screen name="BadgesScreen" component={BadgesScreen} />
            <Stack.Screen name="ReadingChallenges" component={ReadingChallengesScreen} />
            <Stack.Screen name="MyDisputesScreen" component={MyDisputesScreen} />
            <Stack.Screen name="DisputeDetail" component={DisputeDetailScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </StripeProvider>
    </SafeAreaProvider>
  );
}
