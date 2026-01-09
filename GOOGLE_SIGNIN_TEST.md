# Google Sign-In Testing Checklist

## Pre-Test Verification ✅

- [x] Backend server running (port 3000)
- [x] Metro bundler running (port 8081)
- [x] Android app building
- [ ] Database migration executed (`add_social_auth_support.sql`)
- [ ] Google Web Client ID configured in App.tsx
- [ ] SHA-1 fingerprint added to Google Cloud Console

## Test Scenarios

### 1. New User - Google Sign-In (Complete Profile)
**Expected Flow:**
1. Open app → Navigate to "Sign Up as Reader"
2. Tap "Sign up with Google" button
3. Google Sign-In dialog appears
4. Select your Google account
5. Grant permissions
6. Should navigate to **CompleteProfile** screen (missing phone number)
7. Enter phone number
8. Tap "Complete Profile"
9. Should see success and navigate to GenrePreferences

**What to Check:**
- [ ] Google button works without errors
- [ ] Google account picker appears
- [ ] CompleteProfile screen shows:
  - Your profile image from Google
  - Pre-filled name and email (read-only)
  - Empty phone field (editable)
- [ ] Profile completion succeeds
- [ ] Navigation proceeds correctly

**Backend Logs to Check:**
```bash
# In backend terminal, you should see:
POST /api/auth/social/auth 206 - Token verified for user@gmail.com
POST /api/auth/social/complete-profile 200 - Profile completed
```

---

### 2. New User - Google Sign-In as Author
**Expected Flow:**
1. Open app → Navigate to "Sign Up as Author"
2. Enter pen name: "Test Author"
3. Tap "Sign up with Google" button
4. Google Sign-In dialog appears
5. Should navigate to CompleteProfile
6. Complete profile
7. Should navigate to GenrePreferences

**What to Check:**
- [ ] Pen name validation works (can't proceed without it)
- [ ] Pen name is saved with social auth
- [ ] Author role is assigned correctly

---

### 3. Existing User - Google Sign-In
**Expected Flow:**
1. Sign out from app
2. Navigate to "Sign Up as Reader" (or Login)
3. Tap "Sign up with Google"
4. Select same Google account
5. Should navigate directly to Home (no CompleteProfile)

**What to Check:**
- [ ] No duplicate user created
- [ ] Profile completion skipped
- [ ] Direct navigation to Home
- [ ] User data persists from first signup

---

### 4. Existing User with Missing Fields
**Test Setup:**
1. Manually delete phone from database: `UPDATE users SET phone = NULL WHERE email = 'your@gmail.com'`
2. Sign out from app

**Expected Flow:**
1. Sign in with Google again
2. Should navigate to CompleteProfile (phone field only)
3. Complete profile
4. Proceed normally

---

## Common Issues & Fixes

### Issue: "Sign in canceled by user"
**Cause:** Google Play Services not available or user canceled
**Fix:** Ensure emulator has Google Play Services or use physical device

### Issue: "DEVELOPER_ERROR" from Google Sign-In
**Cause:** SHA-1 not added to Google Cloud Console
**Fix:** 
```bash
# Get SHA-1:
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android | grep SHA1

# Add to: Google Cloud Console > Credentials > Your OAuth Client > SHA-1
```

### Issue: "Invalid token" from backend
**Cause:** Wrong Web Client ID or expired token
**Fix:** Verify Web Client ID in App.tsx matches Google Cloud Console

### Issue: Backend not receiving requests
**Cause:** Backend not running or wrong API URL
**Fix:** 
- Check backend terminal is running
- Verify `API_BASE_URL` in `frontend/src/config/api.ts`
- Default should be `http://10.0.2.2:3000/api` for Android emulator

### Issue: App crashes on button tap
**Cause:** SDK not initialized properly
**Fix:** Check App.tsx useEffect is calling `socialAuthHelper.configureGoogleSignIn()`

---

## Debug Commands

### Check backend database:
```sql
-- See all users
SELECT id, name, email, auth_provider, provider_user_id, phone 
FROM users 
ORDER BY created_at DESC;

-- Check for specific Google user
SELECT * FROM users 
WHERE auth_provider = 'google' 
AND email = 'your@gmail.com';
```

### Check Android logs:
```bash
# In new terminal:
npx react-native log-android

# Filter for Google Sign-In:
adb logcat | grep -i "GoogleSignIn"
```

### Test backend directly:
```bash
# Test if backend is reachable:
curl http://localhost:3000/api/auth/social/auth

# Should return: {"error": "Provider is required"}
```

---

## Success Criteria ✅

After testing, you should have:
- [ ] New user can sign up with Google
- [ ] CompleteProfile screen appears when phone is missing
- [ ] Profile completion works and navigates correctly
- [ ] Existing user can sign in directly (no duplicate)
- [ ] Backend creates user with `auth_provider='google'`
- [ ] JWT tokens are issued and stored
- [ ] No crashes or errors in console

---

## Next Steps After Google Works

1. Configure Facebook credentials
2. Test Facebook sign-in with same scenarios
3. Test edge cases (network errors, token expiry)
4. Add error analytics/logging
5. Test on physical device
6. Production testing with release build

---

## Notes

- Phone number is the only required field not provided by Google
- Google provides: name, email, profile image
- Pen name required for authors (not from Google)
- CompleteProfile handles any missing required fields dynamically
