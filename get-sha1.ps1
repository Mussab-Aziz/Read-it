# Get SHA-1 Fingerprint for Google OAuth Setup
# Run this script from the project root

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Getting SHA-1 Fingerprint for Google OAuth Setup" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

$keystorePath = "frontend\android\app\debug.keystore"

if (Test-Path $keystorePath) {
    Write-Host "✅ Found debug keystore at: $keystorePath" -ForegroundColor Green
    Write-Host ""
    Write-Host "Extracting SHA-1 fingerprint..." -ForegroundColor Yellow
    Write-Host ""
    
    keytool -list -v -keystore $keystorePath -alias androiddebugkey -storepass android -keypass android
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host "INSTRUCTIONS:" -ForegroundColor Yellow
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host "1. Copy the SHA1 fingerprint from above (looks like AA:BB:CC:...)" -ForegroundColor White
    Write-Host "2. Go to: https://console.cloud.google.com/apis/credentials?project=read-it-6611d" -ForegroundColor White
    Write-Host "3. Click 'CREATE CREDENTIALS' → 'OAuth 2.0 Client ID'" -ForegroundColor White
    Write-Host "4. Select 'Android' as application type" -ForegroundColor White
    Write-Host "5. Package name: com.readit" -ForegroundColor White
    Write-Host "6. Paste the SHA1 fingerprint you copied" -ForegroundColor White
    Write-Host "7. Download the updated google-services.json" -ForegroundColor White
    Write-Host "8. Replace frontend/android/app/google-services.json" -ForegroundColor White
    Write-Host "==================================================" -ForegroundColor Cyan
} else {
    Write-Host "❌ Debug keystore not found at: $keystorePath" -ForegroundColor Red
    Write-Host ""
    Write-Host "The keystore should be created automatically when you build the Android app." -ForegroundColor Yellow
    Write-Host "Try running: npm run android" -ForegroundColor Yellow
}
