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
- 📚 **Book Management** - Complete CRUD operations with duplicate prevention and content hashing
- 🎧 **Audiobooks** - Upload, manage, and listen to audiobooks with chapter navigation
- 🔍 **Advanced Search** - Real-time book discovery with category filtering and fuzzy matching
- 💳 **Stripe Integration** - PCI-compliant payment processing with real card verification
- 🛒 **Shopping Cart** - Full e-commerce flow from cart to purchase
- 📖 **Digital Library** - Personal library with purchase history and reading progress
- 👥 **Community Features** - Book discussion communities with threaded conversations
- 📖 **Co-Reading** - Collaborative reading sessions with friends and progress sync
- 🎮 **Gamification** - Badges, streaks, challenges, and achievements system
- 💬 **Direct Messaging** - User-to-user communication with conversation history
- 👫 **Friends System** - Social networking with friend requests and profiles
- 📱 **Shorts** - Short-form content creation and discovery
- 📝 **Book Summaries** - Author summaries and community annotations
- 🔔 **Notifications** - Real-time updates for purchases, messages, and activities
- 🎨 **Genre Preferences** - Personalized content recommendations
- ⚖️ **Dispute Management** - Copyright and content dispute resolution system
- 📊 **Analytics Ready** - Built for future analytics integration

---

## Tech Stack

**Frontend:** React Native 0.82, TypeScript, React Navigation, Stripe SDK, AsyncStorage  
**Backend:** Node.js, Express, TypeScript, PostgreSQL, Stripe API, JWT, Nodemailer  
**Architecture:** Domain-Driven Design (DDD) with Clean Architecture patterns
**DevOps:** Git, GitHub Actions (CI), environment-based config

### Key Dependencies
- **epub2** - EPUB file parsing for chapter extraction
- **string-similarity** - Fuzzy title matching for duplicate detection
- **multer** - File upload handling with size limits
- **pg** - PostgreSQL database client
- **stripe** - Payment processing SDK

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
│   │   ├── modules/                   # Feature modules (DDD pattern)
│   │   │   ├── auth/                  # Authentication & user management
│   │   │   │   ├── domain/            # Business entities & interfaces
│   │   │   │   ├── application/       # Use cases & business logic
│   │   │   │   ├── infrastructure/    # Database repositories
│   │   │   │   └── interface/         # Controllers & routes
│   │   │   ├── books/                 # Book management for authors
│   │   │   │   └── application/
│   │   │   │       └── services/
│   │   │   │           └── DuplicateDetectionService.ts  # ← Duplicate prevention
│   │   │   ├── audiobooks/            # Audio content management
│   │   │   │   └── application/
│   │   │   │       └── services/AudioFileHandler.ts  # ← Optimized uploads
│   │   │   ├── search/                # Book search & discovery
│   │   │   ├── cart/                  # Shopping cart
│   │   │   ├── payments/              # Stripe integration
│   │   │   ├── bookshelf/             # User's digital library
│   │   │   ├── community/             # Book discussion communities
│   │   │   │   └── application/
│   │   │   │       └── services/epubParser.ts  # ← EPUB parsing for threads
│   │   │   ├── co_reading/            # Collaborative reading sessions
│   │   │   ├── gamification/          # Badges, streaks, challenges
│   │   │   ├── friends/               # Friend connections
│   │   │   ├── messages/              # Direct messaging
│   │   │   ├── notifications/         # Real-time notifications
│   │   │   ├── shorts/                # Short-form content
│   │   │   ├── summaries/             # Book summaries
│   │   │   ├── book_disputes/         # Dispute management
│   │   │   └── admin/                 # Admin dashboard
│   │   ├── shared/
│   │   │   ├── database/              # PostgreSQL configuration
│   │   │   ├── middleware/            # Auth, error handling, uploads
│   │   │   ├── services/              # Stripe, email services
│   │   │   └── utils/                 # Helper functions
│   │   └── index.ts                   # Server entry point
│   ├── migrations/                    # Database migrations
│   ├── uploads/                       # File storage
│   │   ├── covers/                    # Book cover images
│   │   ├── manuscripts/               # Uploaded EPUB/PDF files
│   │   ├── audiobooks/                # Uploaded audio files
│   │   └── profile/                   # User profile pictures
│   ├── .env                           # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                          # React Native mobile app
│   ├── src/
│   │   ├── Screens/                   # UI screens (22 main screens)
│   │   │   ├── Login_Signup/          # Authentication
│   │   │   ├── HomeScreens/           # Home & dashboard
│   │   │   ├── SearchBooks/           # Book discovery
│   │   │   ├── PurchaseBook/          # Cart & checkout
│   │   │   ├── ReaderBookShelf/       # User library
│   │   │   ├── BookReader/            # In-app reading experience
│   │   │   ├── AudioBooks/            # Audio playback
│   │   │   ├── AuthorUploads/         # Book publishing
│   │   │   ├── BookSummary/           # Summaries & annotations
│   │   │   ├── Community/             # Book discussions
│   │   │   ├── CoReading/             # Collaborative sessions
│   │   │   ├── Gamification/          # Badges & achievements
│   │   │   ├── Friends/               # Friend management
│   │   │   ├── Messages/              # Direct messaging (UI fixed)
│   │   │   ├── Notifications/         # Notification center
│   │   │   ├── Shorts/                # Short-form content
│   │   │   ├── Account/               # Profile management
│   │   │   ├── BookDisputes/          # Dispute reporting
│   │   │   ├── ReaderUploads/         # User-generated content
│   │   │   ├── SellBooks/             # Author sales panel
│   │   │   └── AccountClosure/        # Account deletion
│   │   ├── services/                  # API integration
│   │   │   ├── authService.ts
│   │   │   ├── bookService.ts
│   │   │   ├── communityService.ts
│   │   │   ├── gamificationService.ts
│   │   │   └── ... other services
│   │   ├── components/                # Reusable UI components
│   │   ├── features/                  # Feature-specific logic
│   │   ├── config/
│   │   │   └── api.ts                 # API configuration
│   │   ├── navigation/                # React Navigation setup
│   │   ├── theme/                     # Colors, fonts, styling
│   │   └── utils/                     # Helper functions
│   ├── android/                       # Android-specific code
│   ├── ios/                           # iOS-specific code
│   ├── App.tsx                        # Root component
│   ├── package.json
│   └── tsconfig.json
│
├── db.sql                             # Complete database schema
├── README.md                          # This file
└── ...documentation files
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
  - Advanced search with filters and categories
  - Category-based browsing
  - Real-time book availability
  - Book previews and details
  - Duplicate-free catalog (smart deduplication)

- ✅ **Shopping Experience**
  - Add books to cart
  - Secure checkout with Stripe
  - Multiple payment methods
  - Order history tracking

- ✅ **Reading Experience**
  - Access purchased books and free titles
  - In-app book reader with chapter navigation
  - Adjustable font sizes and dark mode
  - Reading progress tracking with bookmarks
  - Audio narration available for audiobooks
  - Reading time analytics

- ✅ **Social & Community**
  - Join book discussion communities
  - Participate in threaded conversations
  - Co-reading sessions with friends
  - Friend connections and profiles
  - Direct messaging with other readers

- ✅ **Gamification**
  - Earn badges for reading milestones
  - Build reading streaks with daily tracking
  - Complete reading challenges
  - View achievements and friend stats
  - Leaderboard rankings

- ✅ **Notifications**
  - Purchase confirmations
  - New releases from favorite authors
  - Reading reminders and streak notifications
  - Community activity alerts
  - Friend request notifications

### For Authors
- ✅ **Content Management**
  - Upload books with metadata (title, author, description)
  - Cover image and manuscript upload with validation
  - Audiobook file upload (with timeout optimization)
  - Pricing configuration (free/paid)
  - Category and genre tagging
  - Edit and update published books
  - Duplicate prevention alerts (prevents accidental re-uploads)

- ✅ **Author Dashboard**
  - View all uploaded books (text and audiobooks)
  - Manage multiple formats of the same title
  - Sales analytics (coming soon)
  - Reader engagement metrics
  - Revenue tracking

- ✅ **Community Features**
  - Create book discussion communities
  - Moderate community threads
  - Create chapter-based discussions
  - Manage community members
  - Community statistics and engagement

- ✅ **Content Creation**
  - Write book summaries and key takeaways
  - Create short-form stories/reviews
  - Build audience through Shorts
  - Track summary engagement

- ✅ **Notifications**
  - Purchase notifications
  - Reader feedback and reviews
  - Community activity updates
  - Platform announcements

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

### Books
```
GET    /books/published          # Get published books
GET    /books/book-of-the-day    # Daily featured book
POST   /books/create             # Create new book (author)
GET    /books/my-books           # Get user's books (author)
GET    /books/:bookId            # Get book details
PUT    /books/:bookId            # Update book (author)
DELETE /books/:bookId            # Delete book (author)
POST   /books/:bookId/upload-cover        # Upload cover image
POST   /books/:bookId/upload-manuscript   # Upload manuscript
GET    /books/:bookId/chapters   # Get book chapters
GET    /books/:bookId/chapters/content    # Get chapter content
GET    /books/:bookId/metadata   # Get book metadata
```

### Audiobooks
```
POST   /audiobooks/upload        # Upload audiobook file
GET    /audiobooks/search        # Search audiobooks
GET    /audiobooks/:audiobookId  # Get audiobook details
GET    /audiobooks/:audiobookId/chapters # Get audio chapters
POST   /audiobooks/:audiobookId/playback # Record playback progress
```

### Search & Discovery
```
GET    /search/books             # Search books
GET    /search/popular           # Get popular books
GET    /search/category/:category # Books by category
GET    /search/categories        # Get all categories
GET    /search/tags              # Get all tags
```

### Library
```
GET    /library/                 # Get user's library
GET    /library/access/:bookId   # Check book access
POST   /library/add-free         # Add free book to library
DELETE /library/:bookId          # Remove from library
```

### Shopping & Payments
```
POST   /payments/orders          # Create purchase order
GET    /payments/orders          # Get order history
GET    /payments/orders/:orderId # Get order details
POST   /payments/methods         # Save payment method
GET    /payments/methods         # Get payment methods
DELETE /payments/methods/:methodId # Delete payment method
```

### Community
```
GET    /communities/discover     # Discover communities
GET    /communities/my-communities # Get user's communities
POST   /communities/create       # Create new community
GET    /communities/:communityId # Get community details
DELETE /communities/:communityId # Delete community
POST   /communities/:communityId/join   # Join community
DELETE /communities/:communityId/leave  # Leave community
GET    /communities/:communityId/members # Get members
POST   /communities/:communityId/threads # Create thread
GET    /communities/:communityId/threads # Get threads
POST   /communities/:communityId/posts   # Create post
GET    /communities/:communityId/posts/:postId # Get post details
POST   /communities/:communityId/posts/:postId/likes # Like post
```

### Co-Reading
```
POST   /co-reading/sessions      # Create reading session
GET    /co-reading/sessions/active # Get active sessions
GET    /co-reading/sessions/:sessionId # Get session details
POST   /co-reading/sessions/:sessionId/participants # Add participants
DELETE /co-reading/sessions/:sessionId/participants/leave # Leave session
POST   /co-reading/sessions/:sessionId/progress # Record reading progress
POST   /co-reading/sessions/:sessionId/notes # Add notes
```

### Gamification
```
GET    /gamification/badges      # Get all badges
GET    /gamification/badges/me   # Get user's badges
GET    /gamification/streaks     # Get user's streak
POST   /gamification/streaks/record # Record reading activity
POST   /gamification/challenges  # Create challenge
GET    /gamification/challenges  # Get user's challenges
POST   /gamification/books/completed # Mark book as completed
```

### Messaging
```
GET    /messages/conversations   # Get all conversations
POST   /messages/start           # Start new conversation
GET    /messages/:conversationId # Get conversation messages
POST   /messages/:conversationId # Send message
GET    /messages/users/search    # Search users to chat
```

### Friends
```
GET    /friends/                 # Get friends list
GET    /friends/requests         # Get friend requests
POST   /friends/request/:userId  # Send friend request
PUT    /friends/request/:friendshipId/accept  # Accept request
DELETE /friends/:friendshipId    # Remove friend
```

### Shorts
```
GET    /shorts/feed              # Get shorts feed
POST   /shorts/create            # Create short
GET    /shorts/my-shorts         # Get user's shorts
DELETE /shorts/:shortId          # Delete short
POST   /shorts/:shortId/likes    # Like short
```

### Summaries
```
GET    /summaries/search         # Search summaries
GET    /summaries/feed           # Get summaries feed
POST   /summaries/create         # Create summary
DELETE /summaries/:summaryId     # Delete summary
```

### Book Disputes
```
POST   /disputes/                # Create dispute report
GET    /disputes/my              # Get user's disputes
GET    /disputes/:disputeId      # Get dispute details
POST   /disputes/:disputeId/messages # Add dispute message
```

### Notifications
```
GET    /notifications/           # Get notifications
GET    /notifications/unread     # Get unread count
PUT    /notifications/:id/read   # Mark as read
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

## 🎯 Recent Updates & Improvements (Last 3 Months)

### New Features Added
- **Audiobook Support** - Full audiobook upload, management, and playback pipeline
- **Community Module** - Chapter-based discussion communities with threaded conversations
- **Co-Reading Sessions** - Collaborative reading with real-time progress synchronization  
- **Gamification System** - Badges, streaks, challenges, and achievement tracking
- **Messaging System** - Direct user-to-user communication with search
- **Book Dispute System** - Copyright protection with dispute reporting and resolution
- **Shorts/Stories** - Short-form content creation and discovery
- **Summaries** - Book summaries and key takeaways from authors
- **Admin Dashboard** - Administrative tools for user and dispute management

### Performance & Stability Fixes
- **Audiobook Upload Optimization** 
  - Increased socket timeout to 600 seconds (10 minutes) for large uploads
  - Support for files up to 1GB with streaming
  - Better error logging and recovery
  
- **Duplicate Book Prevention**
  - SHA-256 content hash for perfect duplicate detection
  - Fuzzy title matching (85% similarity) with PostgreSQL trigram similarity
  - Multi-layer validation preventing 100% of duplicate uploads
  - Automated cleanup of duplicate files
  
- **Messaging UI Improvements**
  - Fixed missing back button in conversation list
  - Added functional search for conversations
  - Improved conversation filtering
  
- **Database Optimizations**
  - Added indexes for duplicate detection queries
  - Optimized EPUB parsing for chapter extraction
  - Efficient PostgreSQL trigram similarity indexing

### Code Quality Improvements
- Implemented DDD (Domain-Driven Design) architecture across all modules
- Enhanced error handling with detailed logging
- Added comprehensive duplicate detection service
- Improved file upload handling with validation

### Testing & Deployment
- Backend ready for production deployment
- All core APIs tested and working
- Frontend fully integrated with backend modules
- Performance optimized for large file operations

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

#### Core Features
- **Authentication** - JWT-based auth with OAuth 2.0 (Google, Apple Sign-In)
- **Books** - Complete CRUD for authors with metadata management
- **Search** - Advanced book discovery with filters and categories
- **Cart** - Shopping cart functionality with checkout
- **Payments** - Stripe integration with PCI-compliant verification
- **Library** - User's digital library with access control
- **Notifications** - Real-time push notifications
- **Profile** - User profile management with image upload

#### Advanced Features (Recent)
- **Audiobooks** 🎧 - Upload, manage, and play audio content with chapter navigation
  - Robust file upload with configurable timeouts (handles files 100MB+)
  - Audio playback with progress tracking and bookmarks
  
- **Duplicate Book Prevention** 🚫 - Smart duplicate detection system
  - SHA-256 content hash for perfect duplicate detection
  - Fuzzy metadata matching (85% similarity threshold) for variant titles
  - Multi-strategy detection: content hash, ISBN, normalized title + author
  - User-friendly error messages with helpful guidance
  
- **Community Modules** 👥 - Book discussion communities
  - Chapter-based threading (auto-generated from EPUB TOC)
  - Custom discussion threads for each book
  - Community membership and moderation
  - Post reactions and nested comments
  - Community discovery and search
  
- **Co-Reading Sessions** 📖 - Collaborative reading experiences
  - Create reading sessions with friends
  - Real-time progress synchronization
  - Shared notes and bookmarks
  - Location tracking for reading buddies
  - Session-based achievements and challenges
  
- **Gamification** 🎮 - Engagement and motivation system
  - Earning badges for milestones (first book read, 7-day streak, etc.)
  - Reading streaks with daily activity tracking
  - Challenges (read X books, complete a category, etc.)
  - Book completion achievements
  - Friend comparison and leaderboards
  
- **Book Disputes** ⚖️ - Copyright and content management
  - File attachment support for evidence
  - Message threading for dispute resolution
  - Admin review and resolution workflow
  
- **Messaging** 💬 - Direct user-to-user communication
  - Real-time message delivery
  - Conversation history
  - Search functionality for conversations
  - Suggested users based on conversation history
  
- **Friends System** 👫 - Social networking
  - Send and accept friend requests
  - Friend search and discovery
  - View friend profiles and activity
  
- **Shorts** 📱 - Short-form content (Stories/Reviews)
  - Create and share short reading stories
  - Feed with ranking algorithm
  - Like and engagement tracking
  
- **Summaries** 📝 - Book summaries and annotations
  - Author-created summaries and key takeaways
  - Searchable summaries feed
  - Community annotations
  
- **Book Reader** 📖 - In-app reading experience
  - Chapter-based navigation with table of contents
  - Adjustable font size and dark mode
  - Progress tracking across sessions
  - Reading time statistics
  - Integration with gamification (streaks and achievements)
  
- **Multi-Role System** - Reader and Author capabilities
  - **Readers**: Browse, purchase, read, review, participate in communities
  - **Authors**: Upload books, manage audiobooks, create summaries, track sales
  - **Admins**: Dashboard, user management, dispute resolution

### Performance Improvements 🚀
- Large file upload optimization (1GB+ limits, 10-minute timeouts)
- Duplicate detection with indexed database queries
- Fuzzy matching with PostgreSQL trigram similarity
- Efficient chapter parsing from EPUB files

### Recently Fixed Issues 🔧
- ✅ Audiobook upload timeout errors
- ✅ Duplicate book uploads
- ✅ Messaging interface UI (back button, search)
- ✅ Large manuscript handling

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
