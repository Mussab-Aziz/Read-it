import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Alert } from 'react-native';

export interface GoogleUserInfo {
  idToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    photo?: string;
  };
}

class SocialAuthHelper {
  /**
   * Initialize Google Sign-In
   * Call this in App.tsx on app startup
   */
  configureGoogleSignIn(webClientId: string) {
    GoogleSignin.configure({
      webClientId, // From Google Cloud Console
      offlineAccess: true,
      forceCodeForRefreshToken: true,
    });
  }

  /**
   * Sign in with Google
   */
  async signInWithGoogle(): Promise<GoogleUserInfo | null> {
    try {
      // Check if device supports Google Play Services
      await GoogleSignin.hasPlayServices();

      // Sign in
      const signInResult = await GoogleSignin.signIn();
      
      // Get ID token
      const tokens = await GoogleSignin.getTokens();

      if (!tokens.idToken) {
        throw new Error('Failed to get Google ID token');
      }

      // Check if sign-in was successful and has user data
      if (!signInResult.data?.user) {
        throw new Error('Failed to get user information from Google');
      }

      const userInfo = signInResult.data.user;

      return {
        idToken: tokens.idToken,
        user: {
          id: userInfo.id,
          name: userInfo.name || '',
          email: userInfo.email,
          photo: userInfo.photo || undefined,
        },
      };
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Full error object:', JSON.stringify(error, null, 2));

      if (error.code === 'SIGN_IN_CANCELLED') {
        // User cancelled the sign-in flow
        return null;
      } else if (error.code === 'IN_PROGRESS') {
        Alert.alert('Sign In', 'Sign in is already in progress');
        return null;
      } else if (error.code === 'PLAY_SERVICES_NOT_AVAILABLE') {
        Alert.alert(
          'Google Play Services',
          'Google Play Services is not available on this device'
        );
        return null;
      } else if (error.code === 'DEVELOPER_ERROR' || error.code === '10') {
        // Developer error - SHA1/package name mismatch
        Alert.alert(
          'Configuration Error',
          'Google Sign-In is misconfigured. Check SHA-1 fingerprint and package name in Google Cloud Console.'
        );
        return null;
      } else {
        Alert.alert(
          'Google Sign-In Failed',
          error.message || 'An error occurred during Google sign-in'
        );
        return null;
      }
    }
  }

  /**
   * Sign out from Google
   */
  async signOutGoogle() {
    try {
      await GoogleSignin.signOut();
    } catch (error) {
      console.error('Google Sign-Out Error:', error);
    }
  }

  /**
   * Check if user is signed in with Google
   */
  async isGoogleSignedIn(): Promise<boolean> {
    try {
      const user = await GoogleSignin.getCurrentUser();
      return user !== null;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get current Google user if signed in
   */
  async getCurrentGoogleUser() {
    try {
      const isSignedIn = await this.isGoogleSignedIn();
      if (isSignedIn) {
        return await GoogleSignin.getCurrentUser();
      }
      return null;
    } catch (error) {
      console.error('Get current Google user error:', error);
      return null;
    }
  }
}

export default new SocialAuthHelper();
