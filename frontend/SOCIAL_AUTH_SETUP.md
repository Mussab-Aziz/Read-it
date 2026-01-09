# Frontend Social Authentication Setup Guide

## Overview
This guide covers setting up Google Sign-In and Facebook Login for the Read-it React Native app.

## Installation Steps

### Step 1: Install Dependencies

```bash
cd frontend

# Install Google Sign-In for React Native
npm install @react-native-google-signin/google-signin

# Install Facebook SDK for React Native  
npm install react-native-fbsdk-next

# iOS specific (if supporting iOS)
cd ios && pod install && cd ..
```

### Step 2: Configure Google Sign-In

#### Android Configuration:

1. **Create OAuth 2.0 credentials in Google Cloud Console:**
   - Go to https://console.cloud.google.com/
   - Create a new project or select existing
   - Enable "Google Sign-In API"
   - Go to Credentials → Create Credentials → OAuth 2.0 Client ID
   - Select "Android" as application type
   - Get your SHA-1 certificate fingerprint:
     ```bash
     # Debug keystore
     keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
     
     # Release keystore (for production)
     keytool -list -v -keystore /path/to/your/release.keystore -alias your_alias
     ```
   - Enter package name: `com.readit` (or your package name)
   - Copy the **Client ID** (Web Client ID)

2. **Update `android/build.gradle`:**
   ```gradle
   buildscript {
       ext {
           googlePlayServicesAuthVersion = "20.7.0" // Add this
       }
   }
   ```

3. **Update `android/app/build.gradle`:**
   ```gradle
   dependencies {
       implementation 'com.google.android.gms:play-services-auth:20.7.0'
   }
   ```

#### iOS Configuration (if applicable):

1. Add URL scheme to `Info.plist`:
   ```xml
   <key>CFBundleURLTypes</key>
   <array>
     <dict>
       <key>CFBundleURLSchemes</key>
       <array>
         <string>YOUR_REVERSED_CLIENT_ID</string>
       </array>
     </dict>
   </array>
   ```

2. Run `pod install` in ios folder

### Step 3: Configure Facebook Login

#### Android Configuration:

1. **Create Facebook App:**
   - Go to https://developers.facebook.com/
   - Create a new app or select existing
   - Add Facebook Login product
   - Get your **App ID** and **App Secret**

2. **Update `android/app/src/main/res/values/strings.xml`:**
   ```xml
   <resources>
       <string name="app_name">Readit</string>
       <string name="facebook_app_id">YOUR_FACEBOOK_APP_ID</string>
       <string name="facebook_client_token">YOUR_CLIENT_TOKEN</string>
       <string name="fb_login_protocol_scheme">fbYOUR_FACEBOOK_APP_ID</string>
   </resources>
   ```

3. **Update `android/app/src/main/AndroidManifest.xml`:**
   ```xml
   <application>
       <!-- Add inside application tag -->
       <meta-data 
           android:name="com.facebook.sdk.ApplicationId" 
           android:value="@string/facebook_app_id"/>
       
       <meta-data 
           android:name="com.facebook.sdk.ClientToken" 
           android:value="@string/facebook_client_token"/>
           
       <activity
           android:name="com.facebook.FacebookActivity"
           android:configChanges="keyboard|keyboardHidden|screenLayout|screenSize|orientation"
           android:label="@string/app_name" />
       
       <activity
           android:name="com.facebook.CustomTabActivity"
           android:exported="true">
           <intent-filter>
               <action android:name="android.intent.action.VIEW" />
               <category android:name="android.intent.category.DEFAULT" />
               <category android:name="android.intent.category.BROWSABLE" />
               <data android:scheme="@string/fb_login_protocol_scheme" />
           </intent-filter>
       </activity>
   </application>
   ```

4. **Add package name and key hash to Facebook Developer Console:**
   - Package name: `com.readit`
   - Get key hash:
     ```bash
     keytool -exportcert -alias androiddebugkey -keystore ~/.android/debug.keystore | openssl sha1 -binary | openssl base64
     # Password: android
     ```

#### iOS Configuration (if applicable):

1. Add to `Info.plist`:
   ```xml
   <key>CFBundleURLTypes</key>
   <array>
     <dict>
       <key>CFBundleURLSchemes</key>
       <array>
         <string>fbYOUR_APP_ID</string>
       </array>
     </dict>
   </array>
   <key>FacebookAppID</key>
   <string>YOUR_APP_ID</string>
   <key>FacebookClientToken</key>
   <string>YOUR_CLIENT_TOKEN</string>
   <key>FacebookDisplayName</key>
   <string>Readit</string>
   ```

### Step 4: Environment Configuration

Create/update `.env` file in frontend directory:
```env
GOOGLE_WEB_CLIENT_ID=your_web_client_id_from_google_cloud_console
FACEBOOK_APP_ID=your_facebook_app_id
```

### Step 5: Initialize SDKs in App.tsx

Add this near the top of your App.tsx:

```typescript
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Settings } from 'react-native-fbsdk-next';

// Configure Google Sign-In
GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID_HERE', // From Google Cloud Console
  offlineAccess: true,
});

// Configure Facebook SDK
Settings.setAppID('YOUR_FACEBOOK_APP_ID_HERE');
Settings.initializeSDK();
```

### Step 6: Usage in Signup Screens

The social auth buttons in `SignupForReader.tsx` and `SignupForAuthor.tsx` need to be updated to call the actual OAuth flows. This will be done in the next implementation step.

## Testing

### Test Google Sign-In:
1. Make sure you've added the correct SHA-1 fingerprint
2. Use a real Android device or emulator with Google Play Services
3. Make sure the account is added to the device

### Test Facebook Login:
1. Add test users in Facebook Developer Console
2. Make sure the package name matches
3. Verify the key hash is correct

## Troubleshooting

### Google Sign-In Issues:
- **Error 10**: SHA-1 fingerprint mismatch. Re-check and update in Google Cloud Console
- **Error 12500**: Client ID mismatch. Verify webClientId in configuration
- **No user info**: Make sure you're using the Web Client ID, not Android Client ID

### Facebook Login Issues:
- **Invalid key hash**: Re-generate and update in Facebook Developer Console
- **App not set up**: Check Facebook app is in development or live mode
- **Missing permissions**: Request 'email' and 'public_profile' permissions

## Security Notes

1. **Never commit credentials to git**
   - Add `.env` to `.gitignore`
   - Use environment variables in CI/CD

2. **Use different OAuth apps for dev/prod**
   - Separate Google Cloud projects
   - Separate Facebook apps
   - Different package names/bundle IDs

3. **Keep SDKs updated**
   - Regularly update both SDKs for security patches

## Next Steps

After completing this setup:
1. Update signup screens to handle OAuth flows
2. Test the complete flow end-to-end
3. Handle error cases gracefully
4. Add loading states during authentication

## Resources

- [Google Sign-In React Native Docs](https://github.com/react-native-google-signin/google-signin)
- [Facebook SDK React Native Docs](https://github.com/thebergamo/react-native-fbsdk-next)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Facebook Developers](https://developers.facebook.com/)
