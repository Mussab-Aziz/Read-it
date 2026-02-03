#!/bin/bash

# Quick Setup Script for Social Authentication
# This script helps you configure the Android app for Google Sign-In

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

# Step 2: Package name
echo "2️⃣  App Package Name:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
PACKAGE_NAME=$(grep "package=" android/app/src/main/AndroidManifest.xml | sed 's/.*package="\([^"]*\)".*/\1/' | head -1)
echo "Package Name: $PACKAGE_NAME"
echo ""
echo "📋 Use this package name in:"
echo "   • Google Cloud Console > OAuth 2.0 Client (Android)"
echo ""

# Step 3: Credentials reminder
echo "3️⃣  Update Credentials in Code:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚠️  Remember to replace placeholders in App.tsx:"
echo "   • YOUR_GOOGLE_WEB_CLIENT_ID_HERE"
echo ""
echo "📖 See CREDENTIALS_SETUP.md for detailed instructions"
echo ""

# Step 4: Next steps
echo "4️⃣  Next Steps:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "1. Add credentials to Google Cloud Console"
echo "2. Update App.tsx with your actual Google Web Client ID"
echo "3. Clean and rebuild: cd android && ./gradlew clean && cd .."
echo "4. Run: npm run android"
echo ""
echo "================================================"
echo "Setup information collected! 🎉"
echo "================================================"
