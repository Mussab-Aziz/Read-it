#!/bin/bash

# Quick Setup Script for Social Authentication
# This script helps you configure the Android app for social authentication

echo "================================================"
echo "Social Authentication Setup Assistant"
echo "================================================"
echo ""

# Check if we're in the frontend directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the frontend directory"
    exit 1
fi

echo "📱 Android Configuration Steps:"
echo ""

# Step 1: SHA-1 Fingerprint
echo "1️⃣  Getting SHA-1 fingerprint for Google Sign-In..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Debug SHA-1:"
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android 2>/dev/null | grep "SHA1:" || echo "⚠️  Could not find debug keystore"
echo ""
echo "📋 Copy the SHA1 value above and add it to:"
echo "   Google Cloud Console > Credentials > Your OAuth 2.0 Client > SHA-1"
echo ""

# Step 2: Key Hash for Facebook
echo "2️⃣  Getting Key Hash for Facebook Login..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Debug Key Hash:"
keytool -exportcert -alias androiddebugkey -keystore ~/.android/debug.keystore -storepass android -keypass android 2>/dev/null | openssl sha1 -binary | openssl base64 || echo "⚠️  Could not generate key hash"
echo ""
echo "📋 Copy the Key Hash above and add it to:"
echo "   Facebook Developers > Your App > Settings > Basic > Key Hashes"
echo ""

# Step 3: Package name
echo "3️⃣  App Package Name:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
PACKAGE_NAME=$(grep "package=" android/app/src/main/AndroidManifest.xml | sed 's/.*package="\([^"]*\)".*/\1/' | head -1)
echo "Package Name: $PACKAGE_NAME"
echo ""
echo "📋 Use this package name in:"
echo "   • Google Cloud Console > OAuth 2.0 Client (Android)"
echo "   • Facebook Developers > Your App > Settings > Basic"
echo ""

# Step 4: Check strings.xml
echo "4️⃣  Checking Android Configuration Files..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

STRINGS_FILE="android/app/src/main/res/values/strings.xml"
if [ -f "$STRINGS_FILE" ]; then
    if grep -q "facebook_app_id" "$STRINGS_FILE"; then
        echo "✅ strings.xml has facebook_app_id"
    else
        echo "⚠️  strings.xml missing facebook_app_id"
        echo "   Add: <string name=\"facebook_app_id\">YOUR_FACEBOOK_APP_ID</string>"
    fi
    
    if grep -q "facebook_client_token" "$STRINGS_FILE"; then
        echo "✅ strings.xml has facebook_client_token"
    else
        echo "⚠️  strings.xml missing facebook_client_token"
        echo "   Add: <string name=\"facebook_client_token\">YOUR_FACEBOOK_CLIENT_TOKEN</string>"
    fi
else
    echo "❌ strings.xml not found at: $STRINGS_FILE"
fi
echo ""

# Step 5: Check AndroidManifest.xml
MANIFEST_FILE="android/app/src/main/AndroidManifest.xml"
if [ -f "$MANIFEST_FILE" ]; then
    if grep -q "com.facebook.sdk.ApplicationId" "$MANIFEST_FILE"; then
        echo "✅ AndroidManifest.xml has Facebook SDK configuration"
    else
        echo "⚠️  AndroidManifest.xml missing Facebook SDK meta-data"
        echo "   Add Facebook meta-data tags inside <application>"
    fi
else
    echo "❌ AndroidManifest.xml not found"
fi
echo ""

# Step 6: Credentials reminder
echo "5️⃣  Update Credentials in Code:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚠️  Remember to replace placeholders in App.tsx:"
echo "   • YOUR_GOOGLE_WEB_CLIENT_ID_HERE"
echo "   • YOUR_FACEBOOK_APP_ID_HERE"
echo ""
echo "📖 See CREDENTIALS_SETUP.md for detailed instructions"
echo ""

# Step 7: Next steps
echo "6️⃣  Next Steps:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "1. Add credentials to Google Cloud Console"
echo "2. Add credentials to Facebook Developer Portal"
echo "3. Update App.tsx with your actual IDs"
echo "4. Update strings.xml with Facebook credentials"
echo "5. Clean and rebuild: cd android && ./gradlew clean && cd .."
echo "6. Run: npm run android"
echo ""
echo "================================================"
echo "Setup information collected! 🎉"
echo "================================================"
