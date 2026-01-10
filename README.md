# 📚 Read-it - Digital Book Platform

> A modern, full-stack mobile application for book reading, publishing, and discovery. Built with React Native and Node.js following Clean Architecture principles.

[![React Native](https://img.shields.io/badge/React%20Native-0.76-blue.svg)](https://reactnative.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-blue.svg)](https://www.postgresql.org/)
[![Stripe](https://img.shields.io/badge/Stripe-Integrated-blueviolet.svg)](https://stripe.com/)

## 🎯 Overview

Read-it is a comprehensive digital platform connecting readers with authors, featuring real-time book discovery, secure payment processing, and personalized reading experiences. The application serves two distinct user roles: **Readers** who discover and purchase books, and **Authors** who publish and manage their content.

### Key Highlights

- 🔐 **Secure Authentication** - JWT-based auth with role-based access control + Social login (Google, Facebook, Apple)
- 📚 **Book Management** - Complete CRUD operations for books with cover images and manuscripts
- 🔍 **Advanced Search** - Real-time book discovery with category filtering
- 💳 **Stripe Integration** - PCI-compliant payment processing with real card verification
- 🛒 **Shopping Cart** - Full e-commerce flow from cart to purchase
- 📖 **Digital Library** - Personal library with purchase history
- 🔔 **Notifications** - Real-time updates for purchases and activities
- 🎨 **Genre Preferences** - Personalized content recommendations
- 📊 **Analytics Ready** - Built for future analytics integration

---

## 🏗️ Technology Stack

### Frontend
- **React Native** 0.76.1 - Cross-platform mobile development
- **TypeScript** - Type-safe development
- **React Navigation** - Seamless screen navigation
- **Stripe React Native** - Secure payment UI
- **AsyncStorage** - Local data persistence
- **React Native Vector Icons** - Beautiful UI components

### Backend
- **Node.js + Express** - RESTful API server
- **TypeScript** - Type-safe API development
- **PostgreSQL** - Relational database
- **Stripe API** - Payment processing
- **JWT** - Secure authentication
- **Bcrypt** - Password encryption
- **Nodemailer** - Email services
- **Multer** - File upload handling

### Architecture
- **Clean Architecture** - Maintainable, testable, and scalable
- **Domain-Driven Design** - Clear separation of business logic
- **RESTful API** - Standard HTTP methods and status codes

---

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **pgAdmin4** - PostgreSQL GUI tool
- **Android Studio** - For Android development
- **Java Development Kit (JDK 17)** - Required for React Native
- **Git** - Version control

### Installation Steps

#### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/read-it.git
cd Read-it
```

#### 2. Database Setup

1. **Open pgAdmin4** and create a new database:
   ```sql
   CREATE DATABASE readit_db;
   ```

2. **Run the database schema**:
   - Open `db.sql` in pgAdmin4
   - Execute the entire script to create all tables and initial data


#### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
# Copy the example below to .env and update with your credentials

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

## 🔌 API Endpoints

**Base URL:** `http://localhost:3000/api`  
**Android Emulator:** `http://10.0.2.2:3000/api`

### Authentication
```
POST   /auth/signup              # Register new user
POST   /auth/login               # User login
POST   /auth/google              # Google OAuth login/signup
POST   /auth/facebook            # Facebook OAuth login/signup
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

### Books (Authors)
```
POST   /books/create             # Create new book
GET    /books/my-books           # Get author's books
GET    /books/:bookId            # Get book details
PUT    /books/:bookId            # Update book details
POST   /books/:bookId/upload-cover       # Upload cover image
POST   /books/:bookId/upload-manuscript  # Upload manuscript
```

### Search (Readers)
```
GET    /search/books             # Search books (with filters)
GET    /search/books/:bookId     # Get book details
GET    /search/popular           # Get popular books
GET    /search/category/:category # Get books by category
GET    /search/categories        # Get all categories
```

### Shopping Cart
```
POST   /cart                     # Add book to cart
GET    /cart                     # Get cart items
DELETE /cart/:bookId             # Remove from cart
DELETE /cart                     # Clear cart
```

### Payments (Stripe)
```
POST   /payments/methods         # Save payment method
GET    /payments/methods         # Get saved payment methods
PUT    /payments/methods/:id/default  # Set default payment method
DELETE /payments/methods/:id     # Delete payment method
POST   /payments/orders          # Create order
GET    /payments/orders          # Get order history
GET    /payments/orders/:orderId # Get order details
```

### Library
```
GET    /library                  # Get user's library
GET    /library/access/:bookId   # Check book access
POST   /library/add-free         # Add free book to library
```

### Notifications
```
GET    /notifications            # Get all notifications
GET    /notifications/unread     # Get unread notifications
GET    /notifications/unread-count  # Get unread count
PUT    /notifications/:id/read   # Mark as read
PUT    /notifications/mark-all-read # Mark all as read
```

**📖 Full API Documentation:** See `backend/API_DOCUMENTATION.md`

---

## 🔐 Security Features

- ✅ **Password Security**
  - Bcrypt hashing with salt rounds
  - Password strength validation
  - Secure password reset flow

- ✅ **Authentication**
  - JWT token-based authentication
  - OAuth 2.0 social authentication (Google, Facebook, Apple)
  - Token expiration and refresh
  - Role-based access control (Reader/Author)

- ✅ **Payment Security**
  - Stripe PCI-compliant integration
  - Tokenized card storage (no raw card numbers)
  - Secure payment processing
  - Fraud detection via Stripe Radar

- ✅ **Data Protection**
  - SQL injection prevention
  - XSS protection
  - CORS configuration
  - Rate limiting (coming soon)

- ✅ **File Security**
  - Validated file uploads
  - File type restrictions
  - Secure file storage

---

## 🧪 Testing

### Test User Accounts

**Reader Account:**
```
Email: reader@test.com
Password: password123
```

**Author Account:**
```
Email: author@test.com
Password: password123
```

### Test Payment Cards (Stripe Test Mode)

```
Visa Success:           4242 4242 4242 4242
Visa Declined:          4000 0000 0000 0002
Mastercard:             5555 5555 5555 4444
Amex:                   3782 822463 10005
Insufficient Funds:     4000 0000 0000 9995

Use any future expiry date (e.g., 12/25)
Use any 3-digit CVV (e.g., 123)
```

### Manual Testing

1. **Backend API:**
   ```bash
   # Health check
   curl http://localhost:3000/health
   
   # Test signup
   curl -X POST http://localhost:3000/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"name":"Test","email":"test@test.com","password":"pass123","role":"reader"}'
   ```

2. **Frontend Flow:**
   - Sign up as reader → Select genres → Explore books
   - Sign up as author → Upload book → View in uploads
   - Test payment → Add card → Purchase book

---

## 🛠️ Development

### Backend Development

```bash
cd backend

# Start with auto-reload
npm run dev

# The server will restart automatically on file changes
```

**Logs will show:**
- 🚀 Server running on http://localhost:3000
- 📱 Android emulator: http://10.0.2.2:3000
- ✅ Database connected
- ✅ Email service ready

### Frontend Development

```bash
cd frontend

# Start Metro bundler
npm start

# In a new terminal, run on Android
npx react-native run-android

# Or run on iOS (macOS only)
npx react-native run-ios

# Reload app:
# Press 'r' in terminal OR
# Android: Double tap R
# iOS: Cmd + R
```

### Common Commands

```bash
# Clean and rebuild Android
cd frontend/android
./gradlew clean
cd ../..
npx react-native run-android

# Reset Metro cache
npx react-native start --reset-cache

# Check for errors
npx react-native doctor

# Backend logs
cd backend
npm run dev  # Watch terminal for API logs
```

---

## 📱 Platform-Specific Configuration

### Android Emulator
- **API Base URL:** `http://10.0.2.2:3000/api`
- **Why?** `10.0.2.2` is Android emulator's alias for `localhost`

### iOS Simulator  
- **API Base URL:** `http://localhost:3000/api`

### Physical Device
1. Find your computer's IP address:
   ```bash
   # Windows
   ipconfig
   
   # macOS/Linux
   ifconfig
   ```
2. Update API URL in `frontend/src/config/api.ts`:
   ```typescript
   const API_BASE_URL = 'http://192.168.1.100:3000/api';
   ```
3. Ensure backend and device are on same network

---

## 🐛 Troubleshooting

### Backend Issues

**Database connection failed:**
```bash
# Verify PostgreSQL is running
# Check credentials in backend/.env
# Ensure database 'readit_db' exists
```

**Port 3000 already in use:**
```bash
# Change PORT in .env to 3001
# Or kill process using port 3000:
# Windows: netstat -ano | findstr :3000
# macOS/Linux: lsof -ti:3000 | xargs kill
```

**Module not found errors:**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Frontend Issues

**App won't build:**
```bash
cd frontend/android
./gradlew clean
cd ../..
npx react-native run-android
```

**Metro bundler issues:**
```bash
# Kill all Node processes
# Windows: taskkill /F /IM node.exe
# macOS/Linux: killall node

# Clear cache and restart
npx react-native start --reset-cache
```

**Cannot connect to backend:**
```bash
# Verify backend is running (check terminal)
# Check API_BASE_URL in frontend/src/config/api.ts
# For Android emulator, use: http://10.0.2.2:3000/api
```

**Stripe integration errors:**
```bash
# Verify STRIPE_SECRET_KEY in backend/.env
# Verify STRIPE_PUBLISHABLE_KEY in frontend/App.tsx
# Ensure both are from same Stripe account
# Check STRIPE_SETUP.md for detailed guide
```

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
- **PostgreSQL** - Robust database system
- **Clean Architecture Community** - Architectural guidance

---

**Built with ❤️ using Clean Architecture principles**

*Happy Reading! Happy Coding! 🚀📚*
