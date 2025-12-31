# Fonts Setup

## Adlery Pro Font

To use Adlery Pro font in this app, please follow these steps:

### 1. Download the Font
You can get Adlery Pro font from these sources:
- **Free Version**: Search for "Adlery Pro font free download" on font websites
- **Premium Version**: Purchase from [Creative Market](https://creativemarket.com/) or similar platforms
- **Alternative sources**: 
  - dafont.com
  - fontspace.com
  - 1001fonts.com
  - Google "Adlery Pro font download"

### 2. Add Font Files
After downloading, place the font files in this directory:
- `AdleryPro-Regular.ttf` (or .otf)
- `AdleryPro-Bold.ttf` (if available)
- Any other variants you have

### 3. Link the Fonts
After adding the font files, run these commands from the frontend directory:

#### For both iOS and Android:
```bash
npx react-native-asset
```

Or if you're using older React Native:
```bash
npx react-native link
```

#### Additional steps for iOS (if needed):
```bash
cd ios
pod install
cd ..
```

### 4. Rebuild the App
After linking fonts, rebuild your app:

#### For iOS:
```bash
npx react-native run-ios
```

#### For Android:
```bash
npx react-native run-android
```

### 5. Font Usage in Code
Use the font in your styles like this:
```typescript
const styles = StyleSheet.create({
  text: {
    fontFamily: 'Adlery Pro', // Use the exact font name
  },
});
```

## Troubleshooting

If the font doesn't work:
1. Make sure the font file name matches the font family name
2. Check that the font file is in the correct format (.ttf or .otf)
3. Verify the font was linked properly by checking:
   - iOS: `ios/[YourApp]/Info.plist` should list the font
   - Android: `android/app/src/main/assets/fonts/` should contain the font file
4. Clean and rebuild:
   ```bash
   # iOS
   cd ios && rm -rf build && pod install && cd ..
   
   # Android
   cd android && ./gradlew clean && cd ..
   ```

## Note
The font file itself is not included in this repository due to licensing restrictions.
