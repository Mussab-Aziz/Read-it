# 📚 Read-it

A full-stack mobile application for book reading, publishing, and discovery. Built with React Native and Node.js.

[![React Native](https://img.shields.io/badge/React%20Native-0.82-blue.svg)](https://reactnative.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-blue.svg)](https://www.postgresql.org/)

## Overview

Digital platform connecting readers with authors. Features book discovery, secure payments, and personalized reading experiences. Two user roles: **Readers** (discover and purchase) and **Authors** (publish and manage content).

**Key Features:**
- 🔐 JWT authentication + Social login (Google, Facebook, Apple)
- 📚 Book management with cover images and EPUB manuscripts
- 💳 Stripe payment integration
- 🔍 Search and discovery with category filtering
- 📖 Personal digital library
- 🔔 Real-time notifications

---

## Tech Stack

**Frontend:** React Native 0.82, TypeScript, React Navigation, Stripe SDK, AsyncStorage  
**Backend:** Node.js, Express, TypeScript, PostgreSQL, Stripe API, JWT, Nodemailer  
**Architecture:** Clean Architecture with domain-driven design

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
  - Social authentication (Google, Facebook, Apple Sign-In)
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

**Authentication:** `POST /auth/signup`, `POST /auth/login`, `POST /auth/google`, `POST /auth/facebook`, `POST /auth/apple`  
**Books:** `POST /books/create`, `GET /books/my-books`, `POST /books/:id/upload-cover`, `POST /books/:id/upload-manuscript`  
**Search:** `GET /search/books`, `GET /search/categories`  
**Cart:** `POST /cart`, `GET /cart`, `DELETE /cart/:bookId`  
**Payments:** `POST /payments/methods`, `POST /payments/orders`, `GET /payments/orders`  
**Library:** `GET /library`, `GET /library/access/:bookId`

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

**Test accounts:**
- Reader: reader@test.com / password123
- Author: author@test.com / password123

**Stripe test cards:** 4242 4242 4242 4242 (any future expiry/CVV)

---

## Troubleshooting

**Backend connection issues:**
- Verify PostgreSQL is running
- Check `.env` credentials
- For Android emulator, use `http://10.0.2.2:3000/api`

**Native module errors:**
```bash
cd frontend/android && ./gradlew clean
cd ../.. && npm run android
```

**Metro bundler cache:**
```bash
npx react-native start --reset-cache
```

---

## License

MIT License - See LICENSE file for details

---

**Built with ❤️ using Clean Architecture**
