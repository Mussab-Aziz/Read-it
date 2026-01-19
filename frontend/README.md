# Read-it Frontend

React Native mobile application for iOS and Android. Provides book discovery, purchasing, and reading experiences for both readers and authors.

## Tech Stack

- React Native 0.82
- TypeScript
- React Navigation (stack, bottom tabs)
- Stripe React Native SDK
- AsyncStorage
- Axios for API calls
- Social authentication (@react-native-google-signin/google-signin, react-native-fbsdk-next)

## Features

**For Readers:**
- Book search and discovery
- Shopping cart and Stripe checkout
- Personal library
- Profile management
- Social authentication

**For Authors:**
- Book publishing with cover and manuscript uploads
- Book management dashboard
- Sales tracking

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure API endpoint:**
   Update `src/config/api.ts` with your backend URL:
   ```typescript
   // For Android emulator
   const API_BASE_URL = 'http://10.0.2.2:3000/api';
   
   // For iOS simulator
   const API_BASE_URL = 'http://localhost:3000/api';
   ```

3. **Configure social authentication:**
   - See [SOCIAL_AUTH_SETUP.md](SOCIAL_AUTH_SETUP.md) for Google/Facebook/Apple setup
   - Add credentials to respective platform configuration files

4. **Run the app:**
   ```bash
   # Start Metro bundler
   npm start
   
   # In new terminal
   npm run android  # or npm run ios
   ```

## Project Structure

```
src/
├── Screens/              # UI screens
│   ├── Login_Signup/     # Authentication
│   ├── Account/          # User profile
│   ├── AuthorUploads/    # Book publishing
│   ├── SearchBooks/      # Book discovery
│   ├── PurchaseBook/     # Cart & checkout
│   └── ReaderBookShelf/  # User library
├── components/           # Reusable components
├── navigation/           # Navigation setup
├── services/             # API clients
├── config/               # Configuration files
└── utils/                # Helper functions
```

## Development

**Reload app:**
- Android: Press `R` twice or `Ctrl+M` → Reload
- iOS: Press `R` in terminal or `Cmd+R`

**Reset cache:**
```bash
npx react-native start --reset-cache
```

**Clean build:**
```bash
cd android && ./gradlew clean && cd ..
npm run android
```

## Troubleshooting

**Native module errors:** Clean and rebuild
```bash
cd android && ./gradlew clean && cd ..
npm run android
```

**Metro bundler issues:**
```bash
npx react-native start --reset-cache
```

**Cannot connect to backend:**
- Verify backend is running
- Use `http://10.0.2.2:3000/api` for Android emulator
- Use `http://localhost:3000/api` for iOS simulator

## License

MIT License
