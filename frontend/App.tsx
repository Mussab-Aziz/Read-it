import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StripeProvider } from '@stripe/stripe-react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SignupOptions from './src/Screens/Login_Signup/SignupOptions';
import LoginPage from './src/Screens/Login_Signup/LoginPage';
import SignupForReader from './src/Screens/Login_Signup/SignupForReader';
import SignupForAuthor from './src/Screens/Login_Signup/SignupForAuthor';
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

const Stack = createNativeStackNavigator();

const STRIPE_PUBLISHABLE_KEY = 'pk_test_51SgVZeL6VrL3eYjcapYnwHmTbGqaqEtSgsvMX2HpRZM0OtqlL3pUMiirdL7xacoEyf9cZdGUgqpIHMeK94HkufG300xR0A5SDF';

export default function App() {
  return (
    <SafeAreaProvider>
      <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
        <NavigationContainer>
          <Stack.Navigator 
            initialRouteName="SignupOptions" 
            screenOptions={{ headerShown: false }}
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
          </Stack.Navigator>
        </NavigationContainer>
      </StripeProvider>
    </SafeAreaProvider>
  );
}
