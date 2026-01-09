# Google Authentication Fix Guide

## Problem Summary
Your Google Authentication is failing due to client ID mismatches and missing Android OAuth client configuration.

## Step-by-Step Fix

### Step 1: Get Your App's SHA-1 Fingerprint

Run this command in PowerShell from your project root:

```powershell
# For Debug Build
keytool -list -v -keystore frontend\android\app\debug.keystore -alias androiddebugkey -storepass android -keypass android
```

**Copy the SHA-1 certificate fingerprint** (looks like `AA:BB:CC:...`)

### Step 2: Create Android OAuth Client in Google Cloud Console

1. Go to: https://console.cloud.google.com/apis/credentials?project=read-it-6611d
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth 2.0 Client ID"**
3. Select **"Android"** as Application type
4. Fill in:
   - **Name**: `Read-it Android App`
   - **Package name**: `com.readit`
   - **SHA-1 certificate fingerprint**: Paste the SHA-1 you copied above
5. Click **"CREATE"**
6. **Important**: Leave this page open, you'll need the Client ID

### Step 3: Note Down Your Client IDs

After creating the Android client, you should have THREE client IDs in your Google Cloud Console:

1. **Web Client ID** (already exists): `530537130144-2m5qpg9pgkcp6ug4o69uj535dmt96irf.apps.googleusercontent.com`
   - Used for: Frontend configuration AND Backend verification
   
2. **Android Client ID** (newly created): `530537130144-XXXXXXXXX.apps.googleusercontent.com`
   - Used for: Automatic - Google Play Services will use this
   
3. **iOS Client ID** (if you support iOS): Not needed right now

### Step 4: Update Backend Configuration

The backend must use the **Web Client ID** (same as frontend):

```powershell
# Edit backend/.env
# Change line 13 from:
GOOGLE_CLIENT_ID=1014696682176-kvslgof5qlafg53ffiq4pfuofsl4soms.apps.googleusercontent.com

# To:
GOOGLE_CLIENT_ID=530537130144-2m5qpg9pgkcp6ug4o69uj535dmt96irf.apps.googleusercontent.com
```

### Step 5: Download Updated google-services.json

1. In Google Cloud Console, go to: https://console.cloud.google.com/
2. Navigate to **Project Settings** → **Your Apps** → **Android App**
3. Download the new `google-services.json` file (it will now include your Android client)
4. Replace `frontend/android/app/google-services.json` with the new file

### Step 6: Verify Your Configuration

Your `App.tsx` should use the **Web Client ID** (it already does this correctly):

```typescript
const googleClientId = '530537130144-2m5qpg9pgkcp6ug4o69uj535dmt96irf.apps.googleusercontent.com';
socialAuthHelper.configureGoogleSignIn(googleClientId);
```

✅ This is already correct in your code!

### Step 7: Clean and Rebuild

```powershell
# Navigate to frontend
cd frontend

# Clean Android build
cd android
./gradlew clean
cd ..

# Rebuild and run
npm run android
```

### Step 8: Test Authentication

1. Open the app
2. Try signing up with Google
3. Check the logs for any errors

## Quick Reference

### What Each Client ID Does:

| Client Type | Where Used | Purpose |
|-------------|------------|---------|
| **Web Client ID** | Frontend `App.tsx` + Backend `.env` | Token generation & verification |
| **Android Client ID** | Automatic (via google-services.json) | Google Play Services authentication |
| **iOS Client ID** | iOS app (if applicable) | iOS authentication |

### Expected File Contents:

**Backend `.env` (Line 13):**
```
GOOGLE_CLIENT_ID=530537130144-2m5qpg9pgkcp6ug4o69uj535dmt96irf.apps.googleusercontent.com
```

**Frontend `App.tsx` (Line 93):**
```typescript
const googleClientId = '530537130144-2m5qpg9pgkcp6ug4o69uj535dmt96irf.apps.googleusercontent.com';
```

**Both must match!**

## Common Errors & Solutions

### Error: "Developer Error" or "API not enabled"
- **Fix**: Enable "Google Sign-In API" in Google Cloud Console
- Go to: APIs & Services → Library → Search "Google Sign-In API" → Enable

### Error: "Invalid client ID"
- **Fix**: Make sure frontend and backend use the SAME Web Client ID
- Check both `App.tsx` and `backend/.env`

### Error: "Certificate fingerprint mismatch"
- **Fix**: Verify the SHA-1 fingerprint in Google Cloud Console matches your keystore
- Re-run the keytool command and update in Google Console

### Error: "SIGN_IN_REQUIRED"
- **Fix**: Usually means Android OAuth client is missing or SHA-1 doesn't match
- Follow Steps 1-2 again carefully

## Testing Checklist

- [ ] Backend `.env` has correct Web Client ID
- [ ] Frontend `App.tsx` uses same Web Client ID
- [ ] Android OAuth client created with correct SHA-1
- [ ] `google-services.json` updated and includes Android client
- [ ] Clean build completed
- [ ] App rebuilt and reinstalled
- [ ] Backend server restarted with new .env

## Need More Help?

Check the logs:
- **Backend logs**: Look for "Failed to verify Google token"
- **Frontend logs**: Look for "Google Sign-In Error"
- **Metro logs**: Check for configuration errors

If you still have issues, please share:
1. The exact error message
2. Backend console logs
3. Frontend/Metro console logs
