# Social Authentication Configuration

## ⚠️ IMPORTANT: Replace Placeholder Values

You need to replace the placeholder values in the following files with your actual OAuth credentials:

### 1. App.tsx (Line ~43-46)

**Current (placeholder):**
```typescript
socialAuthHelper.configureGoogleSignIn(
  'YOUR_GOOGLE_WEB_CLIENT_ID_HERE'
);
```

**Replace with your Google Web Client ID:**
```typescript
socialAuthHelper.configureGoogleSignIn(
  '123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com'
);
```

**Current (placeholder):**
```typescript
Settings.setAppID('YOUR_FACEBOOK_APP_ID_HERE');
```

**Replace with your Facebook App ID:**
```typescript
Settings.setAppID('1234567890123456');
```

---

## How to Get Your Credentials

### Google Web Client ID

1. Go to https://console.cloud.google.com/
2. Select your project (or create a new one)
3. Go to **APIs & Services** > **Credentials**
4. Find your **OAuth 2.0 Client IDs**
5. Copy the **Web client** (not Android client) ID
6. It should look like: `123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com`

### Facebook App ID

1. Go to https://developers.facebook.com/apps/
2. Select your app (or create a new one)
3. Go to **Settings** > **Basic**
4. Copy the **App ID**
5. It should be a numeric string like: `1234567890123456`

---

## Android Configuration Files

### For Facebook: android/app/src/main/res/values/strings.xml

Add these lines (replace with your actual values):

```xml
<resources>
    <string name="app_name">Readit</string>
    <!-- Replace with your Facebook App ID -->
    <string name="facebook_app_id">YOUR_FACEBOOK_APP_ID</string>
    <!-- Replace with your Facebook Client Token -->
    <string name="facebook_client_token">YOUR_FACEBOOK_CLIENT_TOKEN</string>
    <!-- Use fb + your App ID -->
    <string name="fb_login_protocol_scheme">fbYOUR_FACEBOOK_APP_ID</string>
</resources>
```

Example:
```xml
<string name="facebook_app_id">1234567890123456</string>
<string name="facebook_client_token">abc123def456ghi789</string>
<string name="fb_login_protocol_scheme">fb1234567890123456</string>
```

### For Facebook: android/app/src/main/AndroidManifest.xml

Make sure these are added inside the `<application>` tag:

```xml
<meta-data 
    android:name="com.facebook.sdk.ApplicationId" 
    android:value="@string/facebook_app_id"/>

<meta-data 
    android:name="com.facebook.sdk.ClientToken" 
    android:value="@string/facebook_client_token"/>
```

---

## Testing Checklist

After replacing the credentials:

- [ ] Replaced Google Web Client ID in App.tsx
- [ ] Replaced Facebook App ID in App.tsx
- [ ] Added Facebook credentials to strings.xml
- [ ] Added Facebook meta-data to AndroidManifest.xml
- [ ] Got SHA-1 fingerprint and added to Google Cloud Console
- [ ] Got key hash and added to Facebook Developer Console
- [ ] Rebuilt the app: `cd android && ./gradlew clean && cd ..`
- [ ] Run the app: `npm run android`
- [ ] Test Google Sign-In on Reader signup
- [ ] Test Facebook Login on Reader signup
- [ ] Test Google Sign-In on Author signup (with pen name)
- [ ] Test Facebook Login on Author signup (with pen name)
- [ ] Test incomplete profile flow

---

## Quick Start Commands

```bash
# Get SHA-1 for Google (Debug)
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android

# Get Key Hash for Facebook (Debug)
keytool -exportcert -alias androiddebugkey -keystore ~/.android/debug.keystore | openssl sha1 -binary | openssl base64

# Clean and rebuild
cd android && ./gradlew clean && cd ..

# Run the app
npm run android
```

---

## Support

If you encounter issues, check:
1. [Frontend Setup Guide](./SOCIAL_AUTH_SETUP.md) - Detailed configuration
2. [Implementation Guide](./SOCIAL_AUTH_IMPLEMENTATION.md) - Integration steps
3. Backend logs for API errors
4. Android Logcat for native errors

---

## Security Note

⚠️ **NEVER commit actual credentials to version control!**

For production:
- Use environment variables
- Separate dev and prod OAuth apps
- Use different keystores
- Enable proper security measures
