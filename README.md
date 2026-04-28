# 📚 Read-it

A full-stack mobile application for book reading, publishing, and discovery. Built with React Native and Node.js.

[![React Native](https://img.shields.io/badge/React%20Native-0.82-blue.svg)](https://reactnative.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-blue.svg)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Overview

Digital platform connecting readers with authors. Features book discovery, secure payments, and personalized reading experiences. Two user roles: **Readers** (discover and purchase) and **Authors** (publish and manage content).

> **Platform Support:** Android & iOS (React Native cross-platform)

### Key Highlights

- 🔐 **Secure Authentication** - JWT-based auth with role-based access control + Social login (Google, Apple)
- 📚 **Book Management** - Complete CRUD operations for books with cover images and manuscripts
- 🔍 **Advanced Search** - Real-time book discovery with category filtering
- 💳 **Stripe Integration** - PCI-compliant payment processing with real card verification
- 🛒 **Shopping Cart** - Full e-commerce flow from cart to purchase
- 📖 **Digital Library** - Personal library with purchase history
- 🔔 **Notifications** - Real-time updates for purchases and activities
- 🎨 **Genre Preferences** - Personalized content recommendations
- 📊 **Analytics Ready** - Built for future analytics integration
- 🎧 **Audiobooks** - Listen to books with built-in audio player

---

## Tech Stack

**Frontend:** React Native 0.82, TypeScript, React Navigation, Stripe SDK, AsyncStorage  
**Backend:** Node.js, Express, TypeScript, PostgreSQL, Stripe API, JWT, Nodemailer  
**Architecture:** Clean Architecture with domain-driven design  
**DevOps:** Git, GitHub Actions (CI), environment-based config

---

## Quick Start

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- Android Studio + JDK 17 (for Android)
- Xcode (for iOS, macOS only)

### Setup

1. **Clone repository:**
   ```bash
   git clone https://github.com/yourusername/read-it.git
   cd Read-it
   ```

2. **Database setup:**
   - Create database: `CREATE DATABASE readit_db;`
   - Run schema: Execute `db.sql` in pgAdmin4

3. **Backend:**
   ```bash
   cd backend
   npm install
   # Create .env with DB credentials and Stripe keys
   npm run dev
   ```

4. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run android  # or npm run ios
   ```

**Configuration:** See `backend/README.md` for detailed environment variables.

---

## Project Structure

```
Read-it/
├── backend/           # Node.js API server
│   ├── src/
│   │   ├── modules/   # Feature modules (auth, books, payments, etc.)
│   │   └── shared/    # Database, middleware, services
│   └── uploads/       # File storage
└── frontend/          # React Native mobile app
    ├── src/
    │   ├── components/
    │   ├── features/  # Feature screens
    │   ├── navigation/
    │   └── services/  # API clients
    └── android/ios/   # Native code
```

---

# Start development server
npm run dev
```

**Backend `.env` configuration:**
```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_NAME=readit_db
DB_PORT=5432

# JWT Authentication
JWT_SECRET=your_super_secure_secret_key_here
JWT_EXPIRES_IN=7d

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Stripe Payment (Get from https://dashboard.stripe.com/test/apikeys)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Frontend URL
FRONTEND_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:19006
```

✅ **Backend should now be running on:** `http://localhost:3000`

#### 4. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd frontend

# Install dependencies
npm install

# Start Metro bundler
npm start
```

In a new terminal:

```bash
# Run on Android Emulator
npx react-native run-android

# OR Run on iOS Simulator (macOS only)
npx react-native run-ios
```

✅ **App should now launch in your emulator/simulator!**

---

## 📁 Project Structure

```
Read-it/
├── backend/                           # Node.js Express API
│   ├── src/
│   │   ├── modules/                   # Feature modules
│   │   │   ├── auth/                  # Authentication & user management
│   │   │   │   ├── domain/            # Business entities & interfaces
│   │   │   │   ├── application/       # Use cases & business logic
│   │   │   │   ├── infrastructure/    # Database repositories
│   │   │   │   └── interface/         # Controllers & routes
│   │   │   ├── books/                 # Book management (authors)
│   │   │   ├── search/                # Book search & discovery
│   │   │   ├── cart/                  # Shopping cart
│   │   │   ├── payments/              # Stripe payment processing
│   │   │   ├── library/               # User's book library
│   │   │   └── notifications/         # Push notifications
│   │   ├── shared/
│   │   │   ├── database/              # PostgreSQL configuration
│   │   │   ├── middleware/            # Auth, error handling
│   │   │   ├── services/              # Stripe, email services
│   │   │   └── utils/                 # Helper functions
│   │   └── index.ts                   # Server entry point
│   ├── .env                           # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                          # React Native mobile app
│   ├── src/
│   │   ├── Screens/                   # UI screens
│   │   │   ├── Login_Signup/          # Authentication screens
│   │   │   ├── Account/               # Profile management
│   │   │   ├── AuthorUploads/         # Book publishing (authors)
│   │   │   ├── SearchBooks/           # Book discovery (readers)
│   │   │   ├── PurchaseBook/          # Cart & payments
│   │   │   ├── ReaderBookShelf/       # User library
│   │   │   └── Notifications/         # Notification center
│   │   ├── services/                  # API integration
│   │   │   └── authService.ts         # Authentication API calls
│   │   ├── config/
│   │   │   └── api.ts                 # API endpoints configuration
│   │   └── assets/                    # Images, fonts, icons
│   ├── android/                       # Android-specific code
│   ├── ios/                           # iOS-specific code
│   ├── App.tsx                        # Root component with navigation
│   ├── package.json
│   └── tsconfig.json
│
├── db.sql                             # Complete database schema
├── add_stripe_columns.sql             # Stripe integration migration
├── README.md                          # This file
├── STRIPE_SETUP.md                    # Stripe integration guide
├── QUICK_START.md                     # Quick setup guide
└── TESTING_GUIDE.md                   # Testing instructions
```

---

## ✨ Features

### For Readers
- ✅ **Account Management**
  - Sign up with email verification
  - Social authentication (Google, Apple Sign-In)
  - Secure login with JWT tokens
  - Profile editing with image upload
  - Genre preference selection
  - Account deactivation/deletion

- ✅ **Book Discovery**
  - Advanced search with filters
  - Category-based browsing
  - Real-time book availability
  - Book previews and details

- ✅ **Shopping Experience**
  - Add books to cart
  - Secure checkout with Stripe
  - Multiple payment methods
  - Order history tracking

- ✅ **Digital Library**
  - Access purchased books
  - Download for offline reading
  - Reading progress tracking
  - Bookmarks and notes

- ✅ **Notifications**
  - Purchase confirmations
  - New releases from favorite authors
  - Reading reminders

### For Authors
- ✅ **Content Management**
  - Upload books with metadata
  - Cover image and manuscript upload
  - Pricing configuration (free/paid)
  - Category and genre tagging
  - Edit and update published books

- ✅ **Author Dashboard**
  - View all uploaded books
  - Sales analytics (coming soon)
  - Reader engagement metrics
  - Revenue tracking

- ✅ **Notifications**
  - Purchase notifications
  - Reader reviews and feedback
  - Platform updates

---

## API Endpoints

Base URL: `http://localhost:3000/api` (Android: `http://10.0.2.2:3000/api`)

### Authentication
```
POST   /auth/signup              # Register new user
POST   /auth/login               # User login
POST   /auth/google              # Google OAuth login/signup
POST   /auth/apple               # Apple Sign-In login/signup
POST   /auth/forgot-password     # Request password reset
POST   /auth/reset-password      # Reset password with token
POST   /auth/change-password     # Change password (authenticated)
GET    /auth/profile             # Get user profile
PUT    /auth/profile             # Update user profile
POST   /auth/profile-image       # Upload profile image
GET    /auth/genres              # Get all genres
POST   /auth/genre-preferences   # Save genre preferences
GET    /auth/genre-preferences   # Get user's genre preferences
```

📖 **Full documentation:** [backend/API_DOCUMENTATION.md](backend/API_DOCUMENTATION.md)

---

## Development

**Backend:**
```bash
cd backend && npm run dev
```

**Frontend:**
```bash
cd frontend && npm start
# New terminal: npm run android
```

**Security:**
- ✅ JWT token-based authentication
- ✅ OAuth 2.0 social authentication (Google, Apple)
- ✅ Token expiration and refresh
- ✅ Role-based access control (Reader/Author)

**Test accounts:**
- Reader: reader@test.com / password123
- Author: author@test.com / password123

**Stripe test cards:** 4242 4242 4242 4242 (any future expiry/CVV)

---

## Troubleshooting

**Backend connection issues:**
- Verify PostgreSQL is running
- Check `.env` credentials match your local setup
- For Android emulator, use `http://10.0.2.2:3000/api`
- Ensure port 3000 is not blocked by a firewall

**Native module errors:**
```bash
cd frontend/android && ./gradlew clean
cd ../.. && npm run android
```

**Metro bundler cache:**
```bash
npx react-native start --reset-cache
```

**iOS pod issues:**
```bash
cd frontend/ios && pod install
```

---

## License

MIT License - See LICENSE file for details

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

---

## 📊 Project Status

### Completed Modules ✅
- **Authentication** - Full user management system
- **Books** - Complete CRUD for authors
- **Search** - Advanced book discovery
- **Cart** - Shopping cart functionality
- **Payments** - Stripe integration with real verification
- **Library** - User's digital library
- **Notifications** - Real-time updates
- **Profile** - User profile management with images

### In Development 🚧
- **Analytics** - Sales and engagement metrics
- **Gamification** - Reading achievements and badges
- **Community** - Reader reviews and discussions
- **Book Reader** - In-app reading experience

---

## 🙏 Acknowledgments

- **React Native Team** - Amazing mobile framework
- **Stripe** - Secure payment processing

**Built with ❤️ using Clean Architecture**
- **PostgreSQL** - Robust database system
- **Clean Architecture Community** - Architectural guidance

---

**Built with ❤️ by team Read-it**

*Happy Reading! Happy Coding! 🚀📚*
>>>>>>> a69ba1a (Fix: Google Auth issues)
